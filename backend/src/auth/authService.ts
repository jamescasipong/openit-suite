import prisma from "../../prisma/client.js";
import { hash } from "bcrypt";
import { compare } from "bcrypt";
import { generateToken, generateRefreshToken } from "../utils/jwtUtils.js";
import { JWT_EXPIRATION } from "../config/envSettings.js";
import type { UserPayLoad } from "../types/jwt.js";
import { BadRequestException, NotFoundException, UnauthorizedException } from "../exceptions/ApiException.js";
import { verifyTotpToken, verifyBackupCode } from "../services/totpService.js";

interface SignIn {
  email: string;
  password: string;
  remember: boolean;
  userAgent: string;
  ipAddress: string;
  totpToken?: string; // Optional TOTP token
}

export const signIn = async ({
  email,
  password,
  remember,
  userAgent,
  ipAddress,
  totpToken,
}: SignIn) => {
  return await prisma.$transaction(
    async (tx: any) => {
      const user = await tx.user.findUnique({
        where: { email: email },
        include: { tenant: true },
      });

      if (!user) {
        throw new NotFoundException("User not found");
      }

      const isPasswordValid = await compare(password, user.password);

      if (!isPasswordValid) {
        throw new BadRequestException("Invalid password");
      }

      const isVerified = user.isVerified;

      if (!isVerified) {
        throw new UnauthorizedException("User is not verified. Please verify your account by checking your email.");
      }

      // Check if TOTP is enabled for this user
      if (user.isTotpEnabled) {
        if (!totpToken) {
          // Return a special response indicating TOTP is required
          return { 
            requiresTotp: true,
            message: "TOTP verification required. Please provide your authenticator code."
          };
        }

        // Verify TOTP token or backup code
        let totpValid = false;
        
        try {
          // First try as TOTP token
          totpValid = await verifyTotpToken(user.id, totpToken);
        } catch (error) {
          // If TOTP verification fails, try as backup code
          try {
            totpValid = await verifyBackupCode(user.id, totpToken);
          } catch (backupError) {
            throw new BadRequestException("Invalid TOTP token or backup code");
          }
        }

        if (!totpValid) {
          throw new BadRequestException("Invalid TOTP token or backup code");
        }
      }

      console.log("remember", { remember });

      const userSession = await tx.userSession.create({
        data: {
          userId: user.id,
          userAgent: userAgent,
          ipAddress: ipAddress,
          tenantId: user.tenantId,
          sessionId: crypto.randomUUID(),
          expiration: new Date(
            Date.now() +
              (remember ? 2592000 * 1000 : Number(JWT_EXPIRATION) * 1000)
          ),
        },
      });

      const userPayload: UserPayLoad = {
        id: user.id,
        email: user.email,
        username: user.username,
        tenantId: user.tenantId,
        role: user.role,
        tenant: user.tenant.name,
        userSessionId: userSession.sessionId,
      };

      // Generate access token
      const token = generateToken(
        userPayload,
        remember ? 2592000 : JWT_EXPIRATION
      ); // 30 days for rememberMe, otherwise default JWT expiration
      
      // Generate refresh token
      const refreshToken = generateRefreshToken(
        user.id,
        userSession.sessionId,
        remember ? '60d' : '30d'  // Longer expiry for remember me
      );

      return { token, refreshToken };
      // Perform any transactional operations here if needed
    },
    {
      timeout: 5000, // Set a timeout of 5 seconds for the transaction
    }
  ); // Set a timeout of 5 seconds for the transaction
};

export const signOut = async (userId: string, userSessionId: string) => {
  const userSession = await prisma.userSession.findUnique({
    where: { sessionId: userSessionId },
  });

  if (!userSession) {
    throw new Error("User session not found");
  }

  if (userSession.userId !== userId) {
    throw new Error("Unauthorized to sign out this session");
  }

  await prisma.userSession.delete({
    where: { sessionId: userSessionId },
  });
};

export const signUp = async (
  email: string,
  username: string,
  password: string,
  tenantId: string
) => {
  const hashedPassword = await hash(password, 10);
  const newUser = await prisma.user.create({
    data: {
      username,
      email,
      password: hashedPassword,
      tenantId: tenantId,
      createdAt: new Date(),
      updatedAt: null,
      role: "ADMIN",
    } as any,
  });

  return newUser;
};

// export const signOut = async (userId: string) => {
//     const user = await prisma.user.findUnique({
//         where: { id: userId },
//     });

//     if (!user) {
//         throw new Error("User not found");
//     }

//     // Invalidate the user's token or perform any other sign-out logic here

//     return { message: "User signed out successfully" };
// }

export const getUserSession = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { tenant: true },
    omit: { password: true },
  });

  if (user?.employeeId) {
    const employee = await prisma.employee.findUnique({
      where: { id: user.employeeId },
      include: { tenant: true },
    });

    if (!employee) {
      throw new Error("Employee not found");
    }

    return { ...user, employee };
  }

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

export const deviceUserSession = async (userSessionId: string) => {
  const userSession = await prisma.userSession.findUnique({
    where: { sessionId: userSessionId },
  });

  if (!userSession) {
    throw new Error("User session not found");
  }

  return userSession;
};

export const resetPassword = async (userId: string, newPassword: string) => {
  const hashedPassword = await hash(newPassword, 10);

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      password: hashedPassword,
      updatedAt: new Date(),
    },
  });

  if (!updatedUser) {
    throw new Error("Error updating password");
  }

  return updatedUser;
};

export const deleteSession = async (userSessionId: string) => {
  const userSession = await prisma.userSession.delete({
    where: { sessionId: userSessionId },
  });

  if (!userSession) {
    throw new Error("Error deleting session");
  }

  return userSession;
};
