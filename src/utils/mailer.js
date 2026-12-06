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
