import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';
import * as dotenv from 'dotenv';
dotenv.config();

// Ensure you have these in your .env file
const ENCRYPTION_KEY = process.env.EMAIL_ENCRYPTION_KEY || 'default-key-should-be-changed';
const SALT = process.env.EMAIL_ENCRYPTION_SALT || 'default-salt-should-be-changed';

const ALGORITHM = 'aes-256-cbc';
const KEY_LENGTH = 32;

// Derive a consistent key using scrypt
const key = scryptSync(ENCRYPTION_KEY, SALT, KEY_LENGTH);

export function encrypt(text: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
}

export function decrypt(encryptedText: string): string {
  const [ivHex, encrypted] = encryptedText.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}