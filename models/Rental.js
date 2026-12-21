import mongoose from "mongoose";

const rentalSchema = new mongoose.Schema(
  {
    customer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    car_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    totalPrice: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "rejected", "cancelled"],
      default: "pending",
    },

    // Informations demandées dans le formulaire de réservation
    fullName: {
      type: String,
      default: "",
    },

    contactEmail: {
      type: String,
      default: "",
    },

    phone: {
      type: String,
      required: true,
    },

    address: {
      type: String,
      required: true,
    },

    city: {
      type: String,
      default: "Alger",
    },

    birthDate: {
      type: Date,
      required: true,
    },

    licenseNumber: {
      type: String,
      required: true,
    },

    licenseDate: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Rental = mongoose.model("Rental", rentalSchema);

export default Rental;
