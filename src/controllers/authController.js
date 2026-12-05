import { verifyPassword, hashPassword, signToken, signResetPasswordToken, verifyResetPasswordToken } from "../utils/crypto.js";
import { verifyGoogleTokenService } from "./studentController.js";
import { School } from "../models/school.js";
import { Company } from "../models/company.js";
import { Student } from "../models/student.js";
import { sendResetPasswordEmail } from "../utils/mailer.js";

// Helper validazione email
function isValidEmail(email) {
  if (!email || typeof email !== "string") return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

// 1. POST /api/v1/auth/login
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email e password sono obbligatori" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Formato email non valido" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Cerca prima in School, poi in Company
    let user = await School.findOne({ email: normalizedEmail });
    if (!user) {
      user = await Company.findOne({ email: normalizedEmail });
    }

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: "Credenziali non valide o account non trovato" });
    }

    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Credenziali non valide o account non trovato" });
    }

    const tokenPayload = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const token = signToken(tokenPayload);

    // Prepara i dati utente essenziali senza passwordHash
    const userObj = user.toObject();
    delete userObj.passwordHash;
    delete userObj.__v;
    delete userObj.createdAt;
    delete userObj.updatedAt;

    // Normalizza _id in id per coerenza con openapi3.yaml
    const formattedUser = {
      id: userObj._id.toString(),
      email: userObj.email,
      name: userObj.name,
      role: userObj.role,
      vatNumber: userObj.vatNumber,
      schoolType: userObj.schoolType,
      domain: userObj.domain,
      profilePicture: userObj.profilePicture,
      description: userObj.description,
    };

    return res.status(200).json({
      message: "Login effettuato con successo",
      token,
      user: formattedUser,
    });
  } catch (error) {
    console.error("Errore durante il login:", error);
    return res.status(500).json({ error: error.message || "Errore interno del server" });
  }
}

// 2. POST /api/v1/auth/google-login
export async function googleLogin(req, res) {
  try {
    const { idToken, credential } = req.body;
    const tokenToVerify = credential || idToken;

    if (!tokenToVerify) {
      return res.status(400).json({ error: "Token Google mancante" });
    }

    let googleData;
    try {
      googleData = await verifyGoogleTokenService(tokenToVerify);
    } catch (err) {
      const status = err.status || 401;
      return res.status(status).json({ error: err.message || "Token Google non valido o scaduto" });
    }

    const email = googleData.email.trim().toLowerCase();

    // Cerca studente registrato
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(404).json({ error: "Studente non ancora registrato nel sistema" });
    }

    const tokenPayload = {
      id: student._id.toString(),
      email: student.email,
      role: student.role,
    };

    const token = signToken(tokenPayload);

    const studentObj = student.toObject();
    delete studentObj.__v;
    delete studentObj.createdAt;
    delete studentObj.updatedAt;

    const formattedStudent = {
      id: studentObj._id.toString(),
      email: studentObj.email,
      name: studentObj.name,
      surname: studentObj.surname,
      birthDate: studentObj.birthDate,
      degreeCourse: studentObj.degreeCourse,
      targetLevel: studentObj.targetLevel,
      schoolId: studentObj.schoolId.toString(),
      role: studentObj.role,
      profilePicture: studentObj.profilePicture,
      description: studentObj.description,
    };

    return res.status(200).json({
      message: "Login Google effettuato con successo",
      token,
      user: formattedStudent,
    });
  } catch (error) {
    console.error("Errore durante il login Google:", error);
    const status = error.status || 500;
    return res.status(status).json({ error: error.message || "Errore interno del server" });
  }
}

// 3. POST /api/v1/auth/forgot-password
export async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email obbligatoria" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Formato email non valido" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Cerca in School o Company
    let user = await School.findOne({ email: normalizedEmail });
    if (!user) {
      user = await Company.findOne({ email: normalizedEmail });
    }

    if (!user) {
      return res.status(404).json({ error: "Nessun account registrato trovato con questa email" });
    }

    const resetToken = signResetPasswordToken({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    }, process.env.JWT_SECRET || "default_jwt_secret_step", 900); // 15 minuti

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetLink = `${frontendUrl}/reset-password?token=${resetToken}&email=${encodeURIComponent(user.email)}`;

    try {
      await sendResetPasswordEmail(user.email, resetLink);
    } catch (mailErr) {
      console.error("Errore invio email di reset password:", mailErr);
    }

    return res.status(200).json({
      message: "Link di recupero generato con successo",
      resetToken,
      email: user.email,
    });
  } catch (error) {
    console.error("Errore durante forgotPassword:", error);
    return res.status(500).json({ error: error.message || "Errore interno del server" });
  }
}

// 4. POST /api/v1/auth/reset-password
export async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: "Token e nuova password sono obbligatori" });
    }

    if (typeof newPassword !== "string" || newPassword.length < 6) {
      return res.status(400).json({ error: "La nuova password deve contenere almeno 6 caratteri" });
    }

    const decoded = verifyResetPasswordToken(token);
    if (!decoded || !decoded.id || !decoded.role) {
      return res.status(400).json({ error: "Token non valido o scaduto" });
    }

    let user = null;
    if (decoded.role === "school") {
      user = await School.findById(decoded.id);
    } else if (decoded.role === "company") {
      user = await Company.findById(decoded.id);
    }

    if (!user) {
      return res.status(400).json({ error: "Account non trovato o token non valido" });
    }

    const newPasswordHash = await hashPassword(newPassword);
    user.passwordHash = newPasswordHash;
    await user.save();

    return res.status(200).json({
      message: "Password aggiornata con successo",
    });
  } catch (error) {
    console.error("Errore durante resetPassword:", error);
    return res.status(400).json({ error: error.message || "Token non valido o scaduto" });
  }
}
