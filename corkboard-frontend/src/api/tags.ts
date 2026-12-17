import { api } from "@/api";
import type { TagType } from "@/types/TagType.ts";

const tagsApi = {
    getAll: async (workspaceId: string) => {
        const { data } = await api.get<TagType[]>(`/tags`, { params: { workspace_id: workspaceId } });
        return data;
    },
    create: async (payload: Partial<TagType> & { workspace_id: string }) => {
        const { data } = await api.post<TagType>(`/tags`, payload);
        return data;
    },
    update: async (tagId: string, payload: Partial<TagType>) => {
        const { data } = await api.put<TagType>(`/tags/${tagId}`, payload);
        return data;
    },
    delete: async (tagId: string) => {
        await api.delete(`/tags/${tagId}`);
    },
    assign: async (taskId: string, tagId: string) => {
        const { data } = await api.post<TagType>(`/tasks/${taskId}/tags/${tagId}/assign`);
        return data;
    },
    unassign: async (taskId: string, tagId: string) => {
        const { data } = await api.delete<TagType>(`/tasks/${taskId}/tags/${tagId}/unassign`);
        return data;
    },
};
export default tagsApi;
