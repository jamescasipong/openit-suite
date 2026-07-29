import { getCookie } from 'hono/cookie';
import { createMiddleware } from 'hono/factory';
import jwt from 'jsonwebtoken';
import { validateAndUpdateSession } from '../services/sessionService.js';

interface AuthContext {
  Variables: {
    user: any; // Consider replacing 'any' with your user type
    sessionId: string; // Add session ID to context
  };
}

export const authMiddleware = createMiddleware<AuthContext>(async (c, next) => {
  // Get token from cookie
  const token = getCookie(c, 'token');

  // Token missing response
  if (!token) {
    return c.json({
      success: false,
      error: 'MISSING_AUTH_TOKEN',
      message: 'Authentication token not found in cookies',
      details: {
        requiredCookie: 'token',
        authenticationMethod: 'cookie-based JWT',
        httpStatus: 401
      },
      actions: [
        'Ensure your client is storing the token cookie',
        'Login again to obtain a new token'
      ],
      // documentation: 'https://your-api-docs.com/authentication'
    }, 401);
  }

  try {
    // Environment validation
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      console.error('JWT_SECRET is missing in environment variables');
      return c.json({
        success: false,
        error: 'SERVER_CONFIG_ERROR',
        message: 'Server authentication configuration incomplete',
        details: {
          missingVariable: 'JWT_SECRET',
          environment: process.env.NODE_ENV || 'development'
        },
        status: 500
      }, 500);
    }

    // Token verification
    const decoded = jwt.verify(token, JWT_SECRET);

    // Type guard for decoded payload
    if (typeof decoded === 'string') {
      throw new Error('Unexpected token payload format');
    }

    // Set user context
    c.set('user', decoded);
    
    // Set session ID if available in token
    if (decoded.userSessionId) {
      c.set('sessionId', decoded.userSessionId);
      
      // Validate session is still active in database
      console.log(`Validating session: ${decoded.userSessionId}`);
      try {
        const session = await validateAndUpdateSession(decoded.userSessionId);
        if (!session) {
          console.log(`Session validation failed for ${decoded.userSessionId} - session not found or inactive`);
          return c.json({
            success: false,
            error: 'SESSION_TERMINATED',
            message: 'Session has been terminated or expired',
            details: {
              sessionId: decoded.userSessionId,
              reason: 'Session not found or inactive in database'
            },
            actions: ['Login again to create a new session'],
            status: 401
          }, 401);
        }
        console.log(`Session validation successful for ${decoded.userSessionId}`);
      } catch (sessionError) {
        console.error('Error validating session:', sessionError);
        return c.json({
          success: false,
          error: 'SESSION_VALIDATION_ERROR',
          message: 'Error validating session',
          details: {
            sessionId: decoded.userSessionId,
            error: sessionError instanceof Error ? sessionError.message : 'Unknown error'
          },
          status: 500
        }, 500);
      }
    }

    // Add debug headers in development
    if (process.env.NODE_ENV === 'development') {
      c.header('X-Auth-Debug', 'token-verified');
      if (decoded.exp) {
        c.header('X-Token-Expiry', new Date(decoded.exp * 1000).toISOString());
      }
    }

    return next();
  } catch (error: any) {
    // Error handling
    let errorResponse = {
      success: false,
      error: 'AUTHENTICATION_FAILED',
      message: 'Token verification failed',
      status: 401,
      // documentation: 'https://your-api-docs.com/token-errors'
    };

    if (error instanceof jwt.TokenExpiredError) {
      Object.assign(errorResponse, {
        error: 'TOKEN_EXPIRED',
        message: 'Authentication token has expired',
        details: {
          expiredAt: new Date(error.expiredAt).toISOString(),
          currentTime: new Date().toISOString()
        },
        actions: ['Refresh your token', 'Re-authenticate to obtain a new token']
      });
    } else if (error instanceof jwt.JsonWebTokenError) {
      Object.assign(errorResponse, {
        error: 'INVALID_TOKEN',
        message: 'Malformed or invalid authentication token',
        details: {
          errorType: error.name,
          innerMessage: error.message
        },
        actions: ['Check token format', 'Obtain a new token through login']
      });
    }

    // Server-side logging
    console.error('Authentication Error:', {
      error: error.name,
      message: error.message,
      tokenPreview: token.substring(0, 8) + '...' + token.slice(-4),
      timestamp: new Date().toISOString()
    });

    return c.json(errorResponse, 401);
  }
});