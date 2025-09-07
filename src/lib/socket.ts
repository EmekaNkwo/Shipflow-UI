/* eslint-disable @typescript-eslint/no-explicit-any */
import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "";
class SocketService {
  private socket: Socket | null = null;

  connect() {
    this.socket = io(SOCKET_URL, {
      transports: ["websocket"],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    // Connection events
    this.socket.on("connect", () => {
      console.log("Connected to Socket.IO server");
    });

    this.socket.on("disconnect", (reason) => {
      console.log("Disconnected from Socket.IO server:", reason);
    });

    this.socket.on("error", (error) => {
      console.error("Socket.IO error:", error);
    });

    return this.socket;
  }

  // Join a user's private room
  joinUserRoom(userId: string) {
    this.socket?.emit("join_user", userId);
  }

  // Join a shipment room
  joinShipmentRoom(shipmentId: string) {
    this.socket?.emit("join_shipment", shipmentId);
  }

  // Send a direct message
  sendDirectMessage(message: {
    fromUserId: string;
    toUserId: string;
    orderId?: string;
    content: string;
  }) {
    this.socket?.emit("direct_message", message);
  }

  // Listen for messages
  onMessage(callback: (message: any) => void) {
    this.socket?.on("message", callback);
    return () => {
      this.socket?.off("message", callback);
    };
  }

  // Listen for order events
  onOrderEvent(orderId: string, callback: (event: any) => void) {
    this.socket?.on(`order:${orderId}`, callback);
    return () => {
      this.socket?.off(`order:${orderId}`, callback);
    };
  }

  // Cleanup
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const socketService = new SocketService();
