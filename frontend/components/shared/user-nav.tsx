"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { Bell, LogOut, Settings, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { signOut } from "@/app/(auth)/action"
import { toast } from "sonner"
import { useNotifications } from "@/hooks/useNotifications"
import { getUser } from "@/lib/dal"
import { useEffect, useState } from "react"

// Mock user data
const user = {
  name: "John Doe",
  email: "john.doe@company.com",
  role: "IT Administrator",
  avatar: "/placeholder.svg?height=40&width=40",
}

export function UserNav() {
  const router = useRouter()
  const [currentUser, setUser] = useState<any>(user)

  useEffect(() => {

    const setCurrentUser = async () => {
      try {
        const userData = await getUser()
        setUser(userData)
      } catch (error) {
        console.error("Failed to fetch user data:", error)
        router.push("/signin-org")
      }
    }
    setCurrentUser()

  }, [])
  
  const {notifications, loading} = useNotifications()

  const handleLogout = async () => {
    toast.loading("Logging out...", {
      description: "Please wait while we log you out.",
    })
    await signOut()
    toast.dismiss()
    toast.success("Logout successful", {
      description: "You have been logged out.",
    })
    router.push("/signin-org")
  }

  if (loading) {
    return (
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" disabled>
          <Bell className="h-5 w-5 animate-pulse" />
        </Button>
        <Button variant="ghost" size="icon" disabled>
          <Avatar className="animate-pulse" />
        </Button>
      </div>
    )
  }

  console.log("unread notifications", notifications.filter((notification: any) => !notification.read))

  return (
    <div className="flex items-center gap-4">
      <Button variant="ghost" size="icon" asChild>
        <Link href="/notifications">
          <div className="relative">
            <Bell className="h-5 w-5" />
            {notifications.filter((notification: any) => !notification.read).length > 0 && <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px]">
              {notifications.filter((notification: any) => !notification.read).length}
            </Badge>}
            <span className="sr-only">Notifications</span>
          </div>
        </Link>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Avatar>
              <AvatarImage src={`https://thumbs.dreamstime.com/b/customer-support-service-agent-headset-flat-vector-icon-design-designs-153069456.jpg`} alt={user.name} />
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{currentUser?.username ?? "Unknown"}</p>
              <p className="text-xs leading-none text-muted-foreground">{currentUser?.email ?? "unknown"}</p>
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
  )
}
