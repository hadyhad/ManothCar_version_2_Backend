import express from "express";
import Customer from "../models/Customer.js";
import { verifyToken, verifyAdmin } from "../middlewares/verifyToken.js";

const router = express.Router();
router.use(verifyToken, verifyAdmin);

// GET /api/admin/customers
router.get("/", async (req, res) => {
  try {
    const list = await Customer.find().select("-password").sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
});

// PUT /api/admin/customers/:id
router.put("/:id", async (req, res) => {
  try {
    const existing = await Customer.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Client introuvable" });

    const allowed = [
      "phone",
      "passportNumber",
      "idCardNumber",
      "remark",
      "carId",
      "carName",
      "carMatricule",
      "startDate",
      "endDate",
      "pricePerDay",
      "durationDays",
      "totalPrice",
      "caution",
      "paidAmount",
    ];
    allowed.forEach((k) => {
      if (req.body[k] !== undefined) existing[k] = req.body[k];
    });

    const daily = Number(existing.pricePerDay) || 0;
    const days = Number(existing.durationDays) || 1;
    if (daily > 0) existing.totalPrice = daily * days;

    await existing.save();
    res.json(existing);
  } catch (err) {
    res.status(400).json({ message: "Mise à jour impossible", error: err.message });
  }
});

// DELETE /api/admin/customers/:id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Customer.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Client introuvable" });
    res.json({ message: "Client supprimé" });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
});

export default router;