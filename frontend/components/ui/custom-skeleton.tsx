"use client";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardFooter, CardHeader } from "./card";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-[200px]" />
        <Skeleton className="h-4 w-[250px]" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[90%]" />
        </div>
      </div>
      <div className="border-t p-4">
        <Skeleton className="h-4 w-[100px]" />
      </div>
    </div>
  );
}

export function ToolCardSkeleton() {
  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="p-6 space-y-4">
        <Skeleton className="h-12 w-12 rounded-lg" />
        <Skeleton className="h-6 w-[180px]" />
        <Skeleton className="h-4 w-[200px]" />
      </div>
      <div className="border-t p-4">
        <Skeleton className="h-4 w-[100px]" />
      </div>
    </div>
  );
}

export function ActivityItemSkeleton() {
  return (
    <div className="flex items-start gap-4 rounded-lg border p-4">
      <Skeleton className="h-10 w-10 rounded-lg" />
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-[100px]" />
          <Skeleton className="h-4 w-[60px]" />
        </div>
        <Skeleton className="h-4 w-[200px]" />
        <Skeleton className="h-3 w-[120px]" />
      </div>
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-[80px]" />
          <Skeleton className="h-8 w-[60px]" />
        </div>
      ))}
    </div>
  );
}

export function HeaderSkeleton() {
  return (
    <div className="flex items-center justify-between py-4">
      <div className="flex items-center gap-4">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-6 w-[100px]" />
      </div>
      <div className="flex items-center gap-4">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="container py-4">
          <HeaderSkeleton />
        </div>
      </header>
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <Skeleton className="h-8 w-[300px]" />
              <Skeleton className="h-4 w-[250px]" />
            </div>
            <Skeleton className="h-9 w-[200px] md:w-[300px]" />
          </div>
        </section>

        <section className="container py-4">
          <Skeleton className="h-7 w-[180px] mb-4" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(2)].map((_, i) => (
              <ToolCardSkeleton key={i} />
            ))}
          </div>
        </section>

        <section className="container py-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-7 w-[180px]" />
              <Skeleton className="h-4 w-[250px]" />
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <ActivityItemSkeleton key={i} />
                ))}
              </div>
              <Skeleton className="h-9 w-full" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-7 w-[180px]" />
              <Skeleton className="h-4 w-[250px]" />
              <div className="space-y-4">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <Skeleton className="h-4 w-[120px]" />
                    <Skeleton className="h-4 w-[80px]" />
                  </div>
                ))}
              </div>
              <Skeleton className="h-9 w-full" />
            </div>
          </div>
        </section>

        <section className="container py-4">
          <div className="space-y-4">
            <Skeleton className="h-7 w-[180px]" />
            <Skeleton className="h-4 w-[250px]" />
            <StatsSkeleton />
            <Skeleton className="h-9 w-full" />
          </div>
        </section>
      </main>
      <footer className="border-t py-6">
        <div className="container flex flex-col items-center justify-between gap-4 md:flex-row">
          <Skeleton className="h-4 w-[250px]" />
          <div className="flex gap-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-4 w-[80px]" />
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}




// Add these new components to your existing skeleton.tsx

export function StatCardSkeleton() {
    return (
      <Card>
        <CardHeader className="pb-2">
          <Skeleton className="h-4 w-[120px]" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-[80px]" />
          <Skeleton className="h-3 w-[100px] mt-2" />
        </CardContent>
        <CardFooter className="pt-2">
          <Skeleton className="h-3 w-[100px]" />
        </CardFooter>
      </Card>
    );
  }
  
  export function QuickActionSkeleton() {
    return (
      <Skeleton className="h-9 w-full" />
    );
  }
  
  export function AssetManagerDashboardSkeleton() {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex-1">
          <section className="container py-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="space-y-2">
                <Skeleton className="h-8 w-[300px]" />
                <Skeleton className="h-4 w-[250px]" />
              </div>
              <Skeleton className="h-9 w-[150px]" />
            </div>
          </section>
          
          <section className="container py-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <StatCardSkeleton key={i} />
              ))}
            </div>
          </section>
          
          <section className="container py-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="col-span-full lg:col-span-2 space-y-4">
                <Skeleton className="h-7 w-[200px]" />
                <Skeleton className="h-4 w-[300px]" />
                <div className="space-y-4">
                  {[...Array(4)].map((_, i) => (
                    <ActivityItemSkeleton key={i} />
                  ))}
                </div>
                <Skeleton className="h-9 w-[120px]" />
              </div>
              
              <div className="space-y-4">
                <Skeleton className="h-7 w-[200px]" />
                <Skeleton className="h-4 w-[300px]" />
                <div className="space-y-2">
                  {[...Array(6)].map((_, i) => (
                    <QuickActionSkeleton key={i} />
                  ))}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }


  // Add these new components to your existing skeleton.tsx

export function TableSkeleton() {
    return (
      <div className="rounded-md border">
        <div className="relative w-full overflow-auto">
          <div className="w-full table-fixed">
            <div className="grid grid-cols-8 gap-4 p-2 border-b">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-4 w-full" />
              ))}
            </div>
            {[...Array(8)].map((_, rowIndex) => (
              <div key={rowIndex} className="grid grid-cols-8 gap-4 p-2 border-b">
                {[...Array(8)].map((_, cellIndex) => (
                  <Skeleton 
                    key={cellIndex} 
                    className="h-[35px] w-full" 
                    style={{ 
                      width: cellIndex === 7 ? '80px' : '100%',
                      marginLeft: cellIndex === 7 ? 'auto' : '0'
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  
  export function FilterControlsSkeleton() {
    return (
      <div className="flex flex-col gap-4 md:flex-row">
        <Skeleton className="h-9 md:w-1/3" />
        <div className="flex flex-1 items-center gap-2">
          <Skeleton className="h-9 w-[180px]" />
          <Skeleton className="h-9 w-[180px]" />
          <Skeleton className="h-9 w-[100px] ml-auto" />
        </div>
      </div>
    );
  }
  
  export function DevicesPageSkeleton() {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex-1">
          <section className="container py-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="space-y-2">
                <Skeleton className="h-8 w-[200px]" />
                <Skeleton className="h-4 w-[300px]" />
              </div>
              <Skeleton className="h-9 w-[150px]" />
            </div>
          </section>
          
          <section className="container py-4">
            <Card>
              <CardHeader>
                <Skeleton className="h-7 w-[200px]" />
                <Skeleton className="h-4 w-[300px]" />
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-4">
                  <FilterControlsSkeleton />
                  <TableSkeleton />
                </div>
              </CardContent>
            </Card>
          </section>
        </main>
      </div>
    );
  }

  export function EmployesPageSkeleton(){
    return <DevicesPageSkeleton/>
  }

  export function HistoryPageSkeleton(){
    return <DevicesPageSkeleton/>
  }