"use client";

import { Modal } from "@/shared/modal";
import { Button } from "@/components/ui/button";
import { Chat } from "./chat/chat";

interface CustomerChatProps {
  orderId: string;
  customerId: string;
  driverId: string;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CustomerChat({
  orderId,
  customerId,
  driverId,
}: CustomerChatProps) {
  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span>Chat with Driver</span>
        </div>
      }
      description="Real-time messaging with your delivery driver"
      isTriggerAvailable={true}
      trigger={
        <Button variant="outline" className="relative">
          <span>Chat with Driver</span>
        </Button>
      }
    >
      <Chat
        orderId={orderId}
        currentUserId={customerId}
        otherUserId={driverId}
        currentUserRole="customer"
        currentUserAvatar="/customer-avatar.png"
        otherUserAvatar="/driver-avatar.png"
        height="400px"
      />
    </Modal>
  );
}
