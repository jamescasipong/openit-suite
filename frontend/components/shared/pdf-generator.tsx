"use client"
import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"

interface DeviceDetails {
  type: string
  brand: string
  model: string
  serialNumber: string
  assignDate?: string
}

interface EmployeeDetails {
  name: string
  email: string
  department: string
  position: string
  employeeId?: string
}

interface AccountabilityFormProps {
  device: DeviceDetails
  employee: EmployeeDetails
  date: string
  signature: string
  terms: string
  formId: string
}

export function generateAccountabilityPDF(data: AccountabilityFormProps): string {
  // Create a new PDF document
  const doc = new jsPDF()

  // Add company logo/header
  doc.setFontSize(20)
  doc.setFont("helvetica", "bold")
  doc.text("IT ASSET ACCOUNTABILITY FORM", 105, 20, { align: "center" })

  // Add form ID and date
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Form ID: ${data.formId}`, 20, 30)
  doc.text(`Date: ${data.date}`, 190, 30, { align: "right" })

  // Add employee information
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Employee Information", 20, 40)

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  autoTable(doc, {
    startY: 45,
    head: [["Name", "Email", "Department", "Position"]],
    body: [[data.employee.name, data.employee.email, data.employee.department, data.employee.position]],
    theme: "grid",
    headStyles: { fillColor: [75, 75, 75] },
  })

  // Add device information
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Device Information", 20, doc.lastAutoTable.finalY + 10)

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 15,
    head: [["Type", "Brand", "Model", "Serial Number", "Assign Date"]],
    body: [
      [
        data.device.type,
        data.device.brand,
        data.device.model,
        data.device.serialNumber,
        data.device.assignDate || data.date,
      ],
    ],
    theme: "grid",
    headStyles: { fillColor: [75, 75, 75] },
  })

  // Add terms and conditions
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Terms and Conditions", 20, doc.lastAutoTable.finalY + 10)

  doc.setFontSize(8)
  doc.setFont("helvetica", "normal")
  const splitTerms = doc.splitTextToSize(data.terms, 170)
  doc.text(splitTerms, 20, doc.lastAutoTable.finalY + 15)

  // Calculate the Y position after the terms
  const termsEndY = doc.lastAutoTable.finalY + 15 + splitTerms.length * 3.5

  // Add acknowledgment
  doc.setFontSize(10)
  doc.setFont("helvetica", "italic")
  doc.text(
    "I acknowledge receipt of the above equipment and agree to the terms and conditions stated in this document.",
    20,
    termsEndY + 10,
  )

  // Add signature
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Employee Signature:", 20, termsEndY + 20)

  // Add the signature image if available
  if (data.signature) {
    try {
      doc.addImage(data.signature, "PNG", 70, termsEndY + 15, 50, 20)
    } catch (error) {
      console.error("Error adding signature to PDF:", error)
      doc.setFont("helvetica", "normal")
      doc.text("[Signature not available]", 70, termsEndY + 20)
    }
  }

  // Add signature date
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Date: ${data.date}`, 150, termsEndY + 20)

  // Add footer
  doc.setFontSize(8)
  doc.setFont("helvetica", "italic")
  doc.text("This is an official document of the IT department. Please retain a copy for your records.", 105, 280, {
    align: "center",
  })

  // Return the PDF as a data URL
  return doc.output("dataurlstring")
}

// Function to save PDF to storage (Supabase or Vercel Blob)
export async function savePDFToStorage(
  pdfDataUrl: string,
  fileName: string,
  storageProvider: "supabase" | "vercel-blob",
): Promise<string> {
  // In a real application, this would save the PDF to Supabase or Vercel Blob
  // and return the URL to the saved file

  // Mock implementation
  console.log(`Saving PDF ${fileName} to ${storageProvider}...`)

  // Return a mock URL
  return `/asset-manager/forms/${fileName}`
}

export function generateEmployeeAccountabilityReport(
  employee: EmployeeDetails,
  currentDevices: any[],
  deviceHistory: any[],
): string {
  // Create a new PDF document
  const doc = new jsPDF()

  // Add company logo/header
  doc.setFontSize(20)
  doc.setFont("helvetica", "bold")
  doc.text("EMPLOYEE DEVICE ACCOUNTABILITY REPORT", 105, 20, { align: "center" })

  // Add report date
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Report Generated: ${new Date().toLocaleDateString()}`, 190, 30, { align: "right" })

  // Add employee information
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Employee Information", 20, 40)

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  autoTable(doc, {
    startY: 45,
    head: [["Name", "Email", "Department", "Position"]],
    body: [[employee.name, employee.email, employee.department, employee.position]],
    theme: "grid",
    headStyles: { fillColor: [75, 75, 75] },
  })

  // Add current devices
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Current Device Assignments", 20, doc.lastAutoTable.finalY + 10)

  if (currentDevices.length > 0) {
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 15,
      head: [["Type", "Brand/Model", "Serial Number", "Assign Date", "Signature Status", "Form ID"]],
      body: currentDevices.map((device) => [
        device.type,
        `${device.brand} ${device.model}`,
        device.serialNumber,
        device.assignDate,
        device.signatureStatus,
        device.formId,
      ]),
      theme: "grid",
      headStyles: { fillColor: [75, 75, 75] },
    })
  } else {
    doc.setFontSize(10)
    doc.setFont("helvetica", "italic")
    doc.text("No current device assignments", 20, doc.lastAutoTable.finalY + 15)
  }

  // Add device history
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")

  // Check if we need to add a new page
  if (doc.lastAutoTable.finalY > 200) {
    doc.addPage()
    doc.text("Device Assignment History", 20, 20)

    if (deviceHistory.length > 0) {
      doc.setFontSize(10)
      doc.setFont("helvetica", "normal")
      autoTable(doc, {
        startY: 25,
        head: [["Type", "Brand/Model", "Serial Number", "Assign Date", "Surrender Date", "Reason", "Form ID"]],
        body: deviceHistory.map((device) => [
          device.type,
          `${device.brand} ${device.model}`,
          device.serialNumber,
          device.assignDate,
          device.surrenderDate || "-",
          device.surrenderReason || "-",
          device.formId,
        ]),
        theme: "grid",
        headStyles: { fillColor: [75, 75, 75] },
      })
    } else {
      doc.setFontSize(10)
      doc.setFont("helvetica", "italic")
      doc.text("No device history", 20, 25)
    }
  } else {
    doc.text("Device Assignment History", 20, doc.lastAutoTable.finalY + 10)

    if (deviceHistory.length > 0) {
      doc.setFontSize(10)
      doc.setFont("helvetica", "normal")
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 15,
        head: [["Type", "Brand/Model", "Serial Number", "Assign Date", "Surrender Date", "Reason", "Form ID"]],
        body: deviceHistory.map((device) => [
          device.type,
          `${device.brand} ${device.model}`,
          device.serialNumber,
          device.assignDate,
          device.surrenderDate || "-",
          device.surrenderReason || "-",
          device.formId,
        ]),
        theme: "grid",
        headStyles: { fillColor: [75, 75, 75] },
      })
    } else {
      doc.setFontSize(10)
      doc.setFont("helvetica", "italic")
      doc.text("No device history", 20, doc.lastAutoTable.finalY + 15)
    }
  }

  // Add summary
  const totalDevices = currentDevices.length + deviceHistory.length
  const pendingSignatures = currentDevices.filter((d) => d.signatureStatus === "Pending").length

  // Check if we need to add a new page
  if (doc.lastAutoTable.finalY > 240) {
    doc.addPage()
    doc.setFontSize(12)
    doc.setFont("helvetica", "bold")
    doc.text("Summary", 20, 20)

    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.text(`Total Devices Assigned (Current and Historical): ${totalDevices}`, 20, 30)
    doc.text(`Current Devices: ${currentDevices.length}`, 20, 40)
    doc.text(`Historical Devices: ${deviceHistory.length}`, 20, 50)
    doc.text(`Pending Signatures: ${pendingSignatures}`, 20, 60)
  } else {
    doc.setFontSize(12)
    doc.setFont("helvetica", "bold")
    doc.text("Summary", 20, doc.lastAutoTable.finalY + 10)

    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.text(`Total Devices Assigned (Current and Historical): ${totalDevices}`, 20, doc.lastAutoTable.finalY + 20)
    doc.text(`Current Devices: ${currentDevices.length}`, 20, doc.lastAutoTable.finalY + 30)
    doc.text(`Historical Devices: ${deviceHistory.length}`, 20, doc.lastAutoTable.finalY + 40)
    doc.text(`Pending Signatures: ${pendingSignatures}`, 20, doc.lastAutoTable.finalY + 50)
  }

  // Add footer
  doc.setFontSize(8)
  doc.setFont("helvetica", "italic")
  doc.text("This is an official document of the IT department. Please retain a copy for your records.", 105, 280, {
    align: "center",
  })

  // Return the PDF as a data URL
  return doc.output("dataurlstring")
}

interface PDFViewerProps {
  pdfUrl: string
  width?: string
  height?: string
}

export function PDFViewer({ pdfUrl, width = "100%", height = "500px" }: PDFViewerProps) {
  console.log("PDF URL:", pdfUrl)
  return <iframe src={pdfUrl} width={width} height={height} style={{ border: "1px solid #ccc" }} title="PDF Viewer" />
}
