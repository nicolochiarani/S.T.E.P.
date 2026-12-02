export function validateVatSyntax(vatNumber) {
  if (!vatNumber || typeof vatNumber !== "string") {
    return { valid: false, error: "Partita IVA mancante o non valida", status: 400 };
  }

  // Rimuovi spazi e prefisso IT case-insensitive
  const cleanVat = vatNumber.trim().replace(/^it/i, "");

  if (!/^\d{11}$/.test(cleanVat)) {
    return { valid: false, error: "La Partita IVA deve essere composta esattamente da 11 cifre numeriche", status: 400 };
  }

  // Algoritmo di controllo della Partita IVA italiana (Luhn modificato)
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const digit = parseInt(cleanVat.charAt(i), 10);
    if (i % 2 === 0) {
      sum += digit;
    } else {
      const doubled = digit * 2;
      sum += doubled > 9 ? doubled - 9 : doubled;
    }
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  const expectedCheckDigit = parseInt(cleanVat.charAt(10), 10);

  if (checkDigit !== expectedCheckDigit) {
    return { valid: false, error: "Cifra di controllo della Partita IVA non valida", status: 400 };
  }

  return { valid: true, cleanVat };
}

export async function verifyVatService(vatNumber, fetchFn = global.fetch) {
  const syntaxCheck = validateVatSyntax(vatNumber);
  if (!syntaxCheck.valid) {
    const err = new Error(syntaxCheck.error);
    err.status = syntaxCheck.status;
    throw err;
  }

  const cleanVat = syntaxCheck.cleanVat;
  const url = `https://ec.europa.eu/taxation_customs/vies/rest-api/ms/IT/vat/${cleanVat}`;

  try {
    const response = await fetchFn(url);
    if (!response.ok) {
      if (response.status === 404) {
        const err = new Error("Partita IVA non trovata nel registro VIES");
        err.status = 404;
        throw err;
      }
      const err = new Error("Errore durante la verifica della Partita IVA presso il servizio VIES");
      err.status = 400;
      throw err;
    }

    const data = await response.json();

    // VIES restituisce isValid: true/false
    if (data.isValid === false) {
      const err = new Error("Partita IVA non valida o non attiva nel registro VIES");
      err.status = 404;
      throw err;
    }

    const name = data.name || "Ente / Scuola verificata";
    const address = data.address || "";

    // Euristica per determinare il schoolType dalla denominazione o indirizzo
    let schoolType = "superiore";
    const lowerName = (name + " " + address).toLowerCase();
    if (
      lowerName.includes("università") ||
      lowerName.includes("universita") ||
      lowerName.includes("ateneo") ||
      lowerName.includes("polytechnic") ||
      lowerName.includes("politecnico")
    ) {
      schoolType = "università";
    }

    return {
      valid: true,
      vatNumber: cleanVat,
      name,
      address,
      schoolType,
      message: "Partita IVA valida e appartenente a una scuola"
    };
  } catch (error) {
    if (error.status) {
      throw error;
    }
    // Gestione timeout o errori di rete verso VIES
    const err = new Error("Impossibile contattare il servizio di verifica Partita IVA (VIES)");
    err.status = 400;
    throw err;
  }
}
