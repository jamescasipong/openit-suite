"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  ArrowLeft,
  Download,
  Palette,
  FileText,
  Save,
  RotateCcw,
  CheckCircle2,
  Building,
  ShieldCheck,
  Eye,
  Sliders,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import useChangeTitle from "@/hooks/changeTitle";

// Preset Color Palettes (Hex & RGB)
const COLOR_PRESETS = [
  { name: "Executive Navy", hex: "#0f172a", rgb: [15, 23, 42] },
  { name: "Emerald Corporate", hex: "#059669", rgb: [5, 150, 105] },
  { name: "Royal Indigo", hex: "#4f46e5", rgb: [79, 70, 229] },
  { name: "Slate Minimalist", hex: "#334155", rgb: [51, 65, 85] },
  { name: "Crimson Security", hex: "#dc2626", rgb: [220, 38, 38] },
  { name: "Amber Operations", hex: "#d97706", rgb: [217, 119, 6] },
];

export interface PDFTemplateConfig {
  headerTitle: string;
  headerSubtitle: string;
  companyName: string;
  companyAddress: string;
  primaryColor: string;
  formIdPrefix: string;
  termsAndConditions: string;
  footerNote: string;
  showQrCode: boolean;
  showSignatureBlock: boolean;
  showDeviceSpecs: boolean;
}

const DEFAULT_CONFIG: PDFTemplateConfig = {
  headerTitle: "IT ASSET ACCOUNTABILITY FORM",
  headerSubtitle: "Official Property Handover & Equipment Custody Agreement",
  companyName: "OPENIT SUITE ENTERPRISE",
  companyAddress: "77 Tech Operations Way, Suite 400",
  primaryColor: "#0f172a",
  formIdPrefix: "OPENIT-FORM-",
  termsAndConditions:
    "1. The employee acknowledges receipt of the specified IT equipment in clean operating condition.\n2. The equipment remains the sole property of the Organization.\n3. The employee agrees to exercise due care and report any technical faults, theft, or physical damage immediately.\n4. Upon termination or assignment transfer, the employee agrees to return all listed hardware and peripherals.",
  footerNote:
    "This is an official legally binding accountability record of OPENIT SUITE. Retain for compliance auditing.",
  showQrCode: true,
  showSignatureBlock: true,
  showDeviceSpecs: true,
};

// Helper: Convert hex to RGB array
function hexToRgb(hex: string): [number, number, number] {
  let c = hex.replace("#", "");
  if (c.length === 3) {
    c = c.split("").map((char) => char + char).join("");
  }
  const num = parseInt(c, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export default function PDFDesignerPage() {
  useChangeTitle("PDF Accountability Designer");

  const [config, setConfig] = useState<PDFTemplateConfig>(DEFAULT_CONFIG);
  const [pdfDataUrl, setPdfDataUrl] = useState<string>("");

  // Load saved template from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("openit_pdf_template_config");
    if (saved) {
      try {
        setConfig(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved PDF template", e);
      }
    }
  }, []);

  // Generate live PDF string whenever config updates
  useEffect(() => {
    try {
      const doc = new jsPDF();
      const rgb = hexToRgb(config.primaryColor);

      // Top Decorative Accent Bar
      doc.setFillColor(rgb[0], rgb[1], rgb[2]);
      doc.rect(0, 0, 210, 6, "F");

      // Company Name & Header Title
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(rgb[0], rgb[1], rgb[2]);
      doc.text(config.companyName.toUpperCase(), 20, 16);

      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 100, 100);
      doc.text(config.companyAddress, 20, 20);

      // Title
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59);
      doc.text(config.headerTitle, 20, 32);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(config.headerSubtitle, 20, 38);

      // Form Metadata
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59);
      doc.text(`FORM NO: ${config.formIdPrefix}8842`, 190, 20, { align: "right" });
      doc.setFont("helvetica", "normal");
      doc.text(`DATE: ${new Date().toISOString().split("T")[0]}`, 190, 26, { align: "right" });

      // Horizontal Separator
      doc.setDrawColor(226, 232, 240);
      doc.line(20, 43, 190, 43);

      // 1. Employee Info Table
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(rgb[0], rgb[1], rgb[2]);
      doc.text("EMPLOYEE CUSTODIAN DETAILS", 20, 51);

      autoTable(doc, {
        startY: 54,
        head: [["Employee Name", "Work Email", "Department", "Job Position", "Employee ID"]],
        body: [["Alex Morgan", "alex.morgan@company.com", "Engineering", "Senior DevOps Lead", "EMP-9021"]],
        theme: "grid",
        headStyles: { fillColor: rgb, textColor: [255, 255, 255], fontStyle: "bold" },
        styles: { fontSize: 8, cellPadding: 3 },
      });

      let currentY = (doc as any).lastAutoTable.finalY + 10;

      // 2. Assigned Device Details Table
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(rgb[0], rgb[1], rgb[2]);
      doc.text("ASSIGNED HARDWARE ASSETS", 20, currentY);

      const deviceHead = config.showDeviceSpecs
        ? ["Asset Category", "Brand / Model", "Serial Number", "Specifications", "Condition"]
        : ["Asset Category", "Brand / Model", "Serial Number", "Condition"];

      const deviceBody = config.showDeviceSpecs
        ? [["Laptop", "MacBook Pro 16-inch M3", "C02G8023MD6R", "64GB RAM / 1TB SSD", "Excellent (New)"]]
        : [["Laptop", "MacBook Pro 16-inch M3", "C02G8023MD6R", "Excellent (New)"]];

      autoTable(doc, {
        startY: currentY + 3,
        head: [deviceHead],
        body: deviceBody,
        theme: "grid",
        headStyles: { fillColor: rgb, textColor: [255, 255, 255], fontStyle: "bold" },
        styles: { fontSize: 8, cellPadding: 3 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 10;

      // 3. Terms & Conditions Section
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(rgb[0], rgb[1], rgb[2]);
      doc.text("TERMS OF ACCOUNTABILITY & CUSTODY", 20, currentY);

      doc.setFontSize(7.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(71, 85, 105);

      const splitTerms = doc.splitTextToSize(config.termsAndConditions, 170);
      doc.text(splitTerms, 20, currentY + 5);

      currentY = currentY + 6 + splitTerms.length * 3.6;

      // 4. Signature Block (if enabled)
      if (config.showSignatureBlock) {
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 41, 59);
        doc.text("EMPLOYEE ACKNOWLEDGMENT & SIGNATURE", 20, currentY + 4);

        doc.setFontSize(7.5);
        doc.setFont("helvetica", "italic");
        doc.setTextColor(100, 116, 139);
        doc.text(
          "By signing below, I verify that I have received the listed asset(s) in satisfactory condition and agree to the custody terms above.",
          20,
          currentY + 9
        );

        // Employee Signature Box
        doc.setDrawColor(203, 213, 225);
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(20, currentY + 13, 75, 22, 2, 2, "FD");
        doc.setFontSize(8);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(71, 85, 105);
        doc.text("Digital Signature Verified", 25, currentY + 25);

        // IT Administrator Sign Box
        doc.roundedRect(115, currentY + 13, 75, 22, 2, 2, "FD");
        doc.text("IT Custodian Signature", 120, currentY + 25);

        currentY += 40;
      }

      // Footer
      doc.setFontSize(7);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(148, 163, 184);
      doc.text(config.footerNote, 105, 285, { align: "center" });

      setPdfDataUrl(doc.output("dataurlstring"));
    } catch (err) {
      console.error("PDF Generation error", err);
    }
  }, [config]);

  const handleSaveTemplate = () => {
    localStorage.setItem("openit_pdf_template_config", JSON.stringify(config));
    toast.success("PDF Accountability Template saved successfully!");
  };

  const handleResetDefault = () => {
    setConfig(DEFAULT_CONFIG);
    localStorage.removeItem("openit_pdf_template_config");
    toast.info("Reset to default OpenIT Suite template.");
  };

  const handleDownloadSample = () => {
    if (!pdfDataUrl) return;
    const link = document.createElement("a");
    link.href = pdfDataUrl;
    link.download = `Accountability_Form_Template_${Date.now()}.pdf`;
    link.click();
    toast.success("Downloaded sample PDF!");
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground space-y-6">
      {/* Top Page Banner Header */}
      <div className="border-b border-border/40 bg-card/50 backdrop-blur-xl py-6 px-4 md:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" asChild>
              <Link href="/asset-manager/forms/status">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">PDF Accountability Designer</h1>
                <Badge variant="secondary" className="gap-1 font-semibold">
                  <Sparkles className="h-3 w-3 text-amber-500" /> Customizer
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Customize formatting, brand colors, terms, and layout for exported hardware accountability forms.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleResetDefault} className="gap-1.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadSample} className="gap-1.5 text-xs">
              <Download className="h-3.5 w-3.5" /> Export Test PDF
            </Button>
            <Button size="sm" onClick={handleSaveTemplate} className="gap-1.5 text-xs font-semibold">
              <Save className="h-3.5 w-3.5" /> Save Template
            </Button>
          </div>
        </div>
      </div>

      {/* Main Designer Grid Layout */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-12 w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Customization Controls Panel */}
        <div className="lg:col-span-5 space-y-6">
          <Tabs defaultValue="branding" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-muted/60 p-1 rounded-xl">
              <TabsTrigger value="branding" className="text-xs font-medium gap-1.5">
                <Building className="h-3.5 w-3.5" /> Branding
              </TabsTrigger>
              <TabsTrigger value="terms" className="text-xs font-medium gap-1.5">
                <FileText className="h-3.5 w-3.5" /> Policy Terms
              </TabsTrigger>
              <TabsTrigger value="layout" className="text-xs font-medium gap-1.5">
                <Sliders className="h-3.5 w-3.5" /> Layout
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: BRANDING & COLORS */}
            <TabsContent value="branding" className="mt-4 space-y-4">
              <Card className="border-border/40 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Palette className="h-4 w-4 text-primary" /> Primary Color Palette
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Choose an executive accent color for headers, tables, and accents.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    {COLOR_PRESETS.map((preset) => {
                      const isSelected = config.primaryColor.toLowerCase() === preset.hex.toLowerCase();
                      return (
                        <button
                          key={preset.hex}
                          type="button"
                          onClick={() => setConfig({ ...config, primaryColor: preset.hex })}
                          className={`flex items-center gap-2 p-2 rounded-lg border text-left text-xs transition-all ${
                            isSelected
                              ? "border-primary ring-2 ring-primary/20 font-semibold bg-accent/50"
                              : "border-border/50 hover:bg-accent/30"
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-black/10 shrink-0 shadow-sm"
                            style={{ backgroundColor: preset.hex }}
                          />
                          <span className="truncate">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 space-y-2">
                    <Label className="text-xs font-medium">Custom Hex Color</Label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.primaryColor}
                        onChange={(e) => setConfig({ ...config, primaryColor: e.target.value })}
                        className="h-8 w-12 rounded border cursor-pointer bg-transparent"
                      />
                      <Input
                        value={config.primaryColor}
                        onChange={(e) => setConfig({ ...config, primaryColor: e.target.value })}
                        className="font-mono text-xs h-8"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/40 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold">Header & Organization Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div>
                    <Label className="text-xs font-medium">Organization Name</Label>
                    <Input
                      value={config.companyName}
                      onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
                      className="mt-1 text-xs"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-medium">Organization Subtitle / Address</Label>
                    <Input
                      value={config.companyAddress}
                      onChange={(e) => setConfig({ ...config, companyAddress: e.target.value })}
                      className="mt-1 text-xs"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-medium">Form Main Title</Label>
                    <Input
                      value={config.headerTitle}
                      onChange={(e) => setConfig({ ...config, headerTitle: e.target.value })}
                      className="mt-1 text-xs"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-medium">Form Subtitle</Label>
                    <Input
                      value={config.headerSubtitle}
                      onChange={(e) => setConfig({ ...config, headerSubtitle: e.target.value })}
                      className="mt-1 text-xs"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-medium">Form ID Prefix</Label>
                    <Input
                      value={config.formIdPrefix}
                      onChange={(e) => setConfig({ ...config, formIdPrefix: e.target.value })}
                      className="mt-1 text-xs font-mono"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 2: POLICY TERMS & DISCLAIMER */}
            <TabsContent value="terms" className="mt-4 space-y-4">
              <Card className="border-border/40 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" /> Custody Rules & Conditions
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Edit the legal accountability terms printed on every issued hardware PDF.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Textarea
                    rows={8}
                    value={config.termsAndConditions}
                    onChange={(e) => setConfig({ ...config, termsAndConditions: e.target.value })}
                    className="text-xs font-sans leading-relaxed border-border/40"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Tip: Numbered clauses ensure clarity during employee offboarding or audits.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/40 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold">Footer Compliance Disclaimer</CardTitle>
                </CardHeader>
                <CardContent>
                  <Input
                    value={config.footerNote}
                    onChange={(e) => setConfig({ ...config, footerNote: e.target.value })}
                    className="text-xs"
                  />
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 3: LAYOUT & SECTIONS */}
            <TabsContent value="layout" className="mt-4 space-y-4">
              <Card className="border-border/40 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold">Form Section Toggles</CardTitle>
                  <CardDescription className="text-xs">
                    Enable or disable specific document sections.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">Include Signature Verification Box</p>
                      <p className="text-muted-foreground text-[11px]">Digital signature lines for employee & IT Manager</p>
                    </div>
                    <Switch
                      checked={config.showSignatureBlock}
                      onCheckedChange={(val) => setConfig({ ...config, showSignatureBlock: val })}
                    />
                  </div>

                  <div className="flex items-center justify-between border-t pt-3">
                    <div>
                      <p className="font-medium text-foreground">Show Detailed Hardware Specifications</p>
                      <p className="text-muted-foreground text-[11px]">Display RAM, Storage, and CPU in device table</p>
                    </div>
                    <Switch
                      checked={config.showDeviceSpecs}
                      onCheckedChange={(val) => setConfig({ ...config, showDeviceSpecs: val })}
                    />
                  </div>

                  <div className="flex items-center justify-between border-t pt-3">
                    <div>
                      <p className="font-medium text-foreground">Scan-to-Verify QR Code Stamp</p>
                      <p className="text-muted-foreground text-[11px]">Embed instant validation barcode on PDF</p>
                    </div>
                    <Switch
                      checked={config.showQrCode}
                      onCheckedChange={(val) => setConfig({ ...config, showQrCode: val })}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column: Live Interactive PDF Preview */}
        <div className="lg:col-span-7 flex flex-col h-[750px] bg-card border border-border/40 rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-muted/40 border-b border-border/40 px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              <span className="text-xs font-semibold">Live PDF Preview</span>
            </div>
            <span className="text-[11px] text-muted-foreground">Standard A4 Format (210 × 297mm)</span>
          </div>

          <div className="flex-1 bg-slate-900/10 p-2 overflow-hidden">
            {pdfDataUrl ? (
              <iframe
                src={pdfDataUrl}
                title="Accountability PDF Preview"
                className="w-full h-full rounded-xl border border-border/40 bg-white shadow-inner"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                Generating live PDF preview...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
