import prisma from "../../prisma/client.js";
import type { Tenant } from "@prisma/client";
import { NotFoundException, BadRequestException } from "../exceptions/ApiException.js";
import nodemailer from "nodemailer";
import { encrypt } from "../utils/emailEncryption.js";

/**
 * Test email credentials by attempting to connect to SMTP server
 */
async function validateEmailCredentials(
  email: string,
  appPassword: string,
  smtpHost: string,
  smtpPort: number,
  secure: boolean
): Promise<{ valid: boolean; error?: string }> {
  try {
    console.log(`🔍 Testing email credentials for: ${email} on ${smtpHost}:${smtpPort}`);

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: secure,
      auth: {
        user: email,
        pass: appPassword,
      },
    });

    // Test the connection
    await transporter.verify();
    
    console.log("✅ Email credentials are valid!");
    return { valid: true };

  } catch (error: any) {
    console.error("❌ Email credentials test failed:", error.message);
    
    // Parse specific error messages
    if (error.code === 'EAUTH') {
      return {
        valid: false,
        error: "Authentication failed. Please check your email and app password."
      };
    } else if (error.code === 'ECONNECTION') {
      return {
        valid: false,
        error: "Connection failed. Please check your SMTP settings and internet connection."
      };
    } else if (error.message.includes('Invalid login')) {
      return {
        valid: false,
        error: "Invalid login credentials. Make sure you're using an App Password for Gmail, not your regular password."
      };
    } else if (error.code === 'ENOTFOUND') {
      return {
        valid: false,
        error: `SMTP host '${smtpHost}' not found. Please check your SMTP server settings.`
      };
    } else {
      return {
        valid: false,
        error: error.message || "Unknown error occurred while testing email connection"
      };
    }
  }
}

type CreateTeant = Omit<Tenant, "id" | "createdAt" | "updatedAt">;
// Get all employees
const retrieveTenants = async (): Promise<Tenant[]> => {
  return await prisma.tenant.findMany();
};

const getTenantById = async (id: string): Promise<Tenant | null> => {
  const tenant = await prisma.tenant.findUnique({
    where: { id },
  });

  if (!tenant) {
    throw new Error("Tenant not found");
  }

  return tenant;
};

const createTenant = async (tenant: CreateTeant) => {
  const newTenant = await prisma.tenant.create({
    data: tenant,
  });

  if (!newTenant) {
    throw new Error("Error creating tenant");
  }

  return newTenant;
};

const deleteTenant = async (id: string): Promise<void> => {
  const deletedTenant = await prisma.tenant.delete({
    where: { id },
  });
  if (!deletedTenant) {
    throw new Error("Error deleting tenant");
  }
};

const updateTenant = async (id: string, tenant: CreateTeant) => {
  const existingTenant = await prisma.tenant.findUnique({
    where: { id },
  });

  if (!existingTenant) {
    throw new Error("Tenant not found");
  }

  const originalTenant = existingTenant;

  const updatedTenant = await prisma.tenant.update({
    where: { id },
    data: tenant,
  });

  return { updatedTenant, originalTenant };
};

export const getEmailProviderByTenantId = async (tenantId: string) => {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: {
      emailProvider: true,
    },
  });

  if (!tenant) {
    throw new NotFoundException("Tenant not found");
  }

  return tenant.emailProvider;
};

export const addOrUpdateEmailToTenant = async (
  tenantId: string,
  emailBody: {
    email: string;
    appPassword: string;
    smtpHost: string;
    smtpPort: number;
    secure: boolean;
    provider?: string; // Optional, set default below if not provided
  }
) => {
  // Validate email credentials before saving
  console.log(`🔍 Validating email credentials for tenant: ${tenantId}`);
  
  const validation = await validateEmailCredentials(
    emailBody.email,
    emailBody.appPassword,
    emailBody.smtpHost,
    emailBody.smtpPort,
    emailBody.secure
  );

  if (!validation.valid) {
    console.error(`❌ Email validation failed for tenant ${tenantId}:`, validation.error);
    throw new BadRequestException(
      `Email configuration is invalid: ${validation.error}`,
      "INVALID_EMAIL_CREDENTIALS"
    );
  }

  console.log(`✅ Email credentials validated successfully for tenant: ${tenantId}`);

  const encryptedPassword = encrypt(emailBody.appPassword);

  // Check if tenant exists
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
  });

  if (!tenant) {
    throw new NotFoundException("Tenant not found");
  }

  // Check if email provider already exists for this tenant
  const existingEmailProvider = await prisma.emailProvider.findUnique({
    where: { tenantId },
  });

  if (!existingEmailProvider) {
    // Create new email provider
    console.log(`📧 Creating new email provider for tenant: ${tenantId}`);
    const newEmailProvider = await prisma.emailProvider.create({
      data: {
        email: emailBody.email,
        appPassword: encryptedPassword,
        smtpHost: emailBody.smtpHost,
        smtpPort: emailBody.smtpPort,
        secure: emailBody.secure,
        provider: emailBody.provider || "smtp",
        tenant: {
          connect: { id: tenantId },
        },
      },
    });
    
    console.log(`✅ Email provider created successfully for tenant: ${tenantId}`);
    return newEmailProvider;
  } else {
    // Update existing email provider
    console.log(`📧 Updating existing email provider for tenant: ${tenantId}`);
    const updatedEmailProvider = await prisma.emailProvider.update({
      where: { tenantId },
      data: {
        email: emailBody.email,
        appPassword: emailBody.appPassword,
        smtpHost: emailBody.smtpHost,
        smtpPort: emailBody.smtpPort,
        secure: emailBody.secure,
        provider: emailBody.provider || "smtp",
      },
    });
    
    console.log(`✅ Email provider updated successfully for tenant: ${tenantId}`);
    return updatedEmailProvider;
  }
};

export const deleteEmailProviderByTenantId = async (tenantId: string) => {
  // Check if tenant exists
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
  });

  if (!tenant) {
    throw new NotFoundException("Tenant not found");
  }

  // Check if email provider exists for this tenant
  const existingEmailProvider = await prisma.emailProvider.findUnique({
    where: { tenantId },
  });

  if (!existingEmailProvider) {
    throw new NotFoundException("Email provider not found for this tenant");
  }

  // Delete the email provider
  const deletedEmailProvider = await prisma.emailProvider.delete({
    where: { tenantId },
  });

  console.log(`✅ Email provider deleted successfully for tenant: ${tenantId}`);
  return deletedEmailProvider;
};

export {
  retrieveTenants,
  createTenant,
  deleteTenant,
  updateTenant,
  getTenantById,
};
