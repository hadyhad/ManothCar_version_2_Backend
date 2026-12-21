// Crée le compte administrateur UNE SEULE FOIS.
// Dans le fichier .env, ajoutez ADMIN_EMAIL et ADMIN_PASSWORD, puis lancez :
//   node createAdmin.js
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "./models/Admin.js";

dotenv.config();

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.log("Ajoutez ADMIN_EMAIL et ADMIN_PASSWORD dans le fichier .env");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);

  const existing = await Admin.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.log("Cet administrateur existe déjà.");
  } else {
    const hashedPassword = await bcrypt.hash(password, 10);
    await Admin.create({
      name: "Administrateur",
      email: email.toLowerCase(),
      password: hashedPassword,
    });
    console.log("Administrateur créé :", email);
  }

  await mongoose.disconnect();
}

createAdmin();
