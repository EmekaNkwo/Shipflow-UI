import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { CreateOrderInput, Order, OrderTracking } from "@/models";

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const res = await api.get("/orders?include=assignments");
      return res.data as Order[];
    },
  });
}

export function useTrackingOrder(orderId: string, token: string) {
  return useQuery({
    queryKey: ["tracking", orderId, token],
    queryFn: async () => {
      const res = await api.get(`/tracking/${orderId}`, { params: { token } });
      return res.data as OrderTracking;
    },
    enabled: !!orderId && !!token,
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (order: CreateOrderInput) => {
      const res = await api.post("/orders", order);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useUnassignedOrders() {
  return useQuery({
    queryKey: ["orders", "unassigned"],
    queryFn: async () => {
      const res = await api.get("/orders/unassigned");
      return res.data as Order[];
    },
  });
}

export function useConfirmDelivery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (orderId: string) => {
      const res = await api.post(`/orders/${orderId}/confirm`);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders", "tracking"] });
    },
  });
}

export function useGetOrder(orderId: string) {
  return useQuery({
    queryKey: ["order"],
    queryFn: async () => {
      const res = await api.get(`/orders/${orderId}`);
      return res.data as Order;
    },
  });
}
