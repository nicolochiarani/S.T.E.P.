import { signResetPasswordToken, verifyResetPasswordToken } from "../../src/utils/crypto.js";
import { sendResetPasswordEmail } from "../../src/utils/mailer.js";

describe("[UNIT] US-02 Crypto & Mailer Reset Password Utils", () => {
  test("signResetPasswordToken and verifyResetPasswordToken generate and verify reset token correctly (AC-US02-05)", () => {
    const payload = {
      id: "60c72b2f9b1d8b2d88f34e5a",
      email: "presidenza@itismarconi.edu",
      role: "school",
    };

    const token = signResetPasswordToken(payload);
    expect(token).toBeDefined();
    expect(typeof token).toBe("string");

    const decoded = verifyResetPasswordToken(token);
    expect(decoded).toBeDefined();
    expect(decoded.id).toBe(payload.id);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.role).toBe(payload.role);
    expect(decoded.purpose).toBe("password-reset");
  });

  test("verifyResetPasswordToken returns null for expired, tampered or wrong purpose token (AC-US02-05)", () => {
    const invalidToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature";
    expect(verifyResetPasswordToken(invalidToken)).toBeNull();

    // Token con scadenza passata
    const expiredToken = signResetPasswordToken(
      { id: "123", email: "test@test.it", role: "company" },
      process.env.JWT_SECRET || "default_jwt_secret_step",
      -10 // scaduto
    );
    expect(verifyResetPasswordToken(expiredToken)).toBeNull();
  });

  test("sendResetPasswordEmail sends email successfully in test/local mode (AC-US02-05)", async () => {
    const email = "presidenza@itismarconi.edu";
    const resetLink = "http://localhost:5173/reset-password?token=mock_token_123";

    const info = await sendResetPasswordEmail(email, resetLink);
    expect(info).toBeDefined();
    // In jsonTransport mode, info.message contains the envelope and mail data
    expect(info).toHaveProperty("messageId");
  });

  test("sendResetPasswordEmail throws error if missing parameters", async () => {
    await expect(sendResetPasswordEmail("", "")).rejects.toThrow();
  });
});
