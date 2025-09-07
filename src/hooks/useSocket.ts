"use client";

import { socketService } from "@/lib/socket";
import { useEffect, useState, useMemo } from "react";

export function useSocket(orderId?: string) {
  const [connected, setConnected] = useState(false);

  const socket = useMemo(() => socketService.connect(), []);

  useEffect(() => {
    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);

    if (orderId) {
      socket.emit("join_events", orderId);
      socket.emit("join_shipment", orderId);
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);

      if (orderId) {
        socket.emit("leave_events", orderId);
        socket.emit("leave_shipment", orderId);
      }

      // Don't disconnect the socket here as it might be used by other components
      // The socket service will handle cleanup when the component unmounts
    };
  }, [socket, orderId]);

  return { connected, socket };
}
