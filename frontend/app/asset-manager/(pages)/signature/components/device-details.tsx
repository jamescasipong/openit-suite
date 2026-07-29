import { Laptop, Cpu, Hash, Layers, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DeviceDetailsProps {
  device: {
    type: string;
    brand: string;
    model: string;
    serialNumber: string;
  } | null;
}

export function DeviceDetails({ device }: DeviceDetailsProps) {
  if (!device) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-orange-50 text-orange-600 border border-orange-200">
          <Laptop className="h-4 w-4" />
        </div>
        <h3 className="font-semibold text-xs tracking-wider uppercase text-slate-500">
          Equipment Information
        </h3>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-sm shadow-sm text-slate-900">
        <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
          <span className="text-slate-500 flex items-center gap-1.5 text-xs">
            <Layers className="h-3.5 w-3.5 text-orange-600" /> Device Type
          </span>
          <Badge variant="outline" className="font-medium bg-orange-50 text-orange-700 border-orange-200">
            {device.type}
          </Badge>
        </div>
        <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
          <span className="text-slate-500 flex items-center gap-1.5 text-xs">
            <Tag className="h-3.5 w-3.5 text-slate-400" /> Brand
          </span>
          <span className="font-medium text-slate-900">{device.brand}</span>
        </div>
        <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
          <span className="text-slate-500 flex items-center gap-1.5 text-xs">
            <Cpu className="h-3.5 w-3.5 text-slate-400" /> Model
          </span>
          <span className="font-medium text-slate-900">{device.model}</span>
        </div>
        <div className="flex items-center justify-between py-1">
          <span className="text-slate-500 flex items-center gap-1.5 text-xs">
            <Hash className="h-3.5 w-3.5 text-slate-400" /> Serial Number
          </span>
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-200/80 text-slate-900 border border-slate-300">
            {device.serialNumber || "N/A"}
          </span>
        </div>
      </div>
    </div>
  );
}