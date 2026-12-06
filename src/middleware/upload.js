import multer from "multer";

const ALLOWED_COVER_MIMES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_ATTACHMENT_MIMES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const MAX_COVER_SIZE = 2 * 1024 * 1024; // 2MB
const MAX_ATTACHMENT_SIZE = 3 * 1024 * 1024; // 3MB

const upload = multer({
  storage: multer.memoryStorage(),
}).fields([
  { name: "coverImage", maxCount: 1 },
  { name: "attachments", maxCount: 3 },
]);

export function parseInternshipMedia(req, res, next) {
  upload(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        error: "Errore nel caricamento dei file o numero massimo di file superato",
      });
    }

    if (req.files) {
      // 1. Validazione coverImage
      if (req.files.coverImage && req.files.coverImage.length > 0) {
        const cover = req.files.coverImage[0];
        if (!ALLOWED_COVER_MIMES.includes(cover.mimetype)) {
          return res.status(400).json({
            error: "Formato immagine di copertina non valido. Formati supportati: JPG, PNG, WEBP",
          });
        }
        if (cover.size > MAX_COVER_SIZE) {
          return res.status(400).json({
            error: "L'immagine di copertina supera il limite massimo di 2 MB",
          });
        }
      }

      // 2. Validazione attachments
      if (req.files.attachments && req.files.attachments.length > 0) {
        if (req.files.attachments.length > 3) {
          return res.status(400).json({
            error: "Il numero massimo di allegati consentiti è 3",
          });
        }

        for (const attachment of req.files.attachments) {
          if (!ALLOWED_ATTACHMENT_MIMES.includes(attachment.mimetype)) {
            return res.status(400).json({
              error: `Formato allegato '${attachment.originalname}' non valido. Formati supportati: PDF, DOC, DOCX`,
            });
          }
          if (attachment.size > MAX_ATTACHMENT_SIZE) {
            return res.status(400).json({
              error: `L'allegato '${attachment.originalname}' supera il limite massimo di 3 MB`,
            });
          }
        }
      }
    }

    next();
  });
}
