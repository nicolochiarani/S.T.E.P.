import { hashPassword, verifyPassword, normalizeDomain, signToken, verifyToken } from "../../src/utils/crypto.js";

describe("Crypto & Normalization Utils", () => {
  test("hashPassword and verifyPassword work correctly", async () => {
    const password = "PasswordSicura123!";
    const hash = await hashPassword(password);
    expect(hash).toBeDefined();
    expect(hash).not.toBe(password);

    const match = await verifyPassword(password, hash);
    expect(match).toBe(true);

    const wrongMatch = await verifyPassword("WrongPassword", hash);
    expect(wrongMatch).toBe(false);

    const invalidHashMatch = await verifyPassword(password, "invalidhash");
    expect(invalidHashMatch).toBe(false);
  });

  test("normalizeDomain handles various formats (domain, email, URL, spaces)", () => {
    expect(normalizeDomain("  ItisMarconi.Edu  ")).toBe("itismarconi.edu");
    expect(normalizeDomain("presidenza@itismarconi.edu")).toBe("itismarconi.edu");
    expect(normalizeDomain("https://www.itismarconi.edu/path")).toBe("itismarconi.edu");
    expect(normalizeDomain("mailto:test@itismarconi.edu")).toBe("itismarconi.edu");
    expect(normalizeDomain("")).toBe("");
  });

  test("signToken and verifyToken generate and verify JWT payload correctly", () => {
    const payload = { id: "12345", email: "test@school.edu", role: "school" };
    const token = signToken(payload);
    expect(token).toBeDefined();

    const decoded = verifyToken(token);
    expect(decoded).toBeDefined();
    expect(decoded.id).toBe(payload.id);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.role).toBe(payload.role);
  });
});
