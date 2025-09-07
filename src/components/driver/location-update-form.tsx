import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";

interface LocationUpdateFormProps {
  driverId: string;
  currentCapacity: number;
  onUpdate?: () => void;
}

export function LocationUpdateForm({
  driverId,
  currentCapacity,
  onUpdate,
}: LocationUpdateFormProps) {
  const [form, setForm] = useState({
    lat: "",
    lng: "",
    status: "available",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateStatus = async () => {
    try {
      setIsSubmitting(true);
      await api.post("/drivers/status", {
        id: driverId,
        lat: parseFloat(form.lat),
        lng: parseFloat(form.lng),
        capacity: currentCapacity,
        status: form.status,
      });
      onUpdate?.();
      setForm((f) => ({ ...f, lat: "", lng: "" }));
    } catch (error) {
      console.error("Failed to update status:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid =
    form.lat &&
    form.lng &&
    !isNaN(parseFloat(form.lat)) &&
    !isNaN(parseFloat(form.lng));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Update Location</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            type="number"
            step="0.000001"
            placeholder="Latitude"
            value={form.lat}
            onChange={(e) => setForm((f) => ({ ...f, lat: e.target.value }))}
            className="md:col-span-1"
          />
          <Input
            type="number"
            step="0.000001"
            placeholder="Longitude"
            value={form.lng}
            onChange={(e) => setForm((f) => ({ ...f, lng: e.target.value }))}
            className="md:col-span-1"
          />
          <select
            className="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
          >
            <option value="available">Available</option>
            <option value="busy">Busy</option>
            <option value="offline">Offline</option>
          </select>
          <Button
            onClick={updateStatus}
            disabled={!isFormValid || isSubmitting}
            className="w-full md:w-auto"
          >
            {isSubmitting ? "Updating..." : "Update Status"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
