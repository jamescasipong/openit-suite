import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, Laptop } from "lucide-react";

// lib/data.ts
export async function getSignatureData() {
    // In a real application, this would fetch data from your database
    // For demonstration, returning mock data
    return [
      {
        id: "sig-001",
        formId: "DEV-20250401-001",
        status: "signed",
        date: "2025-04-01",
        signedDate: "2025-04-01",
        pdfUrl: "/pdfs/laptop-assignment-jane-smith.pdf", // Would be actual URLs in production
        employee: {
          id: "emp-001",
          name: "Jane Smith",
          email: "jane.smith@company.com",
          department: "Engineering",
          position: "Software Developer"
        },
        device: {
          id: "dev-001",
          name: "MacBook Pro 16\"",
          type: "Laptop",
          serialNumber: "C02ZF0NCHX87",
          assetTag: "IT-LAP-2025-001",
          specifications: {
            processor: "Apple M3 Pro",
            memory: "32GB",
            storage: "1TB SSD",
            operatingSystem: "macOS 14.5"
          },
          purchaseDate: "2025-01-15",
          warrantyExpiration: "2028-01-15",
          condition: "New"
        }
      },
      {
        id: "sig-002",
        formId: "DEV-20250405-002",
        status: "pending",
        date: "2025-04-05",
        signedDate: null,
        pdfUrl: "/pdfs/laptop-assignment-john-doe.pdf",
        employee: {
          id: "emp-002",
          name: "John Doe",
          email: "john.doe@company.com",
          department: "Marketing",
          position: "Marketing Manager"
        },
        device: {
          id: "dev-002",
          name: "Dell XPS 15",
          type: "Laptop",
          serialNumber: "5CG0501A2B",
          assetTag: "IT-LAP-2025-002",
          specifications: {
            processor: "Intel Core i9-14900H",
            memory: "32GB",
            storage: "1TB SSD",
            operatingSystem: "Windows 12 Pro"
          },
          purchaseDate: "2025-02-10",
          warrantyExpiration: "2028-02-10",
          condition: "New"
        }
      },
      {
        id: "sig-003",
        formId: "DEV-20250310-003",
        status: "expired",
        date: "2025-03-10",
        signedDate: null,
        pdfUrl: "/pdfs/tablet-assignment-alex-johnson.pdf",
        employee: {
          id: "emp-003",
          name: "Alex Johnson",
          email: "alex.johnson@company.com",
          department: "Sales",
          position: "Sales Representative"
        },
        device: {
          id: "dev-003",
          name: "iPad Pro 13\"",
          type: "Tablet",
          serialNumber: "FMQC3LL/A",
          assetTag: "IT-TAB-2025-001",
          specifications: {
            processor: "Apple M3",
            memory: "16GB",
            storage: "512GB",
            operatingSystem: "iPadOS 18.2"
          },
          purchaseDate: "2025-02-20",
          warrantyExpiration: "2027-02-20",
          condition: "New"
        }
      },
      {
        id: "sig-004",
        formId: "DEV-20250408-004",
        status: "signed",
        date: "2025-04-08",
        signedDate: "2025-04-10",
        pdfUrl: "/pdfs/phone-assignment-emily-chen.pdf",
        employee: {
          id: "emp-004",
          name: "Emily Chen",
          email: "emily.chen@company.com",
          department: "Design",
          position: "UI/UX Designer"
        },
        device: {
          id: "dev-004",
          name: "iPhone 16 Pro",
          type: "Phone",
          serialNumber: "FK9CNR2KPKXM",
          assetTag: "IT-MOB-2025-001",
          specifications: {
            processor: "A19 Bionic",
            memory: "8GB",
            storage: "256GB",
            operatingSystem: "iOS 19"
          },
          purchaseDate: "2025-03-01",
          warrantyExpiration: "2027-03-01",
          condition: "New"
        }
      },
      {
        id: "sig-005",
        formId: "DEV-20250412-005",
        status: "signed",
        date: "2025-04-12",
        signedDate: "2025-04-12",
        pdfUrl: "/pdfs/laptop-assignment-michael-rodriguez.pdf",
        employee: {
          id: "emp-005",
          name: "Michael Rodriguez",
          email: "michael.rodriguez@company.com",
          department: "Finance",
          position: "Financial Analyst"
        },
        device: {
          id: "dev-005",
          name: "ThinkPad X1 Carbon",
          type: "Laptop",
          serialNumber: "PF3HT8YZ",
          assetTag: "IT-LAP-2025-003",
          specifications: {
            processor: "Intel Core i7-14700U",
            memory: "16GB",
            storage: "512GB SSD",
            operatingSystem: "Windows 12 Pro"
          },
          purchaseDate: "2025-03-15",
          warrantyExpiration: "2028-03-15",
          condition: "New"
        }
      }
    ];
  }
  
  // components/signature-details.tsx
  export function SignatureDetails({ signature }) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="font-medium text-sm">Form ID</h3>
            <p>{signature.formId}</p>
          </div>
          <div>
            <h3 className="font-medium text-sm">Status</h3>
            <div className="mt-1">
              {signature.status === "signed" ? (
                <Badge className="bg-green-500">Signed</Badge>
              ) : signature.status === "pending" ? (
                <Badge className="bg-yellow-500">Pending</Badge>
              ) : (
                <Badge className="bg-red-500">Expired</Badge>
              )}
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="font-medium text-sm">Date Created</h3>
            <p>{new Date(signature.date).toLocaleDateString()}</p>
          </div>
          <div>
            <h3 className="font-medium text-sm">Date Signed</h3>
            <p>{signature.signedDate ? new Date(signature.signedDate).toLocaleDateString() : "Not signed yet"}</p>
          </div>
        </div>
        
        {signature.status === "signed" && (
          <div>
            <h3 className="font-medium text-sm">Signed By</h3>
            <p>{signature.employee.name}</p>
          </div>
        )}
      </div>
    );
  }
  
  // components/device-details.tsx
  export function DeviceDetails({ device }) {
    return (
      <div className="space-y-4 p-4">
        <div className="flex items-start">
          <Laptop className="h-8 w-8 mr-4" />
          <div>
            <h3 className="text-lg font-medium">{device.name}</h3>
            <p className="text-sm text-muted-foreground">{device.type}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div>
            <span className="font-medium">Serial Number:</span>
            <p>{device.serialNumber}</p>
          </div>
          <div>
            <span className="font-medium">Asset Tag:</span>
            <p>{device.assetTag}</p>
          </div>
          <div>
            <span className="font-medium">Processor:</span>
            <p>{device.specifications.processor}</p>
          </div>
          <div>
            <span className="font-medium">Memory:</span>
            <p>{device.specifications.memory}</p>
          </div>
          <div>
            <span className="font-medium">Storage:</span>
            <p>{device.specifications.storage}</p>
          </div>
          <div>
            <span className="font-medium">OS:</span>
            <p>{device.specifications.operatingSystem}</p>
          </div>
          <div>
            <span className="font-medium">Purchase Date:</span>
            <p>{new Date(device.purchaseDate).toLocaleDateString()}</p>
          </div>
          <div>
            <span className="font-medium">Warranty Until:</span>
            <p>{new Date(device.warrantyExpiration).toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    );
  }
  
  // components/pdf-viewer.tsx
  export function PDFViewer({ pdfUrl }) {
    return (
      <div className="w-full h-full min-h-96 border rounded">
        <object
          data={pdfUrl}
          type="application/pdf"
          className="w-full h-full min-h-96"
        >
          <div className="flex flex-col items-center justify-center h-full p-4">
            <p className="mb-4">Unable to display PDF directly.</p>
            <Button asChild>
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
                <FileText className="mr-2 h-4 w-4" />
                Open PDF in new tab
              </a>
            </Button>
          </div>
        </object>
      </div>
    );
  }