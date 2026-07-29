import nodemailer from "nodemailer";
import prisma from "../../prisma/client.js";
import { decrypt } from "../utils/emailEncryption.js";

// Function to create transporter based on tenant configuration
async function createTransporter(tenantId?: string) {
  if (tenantId) {
    const tenant = await prisma.emailProvider.findUnique({
      where: {
        tenantId,
      },
    });

    if (tenant) {
      return {
        transporter: nodemailer.createTransport({
          host: tenant.smtpHost,
          port: tenant.smtpPort,
          secure: tenant.secure,
          auth: {
            user: tenant.email,
            pass: decrypt(tenant.appPassword),
          },
        }),
        senderEmail: tenant.email
      };
    }
  }

  // Fallback to environment variables
  if (!process.env.GMAILEMAIL || !process.env.PASSWORD) {
    throw new Error("Email configuration not found. Please configure email settings in your tenant settings or ensure environment variables are set.");
  }

  return {
    transporter: nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.GMAILEMAIL!,
        pass: process.env.PASSWORD!,
      },
    }),
    senderEmail: process.env.GMAILEMAIL!
  };
}

// Function to send email
export async function sendEmailToLink(
  organization: string,
  email: string,
  formLink: string,
  tenantId: string,
  isReminder?: boolean
) {
  if (typeof email !== 'string' || email.trim() === '') {
    throw new Error('Email was not saved.')
  }

  const { transporter, senderEmail } = await createTransporter(tenantId);

  const subject = isReminder
    ? `${organization} - Reminder: Please Sign the Accountability Form`
    : `${organization} - Accountability Form`;

  const plainText = isReminder
    ? `This is a reminder to sign the accountability form: ${formLink}`
    : `Please sign the accountability form here: ${formLink}`;

  const htmlMessage = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <title>${isReminder ? 'Reminder to Sign Form' : 'Accountability Form Request'}</title>
    </head>
    <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
      <div style="max-width: 600px; margin: auto; background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
        <h2 style="color: #333;">${isReminder ? 'Reminder: Signature Required' : 'Accountability Form Signature Required'}</h2>
        <p style="font-size: 16px; color: #555;">
          ${
            isReminder
              ? 'This is a friendly reminder to sign the accountability form by clicking the link below:'
              : 'Please sign the following accountability form by clicking the link below:'
          }
        </p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${formLink}" 
             style="background-color: #007BFF; color: white; text-decoration: none; padding: 12px 20px; border-radius: 6px; display: inline-block;">
             Sign the Form
          </a>
        </p>
        <p style="font-size: 14px; color: #999;">
          If you have any questions, feel free to reach out to us.
        </p>
        <p style="font-size: 14px; color: #999;">Thank you!</p>
      </div>
    </body>
  </html>`;

  const mailData = {
    from: {
      name: organization,
      address: senderEmail,
    },
    to: email,
    subject,
    text: plainText,
    html: htmlMessage,
  };

  try {
    console.log(`Attempting to send email from ${senderEmail} to ${email}`);
    console.log(`Subject: ${mailData.subject}`);
    
    const info = await transporter.sendMail(mailData);
    console.log("Email sent successfully: ", info.response);

  } catch (err: any) {
    console.error("Email sending failed:", {
      message: err.message,
      code: err.code,
      command: err.command,
      response: err.response,
      responseCode: err.responseCode
    });
    throw err;
  }
}


export async function sendVerificationCode(
  recipientEmail: string,
  verificationCode: string,
  organization: string = "Your Organization",
  tenantId: string
) {

  const { transporter, senderEmail } = await createTransporter(tenantId);

  const htmlMessage = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <title>Email Verification</title>
    </head>
    <body style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
      <div style="max-width: 600px; margin: auto; background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
        <h2 style="color: #333;">Verify Your Email</h2>
        <p style="font-size: 16px; color: #555;">
          Use the code below to verify your email address:
        </p>
        <div style="font-size: 24px; font-weight: bold; color: #007BFF; text-align: center; margin: 20px 0;">
          ${verificationCode}
        </div>
        <p style="font-size: 14px; color: #999;">
          This code will expire in a few minutes. If you did not request this, please ignore this message.
        </p>
        <p style="font-size: 14px; color: #999;">Thank you,<br>${organization}</p>
      </div>
    </body>
  </html>`;

  const mailData = {
    from: {
      name: organization,
      address: senderEmail,
    },
    to: recipientEmail,
    subject: "Your Verification Code",
    text: `Your verification code is: ${verificationCode}`,
    html: htmlMessage,
  };

  try {
    const info = await transporter.sendMail(mailData);
    console.log("Verification email sent:", info.response);
  } catch (err: any) {
    console.error("Error sending verification email:", err);
    throw err;
  }
}

export async function sendTokenToVerify(
  recipientEmail: string,
  token: string,
  organization: string = "Your Organization",
  verifyUrl?: string, // Optional: URL to verify with token
  tenantId?: string // Optional: Tenant ID for custom email config
) {

  const { transporter, senderEmail } = await createTransporter(tenantId);



  const buttonHtml = verifyUrl
    ? `<p style="text-align: center; margin: 30px 0;">
        <a href="${verifyUrl}?token=${encodeURIComponent(token)}"
           style="background-color: #007BFF; color: white; text-decoration: none; padding: 12px 20px; border-radius: 6px; display: inline-block;">
           Verify Account
        </a>
      </p>`
    : "";

  const htmlMessage = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <title>Token Verification</title>
    </head>
    <body style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
      <div style="max-width: 600px; margin: auto; background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
        <h2 style="color: #333;">Verify Your Account</h2>
        <p style="font-size: 16px; color: #555;">
          Click the button below to verify your account:
        </p>
       
        ${buttonHtml}
        <p style="font-size: 14px; color: #999;">
          This token will expire in a few minutes. If you did not request this, please ignore this message.
        </p>
        <p style="font-size: 14px; color: #999;">Thank you,<br>${organization}</p>
      </div>
    </body>
  </html>`;

  const mailData = {
    from: {
      name: organization,
      address: senderEmail,
    },
    to: recipientEmail,
    subject: "Please Verify Your Account - IT Asset Management System",
    text: `Your verification token is: ${token}${verifyUrl ? `\n\nOr verify here: ${verifyUrl}?token=${token}` : ""}`,
    html: htmlMessage,
  };

  try {
    const info = await transporter.sendMail(mailData);
    console.log("Token verification email sent:", info.response);
  } catch (err: any) {
    console.error("Error sending token verification email:", err);
    throw err;
  }
}


export async function sendPasswordResetToken(
  recipientEmail: string,
  token: string,
  organization: string = "Your Organization",
  resetUrl?: string, // Optional: URL to reset password with token
  tenantId?: string // Optional: Tenant ID for custom email config
) {
  const { transporter, senderEmail } = await createTransporter(tenantId);

  const buttonHtml = resetUrl
    ? `<p style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}?token=${encodeURIComponent(token)}"
           style="background-color: #007BFF; color: white; text-decoration: none; padding: 12px 20px; border-radius: 6px; display: inline-block;">
           Reset Password
        </a>
      </p>`
    : "";

  const htmlMessage = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <title>Password Reset</title>
    </head>
    <body style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
      <div style="max-width: 600px; margin: auto; background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
        <h2 style="color: #333;">Password Reset Request</h2>
        <p style="font-size: 16px; color: #555;">
          We received a request to reset your password. Click the button below to proceed:
        </p>
       
        ${buttonHtml}
        
        <p style="font-size: 14px; color: #555;">
          If you didn't request a password reset, you can safely ignore this email. 
          Your password will remain unchanged unless you use the link above to create a new one.
        </p>
        
        <p style="font-size: 14px; color: #999;">
          This link will expire in 30 minutes. For security reasons, please do not share this email with anyone.
        </p>
        
        <p style="font-size: 14px; color: #999;">Thank you,<br>${organization}</p>
      </div>
    </body>
  </html>`;

  const mailData = {
    from: {
      name: organization,
      address: senderEmail,
    },
    to: recipientEmail,
    subject: "Password Reset Request - IT Asset Management System",
    text: `Your password reset token is: ${token}${resetUrl ? `\n\nOr reset your password here: ${resetUrl}?token=${token}` : ""}`,
    html: htmlMessage,
  };

  try {
    const info = await transporter.sendMail(mailData);
    console.log("Password reset email sent:", info.response);
  } catch (err: any) {
    console.error("Error sending password reset email:", err);
    throw err;
  }
}