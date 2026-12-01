import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const uri =
  process.env.MONGODB_URL ||
  "mongodb+srv://BookSphere:qJPUVteeFiuh7zsa@cluster0.iti6uao.mongodb.net/?retryWrites=true&w=majority";

const globalForMongo = globalThis;
const client =
  globalForMongo._mongoClient ||
  new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForMongo._mongoClient = client;
}

const db = client.db();

const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "";
const vercelPreviewUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "";

const envAuthUrl = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "";
const resolvedBaseURL =
  process.env.VERCEL && (!envAuthUrl || envAuthUrl.includes("localhost"))
    ? vercelProdUrl || vercelPreviewUrl || "http://localhost:3000"
    : envAuthUrl || vercelProdUrl || vercelPreviewUrl || "http://localhost:3000";

export const auth = betterAuth({
  baseURL: resolvedBaseURL,
  database: mongodbAdapter(db),
  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:3001",
    ...(envAuthUrl ? [envAuthUrl] : []),
    ...(vercelProdUrl ? [vercelProdUrl] : []),
    ...(vercelPreviewUrl ? [vercelPreviewUrl] : []),
    "https://*.vercel.app",
  ],
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
});
