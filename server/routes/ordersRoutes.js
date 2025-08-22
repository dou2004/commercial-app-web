import express from "express";
import {
  getAllOrders,
  getOrderById,
  addOrder,
  updateOrder,
  deleteOrder,
  getAllOrdersAdmin
} from "../controllers/ordersControllers.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();


router.use(authMiddleware);

router.get("/", getAllOrders);
router.get("/admin", getAllOrdersAdmin); 
router.get("/:id", getOrderById);
router.post("/", addOrder);
router.put("/:id", updateOrder);
router.delete("/:id", deleteOrder);

export default router;