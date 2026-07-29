// import { jsPDF } from 'jspdf';
// import { StorageService } from './storageService.js';
// import prisma from '../../prisma/client.js';

// interface GeneratePDFOptions {
//   formId: string;
//   date: string;
//   deviceDetails: any;
//   employeeDetails: any;
//   name: string;
//   signature: string | null;
//   termsAndConditions: string;
//   adminSignature?: string | null;
// }

// export class PDFGeneratorService {
//   static async generateAndStorePDF(
//     signFormSessionId: string,
//     options: GeneratePDFOptions
//   ): Promise<{ success: boolean; url?: string; filename?: string; error?: string }> {
//     try {
//       return await prisma.$transaction(async (tx) => {
//         // Get the sign form session to find the related employeeDevice
//         const signFormSession = await tx.signFormSession.findUnique({
//           where: { id: signFormSessionId },
//           include: {
//             employeeDevice: {
//               include: {
//                 employee: true,
//                 device: true
//               }
//             }
//           }
//         });

//         if (!signFormSession) {
//           throw new Error('Sign form session not found');
//         }

//         // Generate PDF
//         const pdfDataUri = await PDFGeneratorService.generatePDF(options);
//         if (!pdfDataUri) {
//           throw new Error('Failed to generate PDF');
//         }

//         // Create filename in the old format: deviceSerial_EmployeeName_sessionId_timestamp.pdf
//         const deviceSerial = signFormSession.employeeDevice?.device?.serialNumber || 'UNKNOWN';
//         const employeeName = signFormSession.employeeDevice?.employee?.name?.replace(/\s+/g, '_') || 'UNKNOWN';
//         const fileName = `forms/${deviceSerial}_${employeeName}_${signFormSessionId}_${Date.now()}.pdf`;
        
//         // Upload to storage
//         const uploadResult = await StorageService.uploadPDF(pdfDataUri, fileName);
//         if (uploadResult.error) {
//           throw new Error(`Failed to upload PDF: ${uploadResult.error}`);
//         }

//         // Update the SignFormSession to mark as signed
//         await tx.signFormSession.update({
//           where: { id: signFormSessionId },
//           data: { 
//             signed: true,
//             signedAt: new Date()
//           }
//         });

//         // Update the EmployeeDevices record with just the filename (not full URL)
//         if (signFormSession.employeeDeviceId) {
//           await tx.employeeDevices.update({
//             where: { id: signFormSession.employeeDeviceId },
//             data: { 
//               pdfUrl: fileName, // Store just the filename, not the full URL
//               status: 'COMPLETED'
//             }
//           });
//         }

//         return {
//           success: true,
//           url: uploadResult.url || undefined,
//           filename: fileName
//         };

//       });
//     } catch (error) {
//       console.error('PDF generation and storage failed:', error);
//       return {
//         success: false,
//         error: error instanceof Error ? error.message : 'Unknown error occurred'
//       };
//     }
//   }

//   private static async generatePDF(options: GeneratePDFOptions): Promise<string | null> {
//     try {
//       const doc = new jsPDF({
//         orientation: "portrait",
//         unit: "mm",
//         format: "a4",
//       });

//       // Set professional fonts
//       doc.setFont("helvetica", "normal");
//       const employeeEmail = options.employeeDetails.email?.trim() || "N/A";

//       // Colors
//       const primaryColor = "#2c3e50";
//       const secondaryColor = "#7f8c8d";
//       const accentColor = "#3498db";

//       // Company logo handling (for backend, we'll use text fallback)
//       // const addCompanyLogo = () => {
//       //   try {
//       //     // In backend, we'll use text fallback since we don't have easy access to images
//       //     doc.setFontSize(16);
//       //     doc.setTextColor(primaryColor);
//       //     doc.setFont("helvetica", "bold");
//       //     doc.text("IT MANAGEMENT SYSTEM", 15, 20);
//       //     return 25; // Return y-position
//       //   } catch (error) {
//       //     console.warn("Using text fallback for company logo");
//       //     doc.setFontSize(16);
//       //     doc.setTextColor(primaryColor);
//       //     doc.setFont("helvetica", "bold");
//       //     doc.text("COMPANY LOGO", 15, 20);
//       //     return 25;
//       //   }
//       // };

//       const addCompanyLogo = () => {
//       try {
//         // Calculate proportional dimensions
//         const originalWidth = 335; // original image width in pixels
//         const originalHeight = 52; // original image height in pixels
        
//         // Target width in mm (keeping aspect ratio)
//         const targetWidth = 40; // mm
//         const targetHeight = (originalHeight / originalWidth) * targetWidth;
        
//         // Add image with proper scaling
//         doc.addImage(
//           "/images/armynavy.jpg", 
//           "JPEG", 
//           15, 
//           10, 
//           targetWidth, 
//           targetHeight
//         );
        
//         return targetHeight + 10 + 5; // Return y-position after logo (with padding)
//       } catch (error) {
//         console.warn("Could not load company logo, using text fallback");
//         doc.setFontSize(16);
//         doc.setTextColor(primaryColor);
//         doc.setFont("helvetica", "bold");
//         doc.text("COMPANY LOGO", 15, 20);
//         return 25; // Return fallback y-position
//       }
//     };

//       const logoBottomY = addCompanyLogo();

//       // Title section
//       doc.setFontSize(20);
//       doc.setTextColor(primaryColor);
//       doc.setFont("helvetica", "bold");
//       doc.text("IT ASSET MANAGEMENT", 105, logoBottomY + 5, { align: "center" });
      
//       doc.setFontSize(16);
//       doc.setTextColor(accentColor);
//       doc.text("Device Accountability Form", 105, logoBottomY + 13, { align: "center" });

//       // Form ID and date
//       doc.setFontSize(10);
//       doc.setTextColor(secondaryColor);
//       doc.setFont("helvetica", "normal");
//       doc.text(`Form ID: ${options.formId}`, 20, logoBottomY + 25);
//       doc.text(`Date: ${options.date}`, 180, logoBottomY + 25, { align: "right" });

//       // Horizontal divider
//       doc.setDrawColor(200, 200, 200);
//       doc.setLineWidth(0.3);
//       doc.line(15, logoBottomY + 30, 195, logoBottomY + 30);

//       // Two-column layout
//       const leftColumn = 20;
//       const rightColumn = 110;
//       const startY = logoBottomY + 45;
//       const sectionSpacing = 8;
//       const itemSpacing = 6;

//       // Device details section
//       doc.setFillColor(245, 245, 245);
//       doc.rect(leftColumn - 5, startY - 10, 85, 50, "F");
//       doc.setFontSize(14);
//       doc.setTextColor(primaryColor);
//       doc.setFont("helvetica", "bold");
//       doc.text("DEVICE DETAILS", leftColumn, startY);

//       doc.setFontSize(11);
//       doc.setTextColor(secondaryColor);
//       doc.setFont("helvetica", "normal");
//       if (options.deviceDetails) {
//         let yOffset = startY + sectionSpacing;
//         doc.text(`Type:`, leftColumn, yOffset);
//         doc.setTextColor(primaryColor);
//         doc.text(options.deviceDetails.type || 'N/A', leftColumn + 15, yOffset);
//         yOffset += itemSpacing;
        
//         doc.setTextColor(secondaryColor);
//         doc.text(`Brand:`, leftColumn, yOffset);
//         doc.setTextColor(primaryColor);
//         doc.text(options.deviceDetails.brand || 'N/A', leftColumn + 15, yOffset);
//         yOffset += itemSpacing;
        
//         doc.setTextColor(secondaryColor);
//         doc.text(`Model:`, leftColumn, yOffset);
//         doc.setTextColor(primaryColor);
//         doc.text(options.deviceDetails.model || 'N/A', leftColumn + 15, yOffset);
//         yOffset += itemSpacing;
        
//         doc.setTextColor(secondaryColor);
//         doc.text(`Serial Number:`, leftColumn, yOffset);
//         doc.setTextColor(primaryColor);
//         doc.text(options.deviceDetails.serialNumber || 'N/A', leftColumn + 30, yOffset);
//       }

//       // Employee details section
//       doc.setFillColor(245, 245, 245);
//       doc.rect(rightColumn - 5, startY - 10, 85, 50, "F");
//       doc.setFontSize(14);
//       doc.setTextColor(primaryColor);
//       doc.setFont("helvetica", "bold");
//       doc.text("EMPLOYEE DETAILS", rightColumn, startY);

//       doc.setFontSize(11);
//       doc.setTextColor(secondaryColor);
//       doc.setFont("helvetica", "normal");
//       if (options.employeeDetails) {
//         let yOffset = startY + sectionSpacing;
//         doc.text(`Name:`, rightColumn, yOffset);
//         doc.setTextColor(primaryColor);
//         doc.text(options.employeeDetails.name || 'N/A', rightColumn + 15, yOffset);
//         yOffset += itemSpacing;
        
//         doc.setTextColor(secondaryColor);
//         doc.text(`Email:`, rightColumn, yOffset);
//         doc.setTextColor(primaryColor);
//         doc.text(employeeEmail, rightColumn + 15, yOffset);
//         yOffset += itemSpacing;
        
//         doc.setTextColor(secondaryColor);
//         doc.text(`Department:`, rightColumn, yOffset);
//         doc.setTextColor(primaryColor);
//         doc.text(options.employeeDetails.department?.name || 'N/A', rightColumn + 25, yOffset);
//         yOffset += itemSpacing;
        
//         doc.setTextColor(secondaryColor);
//         doc.text(`Position:`, rightColumn, yOffset);
//         doc.setTextColor(primaryColor);
//         doc.text(options.employeeDetails.position || 'N/A', rightColumn + 20, yOffset);
//       }

//       // Terms and conditions section
//       const termsY = startY + 70;
//       const termsHeight = 80;
      
//       doc.setFontSize(12);
//       doc.setTextColor(primaryColor);
//       doc.setFont("helvetica", "bold");
//       doc.text("TERMS AND CONDITIONS", 20, termsY);

//       doc.setFillColor(250, 250, 250);
//       doc.rect(15, termsY + 5, 180, termsHeight, "F");
//       doc.setDrawColor(220, 220, 220);
//       doc.rect(15, termsY + 5, 180, termsHeight, "S");
      
//       doc.setFontSize(8);
//       doc.setTextColor(secondaryColor);
      
//       const termsLines = doc.splitTextToSize(options.termsAndConditions.trim(), 170);
//       doc.text(termsLines, 20, termsY + 10, {
//         lineHeightFactor: 1.1
//       });

//       // Signature section
//       const signatureY = termsY + termsHeight + 30;
      
//       doc.setDrawColor(220, 220, 220);
//       doc.setLineWidth(0.5);
//       doc.roundedRect(15, signatureY - 5, 180, 40, 2, 2, "S");
      
//       doc.setFontSize(12);
//       doc.setTextColor(primaryColor);
//       doc.setFont("helvetica", "bold");
//       doc.text("EMPLOYEE ACKNOWLEDGMENT", 20, signatureY);
      
//       doc.setFontSize(10);
//       doc.setTextColor(secondaryColor);
//       doc.setFont("helvetica", "normal");
//       doc.text(
//         `I, ${options.name}, acknowledge receipt of the above equipment and agree to the terms`,
//         20,
//         signatureY + 8
//       );

//       // Employee signature section
//       doc.setDrawColor(150, 150, 150);
//       doc.line(20, signatureY + 25, 80, signatureY + 25);
//       doc.setFontSize(8);
//       doc.text("Employee Signature", 20, signatureY + 30);

//       if (options.signature) {
//         try {
//           doc.addImage(
//             options.signature,
//             "PNG",
//             20,
//             signatureY + 15,
//             50,
//             15
//           );
//         } catch (error) {
//           console.warn("Could not add employee signature image:", error);
//         }
//       }

//       // Admin signature section
//       doc.setDrawColor(150, 150, 150);
//       doc.line(105, signatureY + 25, 165, signatureY + 25);
//       doc.setFontSize(8);
//       doc.text("Admin Signature", 105, signatureY + 30);

//       if (options.adminSignature) {
//         try {
//           doc.addImage(
//             options.adminSignature,
//             "PNG",
//             105,
//             signatureY + 15,
//             50,
//             15
//           );
//         } catch (error) {
//           console.warn("Could not add admin signature image:", error);
//         }
//       }

//       // Date line
//       doc.line(170, signatureY + 25, 190, signatureY + 25);
//       doc.text("Date", 170, signatureY + 30);
//       doc.setFontSize(9);
//       doc.text(options.date, 170, signatureY + 22);

//       // Footer
//       doc.setFontSize(7);
//       doc.setTextColor(150, 150, 150);
//       doc.text(
//         `© ${new Date().getFullYear()} IT Asset Management System`,
//         105,
//         287,
//         { align: "center" }
//       );
//       doc.text(
//         "Electronically generated document - No physical signature required",
//         105,
//         290,
//         { align: "center" }
//       );

//       return doc.output("datauristring");
//     } catch (error) {
//       console.error("Error generating PDF:", error);
//       return null;
//     }
//   }
// }


import { jsPDF } from 'jspdf';
import { StorageService } from './storageService.js';
import prisma from '../../prisma/client.js';

interface GeneratePDFOptions {
  formId: string;
  date: string;
  deviceDetails: any;
  employeeDetails: any;
  name: string;
  signature: string | null;
  termsAndConditions: string;
  adminSignature?: string | null;
}

export class PDFGeneratorService {
  static async generateAndStorePDF(
    signFormSessionId: string,
    options: GeneratePDFOptions
  ): Promise<{ success: boolean; url?: string; filename?: string; error?: string }> {
    try {
      return await prisma.$transaction(async (tx) => {
        // Get the sign form session to find the related employeeDevice
        const signFormSession = await tx.signFormSession.findUnique({
          where: { id: signFormSessionId },
          include: {
            employeeDevice: {
              include: {
                employee: true,
                device: true
              }
            }
          }
        });

        if (!signFormSession) {
          throw new Error('Sign form session not found');
        }

        // Generate PDF
        const pdfDataUri = await PDFGeneratorService.generatePDF(options);
        if (!pdfDataUri) {
          throw new Error('Failed to generate PDF');
        }

        // Create filename in the old format: deviceSerial_EmployeeName_sessionId_timestamp.pdf
        const deviceSerial = signFormSession.employeeDevice?.device?.serialNumber || 'UNKNOWN';
        const employeeName = signFormSession.employeeDevice?.employee?.name?.replace(/\s+/g, '_') || 'UNKNOWN';
        const fileName = `forms/${deviceSerial}_${employeeName}_${signFormSessionId}_${Date.now()}.pdf`;
        
        // Upload to storage
        const uploadResult = await StorageService.uploadPDF(pdfDataUri, fileName);
        if (uploadResult.error) {
          throw new Error(`Failed to upload PDF: ${uploadResult.error}`);
        }

        // Update the SignFormSession to mark as signed
        await tx.signFormSession.update({
          where: { id: signFormSessionId },
          data: { 
            signed: true,
            signedAt: new Date()
          }
        });

        // Update the EmployeeDevices record with just the filename (not full URL)
        if (signFormSession.employeeDeviceId) {
          await tx.employeeDevices.update({
            where: { id: signFormSession.employeeDeviceId },
            data: { 
              pdfUrl: fileName, // Store just the filename, not the full URL
              status: 'COMPLETED'
            }
          });
        }

        return {
          success: true,
          url: uploadResult.url || undefined,
          filename: fileName
        };

      });
    } catch (error) {
      console.error('PDF generation and storage failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private static async generatePDF(options: GeneratePDFOptions): Promise<string | null> {
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      // Set professional fonts
      doc.setFont("helvetica", "normal");
      const employeeEmail = options.employeeDetails.email?.trim() || "N/A";

      // Colors
      const primaryColor = "#000000";
      const secondaryColor = "#666666";

      // Header section - following the sample format
      const addHeaderSection = () => {
        // Main title
        doc.setFontSize(14);
        doc.setTextColor(primaryColor);
        doc.setFont("helvetica", "bold");
        doc.text("HQ ACCOUNTABILITY FORM", 105, 20, { align: "center" });

        // Header information table-like structure
        const headerY = 30;
        const leftCol = 20;
        const rightCol = 110;
        
        // Left column headers
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        
        // Effective Date
        doc.text("Effective Date:", leftCol, headerY);
        doc.text(options.date, leftCol + 30, headerY);
        
        // Brand
        doc.text("BRAND:", leftCol, headerY + 6);
        doc.text("ALL BRANDS", leftCol + 30, headerY + 6);
        
        // Doc ID (using formId and employee name)
        const employeeName = options.employeeDetails.name?.replace(/\s+/g, '-') || 'Unknown';
        const docId = `ANIT-(01A)HHI(HAF)-${employeeName}-Device-00`;
        doc.text("Doc ID:", leftCol, headerY + 12);
        doc.text(docId, leftCol + 30, headerY + 12);

        // Right column headers
        doc.text("Rev No:", rightCol, headerY);
        doc.text("00", rightCol + 20, headerY);
        
        doc.text("Page No:", rightCol, headerY + 6);
        doc.text("1 of 1", rightCol + 20, headerY + 6);

        // Copyright notice
        doc.setFontSize(8);
        doc.setFont("helvetica", "italic");
        doc.text("This document is a property of ArmyNavy Burger Inc. Unauthorized replication is strictly prohibited.", 
                 105, headerY + 20, { align: "center" });

        // Signature lines at bottom of header
        const sigY = headerY + 30;
        
        // Prepared by line
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text("Prepared by:", leftCol, sigY);
        doc.line(leftCol + 20, sigY + 2, leftCol + 60, sigY + 2);
        doc.text("Department Specialist", leftCol + 25, sigY + 8);
        
        // Reviewed by line
        doc.text("Reviewed by:", leftCol, sigY + 15);
        doc.line(leftCol + 20, sigY + 17, leftCol + 60, sigY + 17);
        doc.text("Department Officer", leftCol + 25, sigY + 23);

        // Approved by line
        doc.text("Approved by:", rightCol, sigY);
        doc.line(rightCol + 20, sigY + 2, rightCol + 60, sigY + 2);
        doc.text("Department Head Position", rightCol + 25, sigY + 8);

        return sigY + 35; // Return Y position for content to start
      };

      const contentStartY = addHeaderSection();

      // Add a separator line
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.line(15, contentStartY, 195, contentStartY);

      // Title section for the main content
      doc.setFontSize(16);
      doc.setTextColor(primaryColor);
      doc.setFont("helvetica", "bold");
      doc.text("IT ASSET MANAGEMENT", 105, contentStartY + 15, { align: "center" });
      
      doc.setFontSize(14);
      doc.setTextColor(secondaryColor);
      doc.text("Device Accountability Form", 105, contentStartY + 25, { align: "center" });

      // Form ID
      doc.setFontSize(10);
      doc.setTextColor(secondaryColor);
      doc.setFont("helvetica", "normal");
      doc.text(`Form ID: ${options.formId}`, 180, contentStartY + 35, { align: "right" });

      // Two-column layout for device and employee details
      const leftColumn = 20;
      const rightColumn = 110;
      const detailsStartY = contentStartY + 50;
      const sectionSpacing = 8;
      const itemSpacing = 6;

      // Device details section
      doc.setFillColor(245, 245, 245);
      doc.rect(leftColumn - 5, detailsStartY - 10, 85, 50, "F");
      doc.setFontSize(12);
      doc.setTextColor(primaryColor);
      doc.setFont("helvetica", "bold");
      doc.text("DEVICE DETAILS", leftColumn, detailsStartY);

      doc.setFontSize(10);
      doc.setTextColor(secondaryColor);
      doc.setFont("helvetica", "normal");
      if (options.deviceDetails) {
        let yOffset = detailsStartY + sectionSpacing;
        doc.text(`Type:`, leftColumn, yOffset);
        doc.setTextColor(primaryColor);
        doc.text(options.deviceDetails.type || 'N/A', leftColumn + 15, yOffset);
        yOffset += itemSpacing;
        
        doc.setTextColor(secondaryColor);
        doc.text(`Brand:`, leftColumn, yOffset);
        doc.setTextColor(primaryColor);
        doc.text(options.deviceDetails.brand || 'N/A', leftColumn + 15, yOffset);
        yOffset += itemSpacing;
        
        doc.setTextColor(secondaryColor);
        doc.text(`Model:`, leftColumn, yOffset);
        doc.setTextColor(primaryColor);
        doc.text(options.deviceDetails.model || 'N/A', leftColumn + 15, yOffset);
        yOffset += itemSpacing;
        
        doc.setTextColor(secondaryColor);
        doc.text(`Serial Number:`, leftColumn, yOffset);
        doc.setTextColor(primaryColor);
        doc.text(options.deviceDetails.serialNumber || 'N/A', leftColumn + 30, yOffset);
      }

      // Employee details section
      doc.setFillColor(245, 245, 245);
      doc.rect(rightColumn - 5, detailsStartY - 10, 85, 50, "F");
      doc.setFontSize(12);
      doc.setTextColor(primaryColor);
      doc.setFont("helvetica", "bold");
      doc.text("EMPLOYEE DETAILS", rightColumn, detailsStartY);

      doc.setFontSize(10);
      doc.setTextColor(secondaryColor);
      doc.setFont("helvetica", "normal");
      if (options.employeeDetails) {
        let yOffset = detailsStartY + sectionSpacing;
        doc.text(`Name:`, rightColumn, yOffset);
        doc.setTextColor(primaryColor);
        doc.text(options.employeeDetails.name || 'N/A', rightColumn + 15, yOffset);
        yOffset += itemSpacing;
        
        doc.setTextColor(secondaryColor);
        doc.text(`Email:`, rightColumn, yOffset);
        doc.setTextColor(primaryColor);
        doc.text(employeeEmail, rightColumn + 15, yOffset);
        yOffset += itemSpacing;
        
        doc.setTextColor(secondaryColor);
        doc.text(`Department:`, rightColumn, yOffset);
        doc.setTextColor(primaryColor);
        doc.text(options.employeeDetails.department?.name || 'N/A', rightColumn + 25, yOffset);
        yOffset += itemSpacing;
        
        doc.setTextColor(secondaryColor);
        doc.text(`Position:`, rightColumn, yOffset);
        doc.setTextColor(primaryColor);
        doc.text(options.employeeDetails.position || 'N/A', rightColumn + 20, yOffset);
      }

      // Terms and conditions section
      const termsY = detailsStartY + 70;
      const termsHeight = 60;
      
      doc.setFontSize(12);
      doc.setTextColor(primaryColor);
      doc.setFont("helvetica", "bold");
      doc.text("TERMS AND CONDITIONS", 20, termsY);

      doc.setFillColor(250, 250, 250);
      doc.rect(15, termsY + 5, 180, termsHeight, "F");
      doc.setDrawColor(220, 220, 220);
      doc.rect(15, termsY + 5, 180, termsHeight, "S");
      
      doc.setFontSize(8);
      doc.setTextColor(secondaryColor);
      
      const termsLines = doc.splitTextToSize(options.termsAndConditions.trim(), 170);
      doc.text(termsLines, 20, termsY + 10, {
        lineHeightFactor: 1.1
      });

      // Signature section
      const signatureY = termsY + termsHeight + 20;
      
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.5);
      doc.roundedRect(15, signatureY - 5, 180, 40, 2, 2, "S");
      
      doc.setFontSize(12);
      doc.setTextColor(primaryColor);
      doc.setFont("helvetica", "bold");
      doc.text("EMPLOYEE ACKNOWLEDGMENT", 20, signatureY);
      
      doc.setFontSize(9);
      doc.setTextColor(secondaryColor);
      doc.setFont("helvetica", "normal");
      doc.text(
        `I, ${options.name}, acknowledge receipt of the above equipment and agree to the terms`,
        20,
        signatureY + 8
      );

      // Employee signature section
      doc.setDrawColor(150, 150, 150);
      doc.line(20, signatureY + 25, 80, signatureY + 25);
      doc.setFontSize(8);
      doc.text("Employee Signature", 20, signatureY + 30);

      if (options.signature) {
        try {
          doc.addImage(
            options.signature,
            "PNG",
            20,
            signatureY + 15,
            50,
            15
          );
        } catch (error) {
          console.warn("Could not add employee signature image:", error);
        }
      }

      // Admin signature section
      doc.setDrawColor(150, 150, 150);
      doc.line(105, signatureY + 25, 165, signatureY + 25);
      doc.setFontSize(8);
      doc.text("Admin Signature", 105, signatureY + 30);

      if (options.adminSignature) {
        try {
          doc.addImage(
            options.adminSignature,
            "PNG",
            105,
            signatureY + 15,
            50,
            15
          );
        } catch (error) {
          console.warn("Could not add admin signature image:", error);
        }
      }

      // Date line
      doc.line(170, signatureY + 25, 190, signatureY + 25);
      doc.text("Date", 170, signatureY + 30);
      doc.setFontSize(9);
      doc.text(options.date, 170, signatureY + 22);

      // Footer
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `© ${new Date().getFullYear()} ArmyNavy Burger Inc. IT Asset Management System`,
        105,
        287,
        { align: "center" }
      );
      doc.text(
        "Electronically generated document - No physical signature required",
        105,
        290,
        { align: "center" }
      );

      return doc.output("datauristring");
    } catch (error) {
      console.error("Error generating PDF:", error);
      return null;
    }
  }
}