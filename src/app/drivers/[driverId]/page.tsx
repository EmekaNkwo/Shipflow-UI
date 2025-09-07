"use client";

import { useParams } from "next/navigation";
import { useDriver, useMarkAsDelivered } from "@/hooks/useDrivers";
import { useDriverAssignments } from "@/hooks/useAssignments";
import { Assignment } from "@/models";
import { DriverInfoCard } from "@/components/driver/driver-info-card";
import { LocationUpdateForm } from "@/components/driver/location-update-form";
import { AssignmentList } from "@/components/driver/assignment-list";

export default function DriverPage() {
  const params = useParams<{ driverId: string }>();
  const driverId = params.driverId;
  const { data: driver } = useDriver(driverId);
  const { data: assignments = [] } = useDriverAssignments(driverId);
  const markAsDelivered = useMarkAsDelivered();

  const handleMarkAsDelivered = async (assignmentId: string) => {
    await markAsDelivered.mutateAsync(assignmentId);
  };

  if (!driver) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
          <p className="text-gray-600">Loading driver information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Driver Dashboard</h1>
        <div className="flex items-center space-x-2 bg-muted/50 px-3 py-1 rounded-full">
          <span
            className={`h-2 w-2 rounded-full ${
              driver.status === "available"
                ? "bg-green-500"
                : driver.status === "busy"
                ? "bg-yellow-500"
                : "bg-gray-500"
            }`}
          ></span>
          <span className="text-sm font-medium capitalize">
            {driver.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <DriverInfoCard driver={driver} />

          <LocationUpdateForm
            driverId={driverId}
            currentCapacity={driver.vehicleCap}
          />
        </div>

        <div className="lg:col-span-2">
          <AssignmentList
            assignments={assignments as Assignment[]}
            driverId={driverId}
            onMarkAsDelivered={handleMarkAsDelivered}
          />
        </div>
      </div>
    </div>
  );
}
