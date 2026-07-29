"use client";

import Link from "next/link";
import { Book, Code, FileText, Laptop, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MainNav } from "@/components/shared/main-nav";
import { UserNav } from "@/components/shared/user-nav";
import { Logo } from "@/components/ui/logo";

export default function DocumentationPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 font-semibold">
              <Link href="/dashboard">
                <Logo></Logo>
              </Link>
              
            </div>
            <MainNav />
          </div>
          <UserNav />
        </div>
      </header>
      <main className="flex-1">
        <section className="container py-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold tracking-tight mb-4">
              Documentation
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Complete guides and references for using and developing the IT
              Asset Management System
            </p>
          </div>

          <div className="flex max-w-4xl mx-auto">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle>User Documentation</CardTitle>
                    <CardDescription>
                      Learn how to use the IT Asset Management System
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Step-by-step guides for managing devices, employees, and
                  generating reports. Perfect for IT administrators and end
                  users.
                </p>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4" />
                    <span>Getting Started Guide</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4" />
                    <span>Device Management</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4" />
                    <span>Employee Management</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4" />
                    <span>Reports & Analytics</span>
                  </div>
                </div>
                <Button asChild className="w-full">
                  <Link href="/docs/user">
                    <Book className="mr-2 h-4 w-4" />
                    View User Guide
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 text-green-700 rounded-lg">
                    <Code className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle>Developer Documentation</CardTitle>
                    <CardDescription>
                      Technical documentation for developers and system
                      administrators
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Technical guides, API references, and setup instructions for
                  developers working with the system.
                </p>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4" />
                    <span>Installation & Setup</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4" />
                    <span>Architecture Overview</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4" />
                    <span>API Reference</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4" />
                    <span>Contributing Guide</span>
                  </div>
                </div>
                <Button asChild className="w-full" variant="outline">
                  <Link href="/docs/developer">
                    <Code className="mr-2 h-4 w-4" />
                    View Developer Guide
                  </Link>
                </Button>
              </CardContent>
            </Card> */}
          </div>

          <div className="mt-12 text-center">
            <h2 className="text-2xl font-bold mb-4">Quick Links</h2>
            <div className="flex flex-wrap justify-center gap-4">
              <Button variant="outline" asChild>
                <Link href="/docs/user/getting-started">Getting Started</Link>
              </Button>
              {/* <Button variant="outline" asChild>
                <Link href="/docs/developer/installation">
                  Installation Guide
                </Link>
              </Button> */}
              {/* <Button variant="outline" asChild>
                <Link href="/docs/api">API Reference</Link>
              </Button> */}
              {/* <Button variant="outline" asChild>
                <Link href="/docs/troubleshooting">Troubleshooting</Link>
              </Button> */}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
