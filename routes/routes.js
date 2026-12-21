import express from "express";

import authRoutes from "./authRoutes.js";
import adminRoutes from "./adminRoutes.js";
import customerRoutes from "./customerRoutes.js";
import categoryRoutes from "./categoryRoutes.js";
import carRoutes from "./carRoutes.js";
import rentalRoutes from "./rentalRoutes.js";

// ==== dashboard ====
import adminManualClientsRoutes from "./adminManualClients.js";
import adminCustomersRoutes from "./adminCustomers.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/customers", customerRoutes);
router.use("/categories", categoryRoutes);
router.use("/cars", carRoutes);
router.use("/rentals", rentalRoutes);

// Routes spécifiques admin (à monter AVANT /admin générique)
router.use("/admin/customers", adminCustomersRoutes);
router.use("/admin/manual-clients", adminManualClientsRoutes);

// Route admin générique (doit rester en dernier)
router.use("/admin", adminRoutes);

export default router;