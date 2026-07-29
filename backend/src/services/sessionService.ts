import prisma from '../../prisma/client.js';
import { NotFoundException, BadRequestException } from '../exceptions/ApiException.js';

/**
 * Simple user agent parsing without external dependencies
 */
function parseUserAgent(userAgent: string) {
  const ua = userAgent.toLowerCase();
  
  // Detect device type
  let deviceType = 'desktop';
  if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
    deviceType = 'mobile';
  } else if (ua.includes('tablet') || ua.includes('ipad')) {
    deviceType = 'tablet';
  }
  
  // Detect browser
  let browser = 'Unknown';
  if (ua.includes('chrome') && !ua.includes('edg')) browser = 'Chrome';
  else if (ua.includes('firefox')) browser = 'Firefox';
  else if (ua.includes('safari') && !ua.includes('chrome')) browser = 'Safari';
  else if (ua.includes('edg')) browser = 'Edge';
  else if (ua.includes('opera')) browser = 'Opera';
  
  // Detect OS
  let os = 'Unknown';
  if (ua.includes('windows')) os = 'Windows';
  else if (ua.includes('mac') && !ua.includes('iphone')) os = 'macOS';
  else if (ua.includes('linux')) os = 'Linux';
  else if (ua.includes('android')) os = 'Android';
  else if (ua.includes('iphone') || ua.includes('ipad')) os = 'iOS';
  
  // Generate device name
  let deviceName = 'Unknown Device';
  if (os === 'Windows') deviceName = 'Windows PC';
  else if (os === 'macOS') deviceName = 'Mac';
  else if (os === 'Linux') deviceName = 'Linux PC';
  else if (os === 'Android') deviceName = 'Android Device';
  else if (os === 'iOS') {
    if (ua.includes('ipad')) deviceName = 'iPad';
    else if (ua.includes('iphone')) deviceName = 'iPhone';
    else deviceName = 'iOS Device';
  }
  
  return { deviceName, deviceType, browser, os };
}

/**
 * Get location from IP address (mock implementation)
 */
async function getLocationFromIP(ipAddress: string): Promise<string> {
  // Mock implementation - in production you'd use a real IP geolocation service
  if (ipAddress === '127.0.0.1' || ipAddress === '::1' || ipAddress.startsWith('192.168.')) {
    return 'Local Development';
  }
  
  // You can integrate with services like:
  // - ipapi.co
  // - ipgeolocation.io
  // - maxmind
  
  return 'Unknown Location';
}

/**
 * Create a new user session (using current schema)
 */
export async function createUserSession(
  userId: string, 
  sessionId: string, 
  userAgent: string, 
  ipAddress: string,
  tenantId: string
) {
  // Set session expiration to 30 days
  const expiration = new Date();
  expiration.setDate(expiration.getDate() + 30);

  const session = await prisma.userSession.create({
    data: {
      userId,
      sessionId,
      userAgent,
      ipAddress,
      tenantId,
      expiration,
      isActive: true
    }
  });

  return session;
}

/**
 * Get all active sessions for a user
 */
export async function getUserSessions(userId: string, currentSessionId?: string) {
  console.log(`getUserSessions - Fetching sessions for user: ${userId}, currentSessionId: ${currentSessionId || 'none'}`);
  
  try {
    const sessions = await prisma.userSession.findMany({
      where: {
        userId,
        isActive: true,
        expiration: {
          gt: new Date()
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`getUserSessions - Found ${sessions.length} active sessions in database`);
    
    return sessions.map(session => {
      const deviceInfo = parseUserAgent(session.userAgent);
      const location = session.ipAddress === '127.0.0.1' || session.ipAddress === '::1' || session.ipAddress.startsWith('192.168.') 
        ? 'Local Development' 
        : 'Unknown Location';
      
      return {
        id: session.id,
        deviceName: deviceInfo.deviceName,
        deviceType: deviceInfo.deviceType,
        browser: deviceInfo.browser,
        os: deviceInfo.os,
        location,
        ipAddress: session.ipAddress,
        lastActiveAt: session.createdAt, // Using createdAt for now
        createdAt: session.createdAt,
        isCurrent: session.sessionId === currentSessionId
      };
    });
  } catch (error) {
    console.error('Error in getUserSessions:', error);
    // Add more detailed logging of the error
    if (error instanceof Error) {
      console.error({
        message: error.message,
        stack: error.stack,
        name: error.name
      });
    }
    throw error; // Re-throw to be caught by the caller
  }
}

/**
 * Terminate a specific session
 */
export async function terminateSession(sessionId: string, userId: string) {
  const session = await prisma.userSession.findFirst({
    where: {
      id: sessionId,
      userId,
      isActive: true
    }
  });

  if (!session) {
    throw new NotFoundException('Session not found');
  }

  await prisma.userSession.update({
    where: { id: sessionId },
    data: { isActive: false }
  });

  return { success: true };
}

/**
 * Terminate all sessions except current one
 */
export async function terminateAllOtherSessions(userId: string, currentSessionId: string) {
  await prisma.userSession.updateMany({
    where: {
      userId,
      sessionId: { not: currentSessionId },
      isActive: true
    },
    data: { isActive: false }
  });

  return { success: true };
}

/**
 * Terminate all sessions for a user
 */
export async function terminateAllSessions(userId: string) {
  await prisma.userSession.updateMany({
    where: {
      userId,
      isActive: true
    },
    data: { isActive: false }
  });

  return { success: true };
}

/**
 * Clean up expired sessions
 */
export async function cleanupExpiredSessions() {
  const result = await prisma.userSession.deleteMany({
    where: {
      OR: [
        { expiration: { lt: new Date() } },
        { isActive: false }
      ]
    }
  });

  return { deletedSessions: result.count };
}

/**
 * Get session by session ID
 */
export async function getSessionBySessionId(sessionId: string) {
  return await prisma.userSession.findUnique({
    where: { sessionId },
    include: { user: true }
  });
}

/**
 * Check if session is valid
 */
export async function validateAndUpdateSession(sessionId: string) {
  console.log(`validateAndUpdateSession called for sessionId: ${sessionId}`);
  
  try {
    // First test the database connection
    await prisma.$queryRaw`SELECT 1`;
    console.log('Database connection test successful');
    
    const session = await prisma.userSession.findUnique({
      where: { sessionId },
      include: { user: true }
    });

    if (!session) {
      console.log(`No session found for sessionId: ${sessionId}`);
      return null;
    }
    
    if (!session.isActive) {
      console.log(`Session ${sessionId} is inactive`);
      return null;
    }
    
    if (session.expiration < new Date()) {
      console.log(`Session ${sessionId} has expired: ${session.expiration}`);
      return null;
    }

    console.log(`Session ${sessionId} is valid`);
    // Touch session activity timestamp
    prisma.userSession.update({
      where: { sessionId },
      data: { lastActiveAt: new Date() }
    }).catch(err => console.error("Error updating lastActiveAt:", err));

    return session;
  } catch (error) {
    console.error('Error in validateAndUpdateSession:', error);
    // Log specific prisma errors
    if (error && typeof error === 'object' && 'code' in error) {
      console.error('Prisma error code:', error.code);
    }
    throw error;
  }
}
