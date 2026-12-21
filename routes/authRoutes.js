import express from "express";
import { register, login } from "../controllers/authController.js";
import { verifyEmail } from "../controllers/verifyEmailController.js";

const router = express.Router();

router.post("/register", register)
router.post("/login", login)
router.get("/verify", verifyEmail)

export default router
