import { verifyVatService } from "../utils/vat.js";
import { hashPassword, normalizeDomain, signToken } from "../utils/crypto.js";
import { School } from "../models/school.js";
import { Company } from "../models/company.js";

export async function verifyVat(req, res) {
  try {
    const { vatNumber } = req.body;
    const result = await verifyVatService(vatNumber);
    const cleanVat = result.vatNumber;

    // Controlla se la Partita IVA è già registrata sia nel DB delle scuole che in quello delle aziende
    const existingSchool = await School.findOne({ vatNumber: cleanVat });
    const existingCompany = await Company.findOne({ vatNumber: cleanVat });

    if (existingSchool || existingCompany) {
      return res.status(409).json({ error: "Partita IVA già registrata nel sistema" });
    }

    return res.status(200).json({
      valid: result.valid,
      message: result.message || "Partita IVA valida e appartenente a una scuola",
      name: result.name,
      schoolType: result.schoolType,
    });
  } catch (error) {
    const status = error.status || 400;
    return res.status(status).json({ error: error.message || "Errore durante la verifica della Partita IVA" });
  }
}

export async function registerSchool(req, res) {
  try {
    const { vatNumber, name, schoolType, domain, email, password, profilePicture, description } = req.body;

    if (!vatNumber || !name || !schoolType || !domain || !email || !password) {
      return res.status(400).json({ error: "Campi obbligatori mancanti" });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ error: "La password deve contenere almeno 6 caratteri" });
    }

    if (!["superiore", "università"].includes(schoolType)) {
      return res.status(400).json({ error: "Tipo di scuola non valido" });
    }

    const cleanVat = String(vatNumber).trim().replace(/^it/i, "");
    const normalizedDomain = normalizeDomain(domain);
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedDomain) {
      return res.status(400).json({ error: "Dominio istituzionale non valido" });
    }

    // Verifica validità P.IVA prima di procedere con la registrazione
    let vatResult;
    try {
      vatResult = await verifyVatService(cleanVat);
    } catch (err) {
      const status = err.status || 400;
      return res.status(status).json({ error: err.message || "Partita IVA non valida o non trovata" });
    }

    // Verifica se esiste già un record con la stessa P.IVA, email o dominio sia in School che in Company
    const existingSchool = await School.findOne({
      $or: [
        { vatNumber: vatResult.vatNumber },
        { email: normalizedEmail },
        { domain: normalizedDomain },
      ],
    });

    const existingCompany = await Company.findOne({
      $or: [
        { vatNumber: vatResult.vatNumber },
        { email: normalizedEmail },
      ],
    });

    if (existingSchool || existingCompany) {
      return res.status(409).json({ error: "Email, Partita IVA o dominio istituzionale già registrati nel sistema" });
    }

    const passwordHash = await hashPassword(password);

    const newSchool = new School({
      vatNumber: vatResult.vatNumber,
      name: name.name || name.trim(),
      schoolType,
      domain: normalizedDomain,
      email: normalizedEmail,
      passwordHash,
      role: "school",
      profilePicture: profilePicture ? profilePicture.trim() : undefined,
      description: description ? description.trim() : undefined,
    });

    await newSchool.save();

    const schoolObj = newSchool.toObject();
    delete schoolObj.passwordHash;
    delete schoolObj.__v;
    schoolObj.id = schoolObj._id.toString();
    delete schoolObj._id;

    const token = signToken({
      id: schoolObj.id,
      email: schoolObj.email,
      role: schoolObj.role,
    });

    return res.status(201).json({
      message: "Scuola registrata con successo",
      school: schoolObj,
      token,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Email, Partita IVA o dominio istituzionale già registrati nel sistema" });
    }
    return res.status(400).json({ error: error.message || "Errore durante la registrazione della scuola" });
  }
}
