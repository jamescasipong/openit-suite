"use client"
// AddDepartmentPage.tsx
// route: /organization/departments/add
import { useState } from "react"
import Link from "next/link"
import { Save } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { createDepartment } from "../actions"

interface DepartmentFormData {
  name: string
  description: string
}

export default function AddDepartmentPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [departments, setDepartments] = useState<DepartmentFormData[]>([
    {
      name: "",
      description: "",
    }
  ])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    index: number
  ) => {
    const { name, value } = e.target
    setDepartments(prev => {
      const updatedDepartments = [...prev]
      updatedDepartments[index] = { ...updatedDepartments[index], [name]: value }
      return updatedDepartments
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    const toastId = toast.loading(`Adding ${departments.length > 1 ? 'departments' : 'department'}...`)

    // Check for duplicate names in the form
    const names = departments.map((dept) => dept.name.trim())
    const duplicates = names.filter((item, index) => names.indexOf(item) !== index)

    if (duplicates.length > 0) {
      toast.dismiss(toastId)
      toast.error(`Duplicate department name(s) found: ${[...new Set(duplicates)].join(', ')}`)
      setIsSubmitting(false)
      return
    }

    try {
      // Process departments one by one using Promise.all
      const results = await Promise.all(
        departments.map(dept => 
          createDepartment(dept).catch(error => {
            // Return the error along with the department name for identification
            return { error: true, message: error.message, name: dept.name }
          })
        )
      )

      // Check for any errors in the results
      const errors = results.filter(result => result?.error)
      
      if (errors.length > 0) {
        const errorMessages = errors.map(err => 
          `Failed to create "${'name' in err ? err.name : 'Unknown'}": ${err.message}`
        ).join('\n')
        
        throw new Error(errorMessages)
      }

      toast.dismiss(toastId)
      toast.success(`${departments.length > 1 ? 'Departments added' : 'Department added'} successfully!`)
      router.push("/asset-manager/department")
    } catch (error: any) {
      toast.dismiss(toastId)
      toast.error(`Failed to add ${departments.length > 1 ? 'some departments' : 'department'}. ${error.message}`)
      console.error("Error adding department(s):", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAddDepartment = () => {
    setDepartments(prev => [
      ...prev,
      {
        name: "",
        description: "",
      }
    ])
  }

  const handleRemoveDepartment = (index: number) => {
    if (departments.length === 1) return // Keep at least one form
    setDepartments(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Add {departments.length > 1 ? 'Multiple Departments' : 'New Department'}
              </h1>
              <p className="text-muted-foreground">
                {departments.length > 1 
                  ? 'Add multiple departments to your organization at once'
                  : 'Add a new department to your organization'}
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
          <Card>
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>Department Information</CardTitle>
                <CardDescription>
                  {departments.length > 1 
                    ? 'Enter the details for each department'
                    : 'Enter the details of the new department'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {departments.map((department, index) => (
                  <div 
                    key={`department-${index}`}
                    className="grid grid-cols-1 gap-6 p-4 border rounded-lg relative"
                  >
                    {departments.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2 h-8 w-8 p-0"
                        onClick={() => handleRemoveDepartment(index)}
                      >
                        ✕
                      </Button>
                    )}
                    
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor={`name-${index}`}>Department Name</Label>
                        <Input
                          id={`name-${index}`}
                          name="name"
                          value={department.name}
                          onChange={(e) => handleChange(e, index)}
                          placeholder="e.g., Human Resources, Engineering"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`description-${index}`}>Description</Label>
                        <Textarea
                          id={`description-${index}`}
                          name="description"
                          value={department.description}
                          onChange={(e) => handleChange(e, index)}
                          placeholder="Brief description of the department's purpose"
                          rows={3}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleAddDepartment}
                >
                  Add Another Department
                </Button>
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
                      Save {departments.length > 1 ? 'Departments' : 'Department'}
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </section>
      </main>
    </div>
  )
}