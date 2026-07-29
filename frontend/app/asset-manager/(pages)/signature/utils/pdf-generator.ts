"use client";

import { jsPDF } from "jspdf";

interface GeneratePDFOptions {
  formId: string;
  date: string;
  deviceDetails: any;
  employeeDetails: any;
  name: string;
    signature: string | null;
  termsAndConditions: string;
  adminSignature?: string | null; // Optional, if admin signature is needed
}

export const generatePDF = async ({
  formId,
  date,
  deviceDetails,
  employeeDetails,
  name,
  signature,
  adminSignature,
  termsAndConditions,
}: GeneratePDFOptions): Promise<string | null> => {
  try {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    // Set professional fonts
    doc.setFont("helvetica", "normal");
     const employeeEmail = employeeDetails.email?.trim() || "N/A";
    // Colors
    const primaryColor = "#2c3e50";
    const secondaryColor = "#7f8c8d";
    const accentColor = "#3498db";

    // Improved image handling
    const addCompanyLogo = () => {
      try {
        // Calculate proportional dimensions
        const originalWidth = 335; // original image width in pixels
        const originalHeight = 52; // original image height in pixels
        
        // Target width in mm (keeping aspect ratio)
        const targetWidth = 40; // mm
        const targetHeight = (originalHeight / originalWidth) * targetWidth;
        
        // Add image with proper scaling
        doc.addImage(
          "/images/sample2.jpg", 
          "JPEG", 
          15, 
          10, 
          targetWidth, 
          targetHeight
        );
        
        return targetHeight + 10 + 5; // Return y-position after logo (with padding)
      } catch (error) {
        console.warn("Could not load company logo, using text fallback");
        doc.setFontSize(16);
        doc.setTextColor(primaryColor);
        doc.setFont("helvetica", "bold");
        doc.text("COMPANY LOGO", 15, 20);
        return 25; // Return fallback y-position
      }
    };

    const logoBottomY = addCompanyLogo();

    // Title section (positioned after logo)
    doc.setFontSize(20);
    doc.setTextColor(primaryColor);
    doc.setFont("helvetica", "bold");
    doc.text("IT ASSET MANAGEMENT", 105, logoBottomY + 5, { align: "center" });
    
    doc.setFontSize(16);
    doc.setTextColor(accentColor);
    doc.text("Device Accountability Form", 105, logoBottomY + 13, { align: "center" });

    // Form ID and date (positioned relative to title)
    doc.setFontSize(10);
    doc.setTextColor(secondaryColor);
    doc.setFont("helvetica", "normal");
    doc.text(`Form ID: ${formId}`, 20, logoBottomY + 25);
    doc.text(`Date: ${date}`, 180, logoBottomY + 25, { align: "right" });

    // Horizontal divider
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(15, logoBottomY + 30, 195, logoBottomY + 30);

    // Two-column layout (positioned after header section)
    const leftColumn = 20;
    const rightColumn = 110;
    const startY = logoBottomY + 45; // Adjusted to account for dynamic logo height
    const sectionSpacing = 8;
    const itemSpacing = 6;

    // Device details section
    doc.setFillColor(245, 245, 245);
    doc.rect(leftColumn - 5, startY - 10, 85, 50, "F");
    doc.setFontSize(14);
    doc.setTextColor(primaryColor);
    doc.setFont("helvetica", "bold");
    doc.text("DEVICE DETAILS", leftColumn, startY);

    doc.setFontSize(11);
    doc.setTextColor(secondaryColor);
    doc.setFont("helvetica", "normal");
    if (deviceDetails) {
      let yOffset = startY + sectionSpacing;
      doc.text(`Type:`, leftColumn, yOffset);
      doc.setTextColor(primaryColor);
      doc.text(deviceDetails.type, leftColumn + 15, yOffset);
      yOffset += itemSpacing;
      
      doc.setTextColor(secondaryColor);
      doc.text(`Brand:`, leftColumn, yOffset);
      doc.setTextColor(primaryColor);
      doc.text(deviceDetails.brand, leftColumn + 15, yOffset);
      yOffset += itemSpacing;
      
      doc.setTextColor(secondaryColor);
      doc.text(`Model:`, leftColumn, yOffset);
      doc.setTextColor(primaryColor);
      doc.text(deviceDetails.model, leftColumn + 15, yOffset);
      yOffset += itemSpacing;
      
      doc.setTextColor(secondaryColor);
      doc.text(`Serial Number:`, leftColumn, yOffset);
      doc.setTextColor(primaryColor);
      doc.text(deviceDetails.serialNumber, leftColumn + 30, yOffset);
    }

    // Employee details section
    doc.setFillColor(245, 245, 245);
    doc.rect(rightColumn - 5, startY - 10, 85, 50, "F");
    doc.setFontSize(14);
    doc.setTextColor(primaryColor);
    doc.setFont("helvetica", "bold");
    doc.text("EMPLOYEE DETAILS", rightColumn, startY);

    doc.setFontSize(11);
    doc.setTextColor(secondaryColor);
    doc.setFont("helvetica", "normal");
    if (employeeDetails) {
      let yOffset = startY + sectionSpacing;
      doc.text(`Name:`, rightColumn, yOffset);
      doc.setTextColor(primaryColor);
      doc.text(employeeDetails.name, rightColumn + 15, yOffset);
      yOffset += itemSpacing;
      
      doc.setTextColor(secondaryColor);
      doc.text(`Email:`, rightColumn, yOffset);
      doc.setTextColor(primaryColor);
      doc.text(employeeEmail, rightColumn + 15, yOffset);
      yOffset += itemSpacing;
      
      doc.setTextColor(secondaryColor);
      doc.text(`Department:`, rightColumn, yOffset);
      doc.setTextColor(primaryColor);
      doc.text(employeeDetails.department.name, rightColumn + 25, yOffset);
      yOffset += itemSpacing;
      
      doc.setTextColor(secondaryColor);
      doc.text(`Position:`, rightColumn, yOffset);
      doc.setTextColor(primaryColor);
      doc.text(employeeDetails.position, rightColumn + 20, yOffset);
    }

    // Terms and conditions section with compact styling
    const termsY = startY + 70;
    const termsHeight = 80; // Reduced container height
    
    doc.setFontSize(12); // Smaller heading size
    doc.setTextColor(primaryColor);
    doc.setFont("helvetica", "bold");
    doc.text("TERMS AND CONDITIONS", 20, termsY);

    // Compact terms container
    doc.setFillColor(250, 250, 250);
    doc.rect(15, termsY + 5, 180, termsHeight, "F");
    doc.setDrawColor(220, 220, 220);
    doc.rect(15, termsY + 5, 180, termsHeight, "S");
    
    // Smaller font size for terms with tighter line spacing
    doc.setFontSize(8); // Reduced from 9
    doc.setTextColor(secondaryColor);
    
    const termsLines = doc.splitTextToSize(termsAndConditions.trim(), 170);
    doc.text(termsLines, 20, termsY + 10, {
      lineHeightFactor: 1.1 // Tighter line spacing
    });

    // Signature section positioned after terms container
    const signatureY = termsY + termsHeight + 30;
    
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.5);
    doc.roundedRect(15, signatureY - 5, 180, 40, 2, 2, "S");
    
    doc.setFontSize(12);
    doc.setTextColor(primaryColor);
    doc.setFont("helvetica", "bold");
    doc.text("EMPLOYEE ACKNOWLEDGMENT", 20, signatureY);
    
    doc.setFontSize(10); // Slightly smaller font
    doc.setTextColor(secondaryColor);
    doc.setFont("helvetica", "normal");
    doc.text(
      `I, ${name}, acknowledge receipt of the above equipment and agree to the terms`,
      20,
      signatureY + 8
    );

    // Employee signature section (left side)
    doc.setDrawColor(150, 150, 150);
    doc.line(20, signatureY + 25, 80, signatureY + 25);
    doc.setFontSize(8);
    doc.text("Employee Signature", 20, signatureY + 30);

    // Add employee signature image if available
    if (signature) {
      doc.addImage(
        signature,
        "PNG",
        20,
        signatureY + 15, // Moved up from 18 to 15
        50, // Smaller width
        15  // Smaller height
      );
    }

    // Admin signature section (right side)
    doc.setDrawColor(150, 150, 150);
    doc.line(105, signatureY + 25, 165, signatureY + 25);
    doc.setFontSize(8);
    doc.text("Admin Signature", 105, signatureY + 30);

    // Add admin signature image if available
    if (adminSignature) {
      doc.addImage(
        adminSignature,
        "PNG",
        105,
        signatureY + 15, // Moved up from 18 to 15
        50, // Width
        15  // Height
      );
    }

    // Date line (bottom right)
    doc.line(170, signatureY + 25, 190, signatureY + 25);
    doc.text("Date", 170, signatureY + 30);
    doc.setFontSize(9);
    doc.text(date, 170, signatureY + 22); // Moved up to align with signature line

    // Compact footer
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `© ${new Date().getFullYear()} IT Asset Management System`,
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
};

export const downloadPDF = (dataUri: string, filename: string) => {
  if (!dataUri || !filename) return;
  
  const safeFilename = filename.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.pdf';
  
  const link = document.createElement("a");
  link.href = dataUri;
  link.download = safeFilename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  
  setTimeout(() => {
    document.body.removeChild(link);
    window.URL.revokeObjectURL(dataUri);
  }, 100);
};