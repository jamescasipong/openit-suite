"use client"

import Link from "next/link"
import { ArrowLeft, CheckCircle, Copy, Laptop, Terminal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

export default function InstallationPage() {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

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
        <section className="container py-8 max-w-4xl">
          <div className="flex items-center gap-2 mb-6">
            <Button variant="outline" size="icon" asChild>
              <Link href="/docs/developer">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Installation & Setup</h1>
              <p className="text-muted-foreground">Get the development environment up and running</p>
            </div>
          </div>

          <div className="prose prose-gray max-w-none">
            <h2 className="text-2xl font-bold mb-4">Prerequisites</h2>

            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <div>
                      <strong>Node.js 18+</strong> - Download from{" "}
                      <a href="https://nodejs.org/" className="text-orange-500 hover:underline">
                        nodejs.org
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <div>
                      <strong>npm, yarn, or pnpm</strong> - Package manager (npm comes with Node.js)
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <div>
                      <strong>Git</strong> - Version control system
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <div>
                      <strong>Database</strong> - PostgreSQL, MySQL, or MongoDB (optional for development)
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Local Setup</h2>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Terminal className="h-5 w-5" />
                    Step 1: Clone the Repository
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm relative">
                    <div>git clone https://github.com/your-org/device-inventory-tracker.git</div>
                    <div>cd device-inventory-tracker</div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() =>
                        copyToClipboard(
                          "git clone https://github.com/your-org/device-inventory-tracker.git\ncd device-inventory-tracker",
                        )
                      }
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Terminal className="h-5 w-5" />
                    Step 2: Install Dependencies
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm relative">
                    <div># Using npm</div>
                    <div>npm install</div>
                    <div className="mt-2"># Or using yarn</div>
                    <div>yarn install</div>
                    <div className="mt-2"># Or using pnpm</div>
                    <div>pnpm install</div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => copyToClipboard("npm install")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Terminal className="h-5 w-5" />
                    Step 3: Install shadcn/ui Components
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm relative mb-4">
                    <div># Initialize shadcn/ui</div>
                    <div>npx shadcn@latest init</div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => copyToClipboard("npx shadcn@latest init")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">When prompted, select the following options:</p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• TypeScript: Yes</li>
                    <li>• Style: Default</li>
                    <li>• Base color: Orange</li>
                    <li>• CSS variables: Yes</li>
                    <li>• Use App Router: Yes</li>
                  </ul>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm relative mt-4">
                    <div># Install required components</div>
                    <div>npx shadcn@latest add button card input label avatar</div>
                    <div>npx shadcn@latest add dropdown-menu select tabs toast</div>
                    <div>npx shadcn@latest add table form separator sheet badge</div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() =>
                        copyToClipboard(
                          "npx shadcn@latest add button card input label avatar dropdown-menu select tabs toast table form separator sheet badge",
                        )
                      }
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Terminal className="h-5 w-5" />
                    Step 4: Environment Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm relative mb-4">
                    <div># Copy environment template</div>
                    <div>cp .env.example .env.local</div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => copyToClipboard("cp .env.example .env.local")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Edit the <code className="bg-muted px-1 py-0.5 rounded">.env.local</code> file with your
                    configuration:
                  </p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div># Database (optional for development)</div>
                    <div>DATABASE_URL="postgresql://user:password@localhost:5432/device_inventory"</div>
                    <div className="mt-2"># Authentication (if using NextAuth.js)</div>
                    <div>NEXTAUTH_SECRET="your-secret-key"</div>
                    <div>NEXTAUTH_URL="http://localhost:3000"</div>
                    <div className="mt-2"># Email (for notifications)</div>
                    <div>SMTP_HOST="smtp.gmail.com"</div>
                    <div>SMTP_PORT="587"</div>
                    <div>SMTP_USER="your-email@gmail.com"</div>
                    <div>SMTP_PASS="your-app-password"</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Terminal className="h-5 w-5" />
                    Step 5: Run Development Server
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm relative">
                    <div># Start the development server</div>
                    <div>npm run dev</div>
                    <div className="mt-2"># Or with yarn</div>
                    <div>yarn dev</div>
                    <div className="mt-2"># Or with pnpm</div>
                    <div>pnpm dev</div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => copyToClipboard("npm run dev")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">
                    The application will be available at{" "}
                    <a href="http://localhost:3000" className="text-orange-500 hover:underline">
                      http://localhost:3000
                    </a>
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4 mt-8">Database Setup (Optional)</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>PostgreSQL Setup</CardTitle>
                <CardDescription>For production-like development environment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted p-4 rounded-lg font-mono text-sm relative">
                  <div># Install PostgreSQL (macOS with Homebrew)</div>
                  <div>brew install postgresql</div>
                  <div>brew services start postgresql</div>
                  <div className="mt-2"># Create database</div>
                  <div>createdb device_inventory</div>
                  <div className="mt-2"># Run migrations (if using Prisma/Drizzle)</div>
                  <div>npm run db:migrate</div>
                  <div>npm run db:seed</div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() =>
                      copyToClipboard(
                        "brew install postgresql\nbrew services start postgresql\ncreatedb device_inventory",
                      )
                    }
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Verification</h2>

            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground mb-4">
                  After completing the setup, verify everything is working:
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Application loads at http://localhost:3000</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Login page is accessible</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>No console errors in browser</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>All pages load correctly</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="mt-8 flex gap-4">
              <Button asChild>
                <Link href="/docs/developer/architecture">Next: Architecture Overview</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/docs/developer/troubleshooting">Troubleshooting</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
