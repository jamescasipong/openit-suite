import jwt from 'jsonwebtoken';
import { SECRET_KEY } from '../config/envSettings.js';
import { randomUUID } from 'crypto';

/**
 * Generates a JWT access token.
 * @param payload - The payload to encode in the token.
 * @param expiresIn - The expiration time for the token (e.g., '1h', '7d').
 * @returns The signed JWT token.
 */
export function generateToken(payload: object, expiresIn: string | number): string {
    return jwt.sign(payload, SECRET_KEY, { expiresIn } as jwt.SignOptions);
}

/**
 * Generates a JWT refresh token with longer expiry.
 * @param userId - The user ID to associate with the refresh token.
 * @param sessionId - The session ID to associate with the refresh token.
 * @param expiresIn - The expiration time for the token (default: 30 days).
 * @returns The signed JWT refresh token.
 */
export function generateRefreshToken(userId: string, sessionId: string, expiresIn: string | number = '30d'): string {
    // Include minimal information in the refresh token
    const payload = {
        userId,
        sessionId,
        type: 'refresh',
        jti: randomUUID() // JWT ID for additional security and to enable revocation
    };
    
    return jwt.sign(payload, SECRET_KEY, { expiresIn } as jwt.SignOptions);
}

/**
 * Verifies a JWT token.
 * @param token - The token to verify.
 * @returns The decoded payload if the token is valid.
 * @throws An error if the token is invalid or expired.
 */
export function verifyToken(token: string): object | string {
    return jwt.verify(token, SECRET_KEY);
}

/**
 * Decodes a JWT token without verifying its signature.
 * @param token - The token to decode.
 * @returns The decoded payload.
 */
export function decodeToken(token: string): null | { [key: string]: any } | string {
    return jwt.decode(token);
}

export function isJwtExpired(token: string) {
  if (!token) return true;

  try {
    const payloadBase64 = token.split('.')[1];
    const payloadJson = atob(payloadBase64); // Decode Base64
    const payload = JSON.parse(payloadJson);

    if (!payload.exp) return true;

    const currentTime = Math.floor(Date.now() / 1000); // Current time in seconds
    return payload.exp < currentTime;
  } catch (e) {
    console.error("Invalid JWT:", e);
    return true; // Treat as expired if invalid
  }
}