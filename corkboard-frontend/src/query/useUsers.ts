import { useAuth } from "@/context/auth/useAuth.ts";
import type { UserPreferences, UserSettings } from "@/context/auth/types.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useCollaboratorsCache } from "@/query/useCollaborators.ts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api";
import type { MeResponse, MessageResponse } from "@/types/ResponsesType.ts";
import { workspaceKeys } from "@/query/queryKeys.ts";

type UpdateUserData = {
    username?: string;
    password?: string;
    password_confirmation?: string;
    last_workspace_id?: string;
    color?: string;
    remove_avatar?: boolean;
};

export const useUpdateUser = () => {
    const { user, setUser } = useAuth();
    const workspaceId = useWorkspaceStore((s) => s.workspace?.id);
    const collaborators = useCollaboratorsCache(workspaceId);

    return useMutation({
        mutationFn: async ({ userId, payload }: { userId: string; payload: UpdateUserData }) => {
            const { data } = await api.put<UserSettings>(`/users/${userId}`, payload);
            return data;
        },
        onSuccess: (response, { userId }) => {
            if (user?.id === userId) setUser({ ...user, ...response });
            collaborators.updateCollaborator(userId, response);
        },
    });
};

export const useUpdatePreferences = () => {
    const { user, setUser } = useAuth();

    return useMutation({
        mutationFn: async (payload: Partial<UserPreferences>) => {
            const { data } = await api.put<UserSettings>(`/user_preferences`, payload);
            return data;
        },
        onSuccess: (response) => {
            if (user) setUser({ ...user, ...response });
        },
    });
};

export const useDeleteUser = () => {
    const queryClient = useQueryClient();
    const { user, setUser } = useAuth();
    const workspaceId = useWorkspaceStore((s) => s.workspace?.id);

    return useMutation({
        mutationFn: async (userId: string) => {
            const { data } = await api.delete<MessageResponse>(`/users/${userId}`);
            return data;
        },
        onSuccess: (_, userId) => {
            if (user?.id === userId) setUser(null);
            queryClient.invalidateQueries({ queryKey: workspaceKeys.collaborators(workspaceId) });
        },
    });
};

export const useGetUsers = () => {
    return useMutation({
        mutationFn: async () => {
            const { data } = await api.get<UserSettings[]>(`/users`);
            return data;
        },
    });
};

export const useGetUser = () => {
    return useMutation({
        mutationFn: async (userId: string) => {
            const { data } = await api.get<UserSettings>(`/users/${userId}`);
            return data;
        },
    });
};

export const useGetMe = () => {
    return useMutation({
        mutationFn: async () => {
            const { data } = await api.get<MeResponse>(`/users/me`);
            return data;
        },
    });
};
