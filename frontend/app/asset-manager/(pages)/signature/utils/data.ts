// Mock device and employee data based on IDs
export const getDeviceDetails = (id: string) => {
    const devices = {
      "4": {
        type: "Laptop",
        brand: "Lenovo",
        model: "ThinkPad T480",
        serialNumber: "T480-56789",
      },
      "5": {
        type: "Laptop",
        brand: "HP",
        model: "EliteBook",
        serialNumber: "EB-2023-45678",
      },
    }
    return devices[id as keyof typeof devices] || null
  }
  
  export const getEmployeeDetails = (id: string) => {
    const employees = {
      "1": {
        name: "John Doe",
        email: "john.doe@company.com",
        department: "Engineering",
        position: "Senior Developer",
      },
      "2": {
        name: "Jane Smith",
        email: "jane.smith@company.com",
        department: "Design",
        position: "UI/UX Designer",
      },
    }
    return employees[id as keyof typeof employees] || null
  }
  
  // Terms and conditions text
  export const termsAndConditions = `
  1. RESPONSIBILITY: The employee is responsible for the proper care and use of the equipment assigned to them.
  
  2. AUTHORIZED USE: The equipment is to be used for business purposes only. Personal use should be limited and in accordance with company policy.
  
  3. SECURITY: The employee must take reasonable precautions to secure the equipment and prevent theft, damage, or unauthorized access to company data.
  
  4. SOFTWARE: The employee shall not install unauthorized software on the equipment or make unauthorized modifications.
  
  5. RETURN OF EQUIPMENT: Upon termination of employment or when requested, the employee must return all equipment in good condition, normal wear and tear excepted.
  
  6. DAMAGE OR LOSS: The employee must immediately report any damage, loss, or theft of equipment to the IT department.
  
  7. COSTS OF REPAIR OR REPLACEMENT: The employee may be responsible for costs of repair or replacement if damage results from negligence or misuse.
  
  8. CONFIDENTIALITY: The employee must ensure that confidential information stored on the equipment is protected from unauthorized access.
  
  9. COMPLIANCE: The employee agrees to comply with all company policies regarding the use of IT equipment and resources.
  
  10. INSPECTION: The company reserves the right to inspect the equipment at any time.
  `