import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { TagType } from "@/types/TagType.ts";
import { tagKeys } from "@/query/queryKeys.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { STALE_TIME } from "@/global/utils.ts";
import { api } from "@/api";

export const useTags = <T = TagType[]>(workspaceId?: string, select?: (d: TagType[]) => T) => {
    return useQuery({
        queryKey: tagKeys.list(workspaceId),
        queryFn: async () => {
            const { data } = await api.get<TagType[]>(`/tags`, { params: { workspace_id: workspaceId } });
            return data;
        },
        enabled: !!workspaceId,
        staleTime: STALE_TIME,
        select,
    });
};

export const useTagsCache = (workspaceId?: string) => {
    const queryClient = useQueryClient();

    return useMemo(() => {
        const key = tagKeys.list(workspaceId);
        const update = (fn: (old: TagType[]) => TagType[]) => queryClient.setQueryData<TagType[]>(key, (old) => (old ? fn(old) : old));

        return {
            setTags: (tags: TagType[]) => queryClient.setQueryData<TagType[]>(key, tags),
            addTag: (tag: TagType) => update((old) => (old.some((t) => t.id === tag.id) ? old.map((t) => (t.id === tag.id ? tag : t)) : [...old, tag])),
            updateTag: (tagId: string, changes: Partial<TagType>) => update((old) => old.map((t) => (t.id === tagId ? { ...t, ...changes } : t))),
            removeTag: (tagId: string) => update((old) => old.filter((t) => t.id !== tagId)),
            refetch: () => queryClient.invalidateQueries({ queryKey: key }),
        };
    }, [queryClient, workspaceId]);
};

export const useTaskTags = (tagIds: string[]) => {
    const workspaceId = useWorkspaceStore((s) => s.workspace?.id);

    return useTags(
        workspaceId,
        useCallback(
            (all: TagType[]) => {
                const byId = new Map(all.map((t) => [t.id, t]));
                return tagIds.map((id) => byId.get(id)).filter((t): t is TagType => !!t);
            },
            [tagIds],
        ),
    );
};

export const useCreateTag = (workspaceId?: string, onCallback?: (response: TagType) => void) => {
    const cache = useTagsCache(workspaceId);

    return useMutation({
        mutationFn: async (payload: Partial<TagType>) => {
            const { data } = await api.post<TagType>(`/tags`, { ...payload, workspace_id: workspaceId });
            return data;
        },
        onSuccess: (response) => {
            cache.addTag(response);
            onCallback?.(response);
        },
    });
};

export const useUpdateTag = (workspaceId?: string, onCallback?: (response: TagType) => void) => {
    const cache = useTagsCache(workspaceId);

    return useMutation({
        mutationFn: async ({ tagId, payload }: { tagId: string; payload: Partial<TagType> }) => {
            const { data } = await api.put<TagType>(`/tags/${tagId}`, payload);
            return data;
        },
        onSuccess: (response) => {
            cache.updateTag(response.id, response);
            onCallback?.(response);
        },
    });
};

export const useDeleteTag = (workspaceId?: string, onCallback?: () => void) => {
    const cache = useTagsCache(workspaceId);

    return useMutation({
        mutationFn: async (tagId: string) => {
            const { data } = await api.delete(`/tags/${tagId}`);
            return data;
        },
        onSuccess: (_, tagId) => {
            cache.removeTag(tagId);
            onCallback?.();
        },
    });
};

export const useAssignTag = (onCallback?: (response: TagType) => void) =>
    useMutation({
        mutationFn: async ({ taskId, tagId }: { taskId: string; tagId: string }) => {
            const { data } = await api.post<TagType>(`/tasks/${taskId}/tags/${tagId}/assign`);
            return data;
        },
        onSuccess: (response) => {
            onCallback?.(response);
        },
    });

export const useUnassignTag = (onCallback?: (response: TagType) => void) =>
    useMutation({
        mutationFn: async ({ taskId, tagId }: { taskId: string; tagId: string }) => {
            const { data } = await api.delete<TagType>(`/tasks/${taskId}/tags/${tagId}/unassign`);
            return data;
        },
        onSuccess: (response) => {
            onCallback?.(response);
        },
    });
