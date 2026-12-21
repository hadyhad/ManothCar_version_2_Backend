import crypto from "crypto";
import Customer from "../models/Customer.js";

const ONE_DAY = 24 * 60 * 60 * 1000;

// On garde en base l'empreinte (hash) du jeton, pas le jeton lui-même :
// si la base fuite, personne ne peut utiliser les liens.
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

/**
 * À appeler à l'INSCRIPTION.
 * - token : à mettre dans le lien de l'email (sendVerificationEmail)
 * - hash + expires : à enregistrer dans le client
 */
export const createVerificationToken = () => {
  const token = crypto.randomBytes(32).toString("hex");
  return { token, hash: hashToken(token), expires: new Date(Date.now() + ONE_DAY) };
};

// Évite qu'un nom comme "<script>" soit exécuté dans la page
const escapeHtml = (text = "") =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Une seule page, réutilisée pour tous les cas (succès / lien invalide / erreur)
const page = ({ ok, title, message, buttonText, buttonUrl }) => `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} | ManothCar</title>
  <style>
    body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
           background: #0d0d0d; font-family: Arial, sans-serif; color: #333; }
    .box { width: 90%; max-width: 460px; background: #fff; border-radius: 12px; overflow: hidden; text-align: center; }
    .head { background: #111; padding: 22px; }
    .logo { color: #fff; font-size: 22px; font-weight: bold; letter-spacing: 3px; }
    .logo span { color: #c9a24a; }
    .icon { font-size: 52px; margin: 22px 0 6px; color: ${ok ? "#16a34a" : "#dc2626"}; }
    h1 { font-size: 20px; margin: 0 0 10px; color: #111; }
    .content { padding: 0 28px 30px; line-height: 1.6; }
    .btn { display: inline-block; margin-top: 18px; padding: 12px 26px; border-radius: 6px;
           background: #c9a24a; color: #111; font-weight: bold; text-decoration: none; }
  </style>
</head>
<body>
  <div class="box">
    <div class="head"><div class="logo">MANOTH<span>CAR</span></div></div>
    <div class="content">
      <div class="icon">${ok ? "✓" : "✕"}</div>
      <h1>${title}</h1>
      <p>${message}</p>
      <a class="btn" href="${buttonUrl}">${buttonText}</a>
    </div>
  </div>
</body>
</html>`;

/** GET /api/auth/verify?token=... (le lien cliqué dans l'email) */
export const verifyEmail = async (req, res) => {
  const FRONT = process.env.FRONTEND_URL || "/";
  const { token } = req.query;

  const invalid = () =>
    res.status(400).send(
      page({
        ok: false,
        title: "Lien invalide ou expiré",
        message: "Ce lien de vérification n'est plus valable. Inscrivez-vous à nouveau ou demandez un nouvel email.",
        buttonText: "Retour à l'inscription",
        buttonUrl: `${FRONT}/inscription`, // ✅ CORRECTION : nom de la page du site
      })
    );

  // SÉCURITÉ : le jeton doit être un texte de 64 caractères hexadécimaux.
  // Sans ce test, ?token[$ne]=x (injection NoSQL) validerait le compte de quelqu'un d'autre.
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return invalid();

  try {
    const user = await Customer.findOne({
      verificationToken: hashToken(token),
      verificationTokenExpires: { $gt: new Date() }, // le lien expire bien au bout de 24 h
    });
    if (!user) return invalid();

    user.isVerified = true;
    user.verificationToken = null;
    user.verificationTokenExpires = null;
    await user.save();

    const name = escapeHtml(user.fullName || user.name || "");
    return res.status(200).send(
      page({
        ok: true,
        title: "Email vérifié !",
        message: `Bienvenue chez ManothCar${name ? `, ${name}` : ""} ! Votre compte est activé, vous pouvez maintenant réserver.`,
        buttonText: "Se connecter",
        buttonUrl: `${FRONT}/connexion`, // ✅ CORRECTION : nom de la page du site
      })
    );
  } catch (error) {
    console.error("Erreur vérification email :", error);
    return res.status(500).send(
      page({
        ok: false,
        title: "Une erreur est survenue",
        message: "Nous n'avons pas pu vérifier votre email. Réessayez dans quelques minutes.",
        buttonText: "Retour à l'accueil",
        buttonUrl: `${FRONT}/`,
      })
    );
  }
};