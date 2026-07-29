"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Wifi,
  ChevronLeft,
  AlertCircle,
  CheckCircle2,
  Clock,
  Server,
  RefreshCw,
  Download,
  Filter,
  Search,
  BarChart2,
  Map,
  List,
  Settings,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Logo } from "@/components/ui/logo";

// Mock network devices
const networkDevices = [
  {
    id: "router-1",
    name: "Main Router",
    status: "operational",
    ip: "192.168.1.1",
    location: "Server Room A",
    lastSeen: "2 minutes ago",
    uptime: "99.9%",
  },
  {
    id: "switch-1",
    name: "Core Switch",
    status: "operational",
    ip: "192.168.1.2",
    location: "Server Room A",
    lastSeen: "1 minute ago",
    uptime: "99.8%",
  },
  {
    id: "switch-2",
    name: "Floor 1 Switch",
    status: "degraded",
    ip: "192.168.1.3",
    location: "Floor 1 Closet",
    lastSeen: "5 minutes ago",
    uptime: "97.2%",
  },
  {
    id: "ap-1",
    name: "Reception AP",
    status: "operational",
    ip: "192.168.1.4",
    location: "Main Lobby",
    lastSeen: "30 seconds ago",
    uptime: "99.5%",
  },
  {
    id: "ap-2",
    name: "Conference AP",
    status: "outage",
    ip: "192.168.1.5",
    location: "Conference Room B",
    lastSeen: "15 minutes ago",
    uptime: "92.1%",
  },
];

// Mock network alerts
const networkAlerts = [
  {
    id: 1,
    severity: "critical",
    device: "Conference AP",
    message: "Access point offline",
    timestamp: "15 minutes ago",
  },
  {
    id: 2,
    severity: "warning",
    device: "Floor 1 Switch",
    message: "High packet loss detected",
    timestamp: "2 hours ago",
  },
  {
    id: 3,
    severity: "info",
    device: "Main Router",
    message: "Firmware update available",
    timestamp: "1 day ago",
  },
];

// Mock performance metrics
const performanceMetrics = {
  latency: "32 ms",
  packetLoss: "0.2%",
  throughput: "1.2 Gbps",
  devicesConnected: "87",
};

export default function NetworkMonitorPage() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };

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
              <span>Network Monitor</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <RefreshCw
                className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/network-monitor/settings">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Network Monitor
              </h1>
              <p className="text-muted-foreground">
                Real-time monitoring of network infrastructure and performance
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search devices..."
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
                  <DropdownMenuItem>All Devices</DropdownMenuItem>
                  <DropdownMenuItem>Operational Only</DropdownMenuItem>
                  <DropdownMenuItem>With Issues</DropdownMenuItem>
                  <DropdownMenuItem>By Location</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                variant={viewMode === "list" ? "outline" : "ghost"}
                size="icon"
                onClick={() => setViewMode("list")}
              >
                <List className="h-5 w-5" />
                <span className="sr-only">List view</span>
              </Button>
              <Button
                variant={viewMode === "map" ? "outline" : "ghost"}
                size="icon"
                onClick={() => setViewMode("map")}
              >
                <Map className="h-5 w-5" />
                <span className="sr-only">Map view</span>
              </Button>
            </div>
          </div>
        </section>

        <section className="container py-4">
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Network Status
                </CardTitle>
                <Wifi className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  <span className="text-2xl font-bold">Operational</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  All critical systems online
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Avg. Latency
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {performanceMetrics.latency}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  +2ms from yesterday
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Packet Loss
                </CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {performanceMetrics.packetLoss}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  +0.1% from yesterday
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Devices Online
                </CardTitle>
                <Server className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {performanceMetrics.devicesConnected}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  +5 from yesterday
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="container py-4">
          <Tabs defaultValue="devices">
            <div className="flex items-center justify-between">
              <TabsList>
                <TabsTrigger value="devices">Devices</TabsTrigger>
                <TabsTrigger value="alerts">Alerts</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
                <TabsTrigger value="traffic">Traffic</TabsTrigger>
              </TabsList>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
            <TabsContent value="devices">
              <Card>
                <CardHeader>
                  <CardTitle>Network Devices</CardTitle>
                  <CardDescription>
                    {networkDevices.length} devices monitored
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {networkDevices.map((device) => (
                      <div
                        key={device.id}
                        className="flex items-center gap-4 rounded-lg border p-4 hover:bg-muted/50 transition-colors duration-200"
                      >
                        <div
                          className={`rounded-lg p-2 ${
                            device.status === "operational"
                              ? "bg-green-100 text-green-700"
                              : device.status === "degraded"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          <Wifi className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium truncate">{device.name}</p>
                            <Badge
                              variant={
                                device.status === "operational"
                                  ? "default"
                                  : device.status === "degraded"
                                  ? "secondary"
                                  : "destructive"
                              }
                              className="text-xs"
                            >
                              {device.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {device.ip} • {device.location}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm">{device.lastSeen}</p>
                          <p className="text-xs text-muted-foreground">
                            Uptime: {device.uptime}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="alerts">
              <Card>
                <CardHeader>
                  <CardTitle>Network Alerts</CardTitle>
                  <CardDescription>
                    {networkAlerts.length} active alerts
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {networkAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="flex items-start gap-4 rounded-lg border p-4 hover:bg-muted/50 transition-colors duration-200"
                      >
                        <div
                          className={`rounded-full p-2 ${
                            alert.severity === "critical"
                              ? "bg-red-100 text-red-700"
                              : alert.severity === "warning"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {alert.severity === "critical" ? (
                            <AlertCircle className="h-5 w-5" />
                          ) : (
                            <CheckCircle2 className="h-5 w-5" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium truncate">
                              {alert.device}
                            </p>
                            <Badge
                              variant={
                                alert.severity === "critical"
                                  ? "destructive"
                                  : alert.severity === "warning"
                                  ? "secondary"
                                  : "default"
                              }
                              className="text-xs"
                            >
                              {alert.severity}
                            </Badge>
                          </div>
                          <p className="text-sm truncate">{alert.message}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm">{alert.timestamp}</p>
                          <Button variant="ghost" size="sm" className="mt-1">
                            Acknowledge
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="performance">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                  <CardDescription>
                    Historical network performance data
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px] flex items-center justify-center bg-muted/50 rounded-lg">
                    <div className="text-center">
                      <BarChart2 className="mx-auto h-12 w-12 text-muted-foreground" />
                      <p className="mt-2 text-muted-foreground">
                        Performance charts coming soon
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="traffic">
              <Card>
                <CardHeader>
                  <CardTitle>Network Traffic</CardTitle>
                  <CardDescription>
                    Bandwidth usage and traffic patterns
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px] flex items-center justify-center bg-muted/50 rounded-lg">
                    <div className="text-center">
                      <BarChart2 className="mx-auto h-12 w-12 text-muted-foreground" />
                      <p className="mt-2 text-muted-foreground">
                        Traffic analysis coming soon
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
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