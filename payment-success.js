// netlify/functions/payment-success.js
// FedaPay appelle cette fonction automatiquement après un paiement réussi
// Elle envoie automatiquement le mot de passe au client par email

const nodemailer = require('nodemailer');

const ACCESS_PASSWORD = "LIBERTE2024"; // Même mot de passe que dans index.html
const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_PASS = process.env.GMAIL_PASS;
const SITE_URL = process.env.URL || 'https://tonsite.netlify.app';

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body);

    // Vérifier que le paiement FedaPay est bien réussi
    // FedaPay envoie : { name: "transaction.approved", data: { ... } }
    const eventName = body.name || '';
    if (eventName !== 'transaction.approved') {
      return { statusCode: 200, body: 'Événement ignoré.' };
    }

    const transaction = body.data || {};
    const customer = transaction.customer || {};
    const customerEmail = customer.email || '';
    const customerName = customer.firstname || 'cher client';

    if (!customerEmail) {
      console.error('Email client manquant dans le webhook:', body);
      return { statusCode: 400, body: 'Email manquant' };
    }

    // Envoyer l'email avec le mot de passe
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_PASS
      }
    });

    const emailHTML = `
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
</head>
<body style="margin:0;padding:0;background:#0A0A0F;font-family:Georgia,serif;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">

    <!-- Header -->
    <div style="text-align:center;margin-bottom:36px;">
      <div style="font-size:48px;margin-bottom:16px;">🕊️</div>
      <h1 style="color:#F0EDE8;font-size:28px;margin:0 0 8px;">Bienvenue dans la formation</h1>
      <p style="color:#E8A838;font-size:16px;margin:0;font-style:italic;">Liberté Totale — Farod Douté</p>
    </div>

    <!-- Message -->
    <div style="background:#10101A;border-radius:16px;padding:28px;margin-bottom:24px;border:1px solid #1E1E2E;">
      <p style="color:#C8C3BB;font-size:16px;line-height:1.8;margin:0 0 16px;">
        Bonjour <strong style="color:#F0EDE8;">${customerName}</strong>,
      </p>
      <p style="color:#C8C3BB;font-size:16px;line-height:1.8;margin:0 0 16px;">
        Ton paiement a bien été reçu. ✅ Félicitations pour cette décision courageuse — tu viens de faire le premier pas vers ta liberté.
      </p>
      <p style="color:#C8C3BB;font-size:16px;line-height:1.8;margin:0;">
        Voici ton accès privé à la formation :
      </p>
    </div>

    <!-- Mot de passe -->
    <div style="background:#0E0E18;border:2px solid #E8A838;border-radius:16px;padding:32px;text-align:center;margin-bottom:24px;">
      <div style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#888;font-family:sans-serif;margin-bottom:12px;">
        TON MOT DE PASSE D'ACCÈS
      </div>
      <div style="font-size:32px;font-weight:700;color:#E8A838;letter-spacing:4px;font-family:sans-serif;margin-bottom:16px;">
        ${ACCESS_PASSWORD}
      </div>
      <div style="font-size:13px;color:#555;font-family:sans-serif;">
        Conserve ce mot de passe précieusement
      </div>
    </div>

    <!-- CTA -->
    <div style="text-align:center;margin-bottom:32px;">
      <a href="${SITE_URL}" style="display:inline-block;background:linear-gradient(135deg,#E8A838,#D4922E);color:#0A0A0F;text-decoration:none;padding:18px 40px;border-radius:12px;font-size:17px;font-weight:700;font-family:sans-serif;">
        🔓 Accéder à ma formation
      </a>
    </div>

    <!-- Instructions -->
    <div style="background:#10101A;border-radius:16px;padding:24px;margin-bottom:24px;border:1px solid #1E1E2E;">
      <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#555;font-family:sans-serif;margin-bottom:16px;">
        Comment accéder
      </div>
      <div style="display:flex;gap:12px;margin-bottom:12px;align-items:flex-start;">
        <span style="color:#E8A838;font-size:18px;flex-shrink:0;">1.</span>
        <span style="color:#C8C3BB;font-size:15px;line-height:1.6;">Clique sur le bouton ci-dessus ou va sur <strong style="color:#F0EDE8;">${SITE_URL}</strong></span>
      </div>
      <div style="display:flex;gap:12px;margin-bottom:12px;align-items:flex-start;">
        <span style="color:#E8A838;font-size:18px;flex-shrink:0;">2.</span>
        <span style="color:#C8C3BB;font-size:15px;line-height:1.6;">Entre ton mot de passe : <strong style="color:#E8A838;letter-spacing:2px;">${ACCESS_PASSWORD}</strong></span>
      </div>
      <div style="display:flex;gap:12px;align-items:flex-start;">
        <span style="color:#E8A838;font-size:18px;flex-shrink:0;">3.</span>
        <span style="color:#C8C3BB;font-size:15px;line-height:1.6;">Accès immédiat à tes 4 modules et 10 leçons. Commence dès maintenant.</span>
      </div>
    </div>

    <!-- Message Farod -->
    <div style="background:#0E0E18;border-left:3px solid #E8A838;border-radius:0 12px 12px 0;padding:20px 24px;margin-bottom:32px;">
      <p style="color:#B8B3AB;font-size:15px;line-height:1.8;font-style:italic;margin:0 0 10px;">
        "Tu viens de prendre la décision la plus importante de ton parcours. Ce chemin a changé ma vie. Je suis convaincu qu'il changera la tienne. Prends ce premier module aujourd'hui, maintenant, pendant que tu es dans cet élan."
      </p>
      <div style="color:#E8A838;font-size:13px;font-family:sans-serif;">
        — Farod Douté
      </div>
    </div>

    <!-- Footer -->
    <div style="text-align:center;padding-top:24px;border-top:1px solid #141420;">
      <p style="color:#333;font-size:13px;font-family:sans-serif;margin:0 0 8px;">
        Formation Liberté Totale · Farod Douté
      </p>
      <p style="color:#2A2A2A;font-size:12px;font-family:sans-serif;margin:0;">
        Un problème ? Réponds à cet email ou contacte-nous sur WhatsApp.
      </p>
    </div>

  </div>
</body>
</html>`;

    await transporter.sendMail({
      from: `"Farod Douté — Liberté Totale" <${GMAIL_USER}>`,
      to: customerEmail,
      subject: '🔓 Ton accès à la formation Liberté Totale',
      html: emailHTML
    });

    console.log(`Email envoyé avec succès à ${customerEmail}`);
    return { statusCode: 200, body: 'Email envoyé.' };

  } catch (err) {
    console.error('Erreur payment-success:', err);
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
