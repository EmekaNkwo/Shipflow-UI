// src/hooks/useEventSource.ts
import { useEffect, useRef, useCallback, useState } from "react";

type EventSourceOptions = {
  onMessage: (event: MessageEvent) => void;
  onError?: (error: Event) => void;
  reconnectInterval?: number;
};

const eventSourceUrl = process.env.NEXT_PUBLIC_API_URL + "events/stream";

export function useEventSource(options: EventSourceOptions) {
  const { onMessage, onError, reconnectInterval = 5000 } = options;
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<number>(0);
  const [isConnected, setIsConnected] = useState(false);

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const eventSource = new EventSource(eventSourceUrl);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      console.log("EventSource connected");
      setIsConnected(true);
    };

    eventSource.onmessage = (event) => {
      try {
        onMessage(event);
      } catch (error) {
        console.error("Error handling message:", error);
      }
    };

    eventSource.onerror = (error) => {
      console.error("EventSource error:", error);
      setIsConnected(false);

      if (onError) {
        onError(error);
      }

      // Reconnect logic
      if (eventSource.readyState === EventSource.CLOSED) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = window.setTimeout(() => {
          console.log("Attempting to reconnect...");
          connect();
        }, reconnectInterval);
      }
    };

    return () => {
      eventSource.close();
      clearTimeout(reconnectTimeoutRef.current);
    };
  }, [onMessage, onError, reconnectInterval]);

  useEffect(() => {
    const cleanup = connect();
    return () => {
      cleanup?.();
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
      clearTimeout(reconnectTimeoutRef.current);
    };
  }, [connect]);

  const close = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      setIsConnected(false);
    }
    clearTimeout(reconnectTimeoutRef.current);
  }, []);

  return { close, isConnected };
}
