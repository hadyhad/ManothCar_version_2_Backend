import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import Customer from "../models/Customer.js";
// ✅ AJOUT : pour créer le lien de vérification et envoyer l'email
import { createVerificationToken } from "./verifyEmailController.js";
import { sendVerificationEmail } from "../utils/sendEmail.js";

const signToken = (payload) => {
  const secret = process.env.JWT_SECRET || "dev_secret_key";
  return jwt.sign(payload, secret, { expiresIn: "7d" });
};

const verifyPassword = async (plainPassword, storedPassword) => {
  if (!plainPassword || !storedPassword) return false;
  if (storedPassword.startsWith("$2")) {
    return bcrypt.compare(plainPassword, storedPassword);
  }
  return plainPassword === storedPassword;
};

export const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Nom, email et mot de passe requis." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingCustomer = await Customer.findOne({ email: normalizedEmail });
    if (existingCustomer) {
      return res
        .status(409)
        .json({ message: "Cet email est déjà utilisé." });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    // ✅ AJOUT : on crée un jeton secret (valable 24 h) pour le lien de l'email
    const verification = createVerificationToken();

    const customer = await Customer.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone ? String(phone).trim() : "",
      // ✅ AJOUT : le compte n'est pas encore vérifié
      isVerified: false,
      verificationToken: verification.hash,
      verificationTokenExpires: verification.expires,
    });

    // ✅ AJOUT : on envoie l'email avec le bouton "Vérifier mon email"
    try {
      await sendVerificationEmail(customer.email, verification.token, customer.name);
    } catch (emailError) {
      // Si l'email ne part pas, on supprime le compte pour que le client puisse réessayer
      await Customer.findByIdAndDelete(customer._id);
      console.error(emailError.message);
      return res
        .status(500)
        .json({ message: "Impossible d'envoyer l'email de vérification. Réessayez." });
    }

    // ✅ AJOUT : on ne connecte PAS le client tout de suite (pas de token) :
    // il doit d'abord cliquer sur le lien reçu par email
    return res.status(201).json({
      message: "Inscription réussie. Vérifiez votre boîte mail pour activer votre compte.",
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Erreur serveur lors de l'inscription." });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email et mot de passe requis." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // 1. Vérifier d'abord dans la collection Admin
    const admin = await Admin.findOne({ email: normalizedEmail });
    if (admin) {
      const adminPasswordField = admin.password || admin.passwordHash;
      const isMatch = await verifyPassword(password, adminPasswordField);
      if (!isMatch) {
        return res
          .status(401)
          .json({ message: "Identifiants invalides." });
      }

      const role = admin.role || "admin";
      const token = signToken({
        id: admin._id,
        role,
        email: admin.email,
      });

      return res.json({
        message: "Connexion réussie.",
        token,
        role,
        user: {
          _id: admin._id,
          name: admin.name || "Administrateur",
          email: admin.email,
          role,
        },
      });
    }

    // 2. Sinon vérifier dans la collection Customer
    const customer = await Customer.findOne({ email: normalizedEmail });
    if (customer) {
      const customerPasswordField = customer.password || customer.passwordHash;
      const isMatch = await verifyPassword(password, customerPasswordField);
      if (!isMatch) {
        return res
          .status(401)
          .json({ message: "Identifiants invalides." });
      }

      // ✅ AJOUT : connexion refusée tant que l'email n'est pas vérifié
      // (=== false : les anciens clients, créés avant cet ajout, ne sont pas bloqués)
      if (customer.isVerified === false) {
        return res
          .status(403)
          .json({ message: "Vérifiez d'abord votre email (regardez aussi dans les spams)." });
      }

      const role = customer.role || "customer";
      const token = signToken({
        id: customer._id,
        role,
        email: customer.email,
      });

      return res.json({
        message: "Connexion réussie.",
        token,
        role,
        user: {
          _id: customer._id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone || "",
          role,
        },
      });
    }

    return res.status(401).json({ message: "Identifiants invalides." });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Erreur serveur lors de la connexion." });
  }
};