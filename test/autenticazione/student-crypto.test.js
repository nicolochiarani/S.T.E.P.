import { signRegistrationToken, verifyRegistrationToken } from "../../src/utils/crypto.js";

describe("[UNIT] US-01 Crypto & Registration Token Utils", () => {
  test("signRegistrationToken and verifyRegistrationToken generate and verify registration token correctly", () => {
    const payload = {
      email: "mario.rossi@itismarconi.edu",
      name: "Mario",
      surname: "Rossi",
      schoolId: "60c72b2f9b1d8b2d88f34e5a",
      schoolName: "ITIS Marconi",
    };

    const token = signRegistrationToken(payload);
    expect(token).toBeDefined();
    expect(typeof token).toBe("string");

    const decoded = verifyRegistrationToken(token);
    expect(decoded).toBeDefined();
    expect(decoded.email).toBe(payload.email);
    expect(decoded.name).toBe(payload.name);
    expect(decoded.surname).toBe(payload.surname);
    expect(decoded.schoolId).toBe(payload.schoolId);
    expect(decoded.schoolName).toBe(payload.schoolName);
    expect(decoded.type).toBe("registration");
  });

  test("verifyRegistrationToken returns null for invalid or tampered token", () => {
    const invalidToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature";
    const decoded = verifyRegistrationToken(invalidToken);
    expect(decoded).toBeNull();
  });
});
