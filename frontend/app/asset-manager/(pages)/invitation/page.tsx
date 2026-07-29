"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import {
  Plus,
  Copy,
  Calendar,
  Clock,
  UserCheck,
  UserX,
  Search,
  MoreHorizontal,
  Trash2,
  RefreshCw,
  Key,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { set } from "date-fns"
import { createInvitationCode, deleteInvitation, getInvitations } from "./actions"
import useChangeTitle from "@/hooks/changeTitle"
interface Invitation {
  id: string
  code: string
  role: string
  status: "Pending" | "Used" | "Expired" | "Revoked"
  expiration: string
  createdAt: string
  updatedAt?: string
  tenantId: string
  email?: string // Email of user who used the code
}

export default function InvitationsPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  // Form state for creating new invitation
  const [newInvitation, setNewInvitation] = useState({
    role: "",
    expirationDays: "7",
  })

  useChangeTitle("Invitations")

  // Mock data - replace with actual API calls
  useEffect(() => {
    const fetchInvitations = async () => {
      try {
        const response = await getInvitations() as any

        setInvitations(response);

        setLoading(false)
      }
      catch (error) {
        console.error("Failed to fetch invitations:", error)
        toast(
          "Error",
          {
            description: "Failed to load invitations. Please try again later."
          }
        )

        setInvitations([])

        setLoading(false)
      }
    }

    fetchInvitations()

  }, [])

  const handleCreateInvitation = async () => {
    // if (!newInvitation.role) {
    //   toast("Error", {
    //     description: "Please select a role for the invitation.",
    //   })
    //   return
    // }

    // Generate unique code
    const code = `INV-${Math.random().toString(36).substr(2, 6).toUpperCase()}`

    const invitation: Omit<Invitation, "id" | "tenantId"> = {
      code,
      role: "Admin",
      status: "Pending",
      expiration: new Date(
        Date.now() + Number.parseInt(newInvitation.expirationDays) * 24 * 60 * 60 * 1000,
      ).toISOString(),
      createdAt: new Date().toISOString(),
    }

    const response = await createInvitationCode(invitation)

    console.log("response", response)

    if (response.error) {
      toast("Error", {
        description: response.message || "Failed to create invitation code.",
      })
      return
    }

    // setInvitations((prev) => [invitation, ...prev])
    setNewInvitation({ role: "", expirationDays: "7" })
    setIsCreateDialogOpen(false)

    toast(
      "Invitation Code Generated",
      {
        description: `Code ${code} created for ${newInvitation.role} role.`,
      }
    )
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast("Code Copied",
      {
        description: "The invitation code has been copied to your clipboard.",
      })
  }

  const handleRevokeInvitation = (id: string) => {
    setInvitations((prev) =>
      prev.map((inv) =>
        inv.id === id ? { ...inv, status: "Revoked" as const, updatedAt: new Date().toISOString() } : inv,
      ),
    )
    toast("Invitation Revoked", {
      description: "The invitation code has been revoked successfully.",
    })
  }

  const handleDeleteInvitation = async (id: string) => {
    const response = await deleteInvitation(id)

    if (response.error) {
      toast("Error", {
        description: response.message || "Failed to delete invitation code.",
      })
      return
    }

    setInvitations((prev) => prev.filter((inv) => inv.id !== id))
    toast("Invitation Deleted: The invitation code has been deleted successfully.")
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      Pending: "bg-yellow-100 text-yellow-800",
      Used: "bg-green-100 text-green-800",
      Expired: "bg-red-100 text-red-800",
      Revoked: "bg-gray-100 text-gray-800",
    }

    return <Badge className={colors[status as keyof typeof colors]}>{fixFormat(status)}</Badge>
  }

  const isExpired = (expiration: string) => {
    return new Date(expiration) < new Date()
  }

  const filteredInvitations = invitations.filter((invitation) => {
    const matchesSearch = invitation.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || invitation.status === statusFilter
    const matchesRole = roleFilter === "all" || invitation.role === roleFilter

    return matchesSearch && matchesStatus && matchesRole
  })

  const fixFormat = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
  }

  const stats = {
    total: invitations.length,
    pending: invitations.filter((inv) => fixFormat(inv.status) === "Pending").length,
    used: invitations.filter((inv) => fixFormat(inv.status) === "Used").length,
    expired: invitations.filter((inv) => fixFormat(inv.status) === "Expired").length,
    revoked: invitations.filter((inv) => fixFormat(inv.status) === "Revoked").length,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary border-solid"></div>
          <span className="text-muted-foreground text-lg">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Registration Codes</h1>
            <p className="text-muted-foreground">Generate and manage invitation codes for organization access</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Generate Code
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Generate Registration Code</DialogTitle>
                <DialogDescription>
                  Create a new registration code that users can use to join your organization with the specified role.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                
                <div className="space-y-2">
                  <Label htmlFor="expiration">Code Expiration</Label>
                  <Select
                    value={newInvitation.expirationDays}
                    onValueChange={(value) => setNewInvitation((prev) => ({ ...prev, expirationDays: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Day</SelectItem>
                      <SelectItem value="3">3 Days</SelectItem>
                      <SelectItem value="7">7 Days</SelectItem>
                      <SelectItem value="14">14 Days</SelectItem>
                      <SelectItem value="30">30 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateInvitation}>Generate Code</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Codes</CardTitle>
              <Key className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pending}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Used</CardTitle>
              <UserCheck className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.used}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expired</CardTitle>
              <Calendar className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.expired}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revoked</CardTitle>
              <UserX className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.revoked}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle>Code Management</CardTitle>
            <CardDescription>View and manage all registration codes for your organization</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by code..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Used">Used</SelectItem>
                  <SelectItem value="Expired">Expired</SelectItem>
                  <SelectItem value="Revoked">Revoked</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Used By</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvitations.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="flex flex-col items-center space-y-2">
                          <Key className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">No registration codes found</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredInvitations.map((invitation) => (
                      <TableRow key={invitation.id}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <code className="bg-muted px-2 py-1 rounded text-sm font-mono">{invitation.code}</code>
                            <Button variant="ghost" size="sm" onClick={() => handleCopyCode(invitation.code)}>
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{fixFormat(invitation.role)}</Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(invitation.status)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{invitation.email || "-"}</TableCell>
                        <TableCell>
                          <div className={`text-sm ${isExpired(invitation.expiration) ? "text-red-600" : ""}`}>
                            {new Date(invitation.expiration).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(invitation.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleCopyCode(invitation.code)}>
                                <Copy className="h-4 w-4 mr-2" />
                                Copy Code
                              </DropdownMenuItem>
                              {invitation.status === "Pending" && (
                                <DropdownMenuItem
                                  onClick={() => handleRevokeInvitation(invitation.id)}
                                  className="text-orange-600"
                                >
                                  <UserX className="h-4 w-4 mr-2" />
                                  Revoke
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                onClick={() => handleDeleteInvitation(invitation.id)}
                                className="text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
