"use client";

import { useRouter } from "next/navigation";
import {
  Laptop,
  Wifi,
  Shield,
  Server,
  Users,
  FileText,
  ChevronLeft,
  Filter,
  Calendar,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/ui/logo";
import Link from "next/link";

// Mock activity data
const activities = [
  {
    id: 1,
    tool: "IT Asset Manager",
    action: "Device assigned",
    description: "Laptop (XPS-9360-78901) assigned to Sarah Johnson",
    timestamp: "Today at 9:42 AM",
    icon: Laptop,
    color: "bg-orange-100 text-orange-700",
  },
  {
    id: 2,
    tool: "IT Asset Manager",
    action: "Form signed",
    description: "Sarah Johnson signed the accountability form",
    timestamp: "Today at 10:15 AM",
    icon: Laptop,
    color: "bg-orange-100 text-orange-700",
  },
  {
    id: 3,
    tool: "IT Asset Manager",
    action: "Device surrendered",
    description: "Laptop (MBP-2022-12345) surrendered by Michael Chen",
    timestamp: "Yesterday at 2:15 PM",
    icon: Laptop,
    color: "bg-orange-100 text-orange-700",
  },
  {
    id: 4,
    tool: "Network Monitor",
    action: "Alert resolved",
    description: "Resolved network latency issue in Building A",
    timestamp: "Yesterday at 11:30 AM",
    icon: Wifi,
    color: "bg-green-100 text-green-700",
  },
  {
    id: 5,
    tool: "Security Center",
    action: "Policy updated",
    description: "Updated password policy for all employees",
    timestamp: "Monday at 3:45 PM",
    icon: Shield,
    color: "bg-red-100 text-red-700",
  },
  {
    id: 6,
    tool: "Server Management",
    action: "Maintenance",
    description: "Completed scheduled maintenance on primary server",
    timestamp: "Monday at 1:00 AM",
    icon: Server,
    color: "bg-purple-100 text-purple-700",
  },
  {
    id: 7,
    tool: "User Directory",
    action: "Account created",
    description: "Created new account for new hire: Alex Morgan",
    timestamp: "Friday at 4:20 PM",
    icon: Users,
    color: "bg-yellow-100 text-yellow-700",
  },
  {
    id: 8,
    tool: "Documentation",
    action: "Article updated",
    description: "Updated troubleshooting guide for VPN issues",
    timestamp: "Friday at 10:00 AM",
    icon: FileText,
    color: "bg-gray-100 text-gray-700",
  },
];

export default function ActivityPage() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="md:hidden"
            >
              <ChevronLeft className="h-5 w-5" />
              <span className="sr-only">Back</span>
            </Button>
            <div className="flex items-center gap-2 font-semibold">
              <Link href="/dashboard">
                <Logo />
              </Link>
              <span className="text-muted-foreground">/</span>
              <span>Activity</span>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Activity Log</h1>
              <p className="text-muted-foreground">
                View all system activities and user actions
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search activities..."
                  className="w-[200px] pl-8 md:w-[300px]"
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <Filter className="mr-2 h-4 w-4" />
                    Filter
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  <DropdownMenuItem>All Activities</DropdownMenuItem>
                  <DropdownMenuItem>IT Asset Manager</DropdownMenuItem>
                  <DropdownMenuItem>Network Monitor</DropdownMenuItem>
                  <DropdownMenuItem>Security Center</DropdownMenuItem>
                  <DropdownMenuItem>Server Management</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <Calendar className="mr-2 h-4 w-4" />
                    Date
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  <DropdownMenuItem>Today</DropdownMenuItem>
                  <DropdownMenuItem>Yesterday</DropdownMenuItem>
                  <DropdownMenuItem>This Week</DropdownMenuItem>
                  <DropdownMenuItem>This Month</DropdownMenuItem>
                  <DropdownMenuItem>Custom Range</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </section>

        <section className="container py-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>All Activities</CardTitle>
                  <CardDescription>
                    {activities.length} activities found
                  </CardDescription>
                </div>
                <Button variant="outline">Export</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-4 rounded-lg border p-4 hover:bg-muted/50 transition-colors duration-200"
                  >
                    <div
                      className={`rounded-lg p-2 flex-shrink-0 ${activity.color}`}
                    >
                      <activity.icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{activity.tool}</p>
                        <Badge variant="outline" className="text-xs">
                          {activity.action}
                        </Badge>
                        <span className="text-xs text-muted-foreground ml-auto">
                          {activity.timestamp}
                        </span>
                      </div>
                      <p className="text-sm">{activity.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
      <footer className="border-t py-6">
        <div className="container flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-center text-sm text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} IT Management Suite. All rights
            reserved.
          </p>
          <div className="flex gap-4">
            <Link
              href="/terms"
              className="text-sm text-muted-foreground hover:underline"
            >
              Terms of Service
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-muted-foreground hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/help"
              className="text-sm text-muted-foreground hover:underline"
            >
              Help & Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}