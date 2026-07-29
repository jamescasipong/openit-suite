"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/hooks/use-toast"
import { surrenderDevice } from "./actions"

interface SurrenderDeviceFormProps {
  deviceId: string
  device: any
}

interface FormData {
  surrenderReason: string
  notes: string
  condition: string
  surrenderDate: string
}

const SURRENDER_REASONS = [
  { value: "resignation", label: "Employee Resignation" },
  { value: "replacement", label: "Device Replacement/Upgrade" },
  { value: "transfer", label: "Department Transfer" },
  { value: "repair", label: "Repair/Maintenance" },
  { value: "other", label: "Other" },
] as const

const DEVICE_CONDITIONS = [
  { value: "excellent", label: "Excellent - Like new" },
  { value: "good", label: "Good - Minor wear and tear" },
  { value: "fair", label: "Fair - Functional with noticeable wear" },
  { value: "poor", label: "Poor - Damaged but functional" },
  { value: "damaged", label: "Damaged - Requires repair" },
] as const

export function SurrenderDeviceForm({ deviceId, device }: SurrenderDeviceFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<FormData>({
    surrenderReason: "resignation",
    notes: "",
    condition: "good",
    surrenderDate: new Date().toISOString().split("T")[0],
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleRadioChange = (name: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const surrenderResult = await surrenderDevice(deviceId, formData.surrenderReason)

      if (surrenderResult.error) {
        toast({
          title: "Error",
          description: surrenderResult.message || "Failed to surrender device. Please try again.",
          variant: "destructive",
        })
        return
      }

      toast({
        title: "Device Surrendered",
        description: `${device.brand} ${device.model} has been surrendered successfully.`,
      })

      router.push("/asset-manager/devices")
    } catch (error) {
      console.error("Surrender error:", error)
      toast({
        title: "Error",
        description: "Failed to record device surrender. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
        <SurrenderReasonSection
          value={formData.surrenderReason}
          onChange={(value) => handleRadioChange("surrenderReason", value)}
        />

        <DeviceConditionSection
          value={formData.condition}
          onChange={(value) => handleRadioChange("condition", value)}
        />

        <SurrenderDateSection
          value={formData.surrenderDate}
          onChange={handleInputChange}
        />

        <NotesSection
          value={formData.notes}
          onChange={handleInputChange}
        />

        <FormActions
          deviceId={deviceId}
          isSubmitting={isSubmitting}
        />
      </form>
    </>
  )
}

// Form Section Components
function SurrenderReasonSection({ 
  value, 
  onChange 
}: { 
  value: string
  onChange: (value: string) => void 
}) {
  return (
    <div className="space-y-2">
      <Label>Surrender Reason</Label>
      <RadioGroup
        value={value}
        onValueChange={onChange}
        className="flex flex-col space-y-1"
      >
        {SURRENDER_REASONS.map((reason) => (
          <div key={reason.value} className="flex items-center space-x-2">
            <RadioGroupItem value={reason.value} id={reason.value} />
            <Label htmlFor={reason.value}>{reason.label}</Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  )
}

function DeviceConditionSection({ 
  value, 
  onChange 
}: { 
  value: string
  onChange: (value: string) => void 
}) {
  return (
    <div className="space-y-2">
      <Label>Device Condition</Label>
      <RadioGroup
        value={value}
        onValueChange={onChange}
        className="flex flex-col space-y-1"
      >
        {DEVICE_CONDITIONS.map((condition) => (
          <div key={condition.value} className="flex items-center space-x-2">
            <RadioGroupItem value={condition.value} id={condition.value} />
            <Label htmlFor={condition.value}>{condition.label}</Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  )
}

function SurrenderDateSection({ 
  value, 
  onChange 
}: { 
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void 
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor="surrenderDate">Surrender Date</Label>
      <Input
        id="surrenderDate"
        name="surrenderDate"
        type="date"
        value={value}
        onChange={onChange}
        required
        className="w-full md:w-auto"
      />
    </div>
  )
}

function NotesSection({ 
  value, 
  onChange 
}: { 
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void 
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor="notes">Additional Notes</Label>
      <Textarea
        id="notes"
        name="notes"
        placeholder="Enter any additional information about the device surrender"
        value={value}
        onChange={onChange}
        rows={4}
        className="resize-none"
      />
    </div>
  )
}

function FormActions({ 
  deviceId, 
  isSubmitting 
}: { 
  deviceId: string
  isSubmitting: boolean 
}) {
  return (
    <CardFooter className="flex justify-between px-0">
      <Button variant="outline" type="button" asChild>
        <Link href={`/asset-manager/devices/${deviceId}`}>Cancel</Link>
      </Button>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Processing..." : "Record Surrender"}
      </Button>
    </CardFooter>
  )
}