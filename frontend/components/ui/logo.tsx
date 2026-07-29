// components/ui/logo.tsx
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
  simplified?: boolean;
}

export function Logo({ className, showText = true, simplified = false }: LogoProps) {
  return (
    <svg 
      viewBox="0 0 200 80" 
      className={cn("h-10 w-24", className)} 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background Elements */}
      <rect x="18" y="12" width="54" height="54" rx="6" fill="#f97316" opacity="0.9"/>
      <rect x="24" y="18" width="54" height="54" rx="6" fill="#f97316" opacity="0.7"/>
      <rect x="30" y="24" width="54" height="54" rx="6" fill="#f97316"/>
      
      {!simplified && (
        <>
          {/* Network Lines */}
          <line x1="60" y1="38" x2="120" y2="38" stroke="#475569" strokeWidth="2.5" strokeLinecap="round"/>
          <line x1="60" y1="52" x2="140" y2="52" stroke="#475569" strokeWidth="2.5" strokeLinecap="round"/>
          <line x1="60" y1="66" x2="100" y2="66" stroke="#475569" strokeWidth="2.5" strokeLinecap="round"/>
          
          {/* Connection Points */}
          <circle cx="120" cy="38" r="4" fill="#475569"/>
          <circle cx="140" cy="52" r="4" fill="#475569"/>
          <circle cx="100" cy="66" r="4" fill="#475569"/>
        </>
      )}
      
      {/* Server Icon */}
      <rect x="40" y="36" width="16" height="30" rx="2" fill="white"/>
      <line x1="40" y1="42" x2="56" y2="42" stroke="#f97316" strokeWidth="1.5"/>
      <line x1="40" y1="48" x2="56" y2="48" stroke="#f97316" strokeWidth="1.5"/>
      <line x1="40" y1="54" x2="56" y2="54" stroke="#f97316" strokeWidth="1.5"/>
      <line x1="40" y1="60" x2="56" y2="60" stroke="#f97316" strokeWidth="1.5"/>
      
      {/* Text */}
      {showText && (
        <text x="100" y="20" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="16" textAnchor="middle" fill="#1e293b">IT MANAGEMENT SUITE</text>
      )}
    </svg>
  );
}