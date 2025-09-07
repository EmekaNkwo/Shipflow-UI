import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDrivers, useUpdateDriver } from "@/hooks/useDrivers";
import { Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Modal } from "@/shared/modal";

export function DriverStatusUpdateForm() {
  const updateDriver = useUpdateDriver();
  const { data: drivers, isLoading } = useDrivers();
  const [form, setForm] = useState({
    id: "",
    lat: "",
    lng: "",
    capacity: "",
    status: "available",
  });

  const handleUpdate = async () => {
    try {
      await updateDriver.mutateAsync({
        id: form.id,
        lat: parseFloat(form.lat),
        lng: parseFloat(form.lng),
        capacity: parseInt(form.capacity, 10),
        status: form.status,
      });
      setForm({ id: "", lat: "", lng: "", capacity: "", status: "available" });
    } catch (error) {
      console.error("Failed to update driver:", error);
    }
  };

  const isFormValid =
    form.id &&
    form.lat &&
    form.lng &&
    form.capacity &&
    !isNaN(parseFloat(form.lat)) &&
    !isNaN(parseFloat(form.lng)) &&
    !isNaN(parseInt(form.capacity, 10));

  return (
    <Modal
      title="Update Driver Status"
      description="Update the status of a driver"
      isTriggerAvailable={true}
      trigger={<Button>Update Driver Status</Button>}
    >
      <hr />
      <div className="space-y-4 bg-card">
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="driverId">Driver ID</Label>
            <Select
              value={form.id}
              onValueChange={(id) => setForm((f) => ({ ...f, id }))}
              required
            >
              <SelectTrigger className="w-full">
                <SelectValue
                  placeholder={isLoading ? "Loading..." : "Select a driver"}
                />
              </SelectTrigger>
              <SelectContent>
                {drivers?.map((driver) => (
                  <SelectItem key={driver.id} value={driver.id}>
                    {driver.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="lat">Latitude</Label>
              <Input
                id="lat"
                type="number"
                step="0.000001"
                placeholder="Latitude"
                value={form.lat}
                onChange={(e) =>
                  setForm((f) => ({ ...f, lat: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lng">Longitude</Label>
              <Input
                id="lng"
                type="number"
                step="0.000001"
                placeholder="Longitude"
                value={form.lng}
                onChange={(e) =>
                  setForm((f) => ({ ...f, lng: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity (kg)</Label>
              <Input
                id="capacity"
                type="number"
                min="0"
                placeholder="Capacity"
                value={form.capacity}
                onChange={(e) =>
                  setForm((f) => ({ ...f, capacity: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value }))
                }
              >
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="offline">Offline</option>
              </select>
            </div>
          </div>

          <Button
            onClick={handleUpdate}
            disabled={!isFormValid || updateDriver.isPending}
            className="w-full mt-2"
          >
            {updateDriver.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              "Update Driver Status"
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
