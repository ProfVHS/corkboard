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

export const useUpdateUser = (onCallback?: (response: UserSettings) => void) => {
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
            onCallback?.(response);
        },
    });
};

export const useUpdatePreferences = (onCallback?: (response: UserSettings) => void) => {
    const { user, setUser } = useAuth();

    return useMutation({
        mutationFn: async (payload: Partial<UserPreferences>) => {
            const { data } = await api.put<UserSettings>(`/user_preferences`, payload);
            return data;
        },
        onSuccess: (response) => {
            if (user) setUser({ ...user, ...response });
            onCallback?.(response);
        },
    });
};

export const useDeleteUser = (onCallback?: (response: MessageResponse) => void) => {
    const queryClient = useQueryClient();
    const { user, setUser } = useAuth();
    const workspaceId = useWorkspaceStore((s) => s.workspace?.id);

    return useMutation({
        mutationFn: async (userId: string) => {
            const { data } = await api.delete<MessageResponse>(`/users/${userId}`);
            return data;
        },
        onSuccess: (response, userId) => {
            if (user?.id === userId) setUser(null);
            queryClient.invalidateQueries({ queryKey: workspaceKeys.collaborators(workspaceId) });
            onCallback?.(response);
        },
    });
};

export const useGetUsers = (onCallback?: (response: UserSettings[]) => void) => {
    return useMutation({
        mutationFn: async () => {
            const { data } = await api.get<UserSettings[]>(`/users`);
            return data;
        },
        onSuccess: (response) => {
            onCallback?.(response);
        },
    });
};

export const useGetUser = (onCallback?: (response: UserSettings) => void) => {
    return useMutation({
        mutationFn: async (userId: string) => {
            const { data } = await api.get<UserSettings>(`/users/${userId}`);
            return data;
        },
        onSuccess: (response) => {
            onCallback?.(response);
        },
    });
};

export const useGetMe = (onCallback?: (response: MeResponse) => void) => {
    return useMutation({
        mutationFn: async () => {
            const { data } = await api.get<MeResponse>(`/users/me`);
            return data;
        },
        onSuccess: (response) => {
            onCallback?.(response);
        },
    });
};
