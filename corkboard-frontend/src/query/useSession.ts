import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api";
import type { LoginResponse, MessageResponse, SignupResponse } from "@/types/ResponsesType.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";

export const useLogin = () =>
    useMutation({
        mutationFn: async (user: { username: string; password: string }) => {
            const { data } = await api.post<LoginResponse>("/login", { user });
            return data;
        },
    });

export const useSignup = () =>
    useMutation({
        mutationFn: async (user: { username: string; password: string; confirmPassword: string }) => {
            const { data } = await api.post<SignupResponse>("/signup", { user });
            return data;
        },
    });

export const useLogout = () => {
    const queryClient = useQueryClient();
    const reset = useWorkspaceStore((state) => state.reset);

    return useMutation({
        mutationFn: async () => {
            const { data } = await api.delete<MessageResponse>("/logout");
            return data;
        },
        onSuccess: () => {
            reset();
            localStorage.removeItem("workspace_id");
            queryClient.clear();
        },
    });
};
