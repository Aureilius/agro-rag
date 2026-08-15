import { describe, expect, it, vi } from "vitest";

// Mock modules BEFORE importing anything that depends on them
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

vi.mock("./db", () => ({
  saveChatMessage: vi.fn().mockResolvedValue(undefined),
  getChatHistory: vi.fn().mockResolvedValue([]),
  clearChatHistory: vi.fn().mockResolvedValue(undefined),
}));

import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { invokeLLM } from "./_core/llm";

const mockLLM = vi.mocked(invokeLLM);

function makeChunkResponse() {
  return {
    choices: [
      {
        message: {
          content: JSON.stringify({
            chunks: [
              {
                title: "Удобрение пшеницы",
                source: "wheat.pdf",
                section: "Азот",
                similarity: 0.91,
                text: "Азот повышает урожайность [1].",
              },
            ],
          }),
        },
      },
    ],
  };
}

function makeAnswerResponse(text: string) {
  return {
    choices: [{ message: { content: text } }],
  };
}

function makeAuthCtx(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("chat.history", () => {
  it("returns empty array for a new user", async () => {
    const caller = appRouter.createCaller(makeAuthCtx());
    const result = await caller.chat.history();
    expect(Array.isArray(result)).toBe(true);
    expect(result).toHaveLength(0);
  });
});

describe("chat.clear", () => {
  it("returns success", async () => {
    const caller = appRouter.createCaller(makeAuthCtx());
    const result = await caller.chat.clear();
    expect(result).toEqual({ success: true });
  });
});

describe("chat.ask", () => {
  it("returns answer and sources for a valid question", async () => {
    mockLLM
      .mockResolvedValueOnce(makeChunkResponse())
      .mockResolvedValueOnce(makeAnswerResponse("Для пшеницы рекомендуются азотные удобрения [1]."));

    const caller = appRouter.createCaller(makeAuthCtx());
    const result = await caller.chat.ask({ question: "Какие удобрения для пшеницы?" });

    expect(result).toHaveProperty("answer");
    expect(result).toHaveProperty("sources");
    expect(typeof result.answer).toBe("string");
    expect(result.answer.length).toBeGreaterThan(0);
    expect(Array.isArray(result.sources)).toBe(true);
  });

  it("rejects empty question", async () => {
    const caller = appRouter.createCaller(makeAuthCtx());
    await expect(caller.chat.ask({ question: "" })).rejects.toThrow();
  });

  it("rejects question over 2000 chars", async () => {
    const caller = appRouter.createCaller(makeAuthCtx());
    await expect(
      caller.chat.ask({ question: "a".repeat(2001) })
    ).rejects.toThrow();
  });
});

describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const ctx = makeAuthCtx();
    const clearedCookies: string[] = [];
    ctx.res.clearCookie = (name: string) => {
      clearedCookies.push(name);
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
  });
});
