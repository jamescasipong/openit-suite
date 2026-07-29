// app/not-found.tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Logo } from '@/components/ui/logo';

export const metadata: Metadata = {
  title: '404 Page Not Found',
};

export default function NotFound() {
  return (
    <div className="min-h-screen dark:bg-background bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="container flex h-16 items-center px-4">
          <Link href="/" className="flex items-center">
            <Logo />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto flex flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg text-center space-y-6">
          <div className="flex justify-center">
            <div className="rounded-full bg-orange-100 p-6">
              <AlertCircle className="h-16 w-16 text-orange-500" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold tracking-tight">Page Not Found</h1>
          <p className="text-gray-500">
            The IT management tool or resource you're looking for doesn't exist or may have been moved.
          </p>
          
          <Alert className="dark:bg-background bg-white shadow-md border border-orange-200 rounded-lg p-4 mt-6">
            <AlertTitle className="text-amber-800">Resource Not Available</AlertTitle>
            <AlertDescription className="text-amber-700">
              This URL is not associated with any active IT management tools in your system.
            </AlertDescription>
          </Alert>

          <div className="mt-8 flex flex-col items-center gap-4">
            <Button asChild className="bg-orange-500 hover:bg-orange-600">
              <Link href="/">
                Return to Dashboard
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/help">
                Contact IT Support
              </Link>
            </Button>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-gray-200 mt-auto">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <Logo className="h-8 w-16 mr-2" simplified showText={false} />
              <p className="text-sm text-gray-500">
                IT Management System • &copy; {new Date().getFullYear()}
              </p>
            </div>
            <div className="text-sm text-gray-500">
              <Link href="/status" className="hover:text-orange-500">System Status</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}