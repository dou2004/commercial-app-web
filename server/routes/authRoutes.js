import express from "express";
import { registerUser, loginUser ,getLoggedInUser } from '../controllers/authController.js  ';

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", getLoggedInUser);

export default router;
