import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

type CookieCall = {
  name: string;
  value: string;
  options: Record<string, unknown>;
};

function createPublicContext(): { ctx: TrpcContext; setCookies: CookieCall[] } {
  const setCookies: CookieCall[] = [];

  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      hostname: "localhost",
      headers: {},
    } as TrpcContext["req"],
    res: {
      cookie: (name: string, value: string, options: Record<string, unknown>) => {
        setCookies.push({ name, value, options });
      },
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx, setCookies };
}

describe("auth.register and auth.login", () => {
  const testPassword = "testPassword123";
  const testName = "Test User";

  const getTestEmail = () => `test-${Date.now()}-${Math.random()}@example.com`;

  it("registers a new user and creates a session", async () => {
    const testEmail = getTestEmail();
    const { ctx, setCookies } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // Register
    const registerResult = await caller.auth.register({
      email: testEmail,
      password: testPassword,
      name: testName,
    });

    expect(registerResult.success).toBe(true);
    expect(registerResult.user).toBeDefined();
    expect(registerResult.user?.email).toBe(testEmail);
    expect(registerResult.user?.name).toBe(testName);
    expect(registerResult.user?.role).toBe("user");

    // Check that session cookie was set
    expect(setCookies).toHaveLength(1);
    expect(setCookies[0]?.name).toBe(COOKIE_NAME);
    expect(setCookies[0]?.value).toBeTruthy();
    expect(setCookies[0]?.options).toMatchObject({
      httpOnly: true,
      path: "/",
      sameSite: "lax", // localhost uses lax
      secure: false, // localhost doesn't need secure
    });
  });

  it("logs in an existing user and creates a session", async () => {
    const testEmail = getTestEmail();
    const { ctx: registerCtx } = createPublicContext();
    const registerCaller = appRouter.createCaller(registerCtx);

    // First register
    await registerCaller.auth.register({
      email: testEmail,
      password: testPassword,
      name: testName,
    });

    // Then login
    const { ctx: loginCtx, setCookies: loginCookies } = createPublicContext();
    const loginCaller = appRouter.createCaller(loginCtx);

    const loginResult = await loginCaller.auth.login({
      email: testEmail,
      password: testPassword,
    });

    expect(loginResult.success).toBe(true);
    expect(loginResult.user).toBeDefined();
    expect(loginResult.user?.email).toBe(testEmail);
    expect(loginResult.user?.name).toBe(testName);

    // Check that session cookie was set
    expect(loginCookies).toHaveLength(1);
    expect(loginCookies[0]?.name).toBe(COOKIE_NAME);
    expect(loginCookies[0]?.value).toBeTruthy();
  });

  it("rejects registration with duplicate email", async () => {
    const testEmail = getTestEmail();
    const { ctx: registerCtx } = createPublicContext();
    const registerCaller = appRouter.createCaller(registerCtx);

    // Register first user
    await registerCaller.auth.register({
      email: testEmail,
      password: testPassword,
      name: testName,
    });

    // Try to register again with same email
    const { ctx: registerCtx2 } = createPublicContext();
    const registerCaller2 = appRouter.createCaller(registerCtx2);

    try {
      await registerCaller2.auth.register({
        email: testEmail,
        password: "anotherPassword",
        name: "Another User",
      });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect(error).toBeDefined();
      expect((error as Error).message).toContain("already exists");
    }
  });

  it("rejects login with invalid password", async () => {
    const testEmail = getTestEmail();
    const { ctx: registerCtx } = createPublicContext();
    const registerCaller = appRouter.createCaller(registerCtx);

    // Register user
    await registerCaller.auth.register({
      email: testEmail,
      password: testPassword,
      name: testName,
    });

    // Try to login with wrong password
    const { ctx: loginCtx } = createPublicContext();
    const loginCaller = appRouter.createCaller(loginCtx);

    try {
      await loginCaller.auth.login({
        email: testEmail,
        password: "wrongPassword",
      });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect(error).toBeDefined();
      expect((error as Error).message).toContain("Invalid email or password");
    }
  });
});
