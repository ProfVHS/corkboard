import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReleaseType } from "@/types/ReleaseType.ts";
import { releaseKeys } from "./queryKeys.ts";
import { STALE_TIME } from "@/global/utils.ts";
import { api } from "@/api";

const selectAll = (d: ReleaseType[]) => d;
const selectCurrent = (d: ReleaseType[]) => d.find((r) => r.current) ?? null;
const selectNext = (d: ReleaseType[]) => d.find((r) => r.next) ?? null;
const selectQueued = (d: ReleaseType[]) => d.filter((r) => r.status === "QUEUED");
const selectNotQueued = (d: ReleaseType[]) => d.filter((r) => r.status === "NOT_QUEUED");
const selectCompleted = (d: ReleaseType[]) => d.filter((r) => r.status === "COMPLETED");

const useReleasesQuery = <T>(workspaceId: string | undefined, select: (d: ReleaseType[]) => T) => {
    return useQuery({
        queryKey: releaseKeys.list(workspaceId),
        queryFn: async () => {
            const { data } = await api.get<ReleaseType[]>(`/releases`, { params: { workspace_id: workspaceId } });
            return data;
        },
        enabled: !!workspaceId,
        staleTime: STALE_TIME,
        select,
    });
};

export const useReleases = (workspaceId?: string) => useReleasesQuery(workspaceId, selectAll);
export const useCurrentRelease = (workspaceId?: string) => useReleasesQuery(workspaceId, selectCurrent);
export const useNextRelease = (workspaceId?: string) => useReleasesQuery(workspaceId, selectNext);
export const useQueuedReleases = (workspaceId?: string) => useReleasesQuery(workspaceId, selectQueued);
export const useNotQueuedReleases = (workspaceId?: string) => useReleasesQuery(workspaceId, selectNotQueued);
export const useCompletedReleases = (workspaceId?: string) => useReleasesQuery(workspaceId, selectCompleted);

export const useReleasesCache = (workspaceId?: string) => {
    const queryClient = useQueryClient();

    return useMemo(() => {
        const key = releaseKeys.list(workspaceId);
        const update = (fn: (old: ReleaseType[]) => ReleaseType[]) => queryClient.setQueryData<ReleaseType[]>(key, (old) => (old ? fn(old) : old));

        return {
            setReleases: (releases: ReleaseType[]) => queryClient.setQueryData<ReleaseType[]>(key, releases),

            addRelease: (release: ReleaseType) =>
                update((old) => (old.some((r) => r.id === release.id) ? old.map((r) => (r.id === release.id ? release : r)) : [...old, release])),

            updateRelease: (release: ReleaseType) => update((old) => old.map((r) => (r.id === release.id ? release : r))),

            refetch: () => queryClient.invalidateQueries({ queryKey: key }),
        };
    }, [queryClient, workspaceId]);
};

export const useCreateRelease = (workspaceId?: string) => {
    const cache = useReleasesCache(workspaceId);

    return useMutation({
        mutationFn: async (payload: Partial<ReleaseType> & { workspace_id: string }) => {
            const { data } = await api.post<ReleaseType>(`/releases`, payload);
            return data;
        },
        onSuccess: (release) => cache.addRelease(release),
    });
};

export const useUpdateRelease = (workspaceId?: string) => {
    const cache = useReleasesCache(workspaceId);

    return useMutation({
        mutationFn: async ({ releaseId, payload }: { releaseId: string; payload: Partial<ReleaseType> }) => {
            const { data } = await api.put<ReleaseType>(`/releases/${releaseId}`, payload);
            return data;
        },
        onSuccess: (release) => cache.updateRelease(release),
    });
};

export const useDeleteRelease = (workspaceId?: string) => {
    const cache = useReleasesCache(workspaceId);

    return useMutation({
        mutationFn: async (releaseId: string) => {
            const { data } = await api.delete<ReleaseType[]>(`/releases/${releaseId}`);
            return data;
        },
        onSuccess: (releases) => cache.setReleases(releases),
    });
};

export const useMoveRelease = (workspaceId?: string) => {
    const cache = useReleasesCache(workspaceId);

    return useMutation({
        mutationFn: async ({ releaseId, payload }: { releaseId: string; payload: Partial<ReleaseType> & { workspace_id: string } }) => {
            const { data } = await api.put<ReleaseType[]>(`/releases/${releaseId}/move`, payload);
            return data;
        },
        onSuccess: (releases) => cache.setReleases(releases),
    });
};
