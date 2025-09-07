import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Driver } from "@/models";

export function useDrivers() {
  return useQuery({
    queryKey: ["drivers"],
    queryFn: async () => {
      const res = await api.get("/drivers");
      return res.data as Driver[];
    },
  });
}

export function useUpdateDriver() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (driver: {
      id: string;
      lat: number;
      lng: number;
      capacity: number;
      status: string;
    }) => {
      const res = await api.post("/drivers/status", driver);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["drivers"] });
    },
  });
}

export function useDriver(driverId: string) {
  return useQuery({
    queryKey: ["driver", driverId],
    queryFn: async () => {
      const res = await api.get(`/drivers/${driverId}`);
      return res.data;
    },
    enabled: !!driverId,
  });
}

export function useMarkAsDelivered() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (assignmentId: string) => {
      const res = await api.post(`/assignments/${assignmentId}/mark-delivered`);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["assignments", "orders", "tracking"] });
    },
  });
}
