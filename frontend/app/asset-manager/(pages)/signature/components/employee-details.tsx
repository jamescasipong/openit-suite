interface EmployeeDetailsProps {
    employee: {
      name: string
      email: string
      department: any
      position: string
    } | null
  }
  
  export function EmployeeDetails({ employee }: EmployeeDetailsProps) {
    if (!employee) return null
    
    return (
      <div className="space-y-2 overflow-auto">
        <h3 className="font-medium">Employee Details</h3>
        <div className="rounded-md border p-4 grid grid-cols-2 gap-2 text-sm ">
          <div className="text-muted-foreground">Name:</div>
          <div>{employee.name}</div>
          <div className="text-muted-foreground">Email:</div>
          <div>{employee.email}</div>
          <div className="text-muted-foreground">Department:</div>
          <div>{employee.department?.name}</div>
          <div className="text-muted-foreground">Position:</div>
          <div>{employee.position}</div>
        </div>
      </div>
    )
  }