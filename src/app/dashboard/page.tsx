/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/shared/data-table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useUnassignedOrders } from "@/hooks/useOrder";
import { useEventSource } from "@/hooks/useEventSource";
import { EventData, Order } from "@/models";

const shipmentColumns: ColumnDef<EventData>[] = [
  {
    accessorKey: "data.orderId",
    header: "Order ID",
    cell: ({ row }) => row.original.data.orderId || "N/A",
  },
  {
    accessorKey: "data.createdAt",
    header: "Created At",
    cell: ({ row }) => {
      const date = row.original.data.createdAt;
      return date ? new Date(date).toLocaleString() : "N/A";
    },
  },
  {
    accessorKey: "data.type",
    header: "Type",
    cell: ({ row }) => row.original.data.type || "N/A",
  },
  {
    accessorKey: "data.id",
    header: "ID",
    cell: ({ row }) => row.original.data.id || "N/A",
  },
];

const orderColumns: ColumnDef<Order>[] = [
  {
    accessorKey: "id",
    header: "Order ID",
    cell: ({ row }) => row.original.id || "N/A",
  },
  {
    accessorKey: "weight",
    header: "Weight",
    cell: ({ row }) => row.original.weight || "N/A",
  },
  {
    accessorKey: "windowEnd",
    header: "Delivery Window End",
    cell: ({ row }) =>
      row.original.windowEnd
        ? new Date(row.original.windowEnd).toLocaleString()
        : "N/A",
  },
];

export default function DashboardPage() {
  const { data: unassigned = [] } = useUnassignedOrders();
  const [events, setEvents] = useState<
    Array<{ id: string; data: any; timestamp: number }>
  >([]);
  const [isMounted, setIsMounted] = useState(false);

  // Memoize the events data to prevent unnecessary re-renders
  const formattedEvents = useMemo(
    () =>
      events.map((event) => ({
        ...event,
        // Add any additional formatting here if needed
      })),
    [events]
  );

  const handleMessage = useCallback((event: MessageEvent) => {
    try {
      const newEvent = JSON.parse(event.data) as Record<string, unknown>;
      const timestamp = Date.now();

      setEvents((prev) => {
        const isDuplicate = prev.some(
          (e) =>
            e.data?.id === newEvent.id &&
            Math.abs(e.timestamp - timestamp) < 1000
        );
        if (isDuplicate) return prev;
        return [
          {
            id: `${timestamp}-${Math.random().toString(36).substr(2, 9)}`,
            data: newEvent,
            timestamp,
          },
          ...prev,
        ].slice(0, 1000); // Keep only the last 1000 events
      });
    } catch (error) {
      console.error("Error parsing event data:", error);
    }
  }, []);

  const handleError = useCallback((error: Event) => {
    console.error("EventSource error occurred:", error);
  }, []);

  const { isConnected } = useEventSource({
    onMessage: handleMessage,
    onError: handleError,
    reconnectInterval: 5000,
  });

  // Set mounted state to prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  if (!isMounted) {
    return null; // Or a loading spinner
  }

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Ops Dashboard</h2>
        <p className="text-sm text-gray-500">
          EventSource: {isConnected ? "🟢 Connected" : "🔴 Disconnected"}
        </p>
      </div>

      <Tabs defaultValue="shipments" className="w-full">
        <TabsList className="grid w-full max-w-xs grid-cols-2">
          <TabsTrigger value="shipments">Active Shipments</TabsTrigger>
          <TabsTrigger value="unassigned">Unassigned Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="shipments" className="space-y-4">
          <DataTable
            columns={shipmentColumns}
            data={formattedEvents}
            searchPlaceholder="Search shipments..."
            pageSize={10}
          />
        </TabsContent>

        <TabsContent value="unassigned" className="space-y-4">
          <DataTable
            columns={orderColumns}
            data={unassigned}
            searchPlaceholder="Search unassigned orders..."
            pageSize={10}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
