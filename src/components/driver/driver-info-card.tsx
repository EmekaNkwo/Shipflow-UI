import { Driver } from "@/models";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";

interface DriverInfoCardProps {
  driver: Driver;
}

export function DriverInfoCard({ driver }: DriverInfoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{driver.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex justify-between">
          <span className="text-gray-500">Status:</span>
          <span className="font-medium capitalize">{driver.status}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Vehicle Capacity:</span>
          <span className="font-medium">{driver.vehicleCap} kg</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Last Location:</span>
          <span className="font-mono text-sm">
            {driver.lastLat}, {driver.lastLng}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
