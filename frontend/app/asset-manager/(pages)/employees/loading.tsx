import { EmployesPageSkeleton } from "@/components/ui/custom-skeleton";

export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary border-solid"></div>
        <span className="text-muted-foreground text-lg">
          Loading...
        </span>
      </div>
    </div>
  );
}
