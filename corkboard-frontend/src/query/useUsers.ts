import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useCollaboratorsCache } from "@/query/useCollaborators.ts";
import { userKeys } from "@/query/queryKeys.ts";
import { STALE_TIME } from "@/global/utils.ts";
import usersApi from "@/api/users.ts";
import type { UserPreferences } from "@/context/auth/types.ts";

export const useUsers = () =>
    useQuery({
        queryKey: userKeys.list(),
        queryFn: usersApi.getAll,
        staleTime: STALE_TIME,
    });

export const useUser = (userId?: string) =>
    useQuery({
        queryKey: userKeys.detail(userId),
        queryFn: () => usersApi.get(userId!),
        enabled: !!userId,
        staleTime: STALE_TIME,
    });

export const useMe = (enabled = true) =>
    useQuery({
        queryKey: userKeys.me(),
        queryFn: usersApi.me,
        enabled,
        staleTime: STALE_TIME,
    });

type UpdateUserData = Parameters<typeof usersApi.update>[1];

export const useUpdateUser = () => {
    const queryClient = useQueryClient();
    const workspaceId = useWorkspaceStore((s) => s.workspace?.id);
    const collaborators = useCollaboratorsCache(workspaceId);

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateUserData }) => usersApi.update(id, data),
        onSuccess: (user, { id }) => {
            queryClient.setQueryData(userKeys.detail(id), user);
            queryClient.invalidateQueries({ queryKey: userKeys.me() });
            collaborators.updateCollaborator(id, user);
        },
    });
};

export const useUpdatePreferences = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: Partial<UserPreferences>) => usersApi.updatePreferences(data),
        onSuccess: (user) => {
            queryClient.setQueryData(userKeys.detail(user.id), user);
            queryClient.invalidateQueries({ queryKey: userKeys.me() });
        },
    });
};

export const useDeleteUser = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (userId: string) => usersApi.delete(userId),
        onSuccess: (_, userId) => {
            queryClient.removeQueries({ queryKey: userKeys.detail(userId) });
            queryClient.invalidateQueries({ queryKey: userKeys.list() });
        },
    });
};
