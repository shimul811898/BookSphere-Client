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

const isProd = Boolean(process.env.VERCEL || process.env.NODE_ENV === "production");

export const auth = betterAuth({
  baseURL: resolvedBaseURL,
  database: mongodbAdapter(db),
  trustedOrigins: async (request) => {
    const origins = [
      "http://localhost:3000",
      "http://localhost:3001",
      "https://*.vercel.app",
      ...(envAuthUrl ? [envAuthUrl] : []),
      ...(vercelProdUrl ? [vercelProdUrl] : []),
      ...(vercelPreviewUrl ? [vercelPreviewUrl] : []),
    ];
    const reqOrigin = request?.headers?.get("origin");
    if (reqOrigin) origins.push(reqOrigin);
    const reqHost = request?.headers?.get("x-forwarded-host") || request?.headers?.get("host");
    const reqProto = request?.headers?.get("x-forwarded-proto") || (isProd ? "https" : "http");
    if (reqHost) origins.push(`${reqProto}://${reqHost}`);
    return Array.from(new Set(origins));
  },
  account: {
    skipStateCookieCheck: true,
  },
  advanced: {
    useSecureCookies: isProd,
    defaultCookieAttributes: {
      sameSite: "lax",
      secure: isProd,
      path: "/",
    },
  },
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
