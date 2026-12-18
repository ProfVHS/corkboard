import { api } from "@/api";
import type { UserPreferences, UserSettings } from "@/context/auth/types.ts";
import type { MeResponse, MessageResponse } from "@/types/ResponsesType.ts";

const usersApi = {
    getAll: async () => {
        const { data } = await api.get<UserSettings[]>(`/users`);
        return data;
    },
    get: async (userId: string) => {
        const { data } = await api.get<UserSettings>(`/users/${userId}`);
        return data;
    },
    update: async (
        userId: string,
        payload: { username?: string; password?: string; password_confirmation?: string; last_workspace_id?: string; color?: string; remove_avatar?: boolean },
    ) => {
        const { data } = await api.put<UserSettings>(`/users/${userId}`, payload);
        return data;
    },
    delete: async (userId: string) => {
        const { data } = await api.delete<MessageResponse>(`/users/${userId}`);
        return data;
    },
    me: async () => {
        const { data } = await api.get<MeResponse>(`/users/me`);
        return data;
    },
    updatePreferences: async (payload: Partial<UserPreferences>) => {
        const { data } = await api.put<UserSettings>(`/user_preferences`, payload);
        return data;
    },
};

export default usersApi;
