import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins/jwt";
import { bearer } from "better-auth/plugins/bearer";
import { admin } from "better-auth/plugins/admin";

const client = new MongoClient(process.env.MONGODB_URI || "");
const db = client.db("esports");

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
  },
  /** JWT session cookie cache for stateless, fast session verification */
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60 * 24 * 7, // 1 week — cookies re-validated on each request
      strategy: "jwt", // JWT-based cookie cache (signed, compact)
    },
  },
  user: {
    additionalFields: {
      ffUid: {
        type: "string",
        required: true,
      },
      ffIgn: {
        type: "string",
        required: true,
      },
      ffScreenshotUrl: {
        type: "string",
        required: false,
      },
      avatarUrl: {
        type: "string",
        required: false,
      },
      verificationStatus: {
        type: "string",
        defaultValue: "pending",
      },
      role: {
        type: "string",
        defaultValue: "user",
      },
      walletBalance: {
        type: "number",
        defaultValue: 0,
      },
      totalDeposit: {
        type: "number",
        defaultValue: 0,
      },
      totalWithdraw: {
        type: "number",
        defaultValue: 0,
      },
      totalWinMoney: {
        type: "number",
        defaultValue: 0,
      },
      totalMatch: {
        type: "number",
        defaultValue: 0,
      },
    },
  },
  plugins: [
    /**
     * JWT plugin:
     * - Enables `GET /api/auth/token` to issue short-lived JWTs
     * - Used by the frontend API client to authenticate backend requests
     */
    jwt(),
    /**
     * Bearer plugin:
     * - Allows API routes to authenticate via `Authorization: Bearer <jwt>`
     * - Works with the JWT plugin tokens
     */
   
    /**
     * Admin plugin:
     * - Adds server-side admin role checks
     * - Enables `auth.api.isAdmin()` server-side
     */
    admin({
      defaultRole: "user",
      adminRole: ["admin"],
    }),
  ],
});

export type Auth = typeof auth;