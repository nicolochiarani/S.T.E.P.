import PDFDocument from "pdfkit";

// Dizionari bilingue per il rendering dell'attestato (RNF3)
const i18n = {
  it: {
    platformTitle: "S.T.E.P. — Student Training & Experience Platform",
    platformSubtitle: "Piattaforma di Gestione Tirocini e Percorsi Formativi",
    certTitle: "ATTESTATO CUMULATIVO DEI TIROCINI SVOLTI",
    certSubtitle: "Certificazione delle competenze e dello storico delle esperienze formative",
    issueDate: "Data di emissione:",
    certId: "Identificativo certificato:",
    studentSection: "DATI DELLO STUDENTE",
    schoolSection: "ISTITUTO DI APPARTENENZA",
    fullName: "Nominativo:",
    email: "Email istituzionale:",
    birthDate: "Data di nascita:",
    degreeCourse: "Corso di studi:",
    targetLevel: "Livello target:",
    schoolName: "Denominazione:",
    schoolType: "Tipologia istituto:",
    domain: "Dominio accreditato:",
    summaryTitle: "RIEPILOGO PERCORSI FORMATIVI CON CONCLUSIONE REGISTRATA",
    totalCompleted: "Totale tirocini conclusi con successo:",
    experienceSection: "DETTAGLIO TIROCINI E SCHEDE DI VALUTAZIONE",
    hostCompany: "Azienda / Ente ospitante:",
    internshipTitle: "Titolo percorso / Ruolo:",
    sector: "Settore:",
    workMode: "Modalità di svolgimento:",
    period: "Periodo di svolgimento:",
    completedAt: "Data conclusione formale:",
    activities: "Attività e obiettivi formativi:",
    noActivities: "Descrizione delle attività non specificata.",
    evaluationTitle: "Scheda di Valutazione delle Competenze Acquisite",
    companyFeedback: "Feedback e note del tutor aziendale:",
    noFeedback: "Nessun feedback testuale inserito dall'azienda ospitante.",
    to: "al",
    footerValidity: "Attestato emesso telematicamente dalla Piattaforma S.T.E.P. — I dati attestati corrispondono ai registri informatici istituzionali immutabili.",
    pageLabel: "Pagina",
    ofLabel: "di",
    categories: {
      punctuality: "Puntualità e rispetto orari",
      reliability: "Affidabilità e precisione",
      technicalSkills: "Competenze tecniche e pratiche",
      autonomy: "Autonomia operativa",
      teamwork: "Lavoro in team e collaborazione",
      communication: "Comunicazione e relazionalità",
    },
    scores: {
      1: "1/4 (Insufficiente)",
      2: "2/4 (Sufficiente)",
      3: "3/4 (Buono)",
      4: "4/4 (Ottimo)",
    },
    levels: {
      diploma: "Diploma Superiore",
      triennale: "Laurea Triennale",
      magistrale: "Laurea Magistrale",
      ciclo_unico: "Laurea a Ciclo Unico",
      altro: "Altro percorso",
    },
    types: {
      superiore: "Istituto di Istruzione Superiore",
      università: "Università / Ateneo",
    },
    workModes: {
      onsite: "In presenza",
      remote: "Da remoto",
      hybrid: "Ibrido (presenza / remoto)",
    },
  },
  en: {
    platformTitle: "S.T.E.P. — Student Training & Experience Platform",
    platformSubtitle: "Platform for Curricular Internships and Training Programs",
    certTitle: "CUMULATIVE INTERNSHIP CERTIFICATE",
    certSubtitle: "Official certification of acquired skills and curricular internship record",
    issueDate: "Issue date:",
    certId: "Certificate ID:",
    studentSection: "STUDENT INFORMATION",
    schoolSection: "EDUCATIONAL INSTITUTION",
    fullName: "Full Name:",
    email: "Institutional Email:",
    birthDate: "Date of Birth:",
    degreeCourse: "Degree Course:",
    targetLevel: "Target Level:",
    schoolName: "Institution Name:",
    schoolType: "Institution Type:",
    domain: "Accredited Domain:",
    summaryTitle: "SUMMARY OF SUCCESSFULLY COMPLETED INTERNSHIPS",
    totalCompleted: "Total successfully completed internships:",
    experienceSection: "INTERNSHIP EXPERIENCES & SKILL EVALUATIONS",
    hostCompany: "Host Company / Entity:",
    internshipTitle: "Title / Role:",
    sector: "Sector:",
    workMode: "Work Mode:",
    period: "Internship Period:",
    completedAt: "Formal Completion Date:",
    activities: "Activities and Learning Outcomes:",
    noActivities: "Activity description not specified.",
    evaluationTitle: "Competency & Skill Evaluation Sheet",
    companyFeedback: "Tutor Feedback and Notes:",
    noFeedback: "No textual feedback provided by the host company.",
    to: "to",
    footerValidity: "Certificate issued electronically by S.T.E.P. Platform — Certified record matching institutional database registers.",
    pageLabel: "Page",
    ofLabel: "of",
    categories: {
      punctuality: "Punctuality & Schedule adherence",
      reliability: "Reliability & Accuracy",
      technicalSkills: "Technical & Practical skills",
      autonomy: "Working Autonomy",
      teamwork: "Teamwork & Collaboration",
      communication: "Communication & Interpersonal skills",
    },
    scores: {
      1: "1/4 (Poor)",
      2: "2/4 (Fair)",
      3: "3/4 (Good)",
      4: "4/4 (Excellent)",
    },
    levels: {
      diploma: "High School Diploma",
      triennale: "Bachelor's Degree",
      magistrale: "Master's Degree",
      ciclo_unico: "Single Cycle Degree",
      altro: "Other program",
    },
    types: {
      superiore: "Secondary School / High School",
      università: "University / Academic Institution",
    },
    workModes: {
      onsite: "On-site",
      remote: "Remote",
      hybrid: "Hybrid (onsite / remote)",
    },
  },
};

// Formattazione data conforme a lingua
function formatDate(dateValue, lang = "it") {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "—";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return lang === "en" ? `${year}-${month}-${day}` : `${day}/${month}/${year}`;
}

// Verifica spazio rimanente sulla pagina corrente per evitare spezzature sgradevoli
function ensureSpace(doc, neededHeight) {
  if (doc.y + neededHeight > 760) {
    doc.addPage();
    return true;
  }
  return false;
}

/**
 * Genera il documento PDF dell'attestato cumulativo dei tirocini.
 *
 * @param {Object} params
 * @param {Object} params.student - Dati dello studente (name, surname, email, birthDate, degreeCourse, targetLevel)
 * @param {Object} params.school - Dati della scuola/ateneo (name, schoolType, domain)
 * @param {Array} params.experiences - Lista delle esperienze/candidature completate
 * @param {string} [params.lang="it"] - Lingua di rendering ('it' | 'en')
 * @returns {Promise<Buffer>} Buffer del documento PDF generato in memoria
 */
export async function generateCertificatePdf({ student, school, experiences = [], lang = "it" }) {
  const t = i18n[lang] || i18n.it;

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4", // 595.28 x 841.89 pt
        margins: { top: 40, bottom: 50, left: 40, right: 40 },
        bufferPages: true,
        info: {
          Title: t.certTitle,
          Author: "S.T.E.P. Platform",
          Subject: `${t.certSubtitle} - ${student?.name || ""} ${student?.surname || ""}`.trim(),
          Keywords: "tirocinio, pcto, attestato, certificate, S.T.E.P.",
        },
      });

      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err) => reject(err));

      const pageWidth = 595.28;
      const contentWidth = pageWidth - 80; // 515.28 pt

      // Palette Colori
      const PRIMARY_TEAL = "#0f766e"; // Teal scuro professionale
      const ACCENT_TEAL = "#3b9aa2";  // Teal S.T.E.P.
      const TEXT_MAIN = "#1e293b";    // Slate 800
      const TEXT_MUTED = "#64748b";   // Slate 500
      const BG_CARD = "#f8fafc";      // Slate 50
      const BORDER_COLOR = "#cbd5e1"; // Slate 300

      // =======================================================================
      // 1. INTESTAZIONE ISTITUZIONALE S.T.E.P.
      // =======================================================================
      // Banda decorativa superiore in teal S.T.E.P.
      doc.rect(40, 40, contentWidth, 6).fill(ACCENT_TEAL);

      doc.y = 55;
      doc
        .font("Helvetica-Bold")
        .fontSize(16)
        .fillColor(PRIMARY_TEAL)
        .text("S.T.E.P.", 40, doc.y, { continued: true })
        .font("Helvetica")
        .fontSize(10)
        .fillColor(TEXT_MUTED)
        .text(`  |  ${t.platformSubtitle}`);

      doc.moveDown(0.5);

      // Titolo Certificato
      doc
        .font("Helvetica-Bold")
        .fontSize(18)
        .fillColor(TEXT_MAIN)
        .text(t.certTitle, 40, doc.y, { width: contentWidth, align: "center" });

      doc
        .font("Helvetica-Oblique")
        .fontSize(9)
        .fillColor(TEXT_MUTED)
        .text(t.certSubtitle, 40, doc.y + 4, { width: contentWidth, align: "center" });

      doc.moveDown(1.2);

      // Metadati emissione
      const issueDateStr = formatDate(new Date(), lang);
      const studentIdShort = (student?._id || student?.id || "STEP").toString().slice(-8).toUpperCase();
      const certRef = `STEP-CERT-${studentIdShort}-${new Date().getFullYear()}`;

      const metaY = doc.y;
      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(TEXT_MUTED)
        .text(`${t.issueDate} `, 40, metaY, { continued: true })
        .font("Helvetica-Bold")
        .text(issueDateStr, { continued: true })
        .font("Helvetica")
        .text(`   •   ${t.certId} `, { continued: true })
        .font("Helvetica-Bold")
        .text(certRef);

      // Linea di divisione orizzontale
      doc.moveDown(0.8);
      doc.strokeColor(BORDER_COLOR).lineWidth(0.8).moveTo(40, doc.y).lineTo(40 + contentWidth, doc.y).stroke();
      doc.moveDown(0.8);

      // =======================================================================
      // 2. SEZIONE ANAGRAFICA STUDENTE E ISTITUTO (Layout a due colonne)
      // =======================================================================
      const colWidth = (contentWidth - 16) / 2;
      const boxStartY = doc.y;
      const boxHeight = 108;

      // Box Sinistro: Dati Studente
      doc
        .roundedRect(40, boxStartY, colWidth, boxHeight, 6)
        .fillAndStroke(BG_CARD, BORDER_COLOR);

      // Header Box Studente
      doc
        .rect(40, boxStartY, colWidth, 20)
        .fill(PRIMARY_TEAL);
      doc
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .fillColor("#ffffff")
        .text(t.studentSection, 48, boxStartY + 5);

      // Dettagli Studente
      const studentName = `${student?.name || ""} ${student?.surname || ""}`.trim() || "—";
      const studentEmail = student?.email || "—";
      const studentBirth = formatDate(student?.birthDate, lang);
      const studentDegree = student?.degreeCourse || "—";
      const studentLevel = t.levels[student?.targetLevel] || student?.targetLevel || "—";

      let sy = boxStartY + 26;
      const renderField = (x, y, label, val, maxW) => {
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(TEXT_MUTED).text(label, x, y);
        doc.font("Helvetica").fontSize(8).fillColor(TEXT_MAIN).text(val, x + 82, y, { width: maxW - 86, lineBreak: false });
      };

      renderField(48, sy, t.fullName, studentName, colWidth);
      renderField(48, sy + 15, t.email, studentEmail, colWidth);
      renderField(48, sy + 30, t.birthDate, studentBirth, colWidth);
      renderField(48, sy + 45, t.degreeCourse, studentDegree, colWidth);
      renderField(48, sy + 60, t.targetLevel, studentLevel, colWidth);

      // Box Destro: Istituto Scolastico / Universitario
      const rightColX = 40 + colWidth + 16;
      doc
        .roundedRect(rightColX, boxStartY, colWidth, boxHeight, 6)
        .fillAndStroke(BG_CARD, BORDER_COLOR);

      // Header Box Scuola
      doc
        .rect(rightColX, boxStartY, colWidth, 20)
        .fill(ACCENT_TEAL);
      doc
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .fillColor("#ffffff")
        .text(t.schoolSection, rightColX + 8, boxStartY + 5);

      // Dettagli Scuola
      const schoolName = school?.name || "—";
      const schoolTypeLabel = t.types[school?.schoolType] || school?.schoolType || "—";
      const schoolDomain = school?.domain ? `@${school.domain}` : "—";

      let ry = boxStartY + 26;
      renderField(rightColX + 8, ry, t.schoolName, schoolName, colWidth);
      renderField(rightColX + 8, ry + 24, t.schoolType, schoolTypeLabel, colWidth);
      renderField(rightColX + 8, ry + 42, t.domain, schoolDomain, colWidth);

      doc.y = boxStartY + boxHeight + 14;

      // =======================================================================
      // 3. BARRA DI RIEPILOGO STATISTICHE
      // =======================================================================
      const totalCount = experiences.length;
      const summaryBarY = doc.y;
      doc
        .roundedRect(40, summaryBarY, contentWidth, 26, 4)
        .fillAndStroke("#f0fdfa", "#99f6e4"); // Sfondo verde acqua chiarissimo

      doc
        .font("Helvetica-Bold")
        .fontSize(9)
        .fillColor(PRIMARY_TEAL)
        .text(`${t.totalCompleted} `, 52, summaryBarY + 8, { continued: true })
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor(PRIMARY_TEAL)
        .text(`${totalCount}`);

      doc.y = summaryBarY + 36;

      // =======================================================================
      // 4. ELENCO DETTAGLIATO DEI TIROCINI SVOLTI
      // =======================================================================
      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor(TEXT_MAIN)
        .text(t.experienceSection, 40, doc.y);

      doc.moveDown(0.5);

      // Iterazione su ciascun tirocinio completato
      experiences.forEach((exp, idx) => {
        // Estrazione dati flessibile (supporta sia documento Application popolato sia oggetto DTO)
        const internship = exp.internshipId || exp.internship || {};
        const company = internship.companyId || exp.company || {};

        const title = exp.internshipTitle || internship.title || exp.title || "Tirocinio Formativo";
        const companyName = exp.companyName || company.name || "Azienda Ospitante";
        const sector = exp.sector || internship.sector || "—";
        const workModeKey = exp.workMode || internship.workMode || "";
        const workMode = t.workModes[workModeKey] || workModeKey || "—";
        const startDate = formatDate(exp.startDate || internship.startDate, lang);
        const endDate = formatDate(exp.endDate || internship.endDate, lang);
        const completedDate = formatDate(exp.completedAt, lang);
        const activities = exp.activities || internship.activities || exp.description || internship.description || t.noActivities;
        const evaluation = exp.evaluation || {};
        const feedback = (exp.feedback || "").trim() || t.noFeedback;

        // Calcolo altezza stimata della card per verificare il salto pagina preventivo
        ensureSpace(doc, 175);

        const cardStartY = doc.y;

        // Card contenitore tirocinio
        doc
          .roundedRect(40, cardStartY, contentWidth, 12, 4)
          .fill(PRIMARY_TEAL);

        // Badge numerico progressivo e titolo tirocinio
        doc
          .font("Helvetica-Bold")
          .fontSize(9.5)
          .fillColor("#ffffff")
          .text(`#${idx + 1}  ${title}`, 48, cardStartY + 2, { width: contentWidth - 16, lineBreak: false });

        let currentY = cardStartY + 18;

        // Metadati principali tirocinio
        const metaColW = contentWidth / 3;

        // Riga 1: Azienda, Settore, Modalità
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(TEXT_MUTED).text(t.hostCompany, 48, currentY);
        doc.font("Helvetica-Bold").fontSize(8.5).fillColor(TEXT_MAIN).text(companyName, 48, currentY + 10, { width: metaColW - 10 });

        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(TEXT_MUTED).text(t.sector, 48 + metaColW, currentY);
        doc.font("Helvetica").fontSize(8.5).fillColor(TEXT_MAIN).text(sector, 48 + metaColW, currentY + 10, { width: metaColW - 10 });

        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(TEXT_MUTED).text(t.workMode, 48 + metaColW * 2, currentY);
        doc.font("Helvetica").fontSize(8.5).fillColor(TEXT_MAIN).text(workMode, 48 + metaColW * 2, currentY + 10, { width: metaColW - 10 });

        currentY += 26;

        // Riga 2: Periodo e Data di completamento
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(TEXT_MUTED).text(t.period, 48, currentY);
        doc.font("Helvetica").fontSize(8.5).fillColor(TEXT_MAIN).text(`${startDate}  ${t.to}  ${endDate}`, 48, currentY + 10, { width: metaColW * 1.5 });

        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(TEXT_MUTED).text(t.completedAt, 48 + metaColW * 1.5, currentY);
        doc.font("Helvetica-Bold").fontSize(8.5).fillColor(PRIMARY_TEAL).text(completedDate, 48 + metaColW * 1.5, currentY + 10, { width: metaColW });

        currentY += 26;

        // Riga 3: Attività e obiettivi formativi
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(TEXT_MUTED).text(t.activities, 48, currentY);
        doc.font("Helvetica").fontSize(7.5).fillColor(TEXT_MAIN).text(activities, 48, currentY + 9, {
          width: contentWidth - 16,
          lineBreak: true,
          height: 24,
          ellipsis: true,
        });

        currentY += 30;

        // Scheda di Valutazione delle 6 Competenze
        doc
          .roundedRect(48, currentY, contentWidth - 16, 42, 4)
          .fillAndStroke("#f1f5f9", BORDER_COLOR);

        doc
          .font("Helvetica-Bold")
          .fontSize(7.5)
          .fillColor(PRIMARY_TEAL)
          .text(t.evaluationTitle, 54, currentY + 4);

        // Disposizione su 2 righe da 3 colonne ciascuna
        const evalCatKeys = [
          "punctuality",
          "reliability",
          "technicalSkills",
          "autonomy",
          "teamwork",
          "communication",
        ];

        const evalColW = (contentWidth - 28) / 3;
        evalCatKeys.forEach((key, kIdx) => {
          const col = kIdx % 3;
          const row = Math.floor(kIdx / 3);
          const ex = 54 + col * evalColW;
          const ey = currentY + 16 + row * 12;
          const score = evaluation[key] || "—";
          const scoreLabel = t.scores[score] || `${score}/4`;

          doc.font("Helvetica-Bold").fontSize(6.5).fillColor(TEXT_MUTED).text(`${t.categories[key]}: `, ex, ey, { continued: true });
          doc.font("Helvetica-Bold").fontSize(6.5).fillColor(PRIMARY_TEAL).text(scoreLabel);
        });

        currentY += 46;

        // Feedback del Tutor Aziendale
        doc
          .roundedRect(48, currentY, contentWidth - 16, 26, 4)
          .fillAndStroke("#fefce8", "#fde047"); // Sfondo giallino/ambra chiaro con bordo

        doc
          .font("Helvetica-Bold")
          .fontSize(7)
          .fillColor("#854d0e")
          .text(t.companyFeedback, 54, currentY + 3);

        doc
          .font("Helvetica-Oblique")
          .fontSize(7.5)
          .fillColor("#713f12")
          .text(`“${feedback}”`, 54, currentY + 12, {
            width: contentWidth - 28,
            lineBreak: true,
            height: 12,
            ellipsis: true,
          });

        currentY += 32;

        // Bordo complessivo esterno della card
        const cardTotalH = currentY - cardStartY;
        doc
          .roundedRect(40, cardStartY, contentWidth, cardTotalH, 4)
          .strokeColor(BORDER_COLOR)
          .lineWidth(0.8)
          .stroke();

        doc.y = cardStartY + cardTotalH + 12;
      });

      // =======================================================================
      // 5. PIÈ DI PAGINA (Applicato a tutte le pagine via bufferPages)
      // =======================================================================
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);

        // Linea divisoria piè di pagina
        doc
          .strokeColor(BORDER_COLOR)
          .lineWidth(0.5)
          .moveTo(40, 800)
          .lineTo(40 + contentWidth, 800)
          .stroke();

        // Testo di validità telematico
        doc
          .font("Helvetica")
          .fontSize(6.5)
          .fillColor(TEXT_MUTED)
          .text(t.footerValidity, 40, 806, { width: contentWidth - 80, align: "left" });

        // Indicatore pagina corrente / totale
        doc
          .font("Helvetica-Bold")
          .fontSize(7)
          .fillColor(PRIMARY_TEAL)
          .text(`${t.pageLabel} ${i + 1} ${t.ofLabel} ${range.count}`, 40 + contentWidth - 75, 806, {
            width: 75,
            align: "right",
          });
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
