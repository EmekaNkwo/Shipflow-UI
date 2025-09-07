import { Modal } from "@/shared/modal";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateOrder } from "@/hooks/useOrder";

const CreateOrder = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const createOrder = useCreateOrder();
  const [form, setForm] = useState({
    pickupLat: "",
    pickupLng: "",
    dropoffLat: "",
    dropoffLng: "",
    weight: "",
    windowStart: new Date(),
    windowEnd: new Date(),
  });

  const handleSubmit = async () => {
    await createOrder.mutateAsync({
      pickup: {
        lat: parseFloat(form.pickupLat),
        lng: parseFloat(form.pickupLng),
      },
      dropoff: {
        lat: parseFloat(form.dropoffLat),
        lng: parseFloat(form.dropoffLng),
      },
      weight: parseInt(form.weight, 10),
      windowStart: form.windowStart,
      windowEnd: form.windowEnd,
    });
  };

  useEffect(() => {
    if (createOrder.isSuccess) {
      setForm({
        pickupLat: "",
        pickupLng: "",
        dropoffLat: "",
        dropoffLng: "",
        weight: "",
        windowStart: new Date(),
        windowEnd: new Date(),
      });
      onClose();
    }
  }, [createOrder.isSuccess]);
  return (
    <Modal
      title="Create Order"
      description="Create a new order"
      open={open}
      onClose={onClose}
    >
      <div className="space-y-2 grid grid-cols-2 gap-2">
        <Input
          placeholder="Pickup Lat"
          type="number"
          min="-90"
          max="90"
          step="0.000001"
          value={form.pickupLat}
          onChange={(e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value)) {
              const clampedValue = Math.max(-90, Math.min(90, value));
              setForm((f) => ({ ...f, pickupLat: String(clampedValue) }));
            } else {
              setForm((f) => ({ ...f, pickupLat: "" }));
            }
          }}
        />
        <Input
          placeholder="Pickup Lng"
          type="number"
          min="-180"
          max="180"
          step="0.000001"
          value={form.pickupLng}
          onChange={(e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value)) {
              const clampedValue = Math.max(-180, Math.min(180, value));
              setForm((f) => ({ ...f, pickupLng: String(clampedValue) }));
            } else {
              setForm((f) => ({ ...f, pickupLng: "" }));
            }
          }}
        />
        <Input
          placeholder="Dropoff Lat"
          type="number"
          min="-90"
          max="90"
          step="0.000001"
          value={form.dropoffLat}
          onChange={(e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value)) {
              const clampedValue = Math.max(-90, Math.min(90, value));
              setForm((f) => ({
                ...f,
                dropoffLat: String(clampedValue),
              }));
            } else {
              setForm((f) => ({ ...f, dropoffLat: "" }));
            }
          }}
        />
        <Input
          placeholder="Dropoff Lng"
          type="number"
          min="-180"
          max="180"
          step="0.000001"
          value={form.dropoffLng}
          onChange={(e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value)) {
              const clampedValue = Math.max(-180, Math.min(180, value));
              setForm((f) => ({
                ...f,
                dropoffLng: String(clampedValue),
              }));
            } else {
              setForm((f) => ({ ...f, dropoffLng: "" }));
            }
          }}
        />
        <Input
          placeholder="Weight"
          value={form.weight}
          onChange={(e) => setForm((f) => ({ ...f, weight: e.target.value }))}
        />
        <Input
          type="datetime-local"
          value={form.windowStart.toISOString().slice(0, 16)}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              windowStart: new Date(e.target.value),
            }))
          }
        />
        <Input
          type="datetime-local"
          value={form.windowEnd.toISOString().slice(0, 16)}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              windowEnd: new Date(e.target.value),
            }))
          }
        />
        <Button
          onClick={handleSubmit}
          className="w-full"
          disabled={createOrder.isPending}
        >
          {createOrder.isPending ? "Creating..." : "Create"}
        </Button>
      </div>
    </Modal>
  );
};

export default CreateOrder;
