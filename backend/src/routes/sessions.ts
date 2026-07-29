import { Hono } from 'hono';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { 
  getUserSessions, 
  terminateSession, 
  terminateAllOtherSessions 
} from '../services/sessionService.js';

const sessionRouter = new Hono();

/**
 * GET /sessions - Get all active sessions for the current user
 */
sessionRouter.get('/', authMiddleware, async (c) => {
  try {
    console.log('GET /sessions - Starting session fetch');
    
    const user = c.get('user');
    console.log('User from context:', { id: user.id, email: user.email });
    
    const currentSessionId = c.get('sessionId');
    console.log('Current session ID:', currentSessionId);
    
    const sessions = await getUserSessions(user.id, currentSessionId);
    console.log(`Found ${sessions.length} sessions for user`);
    
    return c.json({
      success: true,
      data: sessions
    });
  } catch (error) {
    console.error('Error fetching user sessions:', error);
    // More detailed error logging
    if (error instanceof Error) {
      console.error({
        message: error.message,
        stack: error.stack,
        name: error.name
      });
    }
    return c.json({
      success: false,
      error: 'Failed to fetch sessions',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

/**
 * DELETE /sessions/logout-all - Terminate all other sessions except current
 * This route needs to be defined BEFORE the /:sessionId route to avoid path conflicts
 */
sessionRouter.delete('/logout-all', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const currentSessionId = c.get('sessionId');
    
    let totpToken: string | undefined;
    try {
      const body = await c.req.json();
      totpToken = body.totpToken;
    } catch (e) {
      // No JSON body, that's okay
    }
    
    console.log(`Processing logout-all request for user ${user.id}, current session: ${currentSessionId}`);
    
    // Check if TOTP is enabled for the user (with caching)
    const totpStatus = await getCachedTotpStatus(user.id);
    
    // If TOTP is enabled, require verification
    if (totpStatus.isEnabled) {
      // If no TOTP token was provided
      if (!totpToken) {
        return c.json({
          success: false,
          error: 'TOTP verification required',
          requiresTOTP: true
        }, 400);
      }
      
      // Import verification function only when needed
      const { verifyTotpToken } = await import('../services/totpService.js');
      
      // Verify TOTP token
      const isValid = await verifyTotpToken(user.id, totpToken);
      if (!isValid) {
        return c.json({
          success: false,
          error: 'Invalid TOTP token',
          requiresTOTP: true
        }, 400);
      }
      
      console.log('TOTP verification successful');
    }
    
    await terminateAllOtherSessions(user.id, currentSessionId);
    
    console.log('Successfully terminated all other sessions');
    
    return c.json({
      success: true,
      message: 'All other sessions terminated successfully'
    });
  } catch (error) {
    console.error('Error terminating all sessions:', error);
    return c.json({
      success: false,
      error: 'Failed to terminate sessions'
    }, 500);
  }
});

/**
 * DELETE /sessions/:sessionId - Terminate a specific session
 * This route must be defined AFTER more specific routes like /logout-all
 */
// TOTP status cache - avoid redundant database lookups
const totpStatusCache = new Map<string, {status: {isEnabled: boolean}, timestamp: number}>();
const CACHE_TTL = 10000; // 10 seconds TTL

// Helper function to get TOTP status with caching
async function getCachedTotpStatus(userId: string) {
  const now = Date.now();
  const cached = totpStatusCache.get(userId);
  
  // Return cached value if still fresh
  if (cached && (now - cached.timestamp < CACHE_TTL)) {
    return cached.status;
  }
  
  // Otherwise get fresh status and cache it
  const { getTotpStatus } = await import('../services/totpService.js');
  const status = await getTotpStatus(userId);
  totpStatusCache.set(userId, {
    status,
    timestamp: now
  });
  
  return status;
}

sessionRouter.delete('/:sessionId', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const sessionId = c.req.param('sessionId');
    const currentSessionId = c.get('sessionId');
    
    console.log(`Processing logout request for session ${sessionId}, user ${user.id}`);
    
    if (sessionId === currentSessionId) {
      console.warn('Attempt to terminate current session denied');
      return c.json({
        success: false,
        error: 'Cannot terminate current session'
      }, 400);
    }
    
    let totpToken: string | undefined;
    try {
      const body = await c.req.json();
      totpToken = body.totpToken;
    } catch (e) {
      // No JSON body, that's okay
    }
    
    // Check if TOTP is enabled for the user (with caching)
    const totpStatus = await getCachedTotpStatus(user.id);
    
    // If TOTP is enabled, require verification
    if (totpStatus.isEnabled) {
      // If no TOTP token was provided
      if (!totpToken) {
        return c.json({
          success: false,
          error: 'TOTP verification required',
          requiresTOTP: true
        }, 400);
      }
      
      // Import verification function only when needed
      const { verifyTotpToken } = await import('../services/totpService.js');
      
      // Verify TOTP token
      const isValid = await verifyTotpToken(user.id, totpToken);
      if (!isValid) {
        return c.json({
          success: false,
          error: 'Invalid TOTP token',
          requiresTOTP: true
        }, 400);
      }
      
      console.log('TOTP verification successful');
    }
    
    await terminateSession(sessionId, user.id);
    
    console.log(`Successfully terminated session ${sessionId}`);
    
    return c.json({
      success: true,
      message: 'Session terminated successfully'
    });
  } catch (error) {
    console.error(`Error terminating session ${c.req.param('sessionId')}:`, error);
    return c.json({
      success: false,
      error: 'Failed to terminate session'
    }, 500);
  }
});

export default sessionRouter;
