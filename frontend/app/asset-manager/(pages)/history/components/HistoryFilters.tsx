"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface HistoryFiltersProps {
  searchTerm: string;
  actionFilter: string;
  deviceTypeFilter: string;
  departmentFilter: string;
}

export default function HistoryFilters({
  searchTerm,
  actionFilter,
  deviceTypeFilter,
  departmentFilter,
}: HistoryFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      
      if (localSearchTerm) {
        params.set('search', localSearchTerm);
      } else {
        params.delete('search');
      }
      
      router.replace(`?${params.toString()}`, { scroll: false });
    }, 500);
    
    return () => clearTimeout(timer);
  }, [localSearchTerm, router, searchParams]);

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    
    if (value === 'all') {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-4 md:flex-row md:flex-1">
      <div className="flex items-center gap-2 md:w-1/3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by serial number, employee..."
          value={localSearchTerm}
          onChange={(e) => setLocalSearchTerm(e.target.value)}
          className="h-9"
        />
      </div>
      <div className="flex flex-1 items-center gap-2 flex-wrap">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <Select 
          value={actionFilter} 
          onValueChange={(value) => handleFilterChange('action', value)}
        >
          <SelectTrigger className="h-9 w-[150px]">
            <SelectValue placeholder="Action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="assigned">Assigned</SelectItem>
            <SelectItem value="surrendered">Surrendered</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>
        <Select 
          value={deviceTypeFilter} 
          onValueChange={(value) => handleFilterChange('type', value)}
        >
          <SelectTrigger className="h-9 w-[150px]">
            <SelectValue placeholder="Device Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="laptop">Laptop</SelectItem>
            <SelectItem value="desktop">Desktop</SelectItem>
            <SelectItem value="monitor">Monitor</SelectItem>
            <SelectItem value="tablet">Tablet</SelectItem>
            <SelectItem value="phone">Phone</SelectItem>
          </SelectContent>
        </Select>
        <Select 
          value={departmentFilter} 
          onValueChange={(value) => handleFilterChange('department', value)}
        >
          <SelectTrigger className="h-9 w-[150px]">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            <SelectItem value="engineering">Engineering</SelectItem>
            <SelectItem value="design">Design</SelectItem>
            <SelectItem value="marketing">Marketing</SelectItem>
            <SelectItem value="sales">Sales</SelectItem>
            <SelectItem value="hr">HR</SelectItem>
            <SelectItem value="it">IT</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}