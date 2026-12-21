import mongoose from "mongoose";

const carSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, required: true },
    matricule: { type: String, default: "" }, 
    year: { type: Number, default: 2024 },
    pricePerDay: { type: Number, required: true },
    transmission: { type: String, default: "Manuelle" },
    fuel: { type: String, default: "Essence" },
    seats: { type: Number, default: 5 },
    image: { type: String, default: "" },
    description: { type: String, default: "" },
    status: { type: String, default: "available" },
    category_id: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
  },
  { timestamps: true }
)

export default mongoose.model("Car", carSchema)

