"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { deleteEmployeeDevice } from "../actions";

interface DeleteHistoryButtonProps {
  entryId: string;
}

export default function DeleteHistoryButton({ entryId }: DeleteHistoryButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleDeleteHistory = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    toast.loading("Deleting history entry...");
    
    try {
      const response = await deleteEmployeeDevice(entryId);
      if (response) {
        toast.dismiss();
        toast.success("History entry deleted successfully!");
        router.refresh(); // Refresh the page to update the data
      } else {
        toast.dismiss();
        toast.error("Failed to delete history entry.");
      }
    } catch (error) {
      toast.dismiss();
      toast.error("Error deleting history entry.");
      console.error("Delete error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" disabled={isLoading}>
          {isLoading ? "Deleting..." : "More"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={handleDeleteHistory}
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
          disabled={isLoading}
        >
          Delete Entry
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}