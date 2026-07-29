"use client"

import Link from "next/link"
import { ArrowLeft, Code, ChevronRight, FileText, Laptop, Search, Terminal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

const developerGuides = [
  {
    title: "Installation & Setup",
    description: "Get the development environment up and running",
    href: "/docs/developer/installation",
    sections: ["Prerequisites", "Local Setup", "Environment Variables", "Database Configuration"],
  },
  {
    title: "Architecture Overview",
    description: "Understanding the system architecture and design patterns",
    href: "/docs/developer/architecture",
    sections: ["Tech Stack", "Project Structure", "Data Flow", "Component Architecture"],
  },
  {
    title: "API Reference",
    description: "Complete API documentation and endpoints",
    href: "/docs/developer/api",
    sections: ["Authentication", "Device Endpoints", "Employee Endpoints", "Report Endpoints"],
  },
  {
    title: "Database Schema",
    description: "Database structure and relationships",
    href: "/docs/developer/database",
    sections: ["Entity Relationships", "Table Schemas", "Migrations", "Seeding Data"],
  },
  {
    title: "Authentication & Security",
    description: "Security implementation and best practices",
    href: "/docs/developer/security",
    sections: ["Authentication Flow", "Authorization", "Security Headers", "Data Protection"],
  },
  {
    title: "Contributing Guide",
    description: "How to contribute to the project",
    href: "/docs/developer/contributing",
    sections: ["Code Standards", "Pull Requests", "Testing", "Documentation"],
  },
]

export default function DeveloperDocumentationPage() {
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
              <h1 className="text-3xl font-bold tracking-tight">Developer Documentation</h1>
              <p className="text-muted-foreground">Technical documentation for developers and system administrators</p>
            </div>
          </div>

          <div className="mb-8">
            <div className="relative max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search documentation..." className="pl-8" />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {developerGuides.map((guide) => (
              <Card key={guide.href} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Code className="h-5 w-5 text-green-600" />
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

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Terminal className="h-5 w-5" />
                  Quick Start
                </CardTitle>
                <CardDescription>Get up and running in minutes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm font-mono bg-muted p-4 rounded-lg">
                  <div># Clone the repository</div>
                  <div>git clone https://github.com/your-org/device-inventory</div>
                  <div className="mt-2"># Install dependencies</div>
                  <div>npm install</div>
                  <div className="mt-2"># Set up environment</div>
                  <div>cp .env.example .env.local</div>
                  <div className="mt-2"># Run development server</div>
                  <div>npm run dev</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Development Resources</CardTitle>
                <CardDescription>Additional resources for developers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" asChild className="w-full justify-start">
                    <Link href="/docs/developer/changelog">
                      <FileText className="mr-2 h-4 w-4" />
                      Changelog
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="w-full justify-start">
                    <Link href="/docs/developer/roadmap">
                      <FileText className="mr-2 h-4 w-4" />
                      Roadmap
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="w-full justify-start">
                    <Link href="/docs/developer/testing">
                      <FileText className="mr-2 h-4 w-4" />
                      Testing Guide
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="w-full justify-start">
                    <Link href="/docs/developer/deployment">
                      <FileText className="mr-2 h-4 w-4" />
                      Deployment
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
