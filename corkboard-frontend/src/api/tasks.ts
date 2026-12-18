import { api } from "@/api";
import type { TaskType } from "@/types/ReleaseBoardTypes.ts";
import type { DocumentType } from "@/types/DocumentType.ts";
import type { TaskStateResponse } from "@/types/ResponsesType.ts";

const tasksApi = {
    getAll: async (releaseId: string) => {
        const { data } = await api.get<TaskType[]>(`/tasks`, { params: { release_id: releaseId } });
        return data;
    },
    create: async (payload: Partial<TaskType>) => {
        const { data } = await api.post<TaskType>(`/tasks`, payload);
        return data;
    },
    update: async (taskId: string, payload: Partial<TaskType & { user_id: string | null }>) => {
        const { data } = await api.put<TaskType>(`/tasks/${taskId}`, payload);
        return data;
    },
    delete: async (taskId: string) => {
        const { data } = await api.delete<TaskStateResponse>(`/tasks/${taskId}`);
        return data;
    },
    move: async (taskId: string, payload: Partial<TaskType>) => {
        const { data } = await api.put<TaskStateResponse>(`/tasks/${taskId}/move`, payload);
        return data;
    },
    moveToNextRelease: async (taskId: string, openReleaseId: string) => {
        const { data } = await api.put<TaskStateResponse>(`/tasks/${taskId}/move_to_next_release`, { open_release_id: openReleaseId });
        return data;
    },
    getDocument: async (taskId: string) => {
        const { data } = await api.get<DocumentType>(`/tasks/${taskId}/document`);
        return data;
    },
    block: async (taskId: string, blockedByIds: string[]) => {
        const { data } = await api.put<TaskType>(`/tasks/${taskId}/block`, { blocked_by_ids: blockedByIds });
        return data;
    },
    unblock: async (taskId: string, blockedByIds: string[]) => {
        const { data } = await api.delete<TaskType>(`/tasks/${taskId}/unblock`, { params: { blocked_by_ids: blockedByIds } });
        return data;
    },
    assign: async (taskId: string, userId: string) => {
        const { data } = await api.post<TaskType>(`/tasks/${taskId}/assign`, { user_id: userId });
        return data;
    },
    unassign: async (taskId: string, userId: string) => {
        const { data } = await api.delete<TaskType>(`/tasks/${taskId}/unassign`, { params: { user_id: userId } });
        return data;
    },
};

export default tasksApi;
