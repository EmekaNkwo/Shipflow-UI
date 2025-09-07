"use client";

import { useDrivers } from "@/hooks/useDrivers";
import { useRouter } from "next/navigation";
import { Driver } from "@/models";
import { DriverCard } from "@/components/driver/driver-card";
import { DriverStatusUpdateForm } from "@/components/driver/driver-status-update-form";
import { Skeleton } from "@/components/ui/skeleton";

export default function DriversPage() {
  const { data: drivers, isLoading } = useDrivers();
  const router = useRouter();

  const handleDriverClick = (driverId: string) => {
    router.push(`/drivers/${driverId}`);
  };

  return (
    <div className="container mx-auto py-6 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Drivers</h1>
          <p className="text-muted-foreground">
            Manage and monitor your delivery drivers
          </p>
        </div>
        <DriverStatusUpdateForm />
      </div>

      <div className="grid gap-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Active Drivers</h2>
            <span className="text-sm text-muted-foreground">
              {drivers?.length || 0}{" "}
              {drivers?.length === 1 ? "driver" : "drivers"} found
            </span>
          </div>

          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-40 w-full rounded-lg" />
              ))}
            </div>
          ) : drivers?.length ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {drivers.map((driver: Driver) => (
                <DriverCard
                  key={driver.id}
                  driver={driver}
                  onClick={() => handleDriverClick(driver.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground mb-4">No drivers found</p>
              <p className="text-sm text-muted-foreground text-center max-w-md px-4">
                Add a new driver using the update form above or check back later
                for updates.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
