import "dotenv/config";

import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// ============ ENVIRONMENT VALIDATION ============

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is missing in environment variables");
}

if (!process.env.BETTER_AUTH_SECRET) {
  throw new Error("BETTER_AUTH_SECRET is missing in environment variables");
}

// ============ DATABASE CONNECTION ============

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db();

// ============ TRUSTED ORIGINS ============

const trustedOrigins = [
  "http://localhost:3000",
  process.env.FRONTEND_URL,
].filter(Boolean).map(origin => origin.replace(/\/$/, ""));

// ============ BETTER AUTH CONFIGURATION ============

export const auth = betterAuth({

  // Backend URL
  baseURL:
    process.env.BETTER_AUTH_URL ||
    "http://localhost:5000",

  // Authentication secret
  secret: process.env.BETTER_AUTH_SECRET,

  // MongoDB database
  database: mongodbAdapter(db),

  // Email and password authentication
  emailAndPassword: {
    enabled: true,
  },

  // Google authentication
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },

  // Additional user fields
  user: {
    additionalFields: {

      phone: {
        type: "string",
        required: false,
      },

      role: {
        type: "string",
        required: false,
        defaultValue: "CUSTOMER",
        input: false,
      },

      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },

    },
  },

  // JWT plugin
  plugins: [jwt()],

  // Allowed frontend origins
  trustedOrigins,

});
