import { rateLimiter } from 'hono-rate-limiter';

export const createAccountLimiter = rateLimiter({
    windowMs: 10 * 60 * 1000, // 10 minutes
    limit: 5,                 // Max 5 requests
    message: 'Too many account creation attempts. Please try again later.',
    keyGenerator: (c) => c.req.header('cf-connecting-ip') || 'unknown',
});

export const signinLimiter = rateLimiter({
  windowMs: 5 * 60 * 1000,  // 5 minutes
  limit: 10,                // Max 10 requests
  message: 'Too many login attempts. Please wait a while before trying again.',
  keyGenerator: (c) => c.req.header('cf-connecting-ip') || 'unknown',
});