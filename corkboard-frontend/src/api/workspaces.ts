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
    getAll: (onSuccess: (response: WorkspaceType[]) => void, onError?: (error: unknown) => void) => {
        api.get(`/workspaces`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    create: (data: Partial<WorkspaceType>, onSuccess: (response: WorkspaceType) => void, onError?: (error: unknown) => void) => {
        api.post(`/workspaces`, data)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    get: (workspaceId: string, onSuccess: (response: WorkspaceType) => void, onError?: (error: unknown) => void) => {
        api.get(`/workspaces/${workspaceId}`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    update: (
        workspaceId: string,
        data: Partial<WorkspaceType> & { remove_logo?: boolean },
        onSuccess: (response: WorkspaceType) => void,
        onError?: (error: unknown) => void,
    ) => {
        api.put(`/workspaces/${workspaceId}`, data)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    delete: (workspaceId: string, onSuccess: (response: MessageResponse) => void, onError?: (error: unknown) => void) => {
        api.delete(`/workspaces/${workspaceId}`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    getCollaborators: async (workspaceId: string) => {
        const { data } = await api.get<CollaboratorsResponse>(`/workspaces/${workspaceId}/collaborators`);
        return data;
    },
    inviteUser: (workspaceId: string, data: { username: string }, onSuccess: (response: InviteUserResponse) => void, onError?: (error: unknown) => void) => {
        api.post(`/workspaces/${workspaceId}/invite_user`, data)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    getInvitation: async () => {
        const { data } = await api.get<WorkspaceInvitationType[]>(`/workspaces/invitation`);
        return data;
    },
    getBacklog: async (workspaceId: string) => {
        const { data } = await api.get<TaskType[]>(`/workspaces/${workspaceId}/backlog`);
        return data;
    },
    acceptInvitation: (workspaceId: string, onSuccess: (response: AcceptUserInvitationResponse) => void, onError?: (error: unknown) => void) => {
        api.post(`/workspaces/${workspaceId}/accept_invitation`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    declineInvitation: (workspaceId: string, data: { name: string }, onSuccess: (response: MessageResponse) => void, onError?: (error: unknown) => void) => {
        api.delete(`/workspaces/${workspaceId}/decline_invitation`, { data })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    cancelInvitation: (
        workspaceId: string,
        data: { invited_user_id: string },
        onSuccess: (response: MessageResponse) => void,
        onError?: (error: unknown) => void,
    ) => {
        api.delete(`/workspaces/${workspaceId}/cancel_invitation`, { data })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    deleteUser: (
        workspaceId: string,
        data: { user_id: string; username: string },
        onSuccess: (response: MessageResponse) => void,
        onError?: (error: unknown) => void,
    ) => {
        api.delete(`/workspaces/${workspaceId}/delete_user`, { data })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    leave: (workspaceId: string, onSuccess: (response: LeaveWorkspaceResponse) => void, onError?: (error: unknown) => void) => {
        api.delete(`/workspaces/${workspaceId}/leave`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    getCurrentRelease: (workspaceId: string, onSuccess: (response: ReleaseType | null) => void, onError?: (error: unknown) => void) => {
        api.get(`/workspaces/${workspaceId}/current_release`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    completeRelease: (
        workspaceId: string,
        tasks_action: NotAcceptedTasksAction,
        onSuccess: (response: ReleaseType[]) => void,
        onError?: (error: unknown) => void,
    ) => {
        api.post(`/workspaces/${workspaceId}/complete_release`, { tasks_action })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
};

export default workspacesApi;
