import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import crypto from 'crypto';
import prisma from '../../prisma/client.js';
import { BadRequestException, NotFoundException } from '../exceptions/ApiException.js';

// Encryption key for TOTP secrets (should be stored in environment variables)
// In serverless environments, we need a consistent key or secrets won't decrypt properly
const ENCRYPTION_KEY = process.env.TOTP_ENCRYPTION_KEY || 'default-encryption-key-please-change-in-production';
const ALGORITHM = 'aes-256-cbc';

/**
 * Encrypt sensitive data
 */
function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const key = typeof ENCRYPTION_KEY === 'string' ? Buffer.from(ENCRYPTION_KEY, 'hex') : ENCRYPTION_KEY;
  
  // Ensure key is exactly 32 bytes for AES-256
  const keyBuffer = key.length === 32 ? key : crypto.createHash('sha256').update(key).digest();
  
  const cipher = crypto.createCipheriv(ALGORITHM, keyBuffer, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return iv.toString('hex') + ':' + encrypted;
}

/**
 * Decrypt sensitive data
 */
function decrypt(encryptedData: string): string {
  const parts = encryptedData.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = parts[1];
  
  const key = typeof ENCRYPTION_KEY === 'string' ? Buffer.from(ENCRYPTION_KEY, 'hex') : ENCRYPTION_KEY;
  
  // Ensure key is exactly 32 bytes for AES-256
  const keyBuffer = key.length === 32 ? key : crypto.createHash('sha256').update(key).digest();
  
  const decipher = crypto.createDecipheriv(ALGORITHM, keyBuffer, iv);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

/**
 * Generate TOTP secret and QR code for a user
 */
export async function generateTotpSecret(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { tenant: true }
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  if (user.isTotpEnabled) {
    throw new BadRequestException('TOTP is already enabled for this user');
  }

  // Generate a new secret
  const secret = speakeasy.generateSecret({
    name: `${user.email} (${user.tenant.name})`,
    issuer: 'IT Management System', // Shorter name that won't get truncated
    length: 32
  });

  // Manually construct the correct OTPAuth URL to ensure proper formatting
  const accountName = `${user.email} (${user.tenant.name})`;
  const issuer = 'IT Management System'; // Keep it short and sweet
  
  // Add your logo URL - this MUST be a full HTTPS URL that's publicly accessible
  // The logo should be a square image (ideally 256x256px or 512x512px)
  // Recommended format: PNG (best compatibility)
  // Limited support: JPEG, SVG (may not work in all apps), ICO (not recommended)
  const logoUrl = process.env.TOTP_LOGO_URL || 'https://it-management-system-eta.vercel.app/favicon.png';
  
  const correctOtpAuthUrl = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(accountName)}?secret=${secret.base32}&issuer=${encodeURIComponent(issuer)}&image=${encodeURIComponent(logoUrl)}`;

  console.log('🔍 TOTP Secret Debug Info:');
  console.log('- User Email:', user.email);
  console.log('- Tenant Name:', user.tenant.name);
  console.log('- Issuer:', issuer);
  console.log('- Account Name:', accountName);
  console.log('- Logo URL:', logoUrl);
  console.log('- Secret Base32:', secret.base32);
  console.log('- Original OTPAuth URL:', secret.otpauth_url);
  console.log('- Corrected OTPAuth URL:', correctOtpAuthUrl);
  
  // Let's decode and analyze both URLs
  if (secret.otpauth_url) {
    const actualUrl = decodeURIComponent(secret.otpauth_url);
    const correctedUrl = decodeURIComponent(correctOtpAuthUrl);
    console.log('- Decoded original URL:', actualUrl);
    console.log('- Decoded corrected URL:', correctedUrl);
  }

  // Encrypt the secret before storing
  const encryptedSecret = encrypt(secret.base32);

  // Generate backup codes
  const backupCodes = Array.from({ length: 10 }, () => 
    crypto.randomBytes(4).toString('hex').toUpperCase()
  );
  const encryptedBackupCodes = encrypt(JSON.stringify(backupCodes));

  // Store the encrypted secret in the database (but don't enable TOTP yet)
  await prisma.user.update({
    where: { id: userId },
    data: {
      totpSecret: encryptedSecret,
      totpBackupCodes: encryptedBackupCodes,
      isTotpEnabled: false // Will be enabled after verification
    }
  });

  // Generate QR code using the corrected URL
  const qrCodeDataURL = await QRCode.toDataURL(correctOtpAuthUrl);

  return {
    secret: secret.base32,
    qrCode: qrCodeDataURL,
    backupCodes,
    manualEntryKey: secret.base32,
    otpAuthUrl: correctOtpAuthUrl // Include the corrected URL for debugging
  };
}

/**
 * Enable TOTP for a user after they verify with a valid token
 */
export async function enableTotp(userId: string, token: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  if (!user.totpSecret) {
    throw new BadRequestException('TOTP secret not found. Please generate a new secret first.');
  }

  if (user.isTotpEnabled) {
    throw new BadRequestException('TOTP is already enabled for this user');
  }

  // Decrypt the secret
  const decryptedSecret = decrypt(user.totpSecret);

  // Verify the token
  const verified = speakeasy.totp.verify({
    secret: decryptedSecret,
    encoding: 'base32',
    token: token,
    window: 2 // Allow for some time drift
  });

  if (!verified) {
    throw new BadRequestException('Invalid TOTP token');
  }

  // Enable TOTP
  await prisma.user.update({
    where: { id: userId },
    data: {
      isTotpEnabled: true,
      totpEnabledAt: new Date()
    }
  });

  return true;
}

/**
 * Verify TOTP token for authentication
 */
export async function verifyTotpToken(userId: string, token: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  if (!user.isTotpEnabled || !user.totpSecret) {
    throw new BadRequestException('TOTP is not enabled for this user');
  }

  // Decrypt the secret
  const decryptedSecret = decrypt(user.totpSecret);

  // Verify the token
  const verified = speakeasy.totp.verify({
    secret: decryptedSecret,
    encoding: 'base32',
    token: token,
    window: 2 // Allow for some time drift
  });

  return verified;
}

/**
 * Verify backup code
 */
export async function verifyBackupCode(userId: string, backupCode: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  if (!user.isTotpEnabled || !user.totpBackupCodes) {
    throw new BadRequestException('TOTP is not enabled for this user');
  }

  // Decrypt backup codes
  const decryptedBackupCodes = JSON.parse(decrypt(user.totpBackupCodes));

  // Check if the backup code exists
  const codeIndex = decryptedBackupCodes.indexOf(backupCode.toUpperCase());
  
  if (codeIndex === -1) {
    return false;
  }

  // Remove the used backup code
  decryptedBackupCodes.splice(codeIndex, 1);
  
  // Encrypt and update the remaining backup codes
  const encryptedBackupCodes = encrypt(JSON.stringify(decryptedBackupCodes));
  
  await prisma.user.update({
    where: { id: userId },
    data: {
      totpBackupCodes: encryptedBackupCodes
    }
  });

  return true;
}

/**
 * Disable TOTP for a user
 */
export async function disableTotp(userId: string, password: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  if (!user.isTotpEnabled) {
    throw new BadRequestException('TOTP is not enabled for this user');
  }

  // Verify password before disabling TOTP
  const bcrypt = await import('bcrypt');
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new BadRequestException('Invalid password');
  }

  // Disable TOTP and clear secrets
  await prisma.user.update({
    where: { id: userId },
    data: {
      isTotpEnabled: false,
      totpSecret: null,
      totpBackupCodes: null,
      totpEnabledAt: null
    }
  });

  return true;
}

/**
 * Get TOTP status for a user
 */
export async function getTotpStatus(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      isTotpEnabled: true,
      totpEnabledAt: true
    }
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  return {
    isEnabled: user.isTotpEnabled,
    enabledAt: user.totpEnabledAt
  };
}

/**
 * Generate new backup codes
 */
export async function generateNewBackupCodes(userId: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  if (!user.isTotpEnabled) {
    throw new BadRequestException('TOTP is not enabled for this user');
  }

  // Verify password before generating new backup codes
  const bcrypt = await import('bcrypt');
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new BadRequestException('Invalid password');
  }

  // Generate new backup codes
  const backupCodes = Array.from({ length: 10 }, () => 
    crypto.randomBytes(4).toString('hex').toUpperCase()
  );
  const encryptedBackupCodes = encrypt(JSON.stringify(backupCodes));

  // Update backup codes
  await prisma.user.update({
    where: { id: userId },
    data: {
      totpBackupCodes: encryptedBackupCodes
    }
  });

  return backupCodes;
}
