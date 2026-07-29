import { User, Mail, Building2, Briefcase } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface EmployeeDetailsProps {
  employee: {
    name: string;
    email: string;
    department: any;
    position: string;
  } | null;
}

export function EmployeeDetails({ employee }: EmployeeDetailsProps) {
  if (!employee) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-orange-50 text-orange-600 border border-orange-200">
          <User className="h-4 w-4" />
        </div>
        <h3 className="font-semibold text-xs tracking-wider uppercase text-slate-500">
          Signee Information
        </h3>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-sm shadow-sm text-slate-900">
        <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
          <span className="text-slate-500 flex items-center gap-1.5 text-xs">
            <User className="h-3.5 w-3.5 text-orange-600" /> Full Name
          </span>
          <span className="font-semibold text-slate-900">{employee.name}</span>
        </div>
        <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
          <span className="text-slate-500 flex items-center gap-1.5 text-xs">
            <Mail className="h-3.5 w-3.5 text-slate-400" /> Email
          </span>
          <span className="font-medium text-slate-900 truncate max-w-[180px]">{employee.email || "N/A"}</span>
        </div>
        <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
          <span className="text-slate-500 flex items-center gap-1.5 text-xs">
            <Building2 className="h-3.5 w-3.5 text-slate-400" /> Department
          </span>
          <Badge variant="secondary" className="font-medium bg-orange-50 text-orange-700 border-orange-200">
            {employee.department?.name || "General"}
          </Badge>
        </div>
        <div className="flex items-center justify-between py-1">
          <span className="text-slate-500 flex items-center gap-1.5 text-xs">
            <Briefcase className="h-3.5 w-3.5 text-slate-400" /> Position
          </span>
          <span className="font-medium text-slate-900">{employee.position || "Staff"}</span>
        </div>
      </div>
    </div>
  );
}