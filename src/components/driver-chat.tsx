"use client";

import { Modal } from "@/shared/modal";
import { Button } from "@/components/ui/button";
import { Chat } from "./chat/chat";

export function DriverChat({
  orderId,
  driverId,
  customerToken,
}: {
  orderId: string;
  driverId: string;
  customerToken: string;
}) {
  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span>Chat with Customer</span>
        </div>
      }
      description="Real-time messaging with your customer"
      isTriggerAvailable={true}
      trigger={
        <Button variant="outline" className="relative">
          <span>Chat with Customer</span>
        </Button>
      }
    >
      <Chat
        orderId={orderId}
        currentUserId={driverId}
        otherUserId={customerToken}
        currentUserRole="driver"
        currentUserAvatar="/driver-avatar.png"
        otherUserAvatar="/customer-avatar.png"
        height="400px"
      />
    </Modal>
  );
}
