import { api } from "@/api";
import type { UserPreferences, UserSettings } from "@/context/auth/types.ts";
import type { MeResponse, MessageResponse } from "@/types/ResponsesType.ts";

const usersApi = {
    getAll: (onSuccess: (response: UserSettings[]) => void, onError?: (error: unknown) => void) => {
        api.get(`/users`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    get: (userId: string, onSuccess: (response: UserSettings) => void, onError?: (error: unknown) => void) => {
        api.get(`/users/${userId}`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    update: (
        userId: string,
        data: { username?: string; password?: string; password_confirmation?: string; last_workspace_id?: string; color?: string; remove_avatar?: boolean },
        onSuccess: (response: UserSettings) => void,
        onError?: (error: unknown) => void,
    ) => {
        api.put(`/users/${userId}`, data)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    delete: (userId: string, onSuccess: (response: MessageResponse) => void, onError?: (error: unknown) => void) => {
        api.delete(`/users/${userId}`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    me: (onSuccess: (response: MeResponse) => void, onError?: (error: unknown) => void) => {
        api.get(`/users/me`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    updatePreferences: (data: Partial<UserPreferences>, onSuccess: (response: UserSettings) => void, onError?: (error: unknown) => void) => {
        api.put(`/user_preferences`, data)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
};

export default usersApi;
