interface DeviceDetailsProps {
    device: {
      type: string
      brand: string
      model: string
      serialNumber: string
    } | null
  }
  
  export function DeviceDetails({ device }: DeviceDetailsProps) {
    if (!device) return null
    
    return (
      <div className="space-y-2">
        <h3 className="font-medium">Device Details</h3>
        <div className="rounded-md border p-4 grid grid-cols-2 gap-2 text-sm">
          <div className="text-muted-foreground">Type:</div>
          <div>{device.type}</div>
          <div className="text-muted-foreground">Brand:</div>
          <div>{device.brand}</div>
          <div className="text-muted-foreground">Model:</div>
          <div>{device.model}</div>
          <div className="text-muted-foreground">Serial Number:</div>
          <div>{device.serialNumber}</div>
        </div>
      </div>
    )
  }