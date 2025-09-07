/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState } from "react";
import { useSocket } from "@/hooks/useSocket";
import { useMessages, useSendMessage } from "@/hooks/useMessage";
import { Message } from "@/models";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";
import { Loader2, Send, Smile } from "lucide-react";
import dynamic from "next/dynamic";
import { Textarea } from "../ui/textarea";

const EmojiPicker = dynamic(
  () => import("emoji-picker-react").then((mod) => mod.default),
  { ssr: false }
);

interface ChatProps {
  orderId: string;
  currentUserId: string;
  otherUserId: string;
  currentUserRole: "driver" | "customer";
  currentUserAvatar?: string;
  otherUserAvatar?: string;
  className?: string;
  height?: string;
}

export function Chat({
  orderId,
  currentUserId,
  otherUserId,
  currentUserRole,
  currentUserAvatar,
  otherUserAvatar,
  className = "",
  height = "400px",
}: ChatProps) {
  const { socket } = useSocket(orderId);
  const {
    data: messages = [],
    isLoading,
    error,
    refetch,
  } = useMessages(orderId, currentUserId, otherUserId);
  const sendMessage = useSendMessage();
  const [content, setContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const onEmojiClick = (emojiData: any) => {
    const input = messageInputRef.current;
    if (!input) return;

    const start = input.selectionStart || 0;
    const end = input.selectionEnd || 0;
    const text = input.value;

    // Insert emoji at cursor position
    input.value =
      text.substring(0, start) + emojiData.emoji + text.substring(end);
    // Move cursor to after the inserted emoji
    const newPos = start + emojiData.emoji.length;
    input.setSelectionRange(newPos, newPos);
    input.focus();

    // Update the message state
    setContent(input.value);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target as Node)
      ) {
        setShowEmojiPicker(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Scroll to bottom on initial load and when messages change
  useEffect(() => {
    if (isLoading) return;

    if (isInitialLoad) {
      scrollToBottom();
      setIsInitialLoad(false);
    } else {
      const timer = setTimeout(() => {
        scrollToBottom();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [messages, isLoading, isInitialLoad]);

  useEffect(() => {
    if (!socket) return;

    socket.emit("join_user", currentUserId);
    socket.on("message", () => {
      refetch();
    });

    return () => {
      socket.off("message");
    };
  }, [socket, currentUserId, refetch]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      await sendMessage.mutateAsync({
        orderId,
        fromUserId: currentUserId,
        toUserId: otherUserId,
        content: content.trim(),
      });
      setContent("");
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  // Group messages by date
  const groupedMessages = messages?.reduce(
    (groups: Record<string, Message[]>, message) => {
      const date = new Date(message.createdAt).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
      return groups;
    },
    {}
  );

  // Format date for display
  const formatDate = (dateString: string) => {
    const today = new Date();
    const messageDate = new Date(dateString);

    if (messageDate.toDateString() === today.toDateString()) {
      return "Today";
    }

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    return messageDate.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-500 p-4">
        Failed to load messages. Please try again.
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col bg-gray-50 rounded-lg overflow-hidden ${className}`}
      style={{ height }}
    >
      {/* Messages container */}
      <div className="flex-1 p-4 overflow-y-auto">
        {messages?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <p>No messages yet</p>
            <p className="text-sm">Start the conversation!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedMessages || {}).map(
              ([date, dateMessages]) => (
                <div key={date} className="space-y-3">
                  <div className="sticky top-0 z-10 flex justify-center">
                    <div className="bg-gray-100 text-xs text-gray-500 px-2 py-1 rounded-full">
                      {formatDate(date)}
                    </div>
                  </div>
                  {dateMessages.map((message) => {
                    const isCurrentUser = message.fromUserId === currentUserId;
                    return (
                      <div
                        key={message.id}
                        className={`flex ${
                          isCurrentUser ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`flex max-w-[80%] ${
                            isCurrentUser ? "flex-row-reverse" : "flex-row"
                          }`}
                        >
                          <div className="flex-shrink-0">
                            <Avatar className="h-8 w-8">
                              <AvatarImage
                                src={
                                  isCurrentUser
                                    ? currentUserAvatar
                                    : otherUserAvatar
                                }
                                alt={
                                  isCurrentUser
                                    ? "You"
                                    : currentUserRole === "driver"
                                    ? "Customer"
                                    : "Driver"
                                }
                              />
                              <AvatarFallback>
                                {isCurrentUser
                                  ? currentUserRole === "driver"
                                    ? "D"
                                    : "C"
                                  : currentUserRole === "driver"
                                  ? "C"
                                  : "D"}
                              </AvatarFallback>
                            </Avatar>
                          </div>
                          <div
                            className={`mx-2 ${
                              isCurrentUser ? "mr-2" : "ml-2"
                            }`}
                          >
                            <div
                              className={`p-3 rounded-2xl ${
                                isCurrentUser
                                  ? "bg-primary text-primary-foreground rounded-br-none"
                                  : "bg-white border rounded-bl-none"
                              }`}
                            >
                              <p className="text-sm">{message.content}</p>
                              <p
                                className={`text-xs mt-1 ${
                                  isCurrentUser
                                    ? "text-primary-foreground/70"
                                    : "text-muted-foreground"
                                }`}
                              >
                                {format(new Date(message.createdAt), "h:mm a")}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="p-4 border-t relative">
        <div className="relative">
          <div className="absolute right-2 bottom-2 flex space-x-1">
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
              aria-label="Add emoji"
            >
              <Smile className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <Textarea
            ref={messageInputRef}
            value={content}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type a message..."
            className="w-full p-2 pr-10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows={2}
          />

          {showEmojiPicker && (
            <div
              ref={emojiPickerRef}
              className="absolute bottom-12 right-0 z-10"
            >
              <EmojiPicker
                onEmojiClick={(emojiData) => {
                  onEmojiClick(emojiData);
                  setShowEmojiPicker(false);
                }}
                width={300}
                height={350}
                previewConfig={{ showPreview: false }}
                skinTonesDisabled
                searchDisabled={false}
                lazyLoadEmojis={true}
              />
            </div>
          )}
        </div>

        <div className="flex justify-end mt-2">
          <button
            onClick={handleSend}
            disabled={!content.trim()}
            className={`px-4 py-2 rounded-lg flex items-center ${
              content.trim()
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-gray-200 text-gray-500 cursor-not-allowed"
            }`}
          >
            {sendMessage.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" /> Send
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
