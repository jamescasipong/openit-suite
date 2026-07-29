import { compare, hash } from "bcrypt";
import prisma from "../../prisma/client.js";
import type { UUID } from "crypto";
import { sendPasswordResetToken, sendTokenToVerify } from "./emailservices.js";
import { generateToken } from "../utils/jwtUtils.js";
import {
  BadRequestException,
  NotFoundException,
} from "../exceptions/ApiException.js";

export const retrieveUsers = async () => {
  return await prisma.user.findMany({
    omit: {
      password: true,
    },
    include: {
      tenant: true,
    },
  });
};

export const createUser = async (user: any) => {
  const newUser = await prisma.user.create({
    data: user,
  });

  if (!newUser) {
    throw new Error("Error creating user");
  }
  return newUser;
};

export const updateUser = async (userId: string, user: any) => {
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: user,
  });

  if (!updatedUser) {
    throw new Error("Error updating user");
  }

  return updatedUser;
};

export const updateUserPassword = async (
  userId: string,
  {
    currentPassword,
    newPassword,
  }: { currentPassword: string; newPassword: string }
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new NotFoundException("User not found");
  }

  if (!user.password) {
    throw new BadRequestException("User does not have a password set");
  }

  const isPasswordValid = await compare(currentPassword, user.password); // <-- FIXED

  if (!isPasswordValid) {
    throw new BadRequestException("Old password is incorrect");
  }

  const hashedPassword = await hash(newPassword, 10);

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  return updatedUser;
};

export const resetPassword = async (userId: string, newPassword: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new NotFoundException("User not found");
  }

  const hashedPassword = await hash(newPassword, 10);

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  if (!updatedUser) {
    throw new Error("Error updating password");
  }

  return updatedUser;
};

export const deleteUser = async (userId: string) => {
  const deletedUser = await prisma.user.delete({
    where: { id: userId },
  });

  if (!deletedUser) {
    throw new Error("Error deleting user");
  }

  return deletedUser;
};
export const retrieveUserById = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    omit: {
      password: true,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

interface CreateUserByInviteProps {
  id?: string;
  email: string;
  password: string;
  username: string;
  inviteCode: string;
}

export const createUserByInvite = async (user: CreateUserByInviteProps) => {
    console.log("Creating user by invite with data:", user);
    await prisma.$transaction(async (prisma: any) => {
      // Retrieve the invitation using the provided inviteCode
      const code = await prisma.invitation.findUnique({
        where: { code: user.inviteCode },
      });

      // Handle case if the invite code doesn't exist
      if (!code) {
        console.log("codeNotFound", code);
        throw new NotFoundException("Invitation code not found");
      }

      // Handle case if the invite code has expired
      if (code.expiration < new Date()) {
        console.log("code.expiration", code.expiration, new Date());
        throw new BadRequestException("Invitation code expired");
      }

      if (code.status === "used") {
        console.log("code.status", code.status);
        throw new BadRequestException("Invitation code already used");
      }

      // Hash the password before saving the user
      const hashedPassword = await hash(user.password, 10);

      // Prepare the data for the new user
      const dataSubmit = {
        username: user.username,
        email: user.email,
        password: hashedPassword,
        tenantId: code.tenantId, // Use the tenantId from the invitation
        role: code.role, // Use the role from the invitation
        createdAt: new Date(),
        isVerified: process.env.SKIP_EMAIL_SENDING === "true",
        verifiedAt: process.env.SKIP_EMAIL_SENDING === "true" ? new Date() : null,
      };

      const existingUser = await prisma.user.findUnique({
        where: { email: user.email },
      });

      if (existingUser) {
        console.log("User with this email already exists");
        throw new BadRequestException("User with this email already exists");
      }
      // Create the new user
      const newUser = await prisma.user.create({
        data: dataSubmit,
      });

      // Update the invitation status to "used"
      await prisma.invitation.update({
        where: { code: user.inviteCode },
        data: { status: "used", email: user.email },
      });

      // If user creation fails, handle error
      if (!newUser) {
        throw new BadRequestException("Error creating user");
      }

      const org = await prisma.tenant.findUnique({
        where: { id: code.tenantId },
      });

      const expirationDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // Set expiration to 7 days from now
      const token = generateToken(
        { id: newUser.id, email: newUser.email },
        Math.floor((expirationDate.getTime() - Date.now()) / 1000) // expiresIn in seconds
      );

      if (process.env.SKIP_EMAIL_SENDING === "true") {
        console.log("Email verification skipped and user automatically verified (local mode).");
      } else {
        try {
          await sendTokenToVerify(
            user.email,
            token,
            org?.name || "Your Organization",
            process.env.NODE_ENV === "production"
              ? "https://it-management-system-eta.vercel.app/verify"
              : "http://localhost:3000/verify",
            code.tenantId // Pass the tenantId for email configuration
          );
        } catch (emailError: any) {
          console.error("Failed to send verification email:", emailError.message);
          console.log("-----------------------------------------");
          console.log("DEVELOPMENT VERIFICATION LINK:");
          console.log(`http://localhost:3000/verify?token=${token}`);
          console.log("-----------------------------------------");
        }
      }

      console.log("newUser", newUser);
      return newUser;
    });
  
};

export const sendTokenForResetPassword = async (email: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { tenant: true }, // Include tenant data
  });

  if (!user) {
    throw new NotFoundException("User not found");
  }

  const expirationDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // Set expiration to 7 days from now
  const token = generateToken(
    { id: user.id, email: user.email },
    Math.floor((expirationDate.getTime() - Date.now()) / 1000) // expiresIn in seconds
  );
  await sendPasswordResetToken(
    user.email,
    token,
    user.tenant?.name || "Your Organization",
    process.env.NODE_ENV === "production"
      ? "https://it-management-system-eta.vercel.app/reset-password"
      : "http://localhost:3000/reset-password",
    user.tenantId // Pass the tenantId for email configuration
  );
};

export const addSignatureToUser = async (userId: string, signature: string) => {
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { signatureUrl: signature },
  });
  if (!updatedUser) {
    throw new Error("Error updating user signature");
  }
  return updatedUser;
};

export const verifyUser = async (userId: string) => {
  console.log("getting userId", userId);
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (user === null) {
    console.log("User not found");
    throw new NotFoundException("User not found");
  }

  console.log("user.isVerified", user.isVerified);
  if (user.isVerified) {
    throw new BadRequestException("User already verified");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { isVerified: true, verifiedAt: new Date() },
  });
};

type CreateUserWithTenant = Omit<CreateUserByInviteProps, "inviteCode"> & {
  tenantName: string;
};

export const createUserWithTenant = async (
  createUserWithTenantDTO: CreateUserWithTenant
) => {
  const { tenantName, ...newUser } = createUserWithTenantDTO;

  // Hash password before transaction
  const hashedPassword = await hash(newUser.password, 10);

  // Store result of transaction (tenant and newly created user)
  const { tenant, user } = await prisma.$transaction(async (prisma) => {
    const existingUser = await prisma.user.findUnique({
      where: { email: newUser.email },
    });

    if (existingUser) {
      throw new BadRequestException("User with this email already exists");
    }

    const tenant = await prisma.tenant.create({
      data: {
        name: tenantName || "Default Tenant Name",
        createdAt: new Date(),
      },
    });

    const user = await prisma.user.create({
      data: {
        ...newUser,
        password: hashedPassword,
        tenantId: tenant.id,
        role: "ADMIN",
        createdAt: new Date(),
        isVerified: process.env.SKIP_EMAIL_SENDING === "true",
        verifiedAt: process.env.SKIP_EMAIL_SENDING === "true" ? new Date() : null,
      },
    });

    await prisma.deparment.createMany({
      data: [
        { name: "HR", tenantId: tenant.id },
        { name: "IT", tenantId: tenant.id },
        { name: "Finance", tenantId: tenant.id },
        { name: "Marketing", tenantId: tenant.id },
      ],
    });

    await prisma.employeeStatus.createMany({
      data: [
        { status: "Active", tenantId: tenant.id },
        { status: "Resigned", tenantId: tenant.id },
      ],
    });

    return { tenant, user };
  });

  // ✅ Now send the email outside the transaction
  const expirationDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  const token = generateToken(
    { id: user.id, email: user.email },
    Math.floor((expirationDate.getTime() - Date.now()) / 1000) // expiresIn in seconds
  );

  if (process.env.SKIP_EMAIL_SENDING === "true") {
    console.log("Email verification skipped and user automatically verified (local mode).");
  } else {
    try {
      await sendTokenToVerify(
        user.email,
        token,
        tenant.name || "Your Organization",
        process.env.NODE_ENV === "production"
          ? "https://it-management-system-eta.vercel.app/verify"
          : "http://localhost:3000/verify"
      );
    } catch (emailError: any) {
      console.error("Failed to send verification email:", emailError.message);
      console.log("-----------------------------------------");
      console.log("DEVELOPMENT VERIFICATION LINK:");
      console.log(`http://localhost:3000/verify?token=${token}`);
      console.log("-----------------------------------------");
    }
  }

  return tenant;
};

