import express from 'express';
import { getUserInfo } from '../controllers/navbarController.js';
import authMiddleware from '../middleware/auth.js'; // your JWT auth middleware

const router = express.Router();

router.get('/user', authMiddleware, getUserInfo);

export default router;
