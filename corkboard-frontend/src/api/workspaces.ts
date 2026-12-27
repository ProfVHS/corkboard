import { api } from "@/api";
import type { WorkspaceInvitationType, WorkspaceType } from "@/types/WorkspaceType.ts";
import type { ReleaseType } from "@/types/ReleaseType.ts";
import type { NotAcceptedTasksAction } from "@/pages/CurrentReleasePage/CompleteReleaseModal.tsx";
import type { TaskType } from "@/types/ReleaseBoardTypes.ts";
import type {
    AcceptUserInvitationResponse,
    MessageResponse,
    CollaboratorsResponse,
    InviteUserResponse,
    LeaveWorkspaceResponse,
} from "@/types/ResponsesType.ts";

const workspacesApi = {
    getAll: async () => {
        const { data } = await api.get<WorkspaceType[]>(`/workspaces`);
        return data;
    },
    get: async (workspaceId: string) => {
        const { data } = await api.get<WorkspaceType>(`/workspaces/${workspaceId}`);
        return data;
    },
    create: async (payload: Partial<WorkspaceType>) => {
        const { data } = await api.post<WorkspaceType>(`/workspaces`, payload);
        return data;
    },
    update: async (workspaceId: string, payload: Partial<WorkspaceType> & { remove_logo?: boolean }) => {
        const { data } = await api.put<WorkspaceType>(`/workspaces/${workspaceId}`, payload);
        return data;
    },
    delete: async (workspaceId: string) => {
        const { data } = await api.delete<MessageResponse>(`/workspaces/${workspaceId}`);
        return data;
    },
    getCollaborators: async (workspaceId: string) => {
        const { data } = await api.get<CollaboratorsResponse>(`/workspaces/${workspaceId}/collaborators`);
        return data;
    },
    inviteUser: async (workspaceId: string, payload: { username: string }) => {
        const { data } = await api.post<InviteUserResponse>(`/workspaces/${workspaceId}/invite_user`, payload);
        return data;
    },
    getInvitation: async () => {
        const { data } = await api.get<WorkspaceInvitationType[]>(`/workspaces/invitation`);
        return data;
    },
    getBacklog: async (workspaceId: string) => {
        const { data } = await api.get<TaskType[]>(`/workspaces/${workspaceId}/backlog`);
        return data;
    },
    acceptInvitation: async (workspaceId: string) => {
        const { data } = await api.post<AcceptUserInvitationResponse>(`/workspaces/${workspaceId}/accept_invitation`);
        return data;
    },
    declineInvitation: async (workspaceId: string, payload: { name: string }) => {
        const { data } = await api.delete<MessageResponse>(`/workspaces/${workspaceId}/decline_invitation`, { data: payload });
        return data;
    },
    cancelInvitation: async (workspaceId: string, payload: { invited_user_id: string }) => {
        const { data } = await api.delete<MessageResponse>(`/workspaces/${workspaceId}/cancel_invitation`, { data: payload });
        return data;
    },
    deleteUser: async (workspaceId: string, payload: { user_id: string; username: string }) => {
        const { data } = await api.delete<MessageResponse>(`/workspaces/${workspaceId}/delete_user`, { data: payload });
        return data;
    },
    leave: async (workspaceId: string) => {
        const { data } = await api.delete<LeaveWorkspaceResponse>(`/workspaces/${workspaceId}/leave`);
        return data;
    },
    getCurrentRelease: async (workspaceId: string) => {
        const { data } = await api.get<ReleaseType | null>(`/workspaces/${workspaceId}/current_release`);
        return data;
    },
    completeRelease: async (workspaceId: string, tasksAction: NotAcceptedTasksAction) => {
        const { data } = await api.post<ReleaseType[]>(`/workspaces/${workspaceId}/complete_release`, { tasks_action: tasksAction });
        return data;
    },
};

export default workspacesApi;
