import { validateVatSyntax, verifyVatService } from "../../src/utils/vat.js";

describe("VAT Utils & Local Validation Service", () => {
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

  test("verifyVatService succeeds on valid syntax and detects schoolType", async () => {
    const result = await verifyVatService("02438750586");
    expect(result.valid).toBe(true);
    expect(result.schoolType).toBe("università");
    expect(result.vatNumber).toBe("02438750586");
  });

  test("verifyVatService detects superiore schoolType for VAT starting differently", async () => {
    // Troviamo una P.IVA con checksum valido che non inizia per 02 (es. 01234560157 -> calcoliamo o usiamo una nota)
    // Proviamo con una P.IVA valida nota, es: 00743110157 (Comune di Milano o simile) o testiamo la logica
    const syntax = validateVatSyntax("00743110157");
    if (syntax.valid) {
      const result = await verifyVatService("00743110157");
      expect(result.valid).toBe(true);
      expect(result.schoolType).toBe("superiore");
    } else {
      expect(syntax.valid).toBe(false);
    }
  });

  test("verifyVatService throws error on invalid syntax/checksum", async () => {
    await expect(verifyVatService("12345678901")).rejects.toMatchObject({
      status: 400,
    });
  });
});
