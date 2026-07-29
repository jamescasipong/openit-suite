import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import {
  generateTotpSecret,
  enableTotp,
  disableTotp,
  getTotpStatus,
  generateNewBackupCodes
} from '../services/totpService.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import type { UserPayLoad } from '../types/jwt.js';

type Variables = {
  user: UserPayLoad;
};

const totp = new Hono<{ Variables: Variables }>();

// Schema for TOTP setup
const setupTotpSchema = z.object({
  token: z.string().min(6).max(6).regex(/^\d{6}$/, 'Token must be 6 digits')
});

// Schema for disabling TOTP
const disableTotpSchema = z.object({
  password: z.string().min(1, 'Password is required')
});

// Schema for generating new backup codes
const generateBackupCodesSchema = z.object({
  password: z.string().min(1, 'Password is required')
});

/**
 * Generate TOTP secret and QR code
 * GET /totp/setup
 */
totp.get('/setup', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const result = await generateTotpSecret(user.id);
    
    return c.json({
      success: true,
      data: result
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate TOTP secret';
    return c.json({
      success: false,
      error: errorMessage
    }, 400);
  }
});

/**
 * Enable TOTP after verification
 * POST /totp/enable
 */
totp.post('/enable', authMiddleware, zValidator('json', setupTotpSchema), async (c) => {
  try {
    const user = c.get('user');
    const { token } = c.req.valid('json');
    
    await enableTotp(user.id, token);
    
    return c.json({
      success: true,
      message: 'TOTP has been successfully enabled'
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to enable TOTP';
    return c.json({
      success: false,
      error: errorMessage
    }, 400);
  }
});

/**
 * Disable TOTP
 * POST /totp/disable
 */
totp.post('/disable', authMiddleware, zValidator('json', disableTotpSchema), async (c) => {
  try {
    const user = c.get('user');
    const { password } = c.req.valid('json');
    
    await disableTotp(user.id, password);
    
    return c.json({
      success: true,
      message: 'TOTP has been successfully disabled'
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to disable TOTP';
    return c.json({
      success: false,
      error: errorMessage
    }, 400);
  }
});

/**
 * Get TOTP status
 * GET /totp/status
 */
totp.get('/status', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const status = await getTotpStatus(user.id);
    
    return c.json({
      success: true,
      data: status
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get TOTP status';
    return c.json({
      success: false,
      error: errorMessage
    }, 400);
  }
});

/**
 * Generate new backup codes
 * POST /totp/backup-codes
 */
totp.post('/backup-codes', authMiddleware, zValidator('json', generateBackupCodesSchema), async (c) => {
  try {
    const user = c.get('user');
    const { password } = c.req.valid('json');
    
    const backupCodes = await generateNewBackupCodes(user.id, password);
    
    return c.json({
      success: true,
      data: {
        backupCodes,
        message: 'New backup codes generated successfully. Please save them securely.'
      }
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate backup codes';
    return c.json({
      success: false,
      error: errorMessage
    }, 400);
  }
});

export default totp;
