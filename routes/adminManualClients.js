import express from "express";
import ManualClient from "../models/ManualClient.js";
import { verifyToken, verifyAdmin } from "../middlewares/verifyToken.js";

const router = express.Router();
router.use(verifyToken, verifyAdmin);

// GET /api/admin/manual-clients
router.get("/", async (req, res) => {
  try {
    const list = await ManualClient.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
});

// POST /api/admin/manual-clients
router.post("/", async (req, res) => {
  try {
    const b = req.body;
    if (!b.fullName || !b.phone) {
      return res.status(400).json({ message: "Nom et téléphone requis." });
    }

    const days = Number(b.durationDays) || 1;
    const daily = Number(b.pricePerDay) || 0;
    const totalPrice = daily > 0 ? daily * days : Number(b.totalPrice) || 0;
    const paid = Number(b.paidAmount) || 0;

    const created = await ManualClient.create({
      fullName: b.fullName,
      phone: b.phone,
      email: b.email || "",
      passportNumber: b.passportNumber || "",
      idCardNumber: b.idCardNumber || "",
      carId: b.carId || null,
      carName: b.carName || "",
      carMatricule: b.carMatricule || "",
      pricePerDay: daily,
      startDate: b.startDate || "",
      endDate: b.endDate || "",
      durationDays: days,
      totalPrice,
      caution: Number(b.caution) || 0,
      paidAmount: paid,
      remainingAmount: Math.max(0, totalPrice - paid),
      remark: b.remark || "",
    });

    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: "Création impossible", error: err.message });
  }
});

// PUT /api/admin/manual-clients/:id
router.put("/:id", async (req, res) => {
  try {
    const existing = await ManualClient.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Dossier introuvable" });

    const allowed = [
      "fullName", "phone", "email", "passportNumber", "idCardNumber",
      "carId", "carName", "carMatricule", "pricePerDay",
      "startDate", "endDate", "durationDays",
      "totalPrice", "caution", "paidAmount", "remark",
    ];
    allowed.forEach((k) => {
      if (req.body[k] !== undefined) existing[k] = req.body[k];
    });

    const daily = Number(existing.pricePerDay) || 0;
    const days = Number(existing.durationDays) || 1;
    if (daily > 0) existing.totalPrice = daily * days;

    existing.remainingAmount = Math.max(
      0,
      (Number(existing.totalPrice) || 0) - (Number(existing.paidAmount) || 0)
    );

    await existing.save();
    res.json(existing);
  } catch (err) {
    res.status(400).json({ message: "Mise à jour impossible", error: err.message });
  }
});

// DELETE /api/admin/manual-clients/:id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await ManualClient.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Dossier introuvable" });
    res.json({ message: "Dossier supprimé" });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
});

export default router;