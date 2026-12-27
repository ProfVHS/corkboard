import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { WorkspaceInvitationType } from "@/types/WorkspaceType.ts";
import { invitationKeys } from "./queryKeys.ts";
import { STALE_TIME } from "@/global/utils.ts";
import { api } from "@/api";

export const useMyInvitations = () => {
    return useQuery({
        queryKey: invitationKeys.mine(),
        queryFn: async () => {
            const { data } = await api.get<WorkspaceInvitationType[]>(`/workspaces/invitation`);
            return data;
        },
        staleTime: STALE_TIME,
    });
};

export const useMyInvitationsCache = () => {
    const queryClient = useQueryClient();

    return useMemo(
        () => ({
            addInvitation: (invitation: WorkspaceInvitationType) =>
                queryClient.setQueryData<WorkspaceInvitationType[]>(invitationKeys.mine(), (old) =>
                    old && !old.some((i) => i.id === invitation.id) ? [invitation, ...old] : old,
                ),
            removeInvitation: (workspaceId: string) =>
                queryClient.setQueryData<WorkspaceInvitationType[]>(invitationKeys.mine(), (old) => old?.filter((i) => i.workspace.id !== workspaceId)),
            refetch: () => queryClient.invalidateQueries({ queryKey: invitationKeys.mine() }),
        }),
        [queryClient],
    );
};
