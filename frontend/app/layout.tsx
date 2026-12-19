import React from "react";
import { headers } from "next/headers";
import RefreshHandler from "@/components/RefreshHandler";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/theme-provider";
import ThemeTransition from "@/components/shared/theme-transition";
import { Toaster } from "sonner";
import { NotificationsProvider } from "@/hooks/useNotifications";
import ClientWrapper from "./client-wrapper";
import type { Metadata } from "next";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "OPENIT SUITE - Unified IT Management",
    template: "OPENIT SUITE - %s",
  },
  description: "Comprehensive IT management tools for your organization",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  generator: "v0.dev",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hdrs = await headers();
  const needRefresh = hdrs.get("need-refresh") && hdrs.get("need-refresh") === "true";

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <ThemeTransition>
            <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground transition-colors duration-300">
              {/* Global background glowing blobs */}
              <div className="fixed top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-tr from-purple-500/10 to-indigo-500/5 dark:from-purple-900/15 dark:to-indigo-900/5 blur-[120px] pointer-events-none z-0" />
              <div className="fixed top-[25%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-gradient-to-br from-orange-500/5 to-pink-500/5 dark:from-orange-600/5 dark:to-pink-900/10 blur-[140px] pointer-events-none z-0" />
              <div className="fixed bottom-[-10%] left-[20%] w-[60vw] h-[40vw] rounded-full bg-gradient-to-tr from-blue-500/5 to-purple-500/10 dark:from-blue-900/10 dark:to-purple-950/15 blur-[130px] pointer-events-none z-0" />
              
              <div className="relative z-10 flex flex-col min-h-screen">
                <ClientWrapper>
                  {needRefresh ? <RefreshHandler /> : children}
                </ClientWrapper>
              </div>
            </div>
            <Toaster position="bottom-right" richColors />
          </ThemeTransition>
        </ThemeProvider>
      </body>
    </html>
  );
}