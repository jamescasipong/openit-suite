"use client"
// Notifications page, displaying notifications for device assignments and accountability forms
// route: /notifications

import Link from "next/link"
import { Bell, Check, Laptop, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { Logo } from "@/components/ui/logo"
import { toast } from "sonner"
import { markNotificationAsRead, deleteNotification as deleteNotif } from "./actions"
import { useNotifications } from "@/hooks/useNotifications"
import { format } from "date-fns"
import { useMutation, useQueryClient } from "@tanstack/react-query"

// Mock notifications data
// const notifications = [
//   {
//     id: 1,
//     type: "signature_completed",
//     title: "Accountability Form Signed",
//     message: "Sarah Johnson has signed the accountability form for XPS-9360-78901",
//     date: "2025-04-08T10:30:00Z",
//     read: false,
//     actionLink: "/asset-manager/devices/7",
//     formId: "ACC-12345",
//   },
//   {
//     id: 2,
//     type: "device_assigned",
//     title: "Device Assigned",
//     message: "Laptop (T480-56789) has been assigned to Emily Davis",
//     date: "2025-04-05T14:15:00Z",
//     read: true,
//     actionLink: "/asset-manager/devices/4",
//   },
//   {
//     id: 3,
//     type: "signature_pending",
//     title: "Signature Reminder Sent",
//     message: "Reminder sent to Robert Johnson for IPAD-2024-23456 accountability form",
//     date: "2025-04-03T09:45:00Z",
//     read: false,
//     actionLink: "/asset-manager/signature/reminder/ACC-34567",
//   },
//   {
//     id: 4,
//     type: "device_surrendered",
//     title: "Device Surrendered",
//     message: "Michael Chen has surrendered Laptop (MBP-2022-12345)",
//     date: "2025-01-20T11:20:00Z",
//     read: true,
//     actionLink: "/asset-manager/devices/2/history",
//   },
//   {
//     id: 5,
//     type: "signature_completed",
//     title: "Accountability Form Signed",
//     message: "Jane Smith has signed the accountability form for MBP-2022-67890",
//     date: "2025-01-10T16:05:00Z",
//     read: true,
//     actionLink: "/asset-manager/devices/2",
//     formId: "ACC-23456",
//   },
// ]

export default function NotificationsPage() {
  const {notifications, loading} = useNotifications()
  const router = useRouter();

  const { mutate: markAsReadMutate } = useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: (markedNotification) => {
      if (markedNotification) {
        // Optimistically update the cache
        queryClient.setQueryData('notifications', (oldNotifications:any[] = []) => {
          return oldNotifications.map((notification) =>
            notification.id === markedNotification.id
              ? { ...notification, read: true }
              : notification
          );
        });
  
        // Optionally invalidate the query to re-fetch data
        queryClient.invalidateQueries('notifications'); // Forces a refetch
  
        toast.success("Notification marked as read", {
          description: "The notification has been marked as read.",
        });
      }
    },
    onError: () => {
      toast.error("Error marking notification as read", {
        description: "There was an error marking the notification as read.",
      });
    },
  });
  
  const { mutate: deleteNotificationMutate } = useMutation({
    mutationFn: deleteNotif,
    onSuccess: (deletedNotification) => {
      if (deletedNotification) {
        // Optimistically update the cache
        queryClient.setQueryData(['notifications'], (oldNotifications: any[] = []) => {
          return oldNotifications.filter(
            (notification) => notification.id !== deletedNotification.id
          );
        });
        
  
        // Optionally invalidate the query to re-fetch data
        queryClient.invalidateQueries('notifications'); // Forces a refetch
  
        toast.success("Notification deleted", {
          description: "The notification has been deleted.",
        });
      }
    },
    onError: (error) => {
      toast.error("Error deleting notification", {
        description: "There was an error deleting the notification.",
      });
      console.error("Error deleting notification:", error);
    },
  });

  const queryClient = useQueryClient();


  const unreadCount = notifications.filter((notification) => !notification.read).length

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loader"></div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-2 font-semibold">
          <Link href="/dashboard"><Logo></Logo></Link>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/dashboard" className="font-medium text-muted-foreground hover:text-primary">
              Dashboard
            </Link>
            <Link href="/asset-manager/devices" className="font-medium text-muted-foreground hover:text-primary">
              Devices
            </Link>
            <Link href="/employees" className="font-medium text-muted-foreground hover:text-primary">
              Employees
            </Link>
            <Link href="/asset-manager/history" className="font-medium text-muted-foreground hover:text-primary">
              History
            </Link>
            <Link href="/asset-manager/reports" className="font-medium text-muted-foreground hover:text-primary">
              Reports
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button onClick={() => router.push("/settings")} variant="outline" size="sm">
              Settings
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
              <p className="text-muted-foreground">
                View and manage notifications for device assignments and accountability forms
              </p>
            </div>
            {/* <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => {}}>
                Mark All as Read
              </Button>
            </div> */}
          </div>
        </section>
        <section className="container py-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notifications
                    {unreadCount > 0 && (
                      <Badge variant="destructive" className="ml-2">
                        {unreadCount} New
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription>
                    Notifications about device assignments, signatures, and accountability forms
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="unread">Unread</TabsTrigger>
                  <TabsTrigger value="signatures">Signatures</TabsTrigger>
                </TabsList>
                <TabsContent value="all">
                  <div className="space-y-4">
                    {notifications.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">No notifications to display</div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`flex items-start justify-between p-4 rounded-lg border ${
                            !notification.read ? "bg-muted" : ""
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{notification.title}</h3>
                              {!notification.read && (
                                <Badge variant="default" className="h-1.5 w-1.5 rounded-full p-0" />
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{notification.message}</p>
                            <p className="text-xs text-muted-foreground">
                              {format(notification.createdAt, "MMMM dd, yyyy")}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {notification.formId && (
                              <Button variant="outline" size="sm" asChild>
                                <Link href={`/asset-manager/forms/${notification.formId}`}>View Form</Link>
                              </Button>
                            )}
                            <Button variant="outline" size="sm" asChild>
                              <Link href={notification.actionLink ?? "- "}>Details</Link>
                            </Button>
                            {!notification.read ? (
                              <Button variant="ghost" size="icon" onClick={() => markAsReadMutate(notification.id)}>
                                <Check className="h-4 w-4" />
                              </Button>
                            ) : (
                              <Button variant="ghost" size="icon" onClick={() => deleteNotificationMutate(notification.id)}>
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </TabsContent>
                <TabsContent value="unread">
                  <div className="space-y-4">
                    {notifications.filter((n) => !n.read).length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">No unread notifications</div>
                    ) : (
                      notifications
                        .filter((notification) => !notification.read)
                        .map((notification) => (
                          <div
                            key={notification.id}
                            className="flex items-start justify-between p-4 rounded-lg border bg-muted"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-medium">{notification.title}</h3>
                                <Badge variant="default" className="h-1.5 w-1.5 rounded-full p-0" />
                              </div>
                              <p className="text-sm text-muted-foreground">{notification.message}</p>
                              <p className="text-xs text-muted-foreground">
                                {format(notification.createdAt, "MMMM dd, yyyy")}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {notification.formId && (
                                <Button variant="outline" size="sm" asChild>
                                  <Link href={`/asset-manager/forms/${notification?.id} `}>View Form</Link>
                                </Button>
                              )}
                              <Button variant="outline" size="sm" asChild>
                                <Link href={notification?.id}>Details</Link>
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => markAsReadMutate(notification.id)}>
                                <Check className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </TabsContent>
                <TabsContent value="signatures">
                  <div className="space-y-4">
                    {notifications.filter((n) => n.type === "signature_completed" || n.type === "signature_pending")
                      .length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">No signature notifications</div>
                    ) : (
                      notifications
                        .filter(
                          (notification) =>
                            notification.type === "signature_completed" || notification.type === "signature_pending",
                        )
                        .map((notification) => (
                          <div
                            key={notification.id}
                            className={`flex items-start justify-between p-4 rounded-lg border ${
                              !notification.read ? "bg-muted" : ""
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-medium">{notification.title}</h3>
                                {!notification.read && (
                                  <Badge variant="default" className="h-1.5 w-1.5 rounded-full p-0" />
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">{notification.message}</p>
                              <p className="text-xs text-muted-foreground">
                                {format(notification.createdAt, "MMMM dd, yyyy")}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {notification.formId && (
                                <Button variant="outline" size="sm" asChild>
                                  <Link href={`/forms/${notification.id}`}>View Form</Link>
                                </Button>
                              )}
                              <Button variant="outline" size="sm" asChild>
                                <Link href={notification.id}>Details</Link>
                              </Button>
                              {!notification.read ? (
                                <Button variant="ghost" size="icon" onClick={() => markAsReadMutate(notification.id)}>
                                  <Check className="h-4 w-4" />
                                </Button>
                              ) : (
                                <Button variant="ghost" size="icon" onClick={() => deleteNotificationMutate(notification.id)}>
                                  <X className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}
