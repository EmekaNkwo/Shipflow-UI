/* eslint-disable @typescript-eslint/no-explicit-any */
export enum OrderStatus {
  PENDING = "pending",
  DELIVERED_PENDING = "delivered_pending",
  COMPLETED = "completed",
}

export enum DriverStatus {
  AVAILABLE = "available",
  BUSY = "busy",
  OFFLINE = "offline",
}

export interface Order {
  id: string;
  pickup: {
    lat: number;
    lng: number;
  };
  dropoff: {
    lat: number;
    lng: number;
  };
  weight: number;
  windowStart: Date;
  windowEnd: Date;
  status: OrderStatus;
  customerId?: string;
  trackingToken?: string;
  assignments?: Assignment[];
  eventsLogs?: EventLog[];
}

export interface Driver {
  id: string;
  name: string;
  vehicleCap: number;
  status: DriverStatus;
  lastLat: number | null;
  lastLng: number | null;
  assignments?: Assignment[];
}

export interface Assignment {
  id: string;
  orderId: string;
  driverId: string;
  eta: Date;
  assignedAt: Date;
  driver?: Driver;
  order?: Order;
}

export interface EventLog {
  id: string;
  orderId: string;
  type: string;
  payload: unknown;
  createdAt: Date;
  order?: Order;
}

export interface Message {
  id: string;
  fromUserId: string;
  toUserId: string;
  orderId: string | null;
  content: string;
  createdAt: Date;
}

export interface EtaHistory {
  id: string;
  orderId: string;
  driverId: string;
  distanceKm: number;
  etaMinutes: number;
  actualMinutes: number | null;
  createdAt: Date;
}

export interface OrderTracking {
  orderId: string;
  customerId: string;
  trackingToken: string;
  driverId: string;
  driverName: string;
  driverStatus: string;
  eta: string; // or Date if you want to parse it
  status: string;
}

// Location interface
export interface Location {
  lat: number;
  lng: number;
}

// Base event interface with generic type
export interface BaseEvent<T extends string, P> {
  id: string;
  orderId: string;
  type: T;
  payload: P;
  createdAt: string;
}

// Common payload interfaces
export interface OrderPayload {
  id: string;
  pickup: Location;
  status: string;
  weight: number;
  dropoff: Location;
  windowEnd: string;
  customerId: string;
  windowStart: string;
  trackingToken: string;
}

export interface AssignmentPayload {
  eta: string;
  driverId: string;
}

// Define known event types with their payloads
export type OrderCreatedEvent = BaseEvent<"ORDER_CREATED", OrderPayload>;
export type AssignmentCreatedEvent = BaseEvent<
  "ASSIGNMENT_CREATED",
  AssignmentPayload
>;

// Union of known event types
export type KnownEvent = OrderCreatedEvent | AssignmentCreatedEvent;

// Type for events with unknown types
export type UnknownEvent = BaseEvent<string, Record<string, unknown>>;

// The main event type that can be either known or unknown
export type ShipmentEvent = KnownEvent | UnknownEvent;

// The event data structure from your API
export interface EventData {
  id: string;
  data: ShipmentEvent;
}

// For the array of events
export type EventList = EventData[];

// Type guard to check if an event is of a specific type
export function isEventType<T extends string>(
  event: ShipmentEvent,
  type: T
): event is BaseEvent<T, any> {
  return event.type === type;
}
// Type for creating new records (omits auto-generated fields)
export type CreateOrderInput = Omit<
  Order,
  "id" | "status" | "assignments" | "eventsLogs"
> & {
  status?: string;
};

export type CreateDriverInput = Omit<
  Driver,
  "id" | "status" | "assignments"
> & {
  status?: string;
};

export type CreateAssignmentInput = Omit<
  Assignment,
  "id" | "assignedAt" | "driver" | "order"
>;

export type CreateEventLogInput = Omit<EventLog, "id" | "createdAt" | "order">;

export type CreateMessageInput = Omit<Message, "id" | "createdAt">;

export type CreateEtaHistoryInput = Omit<EtaHistory, "id" | "createdAt">;
