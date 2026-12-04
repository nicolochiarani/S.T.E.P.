import { verifyVatService } from "../utils/vat.js";
import { hashPassword, signToken } from "../utils/crypto.js";
import { Company } from "../models/company.js";
import { School } from "../models/school.js";

export async function verifyVat(req, res) {
  try {
    const { vatNumber } = req.body;
    const result = await verifyVatService(vatNumber);

    const cleanVat = result.vatNumber;

    // Controlla se la Partita IVA è già registrata nel DB delle aziende o delle scuole
    const existingCompany = await Company.findOne({ vatNumber: cleanVat });
    const existingSchool = await School.findOne({ vatNumber: cleanVat });

    if (existingCompany || existingSchool) {
      return res.status(409).json({ error: "Partita IVA già registrata nel sistema" });
    }

    return res.status(200).json({
      valid: result.valid,
      message: result.message || "Partita IVA valida ed esistente",
    });
  } catch (error) {
    const status = error.status || 400;
    return res.status(status).json({ error: error.message || "Errore durante la verifica della Partita IVA" });
  }
}

export async function registerCompany(req, res) {
  try {
    const { vatNumber, name, email, password, profilePicture, description } = req.body;

    if (!vatNumber || !name || !email || !password) {
      return res.status(400).json({ error: "Campi obbligatori mancanti" });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ error: "La password deve contenere almeno 6 caratteri" });
    }

    const cleanVat = String(vatNumber).trim().replace(/^it/i, "");
    const normalizedEmail = email.trim().toLowerCase();

    // Verifica validità P.IVA prima di procedere con la registrazione
    let vatResult;
    try {
      vatResult = await verifyVatService(cleanVat);
    } catch (err) {
      const status = err.status || 400;
      return res.status(status).json({ error: err.message || "Partita IVA non valida o non trovata" });
    }

    // Verifica se esiste già un record con la stessa P.IVA o email sia in Company che in School
    const existingCompany = await Company.findOne({
      $or: [
        { vatNumber: vatResult.vatNumber },
        { email: normalizedEmail },
      ],
    });

    const existingSchool = await School.findOne({
      $or: [
        { vatNumber: vatResult.vatNumber },
        { email: normalizedEmail },
      ],
    });

    if (existingCompany || existingSchool) {
      return res.status(409).json({ error: "Email o Partita IVA già registrata nel sistema" });
    }

    const passwordHash = await hashPassword(password);

    const newCompany = new Company({
      vatNumber: vatResult.vatNumber,
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: "company",
      profilePicture: profilePicture ? profilePicture.trim() : undefined,
      description: description ? description.trim() : undefined,
    });

    await newCompany.save();

    const companyObj = newCompany.toObject();
    delete companyObj.passwordHash;
    delete companyObj.__v;
    companyObj.id = companyObj._id.toString();
    delete companyObj._id;

    const token = signToken({
      id: companyObj.id,
      email: companyObj.email,
      role: companyObj.role,
    });

    return res.status(201).json({
      message: "Azienda registrata con successo",
      company: companyObj,
      token,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Email o Partita IVA già registrata nel sistema" });
    }
    return res.status(400).json({ error: error.message || "Errore durante la registrazione dell'azienda" });
  }
}
