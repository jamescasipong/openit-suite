"use client"

import Link from "next/link"
import { ArrowLeft, AlertTriangle, CheckCircle, Laptop, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

export default function TroubleshootingPage() {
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
              <Link href="/docs">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Troubleshooting</h1>
              <p className="text-muted-foreground">Common issues and their solutions</p>
            </div>
          </div>

          <div className="mb-8">
            <div className="relative max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search troubleshooting guides..." className="pl-8" />
            </div>
          </div>

          <Alert className="mb-8">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Need Immediate Help?</AlertTitle>
            <AlertDescription>
              If you're experiencing critical issues, contact your system administrator or IT support team immediately.
            </AlertDescription>
          </Alert>

          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Installation & Setup Issues</CardTitle>
                <CardDescription>Common problems during initial setup</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="node-version">
                    <AccordionTrigger>Node.js version compatibility issues</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                          The application requires Node.js version 18 or higher. If you're experiencing issues:
                        </p>
                        <div className="bg-muted p-4 rounded-lg text-sm font-mono">
                          <div># Check your Node.js version</div>
                          <div>node --version</div>
                          <div className="mt-2"># Update Node.js using nvm (recommended)</div>
                          <div>nvm install 18</div>
                          <div>nvm use 18</div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          If you don't have nvm installed, download the latest LTS version from{" "}
                          <a href="https://nodejs.org" className="text-orange-500 hover:underline">
                            nodejs.org
                          </a>
                        </p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="npm-install-fails">
                    <AccordionTrigger>npm install fails with permission errors</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                          Permission errors during npm install are common. Try these solutions:
                        </p>
                        <div className="bg-muted p-4 rounded-lg text-sm font-mono">
                          <div># Clear npm cache</div>
                          <div>npm cache clean --force</div>
                          <div className="mt-2"># Delete node_modules and package-lock.json</div>
                          <div>rm -rf node_modules package-lock.json</div>
                          <div className="mt-2"># Reinstall dependencies</div>
                          <div>npm install</div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          On macOS/Linux, you might need to use sudo, but it's better to fix npm permissions or use a
                          Node version manager like nvm.
                        </p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="shadcn-setup">
                    <AccordionTrigger>shadcn/ui components not working</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                          If shadcn/ui components are not rendering correctly:
                        </p>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span>
                              Ensure you've run{" "}
                              <code className="bg-muted px-1 py-0.5 rounded">npx shadcn@latest init</code>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span>Check that all required components are installed</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span>
                              Verify your <code className="bg-muted px-1 py-0.5 rounded">tailwind.config.ts</code>{" "}
                              includes shadcn configuration
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span>
                              Ensure <code className="bg-muted px-1 py-0.5 rounded">globals.css</code> includes the CSS
                              variables
                            </span>
                          </div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Application Issues</CardTitle>
                <CardDescription>Runtime and functionality problems</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="login-issues">
                    <AccordionTrigger>Cannot log in to the application</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">Login issues can have several causes:</p>
                        <div className="space-y-2 text-sm">
                          <div>
                            <strong>Check credentials:</strong> Ensure you're using the correct email and password
                          </div>
                          <div>
                            <strong>Browser cache:</strong> Clear your browser cache and cookies
                          </div>
                          <div>
                            <strong>JavaScript errors:</strong> Check browser console for errors
                          </div>
                          <div>
                            <strong>Network issues:</strong> Verify you can reach the server
                          </div>
                        </div>
                        <div className="bg-muted p-4 rounded-lg text-sm">
                          <div>
                            <strong>For development:</strong>
                          </div>
                          <div>
                            The application uses mock authentication. Any email/password combination should work for
                            development.
                          </div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="data-not-loading">
                    <AccordionTrigger>Data not loading or displaying</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">If data isn't loading properly:</p>
                        <div className="space-y-2 text-sm">
                          <div>1. Check browser console for JavaScript errors</div>
                          <div>2. Verify API endpoints are responding (Network tab in DevTools)</div>
                          <div>3. Check if you're authenticated (token not expired)</div>
                          <div>4. Ensure database connection is working (if using a database)</div>
                        </div>
                        <div className="bg-muted p-4 rounded-lg text-sm">
                          <div>
                            <strong>Development note:</strong>
                          </div>
                          <div>
                            The application currently uses mock data. If you're not seeing data, check that the mock
                            data arrays are properly defined in the component files.
                          </div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="forms-not-submitting">
                    <AccordionTrigger>Forms not submitting or saving</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">Form submission issues:</p>
                        <div className="space-y-2 text-sm">
                          <div>• Check for validation errors (required fields)</div>
                          <div>• Verify form data format matches expected schema</div>
                          <div>• Check network requests in browser DevTools</div>
                          <div>• Ensure API endpoints are implemented</div>
                        </div>
                        <div className="bg-muted p-4 rounded-lg text-sm font-mono">
                          <div># Check form submission in console</div>
                          <div>console.log(formData) // Add this to form handlers</div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Issues</CardTitle>
                <CardDescription>Slow loading and performance problems</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="slow-loading">
                    <AccordionTrigger>Application loading slowly</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">Performance optimization steps:</p>
                        <div className="space-y-2 text-sm">
                          <div>
                            • Enable Next.js production build:{" "}
                            <code className="bg-muted px-1 py-0.5 rounded">npm run build && npm start</code>
                          </div>
                          <div>• Optimize images using Next.js Image component</div>
                          <div>• Implement pagination for large data sets</div>
                          <div>• Use React.memo for expensive components</div>
                          <div>• Check for memory leaks in useEffect hooks</div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="large-datasets">
                    <AccordionTrigger>Slow performance with large datasets</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">For handling large amounts of data:</p>
                        <div className="space-y-2 text-sm">
                          <div>• Implement server-side pagination</div>
                          <div>• Use virtual scrolling for long lists</div>
                          <div>• Add search and filtering on the backend</div>
                          <div>• Consider data caching strategies</div>
                          <div>• Implement lazy loading for components</div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Database Issues</CardTitle>
                <CardDescription>Database connection and data problems</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="db-connection">
                    <AccordionTrigger>Database connection errors</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">Database connection troubleshooting:</p>
                        <div className="space-y-2 text-sm">
                          <div>1. Verify database server is running</div>
                          <div>
                            2. Check connection string in{" "}
                            <code className="bg-muted px-1 py-0.5 rounded">.env.local</code>
                          </div>
                          <div>3. Ensure database exists and user has proper permissions</div>
                          <div>4. Test connection using database client</div>
                        </div>
                        <div className="bg-muted p-4 rounded-lg text-sm font-mono">
                          <div># Test PostgreSQL connection</div>
                          <div>psql -h localhost -U username -d database_name</div>
                          <div className="mt-2"># Test MySQL connection</div>
                          <div>mysql -h localhost -u username -p database_name</div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="migration-errors">
                    <AccordionTrigger>Database migration errors</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">Migration troubleshooting:</p>
                        <div className="space-y-2 text-sm">
                          <div>• Check migration files for syntax errors</div>
                          <div>• Ensure proper migration order</div>
                          <div>• Verify database user has DDL permissions</div>
                          <div>• Check for conflicting table/column names</div>
                        </div>
                        <div className="bg-muted p-4 rounded-lg text-sm font-mono">
                          <div># Reset migrations (development only)</div>
                          <div>npm run db:reset</div>
                          <div>npm run db:migrate</div>
                          <div>npm run db:seed</div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </div>

          <div className="mt-12">
            <Card>
              <CardHeader>
                <CardTitle>Still Need Help?</CardTitle>
                <CardDescription>Additional resources and support options</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <h4 className="font-medium">Documentation</h4>
                    <div className="space-y-1 text-sm">
                      <div>
                        <Link href="/docs/user" className="text-orange-500 hover:underline">
                          User Guide
                        </Link>
                      </div>
                      <div>
                        <Link href="/docs/developer" className="text-orange-500 hover:underline">
                          Developer Documentation
                        </Link>
                      </div>
                      <div>
                        <Link href="/docs/api" className="text-orange-500 hover:underline">
                          API Reference
                        </Link>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Support</h4>
                    <div className="space-y-1 text-sm">
                      <div>
                        <Link href="/support" className="text-orange-500 hover:underline">
                          Contact Support
                        </Link>
                      </div>
                      <div>
                        <Link href="/docs/faq" className="text-orange-500 hover:underline">
                          FAQ
                        </Link>
                      </div>
                      <div>
                        <a
                          href="https://github.com/your-org/device-inventory/issues"
                          className="text-orange-500 hover:underline"
                        >
                          Report Bug
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  )
}
