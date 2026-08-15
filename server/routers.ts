import { z } from "zod";
import * as bcrypt from "bcryptjs";
import { COOKIE_NAME } from "@shared/constants";
import { getSessionCookieOptions } from "./core/cookies";
import { sdk } from "./core/sdk";
import { systemRouter } from "./core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./core/trpc";
import { saveChatMessage, getChatHistory, clearChatHistory, getUserByEmail, createUser } from "./db";
import { queryRAG } from "./chromadb-client";
import type { ChatSource } from "../drizzle/schema";

// ── RAG helpers ──

async function retrieveChunks(question: string, topK = 3): Promise<ChatSource[]> {
  try {
    const result = await queryRAG(question, topK);
    if (result.sources && result.sources.length > 0) {
      return result.sources;
    }
  } catch (error) {
    console.warn("[RAG] RAG query failed:", error);
  }

  console.warn("[RAG] No results from RAG, returning empty");
  return [];
}

type ChunkWithText = ChatSource & { text: string };

async function generateAnswer(
  question: string,
  chunks: ChunkWithText[]
): Promise<{ answer: string; sources: ChatSource[] }> {
  const result = await queryRAG(question, 3);
  return { 
    answer: result.answer, 
    sources: result.sources 
  };
}

// ── App Router ──

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    register: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const existingUser = await getUserByEmail(input.email);
        if (existingUser) {
          throw new Error("User with this email already exists");
        }

        const passwordHash = await bcrypt.hash(input.password, 10);
        const newUser = await createUser(input.email, passwordHash, input.name);
        console.log("[Auth] User registered:", newUser.email);

        const userName = (newUser.name ?? "") as string;
        const userEmail = (newUser.email ?? "") as string;
        const sessionToken = await sdk.createSessionToken(userEmail, { name: userName });
        
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: 365 * 24 * 60 * 60 * 1000 });

        return {
          success: true,
          message: "User registered successfully",
          user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
          },
        };
      }),
    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getUserByEmail(input.email);
        if (!user || !user.passwordHash) {
          throw new Error("Invalid email or password");
        }

        const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
        if (!isPasswordValid) {
          throw new Error("Invalid email or password");
        }

        const userName = (user.name ?? "") as string;
        const userEmail = (user.email ?? "") as string;
        const sessionToken = await sdk.createSessionToken(userEmail, { name: userName });
        
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: 365 * 24 * 60 * 60 * 1000 });

        return {
          success: true,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          },
        };
      }),
  }),

  chat: router({
    history: protectedProcedure.query(async ({ ctx }) => {
      const messages = await getChatHistory(ctx.user.id);
      return messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        sources: (m.sources as ChatSource[] | null) ?? [],
        createdAt: m.createdAt,
      }));
    }),

    clear: protectedProcedure.mutation(async ({ ctx }) => {
      await clearChatHistory(ctx.user.id);
      return { success: true };
    }),

    ask: protectedProcedure
      .input(z.object({ question: z.string().min(1).max(2000) }))
      .mutation(async ({ ctx, input }) => {
        await saveChatMessage({
          userId: ctx.user.id,
          role: "user",
          content: input.question,
          sources: null,
        });

        const chunks = await retrieveChunks(input.question, 3);
        const { answer, sources } = await generateAnswer(input.question, chunks as ChunkWithText[]);

        await saveChatMessage({
          userId: ctx.user.id,
          role: "assistant",
          content: answer,
          sources,
        });

        return { answer, sources };
      }),
  }),
});

export type AppRouter = typeof appRouter;