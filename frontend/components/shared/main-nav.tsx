"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

export function MainNav() {
  const pathname = usePathname()

  const isActive = (path: string) => {
    return pathname?.startsWith(path)
  }

  return (
    <nav className="hidden md:flex items-center gap-6">
      <Link
        href="/asset-manager"
        className={cn(
          "font-medium transition-colors hover:text-primary",
          isActive("/asset-manager") &&
            !isActive("/asset-manager/devices") &&
            !isActive("/asset-manager/employees") &&
            !isActive("/asset-manager/history") &&
            !isActive("/asset-manager/reports") &&
            !isActive("/asset-manager/invitation") &&
            !isActive("/asset-manager/signature") &&
            !isActive("/docs") &&
            !isActive("/asset-manager/department") &&
            !isActive("/asset-manager/forms")
            ? "text-primary"
            : "text-muted-foreground",
        )}
      >
        Dashboard
      </Link>
      <Link
        href="/asset-manager/devices"
        className={cn(
          "font-medium transition-colors hover:text-primary",
          isActive("/asset-manager/devices") ? "text-primary" : "text-muted-foreground",
        )}
      >
        Devices
      </Link>
      <Link
        href="/asset-manager/employees"
        className={cn(
          "font-medium transition-colors hover:text-primary",
          isActive("/asset-manager/employees") ? "text-primary" : "text-muted-foreground",
        )}
      >
        Employees
      </Link>
      <Link
        href="/asset-manager/history"
        className={cn(
          "font-medium transition-colors hover:text-primary",
          isActive("/asset-manager/history") ? "text-primary" : "text-muted-foreground",
        )}
      >
        History
      </Link>
      <Link
        href="/asset-manager/reports"
        className={cn(
          "font-medium transition-colors hover:text-primary",
          isActive("/asset-manager/reports") ? "text-primary" : "text-muted-foreground",
        )}
      >
        Reports
      </Link>
      <Link
        href="/asset-manager/department"
        className={cn(
          "font-medium transition-colors hover:text-primary",
          isActive("/asset-manager/department") ? "text-primary" : "text-muted-foreground",
        )}
      >
        Department
      </Link>
      <Link
        href="/asset-manager/forms/status"
        className={cn(
          "font-medium transition-colors hover:text-primary",
          isActive("/asset-manager/forms/status") ? "text-primary" : "text-muted-foreground",
        )}
      >
        Forms
      </Link>

      <Link
        href="/asset-manager/invitation"
        className={cn(
          "font-medium transition-colors hover:text-primary",
          isActive("/asset-manager/invitation") ? "text-primary" : "text-muted-foreground",
        )}
      >
        Invitations
      </Link>

      <Link
        href="/docs"
        className={cn(
          "font-medium transition-colors hover:text-primary",
          isActive("/docs") ? "text-primary" : "text-muted-foreground",
        )}
      >
        Documentation
      </Link>
    </nav>
  )
}
