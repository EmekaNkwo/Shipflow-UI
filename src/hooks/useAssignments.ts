import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useDriverAssignments(driverId: string) {
  return useQuery({
    queryKey: ["assignments", driverId],
    queryFn: async () => {
      const res = await api.get(`/drivers/${driverId}/assignments`);
      return res.data;
    },
    enabled: !!driverId,
  });
}

export function useCompleteAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (assignmentId: string) => {
      const res = await api.post(`/assignments/${assignmentId}/complete`);
      return res.data;
    },
    onSuccess: (_, assignmentId) => {
      qc.invalidateQueries({ queryKey: ["assignments"] });
    },
  });
}
