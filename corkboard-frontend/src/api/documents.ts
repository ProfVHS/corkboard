import { api } from "@/api";
import type { DocumentType } from "@/types/DocumentType.ts";

const documentsApi = {
    getAll: async (workspaceId: string) => {
        const { data } = await api.get<DocumentType[]>(`/documents`, { params: { workspace_id: workspaceId } });
        return data;
    },
    get: async (taskId: string) => {
        const { data } = await api.get<DocumentType>(`/documents`, { params: { task_id: taskId } });
        return data;
    },
    create: async (workspaceId: string) => {
        const { data } = await api.post<DocumentType>(`/documents`, { workspace_id: workspaceId });
        return data;
    },
    update: async (documentId: string, payload: Partial<DocumentType>) => {
        const { data } = await api.put<DocumentType>(`/documents/${documentId}`, payload);
        return data;
    },
    delete: async (documentId: string) => {
        const { data } = await api.delete<DocumentType>(`/documents/${documentId}`);
        return data;
    },
};

export default documentsApi;
