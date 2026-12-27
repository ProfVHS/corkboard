import { useMemo } from "react";
import { queryOptions, useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import type { TaskType } from "@/types/ReleaseBoardTypes.ts";
import { taskKeys } from "@/query/queryKeys.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useCurrentRelease } from "@/query/useReleases.ts";
import type { TaskStateResponse } from "@/types/ResponsesType.ts";
import { BOARD_COLUMNS, STALE_TIME } from "@/global/utils.ts";
import { api } from "@/api";
import type { DocumentType } from "@/types/DocumentType.ts";

type QueryOpts = { refetchOnMount?: boolean | "always"; staleTime?: number };

const bySort = (a: TaskType, b: TaskType) => a.position - b.position;

const selectColumns = (tasks: TaskType[]) => BOARD_COLUMNS.map((id) => ({ id, tasks: tasks.filter((t) => t.status === id).sort(bySort) }));
const selectSorted = (tasks: TaskType[]) => [...tasks].sort(bySort);

const boardQuery = (releaseId?: string) =>
    queryOptions({
        queryKey: taskKeys.board(releaseId),
        queryFn: async () => {
            const { data } = await api.get<TaskType[]>(`/tasks`, { params: { release_id: releaseId } });
            return data;
        },
        enabled: !!releaseId,
        staleTime: STALE_TIME,
    });

const backlogQuery = (workspaceId?: string) =>
    queryOptions({
        queryKey: taskKeys.backlog(workspaceId),
        queryFn: async () => {
            const { data } = await api.get<TaskType[]>(`/workspaces/${workspaceId}/backlog`);
            return data;
        },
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

export const useTaskCache = () => {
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
};

export const useRefreshTasks = (workspaceId?: string) => {
    const queryClient = useQueryClient();
    return useMemo(
        () => () => {
            queryClient.invalidateQueries({ queryKey: ["releases"] });
            queryClient.invalidateQueries({ queryKey: taskKeys.backlog(workspaceId) });
        },
        [queryClient, workspaceId],
    );
};

const useBoardAndBacklog = () => {
    const workspaceId = useWorkspaceStore((s) => s.workspace?.id);
    const { data: currentRelease } = useCurrentRelease(workspaceId);
    return { workspaceId, releaseId: currentRelease?.id };
};

export const useTask = (taskId: string) => {
    const { workspaceId, releaseId } = useBoardAndBacklog();

    return useQueries({
        queries: [boardQuery(releaseId), backlogQuery(workspaceId)],
        combine: (results) => ({
            task: results[0].data?.find((t) => t.id === taskId) ?? results[1].data?.find((t) => t.id === taskId),
            isLoading: results.some((r) => r.isLoading),
        }),
    });
};

export const useAllTasks = () => {
    const { workspaceId, releaseId } = useBoardAndBacklog();

    return useQueries({
        queries: [boardQuery(releaseId), backlogQuery(workspaceId)],
        combine: (results) => {
            const map = new Map<string, TaskType>();
            for (const r of results) r.data?.forEach((t) => map.set(t.id, t)); // deduplikacja po id
            return { tasks: [...map.values()], isLoading: results.some((r) => r.isLoading) };
        },
    });
};

export const useTaskDocument = (taskId?: string) =>
    useQuery({
        queryKey: taskKeys.document(taskId),
        queryFn: async () => {
            const { data } = await api.get<DocumentType>(`/tasks/${taskId}/document`);
            return data;
        },
        enabled: !!taskId,
    });

export const useCreateTask = () => {
    const cache = useTaskCache();

    return useMutation({
        mutationFn: async (payload: Partial<TaskType>) => {
            const { data } = await api.post<TaskType>(`/tasks`, payload);
            return data;
        },
        onSuccess: (task) => cache.addTask(task),
    });
};

export const useUpdateTask = () => {
    const cache = useTaskCache();

    return useMutation({
        mutationFn: async ({ taskId, payload }: { taskId: string; payload: Partial<TaskType & { user_id: string | null }> }) => {
            const { data } = await api.put<TaskType>(`/tasks/${taskId}`, payload);
            return data;
        },
        onSuccess: (task) => cache.updateTask(task.id, task),
    });
};

export const useBlockTask = () => {
    const cache = useTaskCache();

    return useMutation({
        mutationFn: async ({ taskId, blockedByIds }: { taskId: string; blockedByIds: string[] }) => {
            const { data } = await api.put<TaskType>(`/tasks/${taskId}/block`, { blocked_by_ids: blockedByIds });
            return data;
        },
        onSuccess: (task) => cache.updateTask(task.id, task),
    });
};

export const useUnblockTask = () => {
    const cache = useTaskCache();

    return useMutation({
        mutationFn: async ({ taskId, blockedByIds }: { taskId: string; blockedByIds: string[] }) => {
            const { data } = await api.delete<TaskType>(`/tasks/${taskId}/unblock`, { params: { blocked_by_ids: blockedByIds } });
            return data;
        },
        onSuccess: (task) => cache.updateTask(task.id, task),
    });
};

export const useAssignUser = () => {
    const cache = useTaskCache();

    return useMutation({
        mutationFn: async ({ taskId, userId }: { taskId: string; userId: string }) => {
            const { data } = await api.post<TaskType>(`/tasks/${taskId}/assign`, { user_id: userId });
            return data;
        },
        onSuccess: (task) => cache.updateTask(task.id, task),
    });
};

export const useUnassignUser = () => {
    const cache = useTaskCache();

    return useMutation({
        mutationFn: async ({ taskId, userId }: { taskId: string; userId: string }) => {
            const { data } = await api.delete<TaskType>(`/tasks/${taskId}/unassign`, { params: { user_id: userId } });
            return data;
        },
        onSuccess: (task) => cache.updateTask(task.id, task),
    });
};

const useApplyTaskState = () => {
    const cache = useTaskCache();

    return (response: TaskStateResponse) => {
        if (response.board_tasks) cache.setBoardTasks(response.board_tasks, response.release_id);
        if (response.backlog_tasks) cache.setBacklogTasks(response.backlog_tasks);
    };
};

export const useDeleteTask = () => {
    const applyState = useApplyTaskState();

    return useMutation({
        mutationFn: async (taskId: string) => {
            const { data } = await api.delete<TaskStateResponse>(`/tasks/${taskId}`);
            return data;
        },
        onSuccess: applyState,
    });
};

export const useMoveTask = () => {
    const applyState = useApplyTaskState();

    return useMutation({
        mutationFn: async ({ taskId, payload }: { taskId: string; payload: Partial<TaskType> }) => {
            const { data } = await api.put<TaskStateResponse>(`/tasks/${taskId}/move`, payload);
            return data;
        },
        onSuccess: applyState,
    });
};

export const useMoveTaskToNextRelease = () => {
    const applyState = useApplyTaskState();

    return useMutation({
        mutationFn: async ({ taskId, openReleaseId }: { taskId: string; openReleaseId: string }) => {
            const { data } = await api.put<TaskStateResponse>(`/tasks/${taskId}/move_to_next_release`, { open_release_id: openReleaseId });
            return data;
        },
        onSuccess: applyState,
    });
};

export const useSetReview = () => {
    const cache = useTaskCache();

    return useMutation({
        mutationFn: async (taskId: string) => {
            const { data } = await api.post<TaskType>(`/tasks/${taskId}/set_review`);
            return data;
        },
        onSuccess: (response) => cache.updateTask(response.id, response),
    });
};

export const useRemoveReview = () => {
    const cache = useTaskCache();

    return useMutation({
        mutationFn: async (taskId: string) => {
            const { data } = await api.delete<TaskType>(`/tasks/${taskId}/remove_review`);
            return data;
        },
        onSuccess: (response) => cache.updateTask(response.id, response),
    });
};
