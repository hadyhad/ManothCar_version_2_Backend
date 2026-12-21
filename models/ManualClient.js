import mongoose from "mongoose";

const manualClientSchema = new mongoose.Schema(
  {
    // Identité (maxlength = on bloque les textes trop longs envoyés exprès)
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, trim: true, lowercase: true, default: "", maxlength: 120 },

    passportNumber: { type: String, trim: true, default: "", maxlength: 40 },
    idCardNumber: { type: String, trim: true, default: "", maxlength: 40 },

    // Véhicule
    carId: { type: mongoose.Schema.Types.ObjectId, ref: "Car", default: null },
    carName: { type: String, trim: true, default: "", maxlength: 80 },
    carMatricule: { type: String, trim: true, default: "", maxlength: 40 },

    // Période & tarif
    pricePerDay: { type: Number, default: 0, min: 0 },
    startDate: { type: String, default: "" }, // format "AAAA-MM-JJ"
    endDate: { type: String, default: "" },
    durationDays: { type: Number, default: 1, min: 1 },

    // Paiement
    totalPrice: { type: Number, default: 0, min: 0 },
    caution: { type: Number, default: 0, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    remainingAmount: { type: Number, default: 0, min: 0 },

    remark: { type: String, trim: true, default: "", maxlength: 500 },
  },
  { timestamps: true }
);

// Calcul automatique avant sauvegarde.
// ⚠️ Mongoose 9 : on n'utilise PLUS "next" dans pre("save").
manualClientSchema.pre("save", function () {
  // Prix total calculé seulement s'il n'a pas été saisi
  // (comme ça, une remise faite à la main n'est pas écrasée)
  if (!this.totalPrice && this.pricePerDay > 0 && this.durationDays > 0) {
    this.totalPrice = this.pricePerDay * this.durationDays;
  }

  // Reste à payer = total - déjà payé (jamais négatif)
  this.remainingAmount = Math.max(0, this.totalPrice - this.paidAmount);
});

export default mongoose.model("ManualClient", manualClientSchema)