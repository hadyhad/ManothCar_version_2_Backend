// Ajoute les catégories et les voitures de départ (celles de l'ancien site).
// À lancer UNE SEULE FOIS :  node seed.js
import dotenv from "dotenv";
import mongoose from "mongoose";
import Category from "./models/Category.js";
import Car from "./models/Car.js";

dotenv.config();

const categoryNames = ["Berline", "SUV", "Compacte", "Utilitaire"];

const cars = [
  {
    "name": "Renault Symbol",
    "brand": "Renault",
    "categoryName": "Berline",
    "pricePerDay": 7500,
    "transmission": "Manuelle",
    "fuel": "Essence",
    "seats": 5,
    "year": 2022,
    "image": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1400&q=85",
    "tag": "",
    "status": "available",
    "description": "Une berline pratique et accessible, idéale pour vos déplacements quotidiens et vos trajets en Algérie."
  },
  {
    "name": "Dacia Stepway",
    "brand": "Dacia",
    "categoryName": "SUV",
    "pricePerDay": 8500,
    "transmission": "Manuelle",
    "fuel": "Essence",
    "seats": 5,
    "year": 2022,
    "image": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1400&q=85",
    "tag": "",
    "status": "available",
    "description": "Un modèle polyvalent et confortable, adapté aussi bien à la ville qu'aux routes et escapades."
  },
  {
    "name": "Livan",
    "brand": "Livan",
    "categoryName": "Compacte",
    "pricePerDay": 8500,
    "transmission": "Automatique",
    "fuel": "Essence",
    "seats": 5,
    "year": 2024,
    "image": "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1400&q=85",
    "tag": "",
    "status": "available",
    "description": "Pratique et maniable au quotidien, parfait pour circuler facilement en ville."
  },
  {
    "name": "Hyundai Kona",
    "brand": "Hyundai",
    "categoryName": "SUV",
    "pricePerDay": 11000,
    "transmission": "Automatique",
    "fuel": "Essence",
    "seats": 5,
    "year": 2023,
    "image": "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1400&q=85",
    "tag": "",
    "status": "available",
    "description": "Un SUV compact agréable à conduire, avec une bonne position de route et un confort régulier."
  },
  {
    "name": "Changan",
    "brand": "Changan",
    "categoryName": "Berline",
    "pricePerDay": 9500,
    "transmission": "Automatique",
    "fuel": "Essence",
    "seats": 5,
    "year": 2024,
    "image": "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1400&q=85",
    "tag": "",
    "status": "available",
    "description": "Confortable et spacieux pour vos trajets de tous les jours comme pour vos déplacements plus longs."
  },
  {
    "name": "Fiat Doblo",
    "brand": "Fiat",
    "categoryName": "Utilitaire",
    "pricePerDay": 9000,
    "transmission": "Manuelle",
    "fuel": "Diesel",
    "seats": 5,
    "year": 2021,
    "image": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1400&q=85",
    "tag": "",
    "status": "available",
    "description": "Un véhicule spacieux et pratique pour transporter des bagages ou du matériel facilement."
  },
  {
    "name": "Clio 4",
    "brand": "Renault",
    "categoryName": "Compacte",
    "pricePerDay": 7500,
    "transmission": "Manuelle",
    "fuel": "Essence",
    "seats": 5,
    "year": 2020,
    "image": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=85",
    "tag": "",
    "status": "available",
    "description": "Une citadine simple, économique et facile à garer pour tous les déplacements du quotidien."
  },
  {
    "name": "Kia K3",
    "brand": "Kia",
    "categoryName": "Berline",
    "pricePerDay": 10500,
    "transmission": "Automatique",
    "fuel": "Essence",
    "seats": 5,
    "year": 2024,
    "image": "https://images.unsplash.com/photo-1603584173870-7f23f117c6c1?auto=format&fit=crop&w=1400&q=85",
    "tag": "",
    "status": "available",
    "description": "Une conduite souple et un habitacle confortable pour vos trajets professionnels ou familiaux."
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  const count = await Car.countDocuments();
  if (count > 0) {
    console.log("Il y a déjà des voitures, rien n'a été ajouté.");
    await mongoose.disconnect();
    return;
  }

  // 1) les catégories
  const categoryIds = {};
  for (const name of categoryNames) {
    let category = await Category.findOne({ name });
    if (!category) {
      category = await Category.create({ name });
    }
    categoryIds[name] = category._id;
  }

  // 2) les voitures
  for (const car of cars) {
    const { categoryName, ...data } = car;
    await Car.create({ ...data, category_id: categoryIds[categoryName] });
  }

  console.log("Catégories et voitures ajoutées.");
  await mongoose.disconnect();
}

seed();
