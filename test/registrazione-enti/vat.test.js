import { validateVatSyntax, verifyVatService } from "../../src/utils/vat.js";

describe("VAT Utils & VIES Service", () => {
  test("validateVatSyntax handles missing or invalid vatNumber", () => {
    expect(validateVatSyntax(null).valid).toBe(false);
    expect(validateVatSyntax("123").valid).toBe(false);
    expect(validateVatSyntax("1234567890A").valid).toBe(false);
  });

  test("validateVatSyntax validates correct Italian VAT check digit", () => {
    const res = validateVatSyntax("IT02438750586");
    expect(res.valid).toBe(true);
    expect(res.cleanVat).toBe("02438750586");
  });

  test("validateVatSyntax fails on incorrect check digit", () => {
    const res = validateVatSyntax("02438750580");
    expect(res.valid).toBe(false);
  });

  test("verifyVatService succeeds on valid VIES response and detects schoolType (università vs superiore)", async () => {
    const mockFetch = async () => ({
      ok: true,
      json: async () => ({
        isValid: true,
        name: "UNIVERSITA DEGLI STUDI DI ROMA",
        address: "PIZZALE ALDO MORO 5",
      }),
    });

    const result = await verifyVatService("02438750586", mockFetch);
    expect(result.valid).toBe(true);
    expect(result.schoolType).toBe("università");
    expect(result.name).toContain("UNIVERSITA");
  });

  test("verifyVatService detects superiore schoolType", async () => {
    const mockFetch = async () => ({
      ok: true,
      json: async () => ({
        isValid: true,
        name: "ITIS G. MARCONI",
        address: "VIA ROMA 1",
      }),
    });

    const result = await verifyVatService("02438750586", mockFetch);
    expect(result.valid).toBe(true);
    expect(result.schoolType).toBe("superiore");
  });

  test("verifyVatService handles VIES isValid === false as 404", async () => {
    const mockFetch = async () => ({
      ok: true,
      json: async () => ({
        isValid: false,
      }),
    });

    await expect(verifyVatService("02438750586", mockFetch)).rejects.toMatchObject({
      status: 404,
    });
  });

  test("verifyVatService handles network/fetch errors", async () => {
    const mockFetch = async () => {
      throw new Error("Network error");
    };

    await expect(verifyVatService("02438750586", mockFetch)).rejects.toMatchObject({
      status: 400,
    });
  });
});
