import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import pool from "./config/db.js";
import productsRoutes from "./routes/productsRoutes.js";
import usersRoutes from "./routes/usersRoutes.js";
import ordersRoutes from "./routes/ordersRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import uploadRoutes from "./routes/imageRoute.js";
import wishlistRoutes from "./routes/wishlistRoutes.js"


dotenv.config();

const corsOptions={
    origin:["http://localhost:5173"]
}

const app = express();
app.use(cors(corsOptions));
app.use(express.json());


app.use("/api/products", productsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/carts", ordersRoutes);    
app.use("/api/auth", authRoutes);
app.use("/api/wishlist",wishlistRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/uploads", express.static("uploads"));





pool.connect()
  .then(() => {
    console.log("✅ Database connected");


   

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error("❌ Failed to connect to database:", err.message);
    process.exit(1);
  });
