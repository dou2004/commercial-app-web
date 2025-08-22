import express from "express";
import { registerUser, loginUser ,getLoggedInUser,forgotPassword } from '../controllers/authController.js  ';

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", getLoggedInUser);
router.post("/forgot-password", forgotPassword);

export default router;
