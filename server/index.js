import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import pool from "./config/db.js";
import productsRoutes from "./routes/productsRoutes.js";
import usersRoutes from "./routes/usersRoutes.js";
import ordersRoutes from "./routes/ordersRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import navbar from "./routes/navbarRoutes.js";


dotenv.config();

const corsOptions={
    origin:["http://localhost:5173"]
}

const app = express();
app.use(cors(corsOptions));
app.use(express.json());

app.use("/api/products", productsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/orders", ordersRoutes);    
app.use("/api/auth", authRoutes);
app.use("/api/navbar", navbar);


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
