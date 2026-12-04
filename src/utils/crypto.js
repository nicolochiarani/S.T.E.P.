import crypto from "node:crypto";
import jwt from "jsonwebtoken";

// 1. Hashing e verifica password con node:crypto (scrypt)
export async function hashPassword(password) {
  if (!password || typeof password !== "string") {
    throw new Error("Password non valida per l'hashing");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      resolve(`${salt}:${derivedKey.toString("hex")}`);
    });
  });
}

export async function verifyPassword(password, storedHash) {
  if (!password || !storedHash || typeof password !== "string" || typeof storedHash !== "string") {
    return false;
  }
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) {
    return false;
  }
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      const keyBuffer = Buffer.from(key, "hex");
      if (keyBuffer.length !== derivedKey.length) {
        return resolve(false);
      }
      const match = crypto.timingSafeEqual(keyBuffer, derivedKey);
      resolve(match);
    });
  });
}

// 2. Normalizzazione del dominio istituzionale
export function normalizeDomain(inputDomain) {
  if (!inputDomain || typeof inputDomain !== "string") {
    return "";
  }
  let domain = inputDomain.trim().toLowerCase();

  // Rimuovi eventuali prefissi protocollo o mailto:
  domain = domain.replace(/^(https?:\/\/)?(www\.)?/, "");
  domain = domain.replace(/^mailto:/, "");

  // Se contiene '@', estrai la parte dopo la chiocciola (es. user@itismarconi.edu -> itismarconi.edu)
  if (domain.includes("@")) {
    const parts = domain.split("@");
    domain = parts[parts.length - 1];
  }

  // Rimuovi slash finali o percorsi residui
  domain = domain.split("/")[0];

  // Rimuovi eventuali chiocciole residue o spazi
  domain = domain.replace(/^@+/, "").trim();

  return domain;
}

// 3. Generazione e verifica token JWT di sessione e token temporanei
export function signToken(payload, secret = process.env.JWT_SECRET || "default_jwt_secret_step", expiresIn = "7d") {
  const jwtSecret = secret || process.env.JWT_SECRET || "default_jwt_secret_step";
  const tokenPayload = {
    id: payload.id,
    email: payload.email,
    role: payload.role || "company",
  };
  return jwt.sign(tokenPayload, jwtSecret, { expiresIn });
}

export function verifyToken(token) {
  const secret = process.env.JWT_SECRET || "default_jwt_secret_step";
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    return null;
  }
}

export function signRegistrationToken(payload, secret = process.env.JWT_SECRET || "default_jwt_secret_step", expiresIn = "15m") {
  const jwtSecret = secret || process.env.JWT_SECRET || "default_jwt_secret_step";
  const tokenPayload = {
    email: payload.email,
    name: payload.name,
    surname: payload.surname,
    schoolId: payload.schoolId,
    schoolName: payload.schoolName,
    type: "registration",
  };
  return jwt.sign(tokenPayload, jwtSecret, { expiresIn });
}

export function verifyRegistrationToken(token) {
  const secret = process.env.JWT_SECRET || "default_jwt_secret_step";
  try {
    const decoded = jwt.verify(token, secret);
    if (!decoded || decoded.type !== "registration") {
      return null;
    }
    return decoded;
  } catch (error) {
    return null;
  }
}

// 4. Token di reset password temporanei firmati (US-02)
export function signResetPasswordToken(payload, secret = process.env.JWT_SECRET || "default_jwt_secret_step", expiresInSeconds = 900) {
  const jwtSecret = secret || process.env.JWT_SECRET || "default_jwt_secret_step";
  const tokenPayload = {
    id: payload.id,
    email: payload.email,
    role: payload.role,
    purpose: "password-reset",
  };
  // expiresInSeconds o stringa (es. '15m')
  const expiresIn = typeof expiresInSeconds === "number" ? `${Math.floor(expiresInSeconds / 60)}m` : expiresInSeconds;
  return jwt.sign(tokenPayload, jwtSecret, { expiresIn });
}

export function verifyResetPasswordToken(token, secret = process.env.JWT_SECRET || "default_jwt_secret_step") {
  const jwtSecret = secret || process.env.JWT_SECRET || "default_jwt_secret_step";
  try {
    const decoded = jwt.verify(token, jwtSecret);
    if (!decoded || decoded.purpose !== "password-reset") {
      return null;
    }
    return decoded;
  } catch (error) {
    return null;
  }
}
