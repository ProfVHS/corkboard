import { api } from "@/api";
import type { ReleaseType } from "@/types/ReleaseType.ts";
import type { BoardResponse } from "@/types/ResponsesType.ts";

const releasesApi = {
    getAll: async (workspaceId: string) => {
        const { data } = await api.get<ReleaseType[]>(`/releases`, { params: { workspace_id: workspaceId } });
        return data;
    },
    create: async (payload: Partial<ReleaseType> & { workspace_id: string }) => {
        const { data } = await api.post<ReleaseType>(`/releases`, payload);
        return data;
    },
    update: async (releaseId: string, payload: Partial<ReleaseType>) => {
        const { data } = await api.put<ReleaseType>(`/releases/${releaseId}`, payload);
        return data;
    },
    delete: async (releaseId: string) => {
        const { data } = await api.delete<ReleaseType[]>(`/releases/${releaseId}`);
        return data;
    },
    getBoard: async (releaseId: string) => {
        const { data } = await api.get<BoardResponse[]>(`/releases/${releaseId}/board`);
        return data;
    },
    move: async (releaseId: string, payload: Partial<ReleaseType> & { workspace_id: string }) => {
        const { data } = await api.put<ReleaseType[]>(`/releases/${releaseId}/move`, payload);
        return data;
    },
};

export default releasesApi;
