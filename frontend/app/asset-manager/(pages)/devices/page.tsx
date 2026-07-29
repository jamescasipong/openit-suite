// app/asset-manager/devices/page.tsx
"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import DeviceMainSection from "./components/device-page";
import { getDevices } from "./actions";
import Loading from "./loading";
import { useQuery } from "@tanstack/react-query";

function DevicePageContent() {
  const { data: devices, isLoading } = useQuery({
    queryKey: ["devicesList"],
    queryFn: async () => {
      return await getDevices();
    },
    staleTime: 5 * 60 * 1000, // cache for 5 minutes
  });

  if (isLoading || !devices) {
    return <Loading />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Devices</h1>
              <p className="text-muted-foreground">
                Manage and track all your IT devices and their assignments.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild className="bg-orange-500 hover:bg-orange-600 text-white">
                <Link href="/asset-manager/devices/add">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Device
                </Link>
              </Button>
            </div>
          </div>
        </section>
        <section className="container py-4">
          <DeviceMainSection devices={devices} />
        </section>
      </main>
    </div>
  );
}

export default function DevicePage() {
  return (
    <Suspense fallback={<Loading />}>
      <DevicePageContent />
    </Suspense>
  );
}
