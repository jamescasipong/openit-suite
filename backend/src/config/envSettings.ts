// filepath: c:\Users\IT\Documents\it-management-api\src\config\envSettings.ts
import { z } from "zod";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

const envSchema = z.object({
  JWT_EXPIRATION: z.string().default("2592000"),
  JWT_SECRET: z.string().nonempty("JWT_SECRET is required"),
  DATABASE_URL: z.string().nonempty("DATABASE_URL is required"),
  PORT: z.string().default("3001"),
  COOKIE_EXPIRATION: z.string().default("2592000"),
  COOKIE_NAME: z.string().nonempty("COOKIE_NAME is required"),
  COOKIE_NAME_REFRESH: z.string().nonempty("COOKIE_NAME_REFRESH is required"),
});

const parsedEnv = envSchema.parse(process.env);

// Max cookie age of 400 days in seconds (browser limit)
const MAX_COOKIE_AGE = 34560000;

export const COOKIE_NAME: string = parsedEnv.COOKIE_NAME;
export const COOKIE_NAME_REFRESH: string = parsedEnv.COOKIE_NAME_REFRESH;
// Limit refresh token expiration to a maximum of 180 days (to stay well under the 400-day limit)
export const COOKIE_EXPIRATION_REFRESH: number = Math.min(parseInt(parsedEnv.COOKIE_EXPIRATION, 10) * 24, MAX_COOKIE_AGE / 3600);
export const COOKIE_EXPIRATION: number = Math.min(parseInt(parsedEnv.COOKIE_EXPIRATION, 10), MAX_COOKIE_AGE);
export const DATABASE_URL: string = parsedEnv.DATABASE_URL;
export const PORT: number = parseInt(parsedEnv.PORT, 10);
export const JWT_EXPIRATION: number = parseInt(parsedEnv.JWT_EXPIRATION, 10);
export const SECRET_KEY: jwt.Secret = parsedEnv.JWT_SECRET;