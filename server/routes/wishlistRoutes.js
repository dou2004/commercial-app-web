import express from "express";
import { addToWishlist, getWishlist, removeFromWishlist } from "../controllers/wishlistController.js";
import  authMiddleware from "../middleware/auth.js";

const router = express.Router();
router.use(authMiddleware);

router.post("/", addToWishlist);
router.get("/", getWishlist);
router.delete("/:product_id",  removeFromWishlist);

export default router;
