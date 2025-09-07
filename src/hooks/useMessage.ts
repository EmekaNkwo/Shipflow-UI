import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Message } from "@/models";

export function useMessages(orderId: string, userA: string, userB: string) {
  return useQuery({
    queryKey: ["messages", orderId, userA, userB],
    queryFn: async () => {
      const res = await api.get(`/messages/${orderId}/${userA}/${userB}`);
      return res.data as Message[];
    },
    enabled: !!orderId && !!userA && !!userB,
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (msg: {
      orderId: string;
      fromUserId: string;
      toUserId: string;
      content: string;
    }) => {
      const res = await api.post(`/messages`, msg);
      return res.data;
    },
    onSuccess: (_, variables) => {
      qc.invalidateQueries({
        queryKey: ["messages", variables.orderId, variables.fromUserId],
      });
    },
  });
}
