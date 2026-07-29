import prisma from "../../prisma/client.js";
import type { SignFormSession, User } from "@prisma/client";
import { randomUUID } from "crypto";
import { validate as isUUID } from "uuid";
import { sendEmailToLink } from "../services/emailservices.js";
import { PDFGeneratorService } from "./pdfGeneratorService.js";
import type { Employee } from "@prisma/client";
type CreateSignFormSession = Omit<
  SignFormSession,
  "id" | "createdAt" | "updatedAt"
>;
type UpdateSignFormSession = Partial<CreateSignFormSession>;

export const retrieveSignFormSessionById = async (sessionId: string) => {
  // Validate the sessionId
  if (!isUUID(sessionId)) {
    throw new Error("Invalid session ID format");
  }

  const signFormSession = await prisma.signFormSession.findUnique({
    where: { id: sessionId },
    include: {
      employeeDevice: {
        include: {
          employee: {
            include: {
              department: true,
            },
          },
          device: true,
        },
      },
    },
  });

  if (!signFormSession) {
    throw new Error("Sign form session not found");
  }

  return signFormSession;
};

type RetrieveSignFormSessionsOptions = {
  tenantId: string;
  pageIndex?: number;
  pageSize?: number;
};

export const retrieveSignFormSessions = async ({
  tenantId,
  pageIndex,
  pageSize,
}: RetrieveSignFormSessionsOptions) => {
  const usePagination = pageIndex !== undefined && pageSize !== undefined;

  const signFormSessions = await prisma.signFormSession.findMany({
    where: { tenantId }, // don't forget this!
    include: {
      employeeDevice: {
        include: {
          employee: {
            include: {
              department: true,
            },
          },
          device: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    skip: usePagination ? (pageIndex - 1) * pageSize : undefined,
    take: usePagination ? pageSize : undefined,
  });

  return signFormSessions;
};

export const createSignFormSession = async (
  tenantId: string,
  signFormSession: any,
  assignedBy: string
) => {
  // Step 1: Create records inside a transaction
  const { employeeDevice, createdSignFormSession, updateDeviceStatus } =
    await prisma.$transaction(async (prisma) => {
      const employeeDevice = await prisma.employeeDevices.create({
        data: {
          tenantId: tenantId,
          status: "Pending",
          employeeId: signFormSession.employeeId,
          deviceId: signFormSession.deviceId,
          assignedBy,
        },
      });

      const createdSignFormSession = await prisma.signFormSession.create({
        data: {
          employeeDeviceId: employeeDevice.id,
          tenantId: tenantId,
          formId: randomUUID(),
          signed: false,
          signedAt: null,
        },
      });

      const updateDeviceStatus = await prisma.device.update({
        where: { id: signFormSession.deviceId },
        data: {
          status: "Pending",
          assignedAt: new Date(),
          employeeId: signFormSession.employeeId,
        },
      });

      return { employeeDevice, createdSignFormSession, updateDeviceStatus };
    });

  // Step 2: Prepare for sending email
  const employee = (await prisma.employee.findUnique({
    where: { id: signFormSession.employeeId },
    include: { department: true },
  })) as Employee;

  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
  });

  if (!tenant) {
    throw new Error("Tenant not found");
  }

  const baseURL =
    process.env.ENVIRONMENT === "development"
      ? `http://localhost:3000/asset-manager/signature/${createdSignFormSession.id}`
      : `https://it-management-system-eta.vercel.app/asset-manager/signature/${createdSignFormSession.id}`;

  // Step 3: Try to send the email
  if (typeof employee.email === "string" && employee.email.trim() !== "") {
    // Skip email sending in development if SKIP_EMAIL_SENDING is set to true
    if (process.env.SKIP_EMAIL_SENDING === "true") {
      console.log(
        `Email sending skipped for development. Would have sent to: ${employee.email}`
      );
      console.log(`Email link: ${baseURL}`);
      return createdSignFormSession;
    }

    try {
      console.log(`Attempting to send email to: ${employee.email}`);
      console.log(`Using tenant: ${tenant.name}`);
      console.log(`Email link: ${baseURL}`);

      await sendEmailToLink(tenant.name, employee.email, baseURL, tenantId);
      console.log(`Email sent successfully to: ${employee.email}`);
    } catch (error: any) {
      console.error("Error sending email:", error);
      console.error("Error details:", {
        message: error.message,
        code: error.code,
        command: error.command,
        response: error.response,
        responseCode: error.responseCode,
      });

      // Step 4: Roll back by deleting inserted records
      await prisma.signFormSession.delete({
        where: { id: createdSignFormSession.id },
      });

      await prisma.employeeDevices.delete({
        where: { id: employeeDevice.id },
      });

      await prisma.device.update({
        where: { id: signFormSession.deviceId },
        data: { status: "Available", assignedAt: null, employeeId: null },
      });

      throw new Error(
        `Failed to send email to ${employee.email}. Error: ${error.message}. Database changes rolled back.`
      );
    }
  } else {
    console.warn(
      `Employee ${signFormSession.employeeId} has no valid email address`
    );
  }

  return createdSignFormSession;
};

export const updateSignFormSession = async (
  sessionId: string,
  signFormSession: UpdateSignFormSession
) => {
  const updatedSignFormSession = await prisma.signFormSession.update({
    where: { id: sessionId },
    data: signFormSession,
  });

  if (!updatedSignFormSession) {
    throw new Error("No sign form session found to update");
  }
};

export const signFormSession = async (
  sessionId: string,
  signatureData: {
    formId: string;
    date: string;
    deviceDetails: any;
    employeeDetails: any;
    name: string;
    signature: string | null;
    termsAndConditions: string;
    adminSignature?: string | null;
  }
) => {
  const transaction = await prisma.$transaction(async (prisma) => {
    const signFormSession = await prisma.signFormSession.findUnique({
      where: { id: sessionId },
      include: {
        employeeDevice: {
          include: {
            employee: true,
            device: true,
          },
        },
      },
    });

    if (!signFormSession) {
      throw new Error("Sign form session not found");
    }

    if (signFormSession.tenantId) {
      const user = (await prisma.user.findMany({
        where: { tenantId: signFormSession.tenantId },
      })) as User[];

      if (!user.some((a) => a.signatureUrl)) {
        throw new Error("No admin user has a signature created");
      }

      if (!signatureData.adminSignature) {
        signatureData.adminSignature = user.find((a) => a.signatureUrl)?.signatureUrl || null;
      }
    }

    if (!signatureData.adminSignature) {
      throw new Error("Admin signature is required");
    }

    // Generate PDF automatically
    const pdfResult = await PDFGeneratorService.generateAndStorePDF(
      sessionId,
      signatureData
    );

    if (!pdfResult.success) {
      throw new Error(`Failed to generate PDF: ${pdfResult.error}`);
    }

    signFormSession.signed = true;

    await prisma.signFormSession.update({
      where: { id: sessionId },
      data: { signed: true, signedAt: new Date() },
    });

    await prisma.device.update({
      where: { id: signFormSession.employeeDevice?.device.id },
      data: {
        status: "Assigned",
        assignedAt: new Date(),
        employeeId: signFormSession.employeeDevice?.employee.id,
      },
    });

    if (signFormSession.employeeDeviceId) {
      await prisma.employeeDevices.update({
        where: { id: signFormSession.employeeDeviceId },
        data: {
          updatedAt: new Date(),
          status: "Assigned",
          assignedAt: new Date(),
          pdfUrl: pdfResult.filename, // Store filename instead of full URL
        },
      });
    }

    await prisma.notification.create({
      data: {
        tenantId: signFormSession.tenantId,
        type: "signature_completed",
        title: "Accountability Form Signed",
        message: `${signFormSession.employeeDevice?.employee.name} has signed the accountability form for ${signFormSession.employeeDevice?.device.serialNumber}`,
        actionLink: `/asset-manager/devices/${signFormSession.employeeDevice?.device.id}`,
      },
    });

    return { ...signFormSession, pdfUrl: pdfResult.url };
  });

  return transaction;
};

export const deleteSignFormSession = async (sessionId: string) => {
  const deletedSignFormSession = await prisma.signFormSession.delete({
    where: { id: sessionId },
  });

  if (!deletedSignFormSession) {
    throw new Error("No sign form session found to delete");
  }

  return deletedSignFormSession;
};

export const deleteSignFormSessionByEmployeeId = async (employeeId: string) => {
  const deletedSignFormSession = await prisma.signFormSession.deleteMany({
    where: {
      employeeDevice: {
        employee: { id: employeeId },
      },
    },
  });

  if (!deletedSignFormSession) {
    throw new Error("No sign form session found to delete");
  }

  return deletedSignFormSession;
};

export const deleteSignFormSessionByDeviceId = async (deviceId: string) => {
  const deletedSignFormSession = await prisma.signFormSession.deleteMany({
    where: {
      employeeDevice: {
        device: { id: deviceId },
      },
    },
  });

  if (!deletedSignFormSession) {
    throw new Error("No sign form session found to delete");
  }

  return deletedSignFormSession;
};

export const deleteSignFormSessionByTenantId = async (tenantId: string) => {
  const deletedSignFormSession = await prisma.signFormSession.deleteMany({
    where: { tenantId: tenantId },
  });

  if (!deletedSignFormSession) {
    throw new Error("No sign form session found to delete");
  }

  return deletedSignFormSession;
};

export const deleteSignFormSessionByTenantIdAndDeviceId = async (
  tenantId: string,
  deviceId: string
) => {
  const deletedSignFormSession = await prisma.signFormSession.deleteMany({
    where: { tenantId: tenantId, employeeDevice: { device: { id: deviceId } } },
  });

  if (!deletedSignFormSession) {
    throw new Error("No sign form session found to delete");
  }

  return deletedSignFormSession;
};

export const sendSignatureReminder = async (
  formId: string,
  tenantId: string
) => {
  // Get the sign form session details
  const signFormSession = await prisma.signFormSession.findUnique({
    where: { id: formId },
    include: {
      employeeDevice: {
        include: {
          employee: {
            include: {
              department: true,
            },
          },
          device: true,
        },
      },
    },
  });

  if (!signFormSession) {
    throw new Error("Sign form session not found");
  }

  if (signFormSession.signed) {
    throw new Error("Form has already been signed");
  }

  // Get tenant information
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
  });

  if (!tenant) {
    throw new Error("Tenant not found");
  }

  const employee = signFormSession.employeeDevice?.employee;

  if (!employee || !employee.email) {
    throw new Error("Employee email not found");
  }

  // Construct the signature URL
  const baseURL =
    process.env.ENVIRONMENT === "development"
      ? `http://localhost:3000/asset-manager/signature/${formId}`
      : `https://it-management-system-eta.vercel.app/asset-manager/signature/${formId}`;

  try {
    // Import the email service
    const { sendEmailToLink } = await import("../services/emailservices.js");

    console.log(`Sending reminder email to: ${employee.email}`);
    console.log(`Using tenant: ${tenant.name}`);
    console.log(`Email link: ${baseURL}`);

    await sendEmailToLink(tenant.name, employee.email, baseURL, tenantId, true);
    console.log(`Reminder email sent successfully to: ${employee.email}`);

    // Create a notification for the reminder sent
    await prisma.notification.create({
      data: {
        type: "signature_reminder",
        title: "Signature Reminder Sent",
        message: `Reminder sent to ${employee.name} for ${signFormSession.employeeDevice?.device.type} accountability form`,
        tenantId: tenantId,
        formId: formId,
        read: false,
      },
    });

    return {
      success: true,
      message: "Reminder sent successfully",
      emailSent: true,
    };
  } catch (error: any) {
    console.error("Error sending reminder email:", error);
    throw new Error(`Failed to send reminder email: ${error.message}`);
  }
};
