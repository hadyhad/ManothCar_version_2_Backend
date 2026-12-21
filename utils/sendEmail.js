import nodemailer from "nodemailer";

// Évite qu'un nom comme "<script>" soit interprété dans l'email
const escapeHtml = (text = "") =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * Envoie l'email avec le bouton "Vérifier mon email".
 * @param {string} email - adresse du client
 * @param {string} verificationToken - jeton secret généré à l'inscription
 * @param {string} name - nom du client (optionnel)
 */
export const sendVerificationEmail = async (email, verificationToken, name = "") => {
  // ✅ CORRECTION : la boîte mail est préparée ICI, au moment d'envoyer.
  // Avant, elle était créée au démarrage, AVANT que le .env soit lu :
  // EMAIL_USER et EMAIL_PASS étaient vides -> erreur "Missing credentials".
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // mot de passe d'application Google (16 lettres)
    },
  });

  // Le lien appelle le backend, qui vérifie puis renvoie le client vers le site
  const verificationUrl = `${process.env.BACKEND_URL}/api/auth/verify?token=${verificationToken}`;
  const hello = name ? `Bonjour ${escapeHtml(name)},` : "Bonjour,";
  const year = new Date().getFullYear();

  // Styles écrits directement sur les balises : Gmail et Outlook ignorent souvent <style>
  const html = `
  <div style="background:#f4f4f4;padding:24px 12px;font-family:Arial,sans-serif;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden;">
      <div style="background:#111111;padding:24px;text-align:center;">
        <div style="color:#ffffff;font-size:24px;font-weight:bold;letter-spacing:3px;">
          MANOTH<span style="color:#c9a24a;">CAR</span>
        </div>
        <div style="color:#c9a24a;font-size:11px;letter-spacing:4px;margin-top:4px;">DRIVE YOUR MOMENT</div>
      </div>

      <div style="padding:28px;color:#333333;line-height:1.6;">
        <p style="font-size:17px;margin:0 0 14px;">${hello}</p>
        <p style="margin:0 0 14px;">
          Merci pour votre inscription sur <strong>ManothCar</strong> !
          Pour activer votre compte et pouvoir réserver une voiture,
          confirmez votre adresse email en cliquant sur le bouton ci-dessous :
        </p>

        <div style="text-align:center;margin:26px 0;">
          <a href="${verificationUrl}"
             style="display:inline-block;background:#c9a24a;color:#111111;text-decoration:none;
                    font-weight:bold;padding:13px 28px;border-radius:6px;">
            Vérifier mon email
          </a>
        </div>

        <p style="font-size:13px;color:#777777;margin:0;">
          Ce lien expire dans 24 heures. Si vous n'avez pas créé de compte, ignorez simplement cet email.
        </p>
      </div>

      <div style="text-align:center;padding:14px;font-size:12px;color:#999999;border-top:1px solid #eeeeee;">
        © ${year} ManothCar. Tous droits réservés.
      </div>
    </div>
  </div>`;

  try {
    await transporter.sendMail({
      from: `"ManothCar" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Confirmez votre adresse email — ManothCar",
      // Version texte pour les boîtes mail qui n'affichent pas le HTML
      text: `${name ? `Bonjour ${name},` : "Bonjour,"}\n\nConfirmez votre email ManothCar en ouvrant ce lien (valable 24 h) :\n${verificationUrl}`,
      html,
    });
  } catch (error) {
    throw new Error("Erreur lors de l'envoi de l'email : " + error.message);
  }
};