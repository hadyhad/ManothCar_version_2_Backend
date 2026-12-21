import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    // ==============================
    // ✅ AJOUT : vérification de l'email
    // ==============================

    // false = le client n'a pas encore cliqué sur le lien reçu par email
    // (pas de "default" : comme ça les anciens clients ne sont pas bloqués)
    isVerified: {
      type: Boolean,
    },

    // empreinte du jeton secret envoyé dans le lien
    verificationToken: {
      type: String,
      default: null,
    },

    // date après laquelle le lien ne marche plus (24 h)
    verificationTokenExpires: {
      type: Date,
      default: null,
    },

    // ==============================
    // Champs ajoutés pour le dashboard admin
    // ==============================

    passportNumber: {
      type: String,
      default: "",
      trim: true,
    },

    idCardNumber: {
      type: String,
      default: "",
      trim: true,
    },

    remark: {
      type: String,
      default: "",
      trim: true,
    },

    pricePerDay: {
      type: Number,
      default: 0,
      min: 0,
    },

    durationDays: {
      type: Number,
      default: 1,
      min: 1,
    },

    totalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    caution: {
      type: Number,
      default: 0,
      min: 0,
    },

    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true, // ajoute createdAt et updatedAt automatiquement
  }
);

const Customer = mongoose.model("Customer", customerSchema)

export default Customer