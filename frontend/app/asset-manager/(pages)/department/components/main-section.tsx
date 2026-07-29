"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Download, Edit, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteDepartment } from "../actions";
import { toast } from "sonner";

import { Department } from "../actions";

interface MainSectionDepartmentProps {
  departments: Department[];
}

export default function MainSectionDepartment({
  departments,
}: MainSectionDepartmentProps) {
  const router = useRouter();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [departmentToDelete, setDepartmentToDelete] = useState<Department | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = (department: Department) => {
    setDepartmentToDelete(department);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!departmentToDelete) return;
    
    setIsDeleting(true);
    const result = await deleteDepartment(departmentToDelete.id);
    
    if (result.error) {
      toast.error(result.message || "Failed to delete department");
    } else {
      toast.success("Department deleted successfully");
      // Refresh the page to show updated data
      router.refresh();
    }
    
    setIsDeleting(false);
    setIsDeleteDialogOpen(false);
  };
  return (
    <main className="flex-1">
      <section className="container mx-auto py-4">
        <div className="flex items-center justify-between py-4 w-full">
          <div>
            <h1 className="text-2xl font-bold">Department Management</h1>
            <p className="text-muted-foreground">
              Manage your organization's departments
            </p>
          </div>
          <div>
            <Button asChild>
              <Link href="/asset-manager/department/add">
                <Plus className="mr-2 h-4 w-4" />
                Add Department
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container mx-auto py-4">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Departments</CardTitle>
            <CardDescription>
              View and manage all departments in your organization
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col space-y-4">
            <div className="flex justify-end">
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
            <div className="rounded-md border">
              <Table>
                <TableCaption>
                  {departments.length === 0
                    ? "No departments found"
                    : `Total departments: ${departments.length}`}
                </TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Employees</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {departments.map((department) => (
                    <TableRow key={department.id}>
                      <TableCell className="font-medium">
                        {department.name}
                      </TableCell>
                      <TableCell className="max-w-[300px] truncate">
                        {department.description}
                      </TableCell>
                      <TableCell className="text-right">
                        {department.employeeCount || 0}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/asset-manager/department/edit/${department.id}`}>
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Link>
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-destructive hover:text-destructive/90"
                          onClick={() => handleDeleteClick(department)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </section>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the department
              {departmentToDelete ? ` "${departmentToDelete.name}"` : ''}.
              {departmentToDelete?.employeeCount ? (
                <p className="mt-2 text-destructive font-semibold">
                  This department has {departmentToDelete.employeeCount} employee(s).
                  You cannot delete a department with employees.
                </p>
              ) : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              disabled={isDeleting || (departmentToDelete?.employeeCount ? departmentToDelete.employeeCount > 0 : false)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}