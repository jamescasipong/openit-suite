
import dotenv from "dotenv";

dotenv.config();

const env = process.env.NODE_ENV || "development";

export const API_URL =
    env === "development"
      ? "http://localhost:3001/api/v1"
      : process.env.NEXT_PUBLIC_API_URL2 || "https://it-management-api-delta.vercel.app/api/v1";