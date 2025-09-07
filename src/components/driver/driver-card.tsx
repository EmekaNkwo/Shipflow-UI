import { Driver } from "@/models";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function DriverCard({
  driver,
  onClick,
}: {
  driver: Driver;
  onClick?: () => void;
}) {
  const statusColors = {
    available: "bg-green-100 text-green-800",
    busy: "bg-yellow-100 text-yellow-800",
    offline: "bg-gray-100 text-gray-800",
  };

  return (
    <Card
      onClick={onClick}
      className={cn(
        "transition-all hover:shadow-md cursor-pointer h-full flex flex-col",
        onClick && "hover:border-primary"
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg">{driver.name}</CardTitle>
          <span
            className={cn(
              "text-xs px-2 py-1 rounded-full capitalize",
              statusColors[driver.status as keyof typeof statusColors] ||
                statusColors.offline
            )}
          >
            {driver.status}
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0 flex-1 flex flex-col">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="space-y-1">
            <p className="text-muted-foreground text-xs">Capacity</p>
            <p className="font-medium">{driver.vehicleCap} kg</p>
          </div>
          <div className="space-y-1">
            <p className="text-muted-foreground text-xs">Location</p>
            <p className="font-mono text-xs">
              {driver.lastLat?.toFixed(4)}, {driver.lastLng?.toFixed(4)}
            </p>
          </div>
        </div>
        {onClick && (
          <p className="text-xs text-muted-foreground mt-2 text-right">
            Click to view details →
          </p>
        )}
      </CardContent>
    </Card>
  );
}
