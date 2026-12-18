import { useMemo } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import type { DocumentType } from "@/types/DocumentType.ts";
import { documentKeys } from "@/query/queryKeys.ts";
import documentsApi from "@/api/documents.ts";
import { STALE_TIME } from "@/global/utils.ts";

export const useDocuments = <T = DocumentType[]>(workspaceId?: string, select?: (d: DocumentType[]) => T) => {
    return useQuery({
        queryKey: documentKeys.list(workspaceId),
        queryFn: () => documentsApi.getAll(workspaceId!),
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
            removeDocument: (documentId: string) => update((old) => old.filter((d) => d.id !== documentId)),
            refetch: () => queryClient.invalidateQueries({ queryKey: key }),
        };
    }, [queryClient, workspaceId]);
};

export const useCreateDocument = (workspaceId?: string) => {
    const cache = useDocumentsCache(workspaceId);

    return useMutation({
        mutationFn: () => documentsApi.create(workspaceId!),
        onSuccess: (document) => cache.addDocument(document),
    });
};

export const useUpdateDocument = (workspaceId?: string) => {
    const cache = useDocumentsCache(workspaceId);

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<DocumentType> }) => documentsApi.update(id, data),
        onSuccess: (document) => cache.updateDocument(document.id, document),
    });
};

export const useDeleteDocument = (workspaceId?: string) => {
    const cache = useDocumentsCache(workspaceId);

    return useMutation({
        mutationFn: (documentId: string) => documentsApi.delete(documentId),
        onSuccess: (_, documentId) => cache.removeDocument(documentId),
    });
};
