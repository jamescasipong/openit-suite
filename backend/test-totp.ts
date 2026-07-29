/**
 * TOTP Test Script
 * 
 * This script demonstrates how to test the TOTP functionality.
 * Run this with: npx tsx test-totp.ts
 */

import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import crypto from 'crypto';

async function testTotpGeneration() {
  console.log('🔐 Testing TOTP Generation...\n');

  // Generate a secret (similar to what the service does)
  const secret = speakeasy.generateSecret({
    name: 'test@example.com (Test Tenant)',
    issuer: 'IT Management System',
    length: 32
  });

  console.log('Generated Secret:', secret.base32);
  console.log('OTP Auth URL:', secret.otpauth_url);

  // Generate QR code
  try {
    const qrCodeDataURL = await QRCode.toDataURL(secret.otpauth_url!);
    console.log('QR Code generated successfully (Data URL length:', qrCodeDataURL.length, 'chars)');
  } catch (error) {
    console.error('Error generating QR code:', error);
  }

  // Generate a TOTP token
  const token = speakeasy.totp({
    secret: secret.base32,
    encoding: 'base32'
  });

  console.log('Current TOTP Token:', token);

  // Verify the token
  const verified = speakeasy.totp.verify({
    secret: secret.base32,
    encoding: 'base32',
    token: token,
    window: 2
  });

  console.log('Token Verification:', verified ? '✅ Valid' : '❌ Invalid');

  // Test backup codes generation
  const backupCodes = Array.from({ length: 10 }, () => 
    crypto.randomBytes(4).toString('hex').toUpperCase()
  );

  console.log('\nGenerated Backup Codes:');
  backupCodes.forEach((code, index) => {
    console.log(`${index + 1}. ${code}`);
  });

  console.log('\n✅ TOTP test completed successfully!');
}

// Run the test
testTotpGeneration().catch(console.error);
