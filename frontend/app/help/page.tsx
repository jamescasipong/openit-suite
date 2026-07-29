"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Mail,
  MessageSquare,
  Phone,
  Clock,
  BookOpen,
  Video,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/ui/logo";

const faqs = [
  {
    question: "How do I assign a device to an employee?",
    answer: "Navigate to the IT Asset Manager, select the device you want to assign, and click the 'Assign' button. Then select the employee from the dropdown and confirm the assignment.",
  },
  {
    question: "What should I do if a device is reported lost or stolen?",
    answer: "Immediately mark the device as 'Lost/Stolen' in the IT Asset Manager. This will trigger security protocols and notify the appropriate teams.",
  },
  {
    question: "How can I generate reports on device usage?",
    answer: "Go to the Reports section and select the type of report you need. You can filter by date range, department, or device type.",
  },
  {
    question: "Who should I contact for network issues?",
    answer: "For network-related problems, please submit a ticket through the Network Monitor tool or contact the network team directly at network-support@company.com.",
  },
];

const contactMethods = [
  {
    name: "Email Support",
    description: "For non-urgent inquiries and detailed questions",
    icon: Mail,
    details: "it-support@company.com",
    responseTime: "Typically within 24 hours",
  },
  {
    name: "Live Chat",
    description: "For quick questions and real-time assistance",
    icon: MessageSquare,
    details: "Available Mon-Fri, 8AM-6PM",
    responseTime: "Immediate during business hours",
  },
  {
    name: "Phone Support",
    description: "For urgent issues requiring immediate attention",
    icon: Phone,
    details: "+1 (555) 123-4567",
    responseTime: "24/7 availability for critical issues",
  },
];

export default function HelpPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  const filteredFaqs = faqs.filter((faq) =>
    faq.question.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-2 font-semibold">
            <Link href="/dashboard"><Logo /></Link>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" asChild>
              <Link href="/dashboard">
                Back to Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col items-center text-center gap-4">
            <div className="bg-blue-100 text-blue-700 rounded-full p-3">
              <HelpCircle className="h-8 w-8" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Help Center</h1>
            <p className="text-muted-foreground max-w-2xl">
              Find answers to common questions, learn how to use our tools, and get support when you need it.
            </p>
            <div className="w-full max-w-2xl mt-4">
              <div className="relative">
                <Input
                  type="search"
                  placeholder="Search help articles..."
                  className="w-full pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <HelpCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </div>
        </section>

        <section className="container py-4">
          <h2 className="text-xl font-semibold mb-6">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, index) => (
                <Card key={index} className="overflow-hidden">
                  <CardHeader
                    className="cursor-pointer hover:bg-muted/50 transition-colors duration-200"
                    onClick={() => toggleFaq(index)}
                  >
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{faq.question}</CardTitle>
                      {expandedFaq === index ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </div>
                  </CardHeader>
                  {expandedFaq === index && (
                    <CardContent>
                      <p className="text-muted-foreground">{faq.answer}</p>
                    </CardContent>
                  )}
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="py-6 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <AlertCircle className="h-8 w-8 text-muted-foreground" />
                    <p className="text-muted-foreground">
                      No results found for "{searchTerm}"
                    </p>
                    <Button variant="ghost" onClick={() => setSearchTerm("")}>
                      Clear search
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </section>

        {/* <section className="container py-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Documentation & Guides</CardTitle>
                <p className="text-muted-foreground">
                  Learn how to use our tools with comprehensive documentation and step-by-step guides.
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Link
                    href="/help/getting-started"
                    className="group flex items-start gap-4 rounded-lg border p-4 hover:bg-muted/50 transition-colors duration-200"
                  >
                    <div className="bg-blue-100 text-blue-700 rounded-lg p-2">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium group-hover:underline">
                        Getting Started Guide
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Learn the basics of our IT management tools
                      </p>
                    </div>
                  </Link>
                  <Link
                    href="/help/video-tutorials"
                    className="group flex items-start gap-4 rounded-lg border p-4 hover:bg-muted/50 transition-colors duration-200"
                  >
                    <div className="bg-purple-100 text-purple-700 rounded-lg p-2">
                      <Video className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium group-hover:underline">
                        Video Tutorials
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Watch step-by-step video guides
                      </p>
                    </div>
                  </Link>
                  <Link
                    href="/help/asset-management"
                    className="group flex items-start gap-4 rounded-lg border p-4 hover:bg-muted/50 transition-colors duration-200"
                  >
                    <div className="bg-orange-100 text-orange-700 rounded-lg p-2">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium group-hover:underline">
                        Asset Management Manual
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Complete guide to managing IT assets
                      </p>
                    </div>
                  </Link>
                  <Link
                    href="/help/troubleshooting"
                    className="group flex items-start gap-4 rounded-lg border p-4 hover:bg-muted/50 transition-colors duration-200"
                  >
                    <div className="bg-red-100 text-red-700 rounded-lg p-2">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium group-hover:underline">
                        Troubleshooting Guide
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Solutions to common problems
                      </p>
                    </div>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contact Support</CardTitle>
                <p className="text-muted-foreground">
                  Get in touch with our support team through these channels.
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {contactMethods.map((method, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-4 rounded-lg border p-4"
                    >
                      <div className="bg-green-100 text-green-700 rounded-lg p-2">
                        <method.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <h3 className="font-medium">{method.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {method.description}
                        </p>
                        <p className="text-sm font-medium">{method.details}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>{method.responseTime}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </section> */}

        {/* <section className="container py-4">
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-800">Emergency Support</CardTitle>
              <p className="text-blue-700">
                For critical system outages or security incidents requiring immediate attention.
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-white rounded-lg border border-blue-300">
                <div className="flex items-center gap-4">
                  <div className="bg-red-100 text-red-700 rounded-full p-3">
                    <Phone className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-medium">24/7 Emergency Hotline</h3>
                    <p className="text-muted-foreground">
                      Available for critical issues outside business hours
                    </p>
                  </div>
                </div>
                <Button variant="destructive" className="whitespace-nowrap">
                  Call Now: +1 (555) 987-6543
                </Button>
              </div>
            </CardContent>
          </Card>
        </section> */}
      </main>
      <footer className="border-t py-6">
        <div className="container flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-center text-sm text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} IT Management Suite. All rights
            reserved.
          </p>
          <div className="flex gap-4">
            <Link
              href="/terms"
              className="text-sm text-muted-foreground hover:underline"
            >
              Terms of Service
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-muted-foreground hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/help"
              className="text-sm text-muted-foreground hover:underline"
            >
              Help & Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}