import { useMemo } from "react";
import { queryOptions, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import type { TaskStatus, TaskType } from "@/types/ReleaseBoardTypes.ts";
import { taskKeys } from "@/query/queryKeys.ts";
import { api } from "@/api";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useCurrentRelease } from "@/query/useReleases.ts";

type QueryOpts = { refetchOnMount?: boolean | "always"; staleTime?: number };

const STALE_TIME = 5 * 60 * 1000;
const COLUMN_ORDER: TaskStatus[] = ["adjustments", "todo", "in_progress", "review_pending", "testing", "accepted"];
const bySort = (a: TaskType, b: TaskType) => a.position - b.position;

const selectColumns = (tasks: TaskType[]) => COLUMN_ORDER.map((id) => ({ id, tasks: tasks.filter((t) => t.status === id).sort(bySort) }));
const selectSorted = (tasks: TaskType[]) => [...tasks].sort(bySort);

const boardQuery = (releaseId?: string) =>
    queryOptions({
        queryKey: taskKeys.board(releaseId),
        queryFn: async () => (await api.get<TaskType[]>(`/tasks`, { params: { release_id: releaseId } })).data,
        enabled: !!releaseId,
        staleTime: STALE_TIME,
    });

const backlogQuery = (workspaceId?: string) =>
    queryOptions({
        queryKey: taskKeys.backlog(workspaceId),
        queryFn: async () => (await api.get<TaskType[]>(`/workspaces/${workspaceId}/backlog`)).data,
        enabled: !!workspaceId,
        staleTime: STALE_TIME,
    });

export const useBoardColumns = (releaseId?: string, opts?: QueryOpts) =>
    useQuery({
        ...boardQuery(releaseId),
        staleTime: opts?.staleTime ?? STALE_TIME,
        refetchOnMount: opts?.refetchOnMount ?? true,
        select: selectColumns,
    });

export const useBoardTask = (releaseId: string | undefined, taskId: string) =>
    useQuery({ ...boardQuery(releaseId), select: (d) => d.find((t) => t.id === taskId) });

export const useBacklogTasks = (workspaceId?: string, opts?: QueryOpts) =>
    useQuery({
        ...backlogQuery(workspaceId),
        staleTime: opts?.staleTime ?? STALE_TIME,
        refetchOnMount: opts?.refetchOnMount ?? true,
        select: selectSorted,
    });

export const useBacklogTask = (workspaceId: string | undefined, taskId: string) =>
    useQuery({ ...backlogQuery(workspaceId), select: (d) => d.find((t) => t.id === taskId) });

export function useTaskCache() {
    const queryClient = useQueryClient();
    const workspaceId = useWorkspaceStore((s) => s.workspace?.id);
    const { data: currentRelease } = useCurrentRelease(workspaceId);
    const releaseId = currentRelease?.id;

    return useMemo(() => {
        const keyFor = (rid?: string | null) => (rid ? taskKeys.board(rid) : taskKeys.backlog(workspaceId));

        const read = (key: readonly unknown[]) => queryClient.getQueryData<TaskType[]>(key);
        const write = (key: readonly unknown[], fn: (old: TaskType[]) => TaskType[]) =>
            queryClient.setQueryData<TaskType[]>(key, (old) => (old ? fn(old) : old));

        const upsert = (old: TaskType[], task: TaskType) =>
            old.some((t) => t.id === task.id) ? old.map((t) => (t.id === task.id ? task : t)) : [...old, task];

        const find = (taskId: string) => {
            for (const key of [taskKeys.board(releaseId), taskKeys.backlog(workspaceId)]) {
                const task = read(key)?.find((t) => t.id === taskId);
                if (task) return { key, task };
            }
            return null;
        };

        return {
            addTask: (task: TaskType) => write(keyFor(task.release_id), (old) => upsert(old, task)),

            updateTask: (taskId: string, changes: Partial<TaskType>) => {
                const found = find(taskId);
                if (!found) return;

                const next = { ...found.task, ...changes };
                const sameList = (found.task.release_id ?? null) === (next.release_id ?? null);

                if (sameList) {
                    write(found.key, (old) => old.map((t) => (t.id === taskId ? next : t)));
                } else {
                    // przeniesienie backlog <-> board
                    write(found.key, (old) => old.filter((t) => t.id !== taskId));
                    write(keyFor(next.release_id), (old) => upsert(old, next));
                }
            },

            removeTask: (taskId: string) => {
                const found = find(taskId);
                if (found) write(found.key, (old) => old.filter((t) => t.id !== taskId));
            },

            setBoardTasks: (tasks: TaskType[], rid: string | undefined = releaseId) => queryClient.setQueryData<TaskType[]>(taskKeys.board(rid), tasks),

            setBacklogTasks: (tasks: TaskType[]) => queryClient.setQueryData<TaskType[]>(taskKeys.backlog(workspaceId), tasks),

            refetch: () => {
                queryClient.invalidateQueries({ queryKey: taskKeys.board(releaseId) });
                queryClient.invalidateQueries({ queryKey: taskKeys.backlog(workspaceId) });
            },
        };
    }, [queryClient, workspaceId, releaseId]);
}

export function useRefreshTasks(workspaceId?: string) {
    const queryClient = useQueryClient();
    return useMemo(
        () => () => {
            queryClient.invalidateQueries({ queryKey: ["releases"] });
            queryClient.invalidateQueries({ queryKey: taskKeys.backlog(workspaceId) });
        },
        [queryClient, workspaceId],
    );
}

function useBoardAndBacklog() {
    const workspaceId = useWorkspaceStore((s) => s.workspace?.id);
    const { data: currentRelease } = useCurrentRelease(workspaceId);
    return { workspaceId, releaseId: currentRelease?.id };
}

export function useTask(taskId: string) {
    const { workspaceId, releaseId } = useBoardAndBacklog();

    return useQueries({
        queries: [boardQuery(releaseId), backlogQuery(workspaceId)],
        combine: (results) => ({
            task: results[0].data?.find((t) => t.id === taskId) ?? results[1].data?.find((t) => t.id === taskId),
            isLoading: results.some((r) => r.isLoading),
        }),
    });
}

export function useAllTasks() {
    const { workspaceId, releaseId } = useBoardAndBacklog();

    return useQueries({
        queries: [boardQuery(releaseId), backlogQuery(workspaceId)],
        combine: (results) => {
            const map = new Map<string, TaskType>();
            for (const r of results) r.data?.forEach((t) => map.set(t.id, t)); // deduplikacja po id
            return { tasks: [...map.values()], isLoading: results.some((r) => r.isLoading) };
        },
    });
}
