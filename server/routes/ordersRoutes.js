import express from "express";
import {
  getAllOrders,
  getOrderById,
  addOrder,
  updateOrder,
  deleteOrder,
} from "../controllers/ordersControllers.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

// All routes protected by authMiddleware
router.use(authMiddleware);

router.get("/", getAllOrders);
router.get("/:id", getOrderById);
router.post("/", addOrder);
router.put("/:id", updateOrder);
router.delete("/:id", deleteOrder);

export default router;