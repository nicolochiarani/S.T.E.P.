import { verifyToken } from "../utils/crypto.js";

export function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader || typeof authHeader !== "string") {
    return res.status(401).json({ error: "Token JWT mancante o non valido" });
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ error: "Token JWT mancante o non valido" });
  }

  const token = parts[1];
  if (!token) {
    return res.status(401).json({ error: "Token JWT mancante o non valido" });
  }

  const decoded = verifyToken(token);
  if (!decoded || !decoded.id || !decoded.role || decoded.purpose === "password-reset") {
    return res.status(401).json({ error: "Token JWT mancante o non valido" });
  }

  // Assegna il payload decodificato a req.user (garantendo id e userId per retrocompatibilità)
  req.user = {
    id: decoded.id,
    userId: decoded.id,
    email: decoded.email,
    role: decoded.role,
  };

  next();
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      const roleDisplay = role.charAt(0).toUpperCase() + role.slice(1);
      return res.status(403).json({ error: `Utente autenticato con ruolo diverso da ${roleDisplay}` });
    }
    next();
  };
}
