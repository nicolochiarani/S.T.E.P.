import nodemailer from "nodemailer";

let transporter = null;

function getTransporter() {
  if (transporter) {
    return transporter;
  }

  const isTest = process.env.NODE_ENV === "test";
  const host = process.env.SMTP_HOST;

  if (isTest || !host) {
    // Trasporto sicuro locale per test e sviluppo senza configurazione SMTP esterna
    transporter = nodemailer.createTransport({
      jsonTransport: true,
    });
  } else {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  return transporter;
}

export async function sendResetPasswordEmail(to, resetLink) {
  if (!to || !resetLink) {
    throw new Error("Destinatario e link di reset sono obbligatori per l'invio dell'email");
  }

  const transport = getTransporter();
  const from = process.env.SMTP_FROM || "S.T.E.P. <noreply@step-platform.it>";

  const subject = "Richiesta di reimpostazione password - S.T.E.P.";
  const text = `Hai richiesto di reimpostare la password per il tuo account S.T.E.P.\n\nPer procedere, clicca sul seguente link sicuro (valido per 15 minuti):\n${resetLink}\n\nSe non hai richiesto tu il reset, ignora questa email.\n`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto;">
      <h2>Reimpostazione Password S.T.E.P.</h2>
      <p>Hai richiesto di reimpostare la password per il tuo account S.T.E.P.</p>
      <p>Per procedere con la reimpostazione, fai clic sul pulsante sottostante (il link è valido per <strong>15 minuti</strong>):</p>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${resetLink}" style="background-color: #3b9aa2; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Reimposta Password</a>
      </p>
      <p>Se il pulsante non funziona, copia e incolla questo link nel tuo browser:</p>
      <p><a href="${resetLink}">${resetLink}</a></p>
      <p style="font-size: 12px; color: #777; margin-top: 40px;">Se non hai richiesto tu il reset della password, puoi ignorare questo messaggio in tutta sicurezza.</p>
    </div>
  `;

  const info = await transport.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });

  return info;
}

export async function sendInternshipUpdatedEmail(to, internshipTitle) {
  if (!to || !internshipTitle) {
    throw new Error("Destinatario e titolo dell'offerta sono obbligatori per l'invio dell'email di aggiornamento");
  }

  const transport = getTransporter();
  const from = process.env.SMTP_FROM || "S.T.E.P. <noreply@step-platform.it>";

  const subject = `Aggiornamento offerta di tirocinio: ${internshipTitle} - S.T.E.P.`;
  const text = `Gentile studente,\n\nti informiamo che l'offerta di tirocinio "${internshipTitle}", per la quale ti sei candidato o che hai salvato tra i preferiti, è stata aggiornata dall'azienda.\n\nPuoi verificare i dettagli aggiornati accedendo alla piattaforma S.T.E.P.\n\nUn cordiale saluto,\nLo staff di S.T.E.P.\n`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto;">
      <h2>Aggiornamento Offerta di Tirocinio</h2>
      <p>Gentile studente,</p>
      <p>ti informiamo che l'offerta di tirocinio <strong>"${internshipTitle}"</strong>, per la quale ti sei candidato o che hai salvato tra i preferiti, è stata aggiornata dall'azienda.</p>
      <p>Ti invitiamo ad accedere alla piattaforma per verificar i nuovi dettagli dell'annuncio.</p>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/student/dashboard" style="background-color: #3b9aa2; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Accedi a S.T.E.P.</a>
      </p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 40px 0;" />
      <p style="font-size: 12px; color: #777;">Questa è una notifica automatica inviata da S.T.E.P. Si prega di non rispondere a questa email.</p>
    </div>
  `;

  const info = await transport.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });

  return info;
}

export async function sendInternshipArchivedEmail(to, internshipTitle) {
  if (!to || !internshipTitle) {
    throw new Error("Destinatario e titolo dell'offerta sono obbligatori per l'invio dell'email di archiviazione");
  }

  const transport = getTransporter();
  const from = process.env.SMTP_FROM || "S.T.E.P. <noreply@step-platform.it>";

  const subject = `Archiviazione offerta di tirocinio: ${internshipTitle} - S.T.E.P.`;
  const text = `Gentile studente,\n\nti informiamo che l'offerta di tirocinio "${internshipTitle}", per la quale ti sei candidato o che hai salvato tra i preferiti, è stata archiviata dall'azienda e non è più attiva.\n\nSe avevi una candidatura attiva per questa offerta, essa è stata automaticamente annullata.\n\nUn cordiale saluto,\nLo staff di S.T.E.P.\n`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto;">
      <h2>Archiviazione Offerta di Tirocinio</h2>
      <p>Gentile studente,</p>
      <p>ti informiamo che l'offerta di tirocinio <strong>"${internshipTitle}"</strong>, per la quale ti sei candidato o che hai salvato tra i preferiti, è stata archiviata dall'azienda e non è più attiva.</p>
      <p><strong>Nota bene:</strong> Se avevi una candidatura in corso per questo tirocinio, essa è stata automaticamente annullata dal sistema in quanto l'offerta è stata chiusa definitivamente.</p>
      <p>Puoi esplorare altre opportunità attive accedendo alla piattaforma S.T.E.P.</p>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/student/dashboard" style="background-color: #3b9aa2; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Cerca altri Tirocini</a>
      </p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 40px 0;" />
      <p style="font-size: 12px; color: #777;">Questa è una notifica automatica inviata da S.T.E.P. Si prega di non rispondere a questa email.</p>
    </div>
  `;

  const info = await transport.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });

  return info;
}

export async function sendPreAcceptanceToStudentEmail(to, internshipTitle) {
  if (!to || !internshipTitle) {
    throw new Error("Destinatario e titolo dell'offerta sono obbligatori per l'invio dell'email di pre-accettazione");
  }

  const transport = getTransporter();
  const from = process.env.SMTP_FROM || "S.T.E.P. <noreply@step-platform.it>";

  const subject = `Pre-accettazione candidatura per ${internshipTitle} - S.T.E.P.`;
  const text = `Gentile studente,\n\nti informiamo che la tua candidatura per l'offerta di tirocinio "${internshipTitle}" è stata pre-accettata dall'azienda.\n\nLa pratica è stata inoltrata alla tua scuola/università per l'approvazione formale finale.\n\nUn cordiale saluto,\nLo staff di S.T.E.P.\n`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto;">
      <h2>Candidatura Pre-Accettata!</h2>
      <p>Gentile studente,</p>
      <p>ti informiamo con piacere che la tua candidatura per l'offerta di tirocinio <strong>"${internshipTitle}"</strong> è stata pre-accettata dall'azienda.</p>
      <p>L'iter approvativo digitale è stato avviato: la pratica è ora in attesa di conferma formale da parte del tuo istituto scolastico/universitario di appartenenza.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 40px 0;" />
      <p style="font-size: 12px; color: #777;">Questa è una notifica automatica inviata da S.T.E.P. Si prega di non rispondere a questa email.</p>
    </div>
  `;

  const info = await transport.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });

  return info;
}

export async function sendPreAcceptanceToSchoolEmail(to, studentData, internshipTitle, attachments = []) {
  if (!to || !studentData || !internshipTitle) {
    throw new Error("Destinatario, dati studente e titolo dell'offerta sono obbligatori per l'invio dell'email alla scuola");
  }

  const transport = getTransporter();
  const from = process.env.SMTP_FROM || "S.T.E.P. <noreply@step-platform.it>";

  const studentName = `${studentData.name} ${studentData.surname}`;

  const subject = `Richiesta di approvazione tirocinio: ${studentName} - ${internshipTitle} - S.T.E.P.`;
  const text = `Spett.le Istituto,\n\nvi informiamo che l'azienda ha pre-accettato la candidatura dello studente ${studentName} (${studentData.email}) per il tirocinio "${internshipTitle}".\n\nIn allegato trovate la documentazione dello studente (CV, lettera di motivazione ed eventuali allegati).\n\nVi invitiamo ad accedere alla piattaforma S.T.E.P. per procedere con l'approvazione formale e l'attivazione della pratica.\n\nCordiali saluti,\nLo staff di S.T.E.P.\n`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto;">
      <h2>Richiesta Approvazione Tirocinio</h2>
      <p>Spett.le Istituto,</p>
      <p>vi informiamo che l'azienda ha pre-accettato la candidatura dello studente <strong>${studentName}</strong> (${studentData.email}) per l'offerta di tirocinio <strong>"${internshipTitle}"</strong>.</p>
      <p>In allegato alla presente trovate la documentazione caricata dallo studente (Curriculum Vitae, lettera di motivazione ed eventuali allegati extra).</p>
      <p>Vi invitiamo ad accedere alla piattaforma S.T.E.P. per completare l'iter di approvazione formale digitale.</p>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/school/dashboard" style="background-color: #3b9aa2; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Accedi alla Piattaforma</a>
      </p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 40px 0;" />
      <p style="font-size: 12px; color: #777;">Questa è una notifica automatica inviata da S.T.E.P. Si prega di non rispondere a questa email.</p>
    </div>
  `;

  const mailAttachments = attachments.map(att => ({
    filename: att.filename,
    content: att.data,
    contentType: att.contentType,
  }));

  const info = await transport.sendMail({
    from,
    to,
    subject,
    text,
    html,
    attachments: mailAttachments,
  });

  return info;
}

export async function sendApplicationRejectedEmail(to, internshipTitle, rejectionReason) {
  if (!to || !internshipTitle) {
    throw new Error("Destinatario e titolo dell'offerta sono obbligatori per l'invio dell'email di rifiuto");
  }

  const transport = getTransporter();
  const from = process.env.SMTP_FROM || "S.T.E.P. <noreply@step-platform.it>";

  const subject = `Aggiornamento candidatura per ${internshipTitle} - S.T.E.P.`;
  
  let reasonSectionText = "";
  let reasonSectionHtml = "";
  if (rejectionReason) {
    reasonSectionText = `\nMotivazione fornita dall'azienda:\n"${rejectionReason}"\n`;
    reasonSectionHtml = `
      <p>L'azienda ha inserito la seguente motivazione:</p>
      <blockquote style="border-left: 4px solid #ccc; padding-left: 10px; font-style: italic; color: #555;">
        "${rejectionReason}"
      </blockquote>
    `;
  }

  const text = `Gentile studente,\n\nti informiamo che la tua candidatura per l'offerta di tirocinio "${internshipTitle}" è stata valutata dall'azienda e purtroppo non è stata selezionata per questa posizione.${reasonSectionText}\n\nTi ringraziamo per l'interesse e ti invitiamo ad esplorare altre opportunità sulla piattaforma.\n\nUn cordiale saluto,\nLo staff di S.T.E.P.\n`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto;">
      <h2>Aggiornamento Candidatura</h2>
      <p>Gentile studente,</p>
      <p>ti informiamo che la tua candidatura per l'offerta di tirocinio <strong>"${internshipTitle}"</strong> è stata valutata dall'azienda e purtroppo non è stata selezionata per questa posizione.</p>
      ${reasonSectionHtml}
      <p>Ti ringraziamo per l'interesse dimostrato e ti invitiamo a continuare la ricerca di altre opportunità formative attive sulla piattaforma.</p>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/student/dashboard" style="background-color: #3b9aa2; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Cerca altri Tirocini</a>
      </p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 40px 0;" />
      <p style="font-size: 12px; color: #777;">Questa è una notifica automatica inviata da S.T.E.P. Si prega di non rispondere a questa email.</p>
    </div>
  `;

  const info = await transport.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });

  return info;
}

export async function sendInternshipCompletedEmail(studentEmail, schoolEmail, studentData, internshipTitle, evaluation, feedback) {
  if (!studentEmail || !schoolEmail || !studentData || !internshipTitle || !evaluation || !feedback) {
    throw new Error("Tutti i parametri (studentEmail, schoolEmail, studentData, internshipTitle, evaluation, feedback) sono obbligatori per l'invio dell'email di completamento");
  }

  const transport = getTransporter();
  const from = process.env.SMTP_FROM || "S.T.E.P. <noreply@step-platform.it>";

  const studentName = `${studentData.name} ${studentData.surname}`;
  const subject = `Conclusione e valutazione tirocinio: ${studentName} - ${internshipTitle} - S.T.E.P.`;

  const text = `Spett.le Istituto e Gentile Studente,\n\nvi informiamo che l'esperienza di tirocinio "${internshipTitle}" svolta dallo studente ${studentName} è stata completata con successo.\n\nDi seguito il riepilogo della scheda di valutazione finale compilata dal referente aziendale:\n- Puntualità: ${evaluation.punctuality}/4\n- Affidabilità: ${evaluation.reliability}/4\n- Competenze Tecniche: ${evaluation.technicalSkills}/4\n- Autonomia: ${evaluation.autonomy}/4\n- Lavoro di Gruppo: ${evaluation.teamwork}/4\n- Capacità Comunicative: ${evaluation.communication}/4\n\nFeedback formale rilasciato:\n"${feedback}"\n\nL'attestato di tirocinio è ora sbloccato e disponibile per lo studente all'interno della piattaforma S.T.E.P.\n\nCordiali saluti,\nLo staff di S.T.E.P.\n`;

  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto;">
      <h2>Conclusione Tirocinio e Valutazione Finale</h2>
      <p>Gentile studente e Spett.le Istituto,</p>
      <p>vi informiamo che il percorso di tirocinio relativo all'offerta <strong>"${internshipTitle}"</strong> svolto dallo studente <strong>${studentName}</strong> è giunto al termine ed è stato completato e valutato con successo dal referente aziendale.</p>
      
      <div style="background-color: #f9f9f9; border: 1px solid #ddd; padding: 15px; border-radius: 4px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #3b9aa2;">Scheda di Valutazione Finale</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee;"><strong>Puntualità:</strong></td>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee; text-align: right;">${evaluation.punctuality} / 4</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee;"><strong>Affidabilità:</strong></td>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee; text-align: right;">${evaluation.reliability} / 4</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee;"><strong>Competenze Tecniche:</strong></td>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee; text-align: right;">${evaluation.technicalSkills} / 4</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee;"><strong>Autonomia:</strong></td>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee; text-align: right;">${evaluation.autonomy} / 4</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee;"><strong>Lavoro di Gruppo (Teamwork):</strong></td>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee; text-align: right;">${evaluation.teamwork} / 4</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee;"><strong>Capacità Comunicative:</strong></td>
            <td style="padding: 6px 0; border-bottom: 1px solid #eee; text-align: right;">${evaluation.communication} / 4</td>
          </tr>
        </table>
      </div>

      <div style="margin: 20px 0;">
        <h3 style="color: #3b9aa2; margin-bottom: 5px;">Feedback formale rilasciato:</h3>
        <blockquote style="border-left: 4px solid #3b9aa2; padding-left: 15px; font-style: italic; margin: 0; color: #555; background-color: #f7fdfd; padding: 10px;">
          "${feedback}"
        </blockquote>
      </div>

      <p>L'attestato finale di tirocinio è stato sbloccato ed è ora disponibile per il download nella sezione dedicata della piattaforma S.T.E.P.</p>
      
      <hr style="border: 0; border-top: 1px solid #eee; margin: 40px 0;" />
      <p style="font-size: 12px; color: #777;">Questa è una notifica automatica inviata da S.T.E.P. Si prega di non rispondere a questa email.</p>
    </div>
  `;

  const info = await transport.sendMail({
    from,
    to: [studentEmail, schoolEmail].join(", "),
    subject,
    text,
    html,
  });

  return info;
}

export async function sendInternshipActivatedNotification({ studentEmail, companyEmail, studentName, internshipTitle, schoolName }) {
  if (!studentEmail || !companyEmail || !studentName || !internshipTitle || !schoolName) {
    throw new Error("Tutti i parametri (studentEmail, companyEmail, studentName, internshipTitle, schoolName) sono obbligatori per l'invio della notifica di attivazione");
  }

  const transport = getTransporter();
  const from = process.env.SMTP_FROM || "S.T.E.P. <noreply@step-platform.it>";
  const subject = `Tirocinio formalmente attivato: ${internshipTitle} - S.T.E.P.`;

  const text = `Gentile Studente e Spett.le Azienda,\n\nvi informiamo che l'istituto scolastico ${schoolName} ha completato le verifiche documentali e ha formalmente confermato e attivato il tirocinio per l'offerta "${internshipTitle}" svolto dallo studente ${studentName}.\n\nIl tirocinio è ora ufficialmente in corso (stato "Attivo") sulla piattaforma S.T.E.P.\n\nCordiali saluti,\nLo staff di S.T.E.P.\n`;

  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #0f766e;">Tirocinio Attivato con Successo!</h2>
      <p>Gentile studente e Spett.le Azienda,</p>
      <p>vi informiamo che l'istituto scolastico <strong>${schoolName}</strong> ha completato con esito positivo le verifiche documentali e ha confermato formalmente l'attivazione del tirocinio per l'offerta <strong>"${internshipTitle}"</strong> a favore dello studente <strong>${studentName}</strong>.</p>
      <p>Il percorso è ora ufficialmente in corso (stato <strong>Attivo</strong>) e coperto dalle relative convenzioni istituzionali.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
      <p style="font-size: 12px; color: #777;">Questa è una notifica automatica generata da S.T.E.P. Si prega di non rispondere a questa email.</p>
    </div>
  `;

  const info = await transport.sendMail({
    from,
    to: [studentEmail, companyEmail].join(", "),
    subject,
    text,
    html,
  });

  return info;
}

export async function sendInternshipRejectedBySchoolNotification({ studentEmail, companyEmail, studentName, internshipTitle, schoolName, rejectionReason }) {
  if (!studentEmail || !companyEmail || !studentName || !internshipTitle || !schoolName) {
    throw new Error("Tutti i parametri (studentEmail, companyEmail, studentName, internshipTitle, schoolName) sono obbligatori per l'invio della notifica di rifiuto scuola");
  }

  const transport = getTransporter();
  const from = process.env.SMTP_FROM || "S.T.E.P. <noreply@step-platform.it>";
  const subject = `Esito richiesta tirocinio: ${internshipTitle} - S.T.E.P.`;

  const reasonBlock = rejectionReason ? `\nMotivazione indicata dall'istituto:\n"${rejectionReason}"\n` : "";
  const reasonHtml = rejectionReason
    ? `<div style="background-color: #fff1f2; border-left: 4px solid #e11d48; padding: 12px; margin: 20px 0; border-radius: 4px;"><p style="margin: 0; font-weight: bold; color: #9f1239;">Motivazione indicata dall'istituto:</p><blockquote style="margin: 8px 0 0; font-style: italic; color: #881337;">"${rejectionReason}"</blockquote></div>`
    : "";

  const text = `Gentile Studente e Spett.le Azienda,\n\nvi informiamo che l'istituto scolastico ${schoolName} ha esaminato la richiesta di attivazione tirocinio per l'offerta "${internshipTitle}" (studente ${studentName}) e non ha potuto approvare l'attivazione della pratica.${reasonBlock}\nIl posto disponibile per l'offerta di tirocinio è stato automaticamente ripristinato.\n\nCordiali saluti,\nLo staff di S.T.E.P.\n`;

  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #be123c;">Richiesta Tirocinio non Approvata</h2>
      <p>Gentile studente e Spett.le Azienda,</p>
      <p>vi informiamo che l'istituto scolastico <strong>${schoolName}</strong> ha valutato la pratica di tirocinio per l'offerta <strong>"${internshipTitle}"</strong> (studente <strong>${studentName}</strong>) e non ha potuto confermarne l'attivazione formale.</p>
      ${reasonHtml}
      <p>Il posto disponibile nell'offerta aziendale è stato automaticamente ripristinato nel sistema.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
      <p style="font-size: 12px; color: #777;">Questa è una notifica automatica generata da S.T.E.P. Si prega di non rispondere a questa email.</p>
    </div>
  `;

  const info = await transport.sendMail({
    from,
    to: [studentEmail, companyEmail].join(", "),
    subject,
    text,
    html,
  });

  return info;
}
