import { Assignment } from "@/models";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { DriverChat } from "@/components/driver-chat";
import { useState } from "react";

interface AssignmentListProps {
  assignments: Assignment[];
  driverId: string;
  onMarkAsDelivered: (assignmentId: string) => Promise<void>;
}

export function AssignmentList({
  assignments,
  driverId,
  onMarkAsDelivered,
}: AssignmentListProps) {
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleMarkAsDelivered = async (assignmentId: string) => {
    try {
      setIsLoading(assignmentId);
      await onMarkAsDelivered(assignmentId);
    } finally {
      setIsLoading(null);
    }
  };

  if (!assignments?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Active Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 text-center py-4">
            No active assignments
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Assignments</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {assignments.map((assignment) => (
            <div
              key={assignment.id}
              className="border rounded-lg p-4 bg-card shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 ">
                <div>
                  <h4 className="font-medium text-sm text-gray-500">
                    Order ID
                  </h4>
                  <p className="font-mono">{assignment.orderId}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">ETA</h4>
                  <p>{new Date(assignment.eta).toLocaleString()}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">Status</h4>
                  <p className="capitalize">
                    {assignment.order?.status || "In Progress"}
                  </p>
                </div>

                <div className="md:col-span-3">
                  <h4 className="font-medium text-sm text-gray-500 mb-1">
                    Pickup Location
                  </h4>
                  <p className="font-mono text-sm">
                    {assignment.order?.pickup?.lat},{" "}
                    {assignment.order?.pickup?.lng}
                  </p>
                </div>

                <div className="md:col-span-3">
                  <h4 className="font-medium text-sm text-gray-500 mb-1">
                    Dropoff Location
                  </h4>
                  <p className="font-mono text-sm">
                    {assignment.order?.dropoff?.lat},{" "}
                    {assignment.order?.dropoff?.lng}
                  </p>
                </div>

                <div className="flex items-center justify-between md:flex-row flex-col gap-3 ">
                  {assignment?.order?.trackingToken && (
                    <DriverChat
                      orderId={assignment.orderId}
                      driverId={driverId}
                      customerToken={assignment.order.trackingToken}
                    />
                  )}
                  <Button
                    onClick={() => handleMarkAsDelivered(assignment.id)}
                    disabled={isLoading === assignment.id}
                    className="w-full md:w-auto"
                    variant="outline"
                  >
                    {isLoading === assignment.id
                      ? "Processing..."
                      : "Mark as Delivered"}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
