"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  FileText,
  Printer,
  Share2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { retrievePDF } from "@/lib/api/storage";
import { retrieveSignForm } from "../actions";
import { PDFViewer } from "@/components/shared/pdf-generator";

interface Document {
  title?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  signedAt?: string;
  signed?: boolean;
  employeeDevice?: {
    pdfUrl: string;
    employee: {
      name: string;
      email: string;
    };
    device: {
      brand: string;
      model: string;
      serialNumber: string;
    };
  };
}

interface PdfViewerPageProps {
  id: string;
}

export default function PdfViewerPage({ id }: PdfViewerPageProps) {
  const [documentId] = useState(id);
  const [document, setDocument] = useState<Document>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(100);

  useEffect(() => {
    console.log("params", documentId);

    const fetchDocument = async () => {
      if (!documentId) {
        setError("No document ID provided");
        setLoading(false);
        return;
      }

      try {
        const form = await retrieveSignForm(documentId);

        console.log("Form data:", form);
        // Replace with your actual document fetching function
        // const response = await retrievePDF(form.employeeDevice.pdfUrl)
        if (!form) {
          setError("Document not found");
        } else {
          // Extract filename from the full path if needed
          let fileName = form.employeeDevice.pdfUrl;

          if (fileName) {
            // Get fresh signed URL from backend
            const pdf = await retrievePDF(fileName);
            
            if (pdf.url) {
              form.employeeDevice.pdfUrl = pdf.url;
              console.log("PDF URL:", form.employeeDevice.pdfUrl);
              setDocument(form);
            } else {
              setError(`Failed to retrieve PDF: ${pdf.error || 'Unknown error'}`);
            }
          } else {
            // Use existing URL if it's already a full URL
            console.log("PDF URL:", form.employeeDevice.pdfUrl);
            setDocument(form);
          }
        }
      } catch (err) {
        console.error("Error fetching document:", err);
        setError("Failed to load document");
      } finally {
        setLoading(false);
      }
    };

    fetchDocument();
  }, [documentId]);

  const handleDownload = () => {
    if (!document?.employeeDevice?.pdfUrl) return;

    // Create a link element and simulate click to download
    const link = window.document.createElement("a");
    link.href = document.employeeDevice.pdfUrl;
    console.log("PDF URL:", link.href);

    link.download = `${document.employeeDevice.pdfUrl}`;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);

    toast({
      title: "Download Started",
      description: "Your document is being downloaded",
    });
  };

  const handlePrint = () => {
    if (!document?.employeeDevice?.pdfUrl) return;

    // Open PDF in new window and print
    const printWindow = window.open(document.employeeDevice.pdfUrl, "_blank");
    if (printWindow) {
      printWindow.addEventListener("load", () => {
        printWindow.print();
      });

      toast({
        title: "Print Initiated",
        description: "Preparing document for printing",
      });
    } else {
      console.error("Failed to open print window");
    }
  };

  const handleShare = async () => {
    if (!document?.employeeDevice?.pdfUrl) return;

    // Use Web Share API if available
    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title || "Shared Document",
          text: "Check out this document",
          url: window.location.href,
        });
        toast({
          title: "Shared Successfully",
          description: "Document shared via your device",
        });
      } catch (err) {
        console.error("Error sharing:", err);
        // Fall back to clipboard copy if share is canceled
        copyLinkToClipboard();
      }
    } else {
      // Fall back to clipboard if Web Share API not available
      copyLinkToClipboard();
    }
  };

  const copyLinkToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Link Copied",
      description: "Document link copied to clipboard",
    });
  };

  const handleZoomIn = () => {
    if (zoomLevel < 200) {
      setZoomLevel((prev) => prev + 25);
    }
  };

  const handleZoomOut = () => {
    if (zoomLevel > 50) {
      setZoomLevel((prev) => prev - 25);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" asChild>
                <Link href="/asset-manager/forms">
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {loading ? (
                    <Skeleton className="h-8 w-64" />
                  ) : (
                    document?.title || "Document Viewer"
                  )}
                </h1>
                <div className="text-muted-foreground">
                  {loading ? (
                    <Skeleton className="h-4 w-48 mt-1" />
                  ) : (
                    document?.description || "View and manage document"
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleZoomOut}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <div className="flex items-center px-2 text-sm font-medium">
                {zoomLevel}%
              </div>
              <Button variant="outline" size="sm" onClick={handleZoomIn}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              {/* <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
              <Button onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button> */}
            </div>
          </div>
        </section>

        <section className="container py-4">
          {loading ? (
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center justify-center min-h-[600px]">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                    <FileText className="h-8 w-8 text-primary animate-pulse" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">Loading Document</h3>
                  <p className="text-sm text-muted-foreground">
                    Please wait while we fetch the document...
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : error ? (
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center justify-center min-h-[600px]">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mb-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="lucide lucide-file-warning text-red-600"
                    >
                      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                      <path d="M12 9v4" />
                      <path d="M12 17h.01" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium mb-2">
                    Error Loading Document
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">{error}</p>
                  <Button variant="outline" asChild>
                    <Link href="/asset-manager/forms">Back to Forms</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="mb-6">
                <CardContent className="p-6">
                  <div className="flex justify-center">
                    <div
                      style={{
                        width: `${zoomLevel}%`,
                        maxWidth: zoomLevel > 100 ? `${zoomLevel}%` : "100%",
                      }}
                    >
                      {/* PDF Viewer */}
                      <PDFViewer
                        pdfUrl={document.employeeDevice?.pdfUrl as string}
                        height="1200px"
                        width="100%"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Document Information</CardTitle>
                  <CardDescription>Details about this document</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">
                        Document ID
                      </h4>
                      <p className="text-sm font-mono">{documentId}</p>
                    </div>
                    {document.createdAt && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-1">
                          Created On
                        </h4>
                        <p className="text-sm">{document.createdAt}</p>
                      </div>
                    )}
                    {document.employeeDevice && (
                      <>
                        <div>
                          <div className="text-sm font-medium text-muted-foreground mb-1">
                            Employee
                          </div>
                          <div className="text-sm">
                            {document.employeeDevice.employee.name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {document.employeeDevice.employee.email}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground mb-1">
                            Device
                          </h4>
                          <p className="text-sm">
                            {document.employeeDevice.device.brand}{" "}
                            {document.employeeDevice.device.model}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {document.employeeDevice.device.serialNumber}
                          </p>
                        </div>
                      </>
                    )}
                  </div>

                  {document.signed && (
                    <>
                      <Separator className="my-4" />
                      <div>
                        <div className="text-sm font-medium text-muted-foreground mb-1">
                          Verification Status
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600">
                            {/* Check icon */}
                          </div>
                          <div className="text-sm font-medium text-green-600">
                            Signed & Verified
                          </div>
                          <div className="text-sm text-muted-foreground ml-1">
                            (Signed on {document.signedAt || document.updatedAt}
                            )
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                  {/* <Button variant="outline" asChild>
                    <Link href={`/asset-manager/forms/verify/${documentId}`}>
                      Verify Document
                    </Link>
                  </Button> */}
                  <Button variant="outline" asChild>
                    <Link href={`/asset-manager/forms/${documentId}`}>
                      View Form Details
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
