
import "dotenv/config";

import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";

import { connectDB } from "./config/db.js";
import { auth } from "./config/auth.js";

import publicRoutes from "./routes/publicRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import extraRoutes from "./routes/extraRoutes.js";

const app = express();

// ============ CORS CONFIGURATION ============

const allowedOrigins = [
  "http://localhost:3000",
  "https://ecocollect-smart-waste-platform.vercel.app",
  process.env.FRONTEND_URL
].filter(Boolean).map(origin => origin.replace(/\/$/, ""));

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header (e.g. Postman)
    if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
      return callback(null, true);
    }

    console.error("Blocked CORS Origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS"
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Cookie"
  ]
};

app.use(cors(corsOptions));

// ============ BODY PARSER ============

app.use(express.json());

// ============ BETTER AUTH ============

// Keep Better Auth handler mounted before other API routes.
app.all("/api/auth/*splat", toNodeHandler(auth));

// ============ API ROUTES ============

app.use("/api", publicRoutes);

app.use("/api/requests", requestRoutes);

app.use("/api", extraRoutes);

// ============ HEALTH CHECK ============

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Smart Waste Collection API is running!",
    status: "success"
  });
});

// ============ ERROR HANDLER ============

app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err.message);

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({
      message: "CORS policy blocked this origin"
    });
  }

  res.status(500).json({
    message: "Internal Server Error"
  });
});

// ============ START SERVER ============

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Allowed frontend origins:", allowedOrigins);
    });

  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();