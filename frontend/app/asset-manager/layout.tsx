"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { UserNav } from "@/components/shared/user-nav";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Menu, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AssetManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathName = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Load saved sidebar collapse preference
  useEffect(() => {
    const saved = localStorage.getItem("openit_sidebar_collapsed");
    if (saved !== null) {
      setCollapsed(saved === "true");
    }
  }, []);

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("openit_sidebar_collapsed", String(next));
      return next;
    });
  };

  // Signature routes bypass sidebar layout but retain top header branding
  const isSignaturePage = pathName.startsWith("/asset-manager/signature");

  if (isSignaturePage) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col selection:bg-orange-500/20 light">
        <header className="h-16 border-b border-slate-200 bg-white px-4 md:px-8 flex items-center justify-between sticky top-0 z-50 shadow-sm">
          <div className="flex items-center gap-3">
            <Logo />
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200">
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
              Secure Digital Signature
            </span>
          </div>
        </header>
        <div className="flex-1 bg-slate-100 text-slate-900">{children}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row transition-colors">
      {/* Toggleable Left Sidebar */}
      <AppSidebar
        collapsed={collapsed}
        onToggle={toggleSidebar}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main Content Container offset by sidebar width */}
      <div
        className={cn(
          "flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out",
          collapsed ? "md:ml-16" : "md:ml-60"
        )}
      >
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 h-16 border-b border-border/40 bg-background/80 backdrop-blur-xl px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Desktop toggle button if collapsed */}
            {collapsed && (
              <Button
                variant="ghost"
                size="icon"
                className="hidden md:flex h-8 w-8 text-muted-foreground hover:text-foreground"
                onClick={toggleSidebar}
                title="Expand Sidebar"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </Button>
            )}

            <div className="hidden sm:block text-xs font-bold tracking-widest text-muted-foreground/80 uppercase">
              OPENIT SUITE
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-4">
            <UserNav />
          </div>
        </header>

        {/* Main Page Content */}
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
