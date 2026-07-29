import { createMiddleware } from 'hono/factory'
import { getCookie } from 'hono/cookie';
import jwt from 'jsonwebtoken'
import type { UserPayLoad } from '../types/jwt.js';

export const adminRoleMiddleware = createMiddleware(async (c, next) => {
  const cookie = getCookie(c, 'token');
  if (!cookie) {
    return c.text('Unauthorized', 401)
  }

  try {
    // const {JWT_SECRET} = env<{JWT_SECRET: string}>(c);
    const JWT_SECRET = process.env.JWT_SECRET as string;
    console.log('JWT_SECRET:', JWT_SECRET)

    if (!JWT_SECRET) {
      console.error('JWT_SECRET is not defined')
      throw new Error('JWT_SECRET is not defined')
    }

    const decode = jwt.verify(cookie, JWT_SECRET) as UserPayLoad;

    if (decode.role.toLocaleLowerCase() !== 'admin') {
      console.log('Your role is:', decode.role)
      return c.text('Forbidden', 403)
    }

    console.log('Your role is:', decode.role)

    return next()
  } catch (error) {
    return c.text('Unauthorized', 401)
  }
});