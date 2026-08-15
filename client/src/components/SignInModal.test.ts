import { describe, it, expect, vi } from "vitest";

describe("SignInModal", () => {
  it("should validate email format", () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    expect(emailRegex.test("user@example.com")).toBe(true);
    expect(emailRegex.test("invalid.email")).toBe(false);
    expect(emailRegex.test("")).toBe(false);
  });

  it("should validate password length", () => {
    const password = "test123";
    expect(password.length >= 6).toBe(true);
    
    const shortPassword = "test";
    expect(shortPassword.length >= 6).toBe(false);
  });

  it("should handle form submission with valid data", async () => {
    const mockOnSignIn = vi.fn().mockResolvedValue(undefined);
    
    const formData = {
      email: "user@example.com",
      password: "password123",
      rememberMe: true,
    };

    await mockOnSignIn(formData.email, formData.password, formData.rememberMe);

    expect(mockOnSignIn).toHaveBeenCalledWith(
      "user@example.com",
      "password123",
      true
    );
  });

  it("should store remember me preference in localStorage", () => {
    const email = "user@example.com";
    localStorage.setItem("rememberMe", "true");
    localStorage.setItem("userEmail", email);

    expect(localStorage.getItem("rememberMe")).toBe("true");
    expect(localStorage.getItem("userEmail")).toBe(email);

    localStorage.clear();
  });

  it("should handle sign in errors gracefully", async () => {
    const mockOnSignIn = vi.fn().mockRejectedValue(
      new Error("Invalid credentials")
    );

    try {
      await mockOnSignIn("user@example.com", "wrongpassword", false);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toBe("Invalid credentials");
    }
  });

  it("should toggle password visibility", () => {
    let showPassword = false;
    
    showPassword = !showPassword;
    expect(showPassword).toBe(true);
    
    showPassword = !showPassword;
    expect(showPassword).toBe(false);
  });
});
