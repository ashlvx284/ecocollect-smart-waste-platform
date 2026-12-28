import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { toNodeHandler } from "better-auth/node";
import { connectDB } from "./config/db.js";
import { auth } from "./config/auth.js";
import publicRoutes from "./routes/publicRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import extraRoutes from "./routes/extraRoutes.js";

dotenv.config();
connectDB();

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://ecocollect-smart-waste-platform.vercel.app",
    ],
    credentials: true,
  })
);

// Better Auth handler (express.json() এর আগে থাকতে হবে)
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

// Routes
app.use("/api", publicRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api", extraRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Smart Waste Collection API is running!" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));