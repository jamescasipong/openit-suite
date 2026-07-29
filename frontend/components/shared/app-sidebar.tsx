"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Laptop,
  Users,
  History,
  BarChart3,
  Building2,
  FileText,
  Palette,
  UserPlus,
  BookOpen,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

export const navItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/asset-manager",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    title: "Devices",
    href: "/asset-manager/devices",
    icon: Laptop,
  },
  {
    title: "Employees",
    href: "/asset-manager/employees",
    icon: Users,
  },
  {
    title: "History",
    href: "/asset-manager/history",
    icon: History,
  },
  {
    title: "Reports",
    href: "/asset-manager/reports",
    icon: BarChart3,
  },
  {
    title: "Department",
    href: "/asset-manager/department",
    icon: Building2,
  },
  {
    title: "Forms",
    href: "/asset-manager/forms/status",
    icon: FileText,
  },
  {
    title: "PDF Designer",
    href: "/asset-manager/forms/designer",
    icon: Palette,
  },
  {
    title: "Invitations",
    href: "/asset-manager/invitation",
    icon: UserPlus,
  },
  {
    title: "AI Assistant",
    href: "/dashboard/assistant",
    icon: Sparkles,
  },
  {
    title: "Documentation",
    href: "/docs",
    icon: BookOpen,
  },
];

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function AppSidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose,
}: AppSidebarProps) {
  const pathname = usePathname();

  const isItemActive = (item: NavItem) => {
    if (item.exact) {
      return (
        pathname === item.href ||
        (pathname.startsWith("/asset-manager") &&
          !pathname.startsWith("/asset-manager/devices") &&
          !pathname.startsWith("/asset-manager/employees") &&
          !pathname.startsWith("/asset-manager/history") &&
          !pathname.startsWith("/asset-manager/reports") &&
          !pathname.startsWith("/asset-manager/department") &&
          !pathname.startsWith("/asset-manager/forms") &&
          !pathname.startsWith("/asset-manager/invitation") &&
          !pathname.startsWith("/asset-manager/signature"))
      );
    }
    return pathname.startsWith(item.href);
  };

  const navContent = (
    <div className="flex flex-col h-full justify-between py-4">
      <div className="space-y-4 px-3">
        {/* Header Logo area */}
        <div className="flex items-center justify-between px-2 h-10 mb-2">
          <Link href="/dashboard" className="flex items-center gap-2 overflow-hidden">
            <Logo />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="hidden md:flex h-8 w-8 text-muted-foreground hover:text-foreground"
            title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </Button>
        </div>

        {/* Navigation list */}
        <TooltipProvider delayDuration={100}>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = isItemActive(item);
              const Icon = item.icon;

              const linkContent = (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => onMobileClose()}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group relative",
                    active
                      ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-5 w-5 shrink-0 transition-transform group-hover:scale-110",
                      active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground",
                      item.title === "AI Assistant" && !active && "text-amber-500"
                    )}
                  />
                  {!collapsed && (
                    <span className="truncate flex-1">{item.title}</span>
                  )}
                  {!collapsed && item.title === "AI Assistant" && (
                    <span className="ml-auto text-[10px] bg-amber-500/20 text-amber-600 dark:text-amber-400 font-semibold px-1.5 py-0.5 rounded uppercase tracking-wider">
                      New
                    </span>
                  )}
                </Link>
              );

              if (collapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                    <TooltipContent side="right" className="font-medium">
                      {item.title}
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return linkContent;
            })}
          </nav>
        </TooltipProvider>
      </div>

      {/* Footer Toggle hint / collapse button */}
      <div className="px-3 border-t pt-3">
        <Button
          variant="outline"
          onClick={onToggle}
          className={cn(
            "w-full flex items-center justify-center gap-2 border-border/40 text-muted-foreground hover:text-foreground transition-all",
            collapsed ? "px-0" : "px-3"
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span className="text-xs font-medium">Collapse Sidebar</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:block fixed left-0 top-0 bottom-0 z-30 bg-card/60 backdrop-blur-xl border-r border-border/40 transition-all duration-300 ease-in-out",
          collapsed ? "w-16" : "w-60"
        )}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer Backdrop & Menu */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={onMobileClose}
        >
          <div
            className="fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border/40 shadow-xl p-0 transition-transform duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <Logo />
              <Button variant="ghost" size="icon" onClick={onMobileClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
