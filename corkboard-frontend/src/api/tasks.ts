import { api } from "@/api";
import type { TaskType } from "@/types/ReleaseBoardTypes.ts";
import type { DocumentType } from "@/types/DocumentType.ts";

type TaskStateResponse = {
    board_tasks: TaskType[];
    backlog_tasks: TaskType[];
};

const tasksApi = {
    getAll: (onSuccess: (response: TaskType[]) => void, onError?: (error: unknown) => void) => {
        api.get(`/tasks`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    create: (data: Partial<TaskType>, onSuccess: (response: TaskType) => void, onError?: (error: unknown) => void) => {
        api.post(`/tasks`, data)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    update: (
        taskId: string,
        data: Partial<TaskType & { user_id: string | null }>,
        onSuccess: (response: TaskType) => void,
        onError?: (error: unknown) => void,
    ) => {
        api.put(`/tasks/${taskId}`, data)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    delete: (taskId: string, onSuccess: (response: TaskStateResponse) => void, onError?: (error: unknown) => void) => {
        api.delete(`/tasks/${taskId}`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    move: (taskId: string, data: Partial<TaskType>, onSuccess: (response: TaskStateResponse) => void, onError?: (error: unknown) => void) => {
        api.put(`/tasks/${taskId}/move`, data)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    moveToNextRelease: (taskId: string, open_release_id: string, onSuccess: (response: TaskStateResponse) => void, onError?: (error: unknown) => void) => {
        api.put(`/tasks/${taskId}/move_to_next_release`, { open_release_id })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    getDocument: (taskId: string, onSuccess: (response: DocumentType) => void, onError?: (error: unknown) => void) => {
        api.get(`/tasks/${taskId}/document`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    block: (taskId: string, blocked_by_ids: string[], onSuccess: (response: TaskType) => void, onError?: (error: unknown) => void) => {
        api.put(`/tasks/${taskId}/block`, { blocked_by_ids })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    unblock: (taskId: string, blocked_by_ids: string[], onSuccess: (response: TaskType) => void, onError?: (error: unknown) => void) => {
        api.delete(`/tasks/${taskId}/unblock`, { params: { blocked_by_ids } })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    assign: (taskId: string, user_id: string, onSuccess: (response: TaskType) => void, onError?: (error: unknown) => void) => {
        api.post(`/tasks/${taskId}/assign`, { user_id })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    unassign: (taskId: string, user_id: string, onSuccess: (response: TaskType) => void, onError?: (error: unknown) => void) => {
        api.delete(`/tasks/${taskId}/unassign`, { params: { user_id } })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
};

export default tasksApi;
