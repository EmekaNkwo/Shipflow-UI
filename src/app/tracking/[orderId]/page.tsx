"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSocket } from "@/hooks/useSocket";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { CustomerChat } from "@/components/customer-chat";
import { Button } from "@/components/ui/button";
import { useConfirmDelivery } from "@/hooks/useOrder";
import { Order } from "@/models";
import { useTrackingOrder } from "@/hooks/useOrder";

type EtaUpdate = {
  orderId: string;
  driverId: string;
  distanceKm: number;
  baseEtaMinutes: number;
  adjustment?: number;
  predictedEta: string;
  status: string;
};

type DriverLocation = {
  lat: number;
  lng: number;
};

const driverIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1077/1077114.png",
  iconSize: [32, 32],
});

export default function TrackingPage() {
  const params = useParams<{ orderId: string }>();

  const searchParams = useSearchParams();
  const orderId = params.orderId;
  const token = searchParams.get("token") || "";
  const { connected, socket } = useSocket(orderId);
  const { data: order, isPending, error } = useTrackingOrder(orderId, token);

  const [eta, setEta] = useState<EtaUpdate | null>(null);
  const [driverLoc, setDriverLoc] = useState<DriverLocation | null>(null);

  useEffect(() => {
    if (!socket) return;

    socket.on("eta_update", (data: EtaUpdate) => {
      setEta(data);
    });

    socket.on(
      "driver_location",
      (data: { driverId: string; lat: number; lng: number }) => {
        setDriverLoc({ lat: data.lat, lng: data.lng });
      }
    );

    socket.on("sla_breach", (data: Order) => {
      alert(`⚠️ SLA breach for order ${data.id}: `);
    });

    socket.on("order_completed", () => {
      alert("✅ Order delivered!");
    });

    return () => {
      socket.off("eta_update");
      socket.off("driver_location");
      socket.off("sla_breach");
      socket.off("order_completed");
    };
  }, [socket]);

  const confirmDelivery = useConfirmDelivery();

  const handleConfirmDelivery = async () => {
    await confirmDelivery.mutateAsync(orderId);
  };

  if (isPending) return <p>Loading...</p>;
  if (!order) return <p>Order not found</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Tracking Order {orderId}</h2>
      <p className="text-sm text-gray-500">
        Socket.IO: {connected ? "🟢 Connected" : "🔴 Disconnected"}
      </p>

      <CustomerChat
        orderId={orderId}
        customerId={order.trackingToken || "ops-1"}
        driverId={order?.driverId || "driver-1"}
      />

      {order.eta && (
        <Card>
          <CardHeader>
            <CardTitle>ETA Update</CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              <b>Driver:</b> {order.driverName}
            </p>
            <p>
              <b>Predicted ETA:</b> {new Date(order.eta).toLocaleString()}
            </p>
          </CardContent>
        </Card>
      )}

      {order.status === "delivered_pending" && (
        <Card>
          <CardHeader>
            <CardTitle>Order Status</CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              <b>Status:</b> {order.status}
            </p>
            {order.status === "delivered_pending" && (
              <Button className="mt-2" onClick={handleConfirmDelivery}>
                {confirmDelivery.isPending
                  ? "Confirming..."
                  : "Confirm Delivery"}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <div className="h-96 border rounded">
        <MapContainer
          center={
            driverLoc ? [driverLoc.lat, driverLoc.lng] : [40.7128, -74.006]
          }
          zoom={13}
          scrollWheelZoom={true}
          className="h-full w-full rounded"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          {driverLoc && (
            <Marker position={[driverLoc.lat, driverLoc.lng]} icon={driverIcon}>
              <Popup>Driver Location</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
    </div>
  );
}
