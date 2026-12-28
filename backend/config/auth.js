import "dotenv/config";

import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// ============ ENVIRONMENT VALIDATION ============

const requiredEnv = [
  "MONGODB_URI",
  "BETTER_AUTH_SECRET",
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`${key} is missing in environment variables`);
  }
}

// ============ DATABASE CONNECTION ============

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db();

// ============ TRUSTED ORIGINS ============

const trustedOrigins = [
  "http://localhost:3000",
  "https://ecocollect-smart-waste-platform.vercel.app",
];

// ============ BETTER AUTH CONFIGURATION ============

export const auth = betterAuth({

  // Backend URL
  baseURL:
    process.env.BETTER_AUTH_URL ||
    "http://localhost:5000",

  // Authentication secret
  secret: process.env.BETTER_AUTH_SECRET,

  // Database
  database: mongodbAdapter(db),

  // Email and password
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

  // User additional fields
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

  // Frontend trusted origins
  trustedOrigins: trustedOrigins,
  advanced: {
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
    },
  },

});
