import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";

const client = new MongoClient(process.env.MONGODB_URI || "");
const db = client.db("esports");

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    // Optional: if you don't provide a client, database transactions won't be enabled.
    client
  }),
  emailAndPassword: { 
    enabled: true, 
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
      totalDeposit:{
        type:'number',
        defaultValue:0
      },
      totalWithdraw:{
        type:'number',
        defaultValue:0
      },
      totalWinMoney:{
        type:'number',
        defaultValue:0
      },
      totalMatch:{
        type:'number',
        defaultValue:0,
      }
    },
  },
});