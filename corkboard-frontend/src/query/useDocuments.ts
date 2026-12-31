import { useMemo } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import type { DocumentType } from "@/types/DocumentType.ts";
import { documentKeys } from "@/query/queryKeys.ts";
import { STALE_TIME } from "@/global/utils.ts";
import { api } from "@/api";
import { removeBranch } from "@/hooks/documentTree.ts";

export const useDocuments = <T = DocumentType[]>(workspaceId?: string, select?: (d: DocumentType[]) => T) => {
    return useQuery({
        queryKey: documentKeys.list(workspaceId),
        queryFn: async () => {
            const { data } = await api.get<DocumentType[]>(`/documents`, { params: { workspace_id: workspaceId } });
            return data;
        },
        enabled: !!workspaceId,
        staleTime: STALE_TIME,
        select,
    });
};

export const useDocumentsCache = (workspaceId?: string) => {
    const queryClient = useQueryClient();

    return useMemo(() => {
        const key = documentKeys.list(workspaceId);
        const update = (fn: (old: DocumentType[]) => DocumentType[]) => queryClient.setQueryData<DocumentType[]>(key, (old) => (old ? fn(old) : old));

        return {
            setDocuments: (documents: DocumentType[]) => queryClient.setQueryData<DocumentType[]>(key, documents),
            addDocument: (document: DocumentType) =>
                update((old) => (old.some((d) => d.id === document.id) ? old.map((d) => (d.id === document.id ? document : d)) : [...old, document])),
            updateDocument: (documentId: string, changes: Partial<DocumentType>) =>
                update((old) => old.map((d) => (d.id === documentId ? { ...d, ...changes } : d))),
            removeDocument: (documentId: string) => update((old) => removeBranch(old, documentId)),
            refetch: () => queryClient.invalidateQueries({ queryKey: key }),
        };
    }, [queryClient, workspaceId]);
};

export const useCreateDocument = (workspaceId?: string) => {
    const cache = useDocumentsCache(workspaceId);

    return useMutation({
        mutationFn: async (parentId?: string) => {
            const { data } = await api.post<DocumentType>(`/documents`, {
                workspace_id: workspaceId,
                parent_id: parentId,
            });
            return data;
        },
        onSuccess: (response) => cache.addDocument(response),
    });
};

export const useUpdateDocument = (workspaceId?: string) => {
    const cache = useDocumentsCache(workspaceId);

    return useMutation({
        mutationFn: async ({ documentId, payload }: { documentId: string; payload: Partial<DocumentType> }) => {
            const { data } = await api.put<DocumentType>(`/documents/${documentId}`, payload);
            return data;
        },
        onSuccess: (response) => cache.updateDocument(response.id, response),
    });
};

export const useDeleteDocument = (workspaceId?: string) => {
    const cache = useDocumentsCache(workspaceId);

    return useMutation({
        mutationFn: async (documentId: string) => {
            const { data } = await api.delete<DocumentType[]>(`/documents/${documentId}`);
            return data;
        },
        onSuccess: (data) => cache.setDocuments(data),
    });
};

export const useMoveDocument = (workspaceId?: string) => {
    const cache = useDocumentsCache(workspaceId);

    return useMutation({
        mutationFn: async ({ id, targetId, placement }: { id: string; targetId: string; placement: string }) => {
            const { data } = await api.put<DocumentType[]>(`/documents/${id}/move`, { target_id: targetId, placement });
            return data;
        },
        onSuccess: (data) => cache.setDocuments(data),
    });
};
