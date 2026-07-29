"use client"

import Link from "next/link"
import { ArrowLeft, Book, ChevronRight, FileText, Laptop, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

const userGuides = [
  {
    title: "Getting Started",
    description: "Learn the basics of using the IT Asset Management System",
    href: "/docs/user/getting-started",
    sections: ["System Overview", "First Login", "Dashboard Navigation", "Basic Concepts"],
  },
  {
    title: "Device Management",
    description: "How to manage and track IT devices",
    href: "/docs/user/devices",
    sections: ["Adding Devices", "Device Assignment", "Status Tracking", "Device History"],
  },
  {
    title: "Employee Management",
    description: "Managing employee records and device assignments",
    href: "/docs/user/employees",
    sections: ["Adding Employees", "Employee Profiles", "Device Assignments", "Offboarding"],
  },
  {
    title: "Accountability Forms",
    description: "Digital signature and accountability processes",
    href: "/docs/user/accountability",
    sections: ["Creating Forms", "Digital Signatures", "Form Status", "Document Management"],
  },
  {
    title: "Reports & Analytics",
    description: "Generating reports and analyzing data",
    href: "/docs/user/reports",
    sections: ["Report Types", "Custom Reports", "Exporting Data", "Scheduled Reports"],
  },
  {
    title: "History & Tracking",
    description: "Viewing and managing device history",
    href: "/docs/user/history",
    sections: ["Activity Logs", "Device Timeline", "Audit Trail", "Search & Filter"],
  },
]

export default function UserDocumentationPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
              <Laptop className="h-5 w-5 text-orange-500" />
              <span>IT Management Suite</span>
            </Link>
            <MainNav />
          </div>
          <UserNav />
        </div>
      </header>
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex items-center gap-2 mb-6">
            <Button variant="outline" size="icon" asChild>
              <Link href="/docs">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">User Documentation</h1>
              <p className="text-muted-foreground">Complete guide for using the IT Asset Management System</p>
            </div>
          </div>

          <div className="mb-8">
            <div className="relative max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search documentation..." className="pl-8" />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {userGuides.map((guide) => (
              <Card key={guide.href} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Book className="h-5 w-5 text-orange-500" />
                    <CardTitle className="text-lg">{guide.title}</CardTitle>
                  </div>
                  <CardDescription>{guide.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    {guide.sections.map((section) => (
                      <div key={section} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <ChevronRight className="h-3 w-3" />
                        <span>{section}</span>
                      </div>
                    ))}
                  </div>
                  <Button asChild className="w-full" variant="outline">
                    <Link href={guide.href}>
                      <FileText className="mr-2 h-4 w-4" />
                      Read Guide
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-12">
            <Card>
              <CardHeader>
                <CardTitle>Need Help?</CardTitle>
                <CardDescription>
                  Can't find what you're looking for? Here are some additional resources.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <Button variant="outline" asChild>
                    <Link href="/docs/troubleshooting">
                      <FileText className="mr-2 h-4 w-4" />
                      Troubleshooting
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/docs/faq">
                      <FileText className="mr-2 h-4 w-4" />
                      FAQ
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/support">
                      <FileText className="mr-2 h-4 w-4" />
                      Contact Support
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  )
}
