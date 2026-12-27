import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ReleaseType } from "@/types/ReleaseType.ts";
import { api } from "@/api";
import type { NotAcceptedTasksAction } from "@/pages/CurrentReleasePage/CompleteReleaseModal.tsx";
import type { WorkspaceType } from "@/types/WorkspaceType.ts";
import type { AcceptUserInvitationResponse, InviteUserResponse, LeaveWorkspaceResponse, MessageResponse } from "@/types/ResponsesType.ts";
import { useNavigate } from "react-router-dom";

const useRemoveWorkspaceAndRedirect = () => {
    const deleteWorkspace = useWorkspaceStore((s) => s.deleteWorkspace);
    const navigate = useNavigate();

    return (workspaceId: string) => {
        deleteWorkspace(workspaceId);

        const next = useWorkspaceStore.getState().workspace;
        navigate(next ? `/workspaces/${next.id}/current_release` : "/");
    };
};

export const useCreateWorkspace = () => {
    const addWorkspace = useWorkspaceStore((state) => state.addWorkspace);
    const setWorkspace = useWorkspaceStore((s) => s.setWorkspace);

    return useMutation({
        mutationFn: async (payload: Partial<WorkspaceType>) => {
            const { data } = await api.post<WorkspaceType>(`/workspaces`, payload);
            return data;
        },
        onSuccess: (workspace) => {
            addWorkspace(workspace);
            setWorkspace(workspace);
        },
    });
};

export const useFetchWorkspaces = () => {
    const setWorkspaces = useWorkspaceStore((state) => state.setWorkspaces);
    const setWorkspace = useWorkspaceStore((state) => state.setWorkspace);

    return useMutation({
        mutationFn: async () => {
            const { data } = await api.get<WorkspaceType[]>(`/workspaces`);
            return data;
        },
        onSuccess: (workspaces) => {
            setWorkspaces(workspaces);

            const storageId = localStorage.getItem("workspace_id");
            const selected = workspaces.find((w) => w.id.toString() === storageId) ?? workspaces[0];

            if (selected) setWorkspace(selected);
        },
    });
};

export const useCompleteRelease = () => {
    const setActiveReleaseId = useWorkspaceStore((state) => state.setActiveReleaseId);
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ workspaceId, tasksAction }: { workspaceId: string; tasksAction: NotAcceptedTasksAction }) => {
            const { data } = await api.post<ReleaseType[]>(`/workspaces/${workspaceId}/complete_release`, { tasks_action: tasksAction });
            return data;
        },
        onSuccess: () => {
            setActiveReleaseId(null);
            queryClient.invalidateQueries({ queryKey: ["tasks"] });
        },
    });
};

export const useUserWorkspaceDelete = () => {
    return useMutation({
        mutationFn: async ({ workspaceId, payload }: { workspaceId: string; payload: { user_id: string; username: string } }) => {
            const { data } = await api.delete<MessageResponse>(`/workspaces/${workspaceId}/delete_user`, { data: payload });
            return data;
        },
    });
};

export const useWorkspaceDelete = () => {
    const removeAndRedirect = useRemoveWorkspaceAndRedirect();

    return useMutation({
        mutationFn: async (workspaceId: string) => {
            const { data } = await api.delete<MessageResponse>(`/workspaces/${workspaceId}`);
            return data;
        },
        onSuccess: (_, workspaceId) => {
            removeAndRedirect(workspaceId);
        },
    });
};

export const useWorkspaceUpdate = () => {
    const updateWorkspace = useWorkspaceStore((state) => state.updateWorkspace);

    return useMutation({
        mutationFn: async ({ workspaceId, payload }: { workspaceId: string; payload: Partial<WorkspaceType> & { remove_logo?: boolean } }) => {
            const { data } = await api.put<WorkspaceType>(`/workspaces/${workspaceId}`, payload);
            return data;
        },
        onSuccess: (response) => {
            updateWorkspace(response);
        },
    });
};

export const useUserWorkspaceInvite = () => {
    return useMutation({
        mutationFn: async ({ workspaceId, payload }: { workspaceId: string; payload: { username: string } }) => {
            const { data } = await api.post<InviteUserResponse>(`/workspaces/${workspaceId}/invite_user`, payload);
            return data;
        },
    });
};

export const useInvitationAccept = () => {
    return useMutation({
        mutationFn: async (workspaceId: string) => {
            const { data } = await api.post<AcceptUserInvitationResponse>(`/workspaces/${workspaceId}/accept_invitation`);
            return data;
        },
    });
};

export const useInvitationDecline = () => {
    return useMutation({
        mutationFn: async ({ workspaceId, payload }: { workspaceId: string; payload: { name: string } }) => {
            const { data } = await api.delete<MessageResponse>(`/workspaces/${workspaceId}/decline_invitation`, { data: payload });
            return data;
        },
    });
};

export const useInvitationCancel = () => {
    return useMutation({
        mutationFn: async ({ workspaceId, payload }: { workspaceId: string; payload: { invited_user_id: string } }) => {
            const { data } = await api.delete<MessageResponse>(`/workspaces/${workspaceId}/cancel_invitation`, { data: payload });
            return data;
        },
    });
};

export const useWorkspaceLeave = () => {
    const removeAndRedirect = useRemoveWorkspaceAndRedirect();

    return useMutation({
        mutationFn: async (workspaceId: string) => {
            const { data } = await api.delete<LeaveWorkspaceResponse>(`/workspaces/${workspaceId}/leave`);
            return data;
        },
        onSuccess: (_, workspaceId) => {
            removeAndRedirect(workspaceId);
        },
    });
};
