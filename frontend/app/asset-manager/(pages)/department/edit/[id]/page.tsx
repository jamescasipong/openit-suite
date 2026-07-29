"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Save } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { Department, getDepartmentById, updateDepartment } from "../../actions"
import { Skeleton } from "@/components/ui/skeleton"

interface DepartmentFormData {
  name: string
  description: string
}

export default function EditDepartmentPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [department, setDepartment] = useState<DepartmentFormData>({
    name: "",
    description: ""
  })

  useEffect(() => {
    async function fetchDepartment() {
      setIsLoading(true)
      try {
        const response = await getDepartmentById(params.id)
        
        if (response.error) {
          throw new Error(response.message || "Failed to fetch department")
        }
        
        const departmentData = response.data as Department;
        setDepartment({
          name: departmentData.name || "",
          description: departmentData.description || ""
        })
      } catch (error: any) {
        console.error("Error fetching department:", error)
        toast.error(error.message || "Failed to fetch department")
        // Redirect back to departments list after a short delay
        setTimeout(() => {
          router.push("/asset-manager/department")
        }, 2000)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchDepartment()
  }, [params.id, router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setDepartment(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    const toastId = toast.loading("Updating department...")

    try {
      const response = await updateDepartment(params.id, department)
      
      if (response.error) {
        throw new Error(response.message || "Failed to update department")
      }
      
      toast.success("Department updated successfully!", { id: toastId })
      // Navigate back to departments list
      router.push("/asset-manager/department")
    } catch (error: any) {
      console.error("Error updating department:", error)
      toast.error(error.message || "Failed to update department", { id: toastId })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Edit Department
              </h1>
              <p className="text-muted-foreground">
                Update department information
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link href="/asset-manager/department">Cancel</Link>
              </Button>
            </div>
          </div>
        </section>
        
        <section className="container py-4">
          {isLoading ? (
            <Card>
              <CardHeader>
                <Skeleton className="h-8 w-[200px]" />
                <Skeleton className="h-4 w-[300px]" />
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-[100px]" />
                  <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-[120px]" />
                  <Skeleton className="h-24 w-full" />
                </div>
              </CardContent>
              <CardFooter>
                <Skeleton className="h-10 w-[100px] ml-auto" />
              </CardFooter>
            </Card>
          ) : (
            <Card>
              <form onSubmit={handleSubmit}>
                <CardHeader>
                  <CardTitle>Department Information</CardTitle>
                  <CardDescription>
                    Update the department details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Department Name</Label>
                    <Input
                      id="name"
                      name="name"
                      value={department.name}
                      onChange={handleChange}
                      placeholder="e.g., Human Resources, Engineering"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={department.description}
                      onChange={handleChange}
                      placeholder="Brief description of the department's purpose"
                      rows={3}
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                  <Button variant="outline" type="button" asChild>
                    <Link href="/asset-manager/department">Cancel</Link>
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      "Saving..."
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          )}
        </section>
      </main>
    </div>
  )
}
