import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api";
import type { LoginResponse, MessageResponse, SignupResponse } from "@/types/ResponsesType.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";

export const useLogin = (onCallback?: (response: LoginResponse) => void) =>
    useMutation({
        mutationFn: async (user: { username: string; password: string }) => {
            const { data } = await api.post<LoginResponse>("/login", { user });
            return data;
        },
        onSuccess: (response) => onCallback?.(response),
    });

export const useSignup = (onCallback?: (response: SignupResponse) => void) =>
    useMutation({
        mutationFn: async (user: { username: string; password: string; confirmPassword: string }) => {
            const { data } = await api.post<SignupResponse>("/signup", { user });
            return data;
        },
        onSuccess: (response) => onCallback?.(response),
    });

export const useLogout = (onCallback?: (response: MessageResponse) => void) => {
    const queryClient = useQueryClient();
    const reset = useWorkspaceStore((state) => state.reset);

    return useMutation({
        mutationFn: async () => {
            const { data } = await api.delete<MessageResponse>("/logout");
            return data;
        },
        onSuccess: (response) => {
            reset();
            localStorage.removeItem("workspace_id");
            onCallback?.(response);
            queryClient.clear();
        },
    });
};
