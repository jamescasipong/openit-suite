"use client";
// main dashboard page
import { useEffect, useState } from "react";
import Link from "next/link";
import { redirect, useRouter } from "next/navigation";
import apiInstance from "@/lib/api/axios";
import {
  Bell,
  Laptop,
  LogOut,
  Settings,
  User,
  HelpCircle,
  Server,
  Shield,
  Wifi,
  Users,
  FileText,
  BarChart3,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { signOut } from "../(auth)/action";
import { Logo } from "@/components/ui/logo";
import { toast } from "sonner";
import { DashboardSkeleton } from "@/components/ui/custom-skeleton";
import { getUser } from "@/lib/dal";
import { useNotifications } from "@/hooks/useNotifications";
import useChangeTitle from "@/hooks/changeTitle";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCredentials, logout } from "@/store/authSlice";

// Mock user data
const user = {
  name: "John Doe",
  email: "john.doe@company.com",
  role: "IT Administrator",
  avatar: "/placeholder.svg?height=40&width=40",
};

// Mock tools data
const tools = [
  {
    id: "ai-assistant",
    name: "AI Copilot Assistant",
    description: "Automate IT tasks, query tables, assign devices, and generate custom SQL reports using NLP.",
    icon: Laptop, // We will use Laptop for now as it's already imported
    path: "/dashboard/assistant",
    color: "bg-purple-100 text-purple-700",
    notifications: 0,
  },
  {
    id: "asset-manager",
    name: "IT Asset Manager",
    description: "Track and manage all IT assets and device assignments",
    icon: Laptop,
    path: "/asset-manager",
    color: "bg-orange-100 text-orange-700",
    notifications: 3,
  },
  {
    id: "network-monitor",
    name: "Network Monitor",
    description: "Monitor network performance and troubleshoot issues",
    icon: Wifi,
    path: "/network-monitor",
    color: "bg-green-100 text-green-700",
    notifications: 0,
    comingSoon: true,
  },
  // {
  //   id: "security-center",
  //   name: "Security Center",
  //   description: "Manage security policies and monitor threats",
  //   icon: Shield,
  //   path: "/security-center",
  //   color: "bg-red-100 text-red-700",
  //   notifications: 0,
  //   comingSoon: true,
  // },
  // {
  //   id: "server-management",
  //   name: "Server Management",
  //   description: "Monitor and manage server infrastructure",
  //   icon: Server,
  //   path: "/server-management",
  //   color: "bg-purple-100 text-purple-700",
  //   notifications: 0,
  //   comingSoon: true,
  // },
  // {
  //   id: "user-directory",
  //   name: "User Directory",
  //   description: "Manage user accounts and permissions",
  //   icon: Users,
  //   path: "/user-directory",
  //   color: "bg-yellow-100 text-yellow-700",
  //   notifications: 0,
  //   comingSoon: true,
  // },
  // {
  //   id: "documentation",
  //   name: "Documentation",
  //   description: "Access and manage IT documentation and procedures",
  //   icon: FileText,
  //   path: "/documentation",
  //   color: "bg-gray-100 text-gray-700",
  //   notifications: 0,
  //   comingSoon: true,
  // },
];

export default function DashboardPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const reduxUser = useAppSelector((state) => state.auth.user);
  
  const [searchTerm, setSearchTerm] = useState("");
  const { notifications, loading } = useNotifications();

  useChangeTitle("Main Dashboard");

  const { data: userSession, isLoading } = useQuery({
    queryKey: ["userSession"],
    queryFn: async () => {
      const data = await getUser();
      if (data && !data.error) {
        dispatch(
          setCredentials({
            user: {
              id: data.id || "",
              username: data.username || "",
              email: data.email || "",
              role: data.role || "",
              tenantId: data.tenantId || "",
              signatureUrl: data.signatureUrl || null,
            },
            tenant: data.tenant ? { id: data.tenant.id, name: data.tenant.name } : null,
          })
        );
      }
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes caching
  });

  const users = reduxUser || userSession || {
    username: "",
    email: "",
    employeeId: "",
    department: "",
    role: "",
  };

  const handleLogout = async () => {
    toast.loading("Logging out...", {
      description: "Please wait while we log you out.",
    });
    await signOut();
    dispatch(logout());
    queryClient.clear(); // clear cached queries
    toast.dismiss();
    toast.success("Logout successful", {
      description: "You have been logged out.",
    });
    router.push("/signin-org");
  };

  const filteredTools = tools.filter(
    (tool) =>
      tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-300">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-2 font-semibold">
            <Link href="/dashboard">
              <Logo></Logo>
            </Link>
            <span className="text-muted-foreground">/</span>
            <span>Dashboard</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/help">
                <HelpCircle className="h-5 w-5" />
                <span className="sr-only">Help</span>
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <Link href="/notifications">
                <div className="relative">
                  <Bell className="h-5 w-5" />

                  {notifications.filter((a) => !a.read).length > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px]">
                      {
                        notifications.filter(
                          (notification: any) => !notification.read
                        ).length
                      }
                    </Badge>
                  )}

                  <span className="sr-only">Notifications</span>
                </div>
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-8 w-8 rounded-full"
                >
                  <Avatar>
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user.name}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Welcome, {users?.username}
              </h1>
              <p className="text-muted-foreground">
                Access all your IT management tools from one place
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search tools..."
                  className="w-[200px] pl-8 md:w-[300px]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="container py-4">
          <h2 className="text-xl font-semibold mb-4">IT Management Tools</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <Card key={tool.id} className="overflow-hidden bg-card text-card-foreground border border-border hover:border-primary/50 shadow-sm hover:shadow-md transition-all duration-300">
                <Link
                  href={tool.comingSoon ? "#" : tool.path}
                  className="block h-full"
                >
                  <div className="relative hover:bg-accent/40 transition-colors duration-200 h-full flex flex-col justify-between">
                    {tool.notifications > 0 && (
                      <Badge className="absolute top-4 right-4 bg-orange-500 hover:bg-orange-600 text-white">
                        {tool.notifications} new
                      </Badge>
                    )}
                    {tool.comingSoon && (
                      <Badge
                        variant="outline"
                        className="absolute top-4 right-4 text-muted-foreground border-border"
                      >
                        Coming Soon
                      </Badge>
                    )}
                    <CardHeader>
                      <div
                        className={`w-12 h-12 rounded-lg flex items-center justify-center ${tool.color.includes('purple') ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400' : tool.color.includes('orange') ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400' : 'bg-green-500/10 text-green-600 dark:text-green-400'}`}
                      >
                        <tool.icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="mt-4 text-foreground font-bold">{tool.name}</CardTitle>
                      <CardDescription className="text-muted-foreground">{tool.description}</CardDescription>
                    </CardHeader>
                    <CardFooter className="border-t border-border bg-muted/30 p-3 mt-auto">
                      <span className="text-sm text-muted-foreground group-hover:text-primary transition-colors flex items-center gap-1 font-medium">
                        {tool.comingSoon ? "Coming soon" : "Click to access"}
                      </span>
                    </CardFooter>
                  </div>
                </Link>
              </Card>
            ))}
          </div>
        </section>

        <section className="container py-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
                <CardDescription>Current status of IT systems</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {["IT Asset Manager", "Network Monitor"].map(
                    (tool, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between "
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`h-2 w-2 rounded-full ${
                              tool === "IT Asset Manager"
                                ? "bg-green-500"
                                : "bg-yellow-500"
                            }`}
                          ></div>
                          <span className="text-sm">{tool}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          Operational
                        </span>
                      </div>
                    )
                  )}
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  variant="outline"
                  asChild
                  className="w-full hover:bg-muted/100 transition-colors duration-200"
                >
                  <Link href="/status">View System Status</Link>
                </Button>
              </CardFooter>
            </Card>

            {/* <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
                <CardDescription>Overview of your IT environment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Total Assets</p>
                    <p className="text-2xl font-bold">142</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">
                      Assigned Devices
                    </p>
                    <p className="text-2xl font-bold">118</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Employees</p>
                    <p className="text-2xl font-bold">87</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">
                      Pending Actions
                    </p>
                    <p className="text-2xl font-bold">3</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  variant="outline"
                  asChild
                  className="w-full hover:bg-muted/100 transition-colors duration-200"
                >
                  <Link href="/asset-manager/reports">
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View Detailed Reports
                  </Link>
                </Button>
              </CardFooter>
            </Card> */}
          </div>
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