import { api } from "@/api";
import type { WorkspaceInvitationType, WorkspaceType } from "@/types/WorkspaceType.ts";
import type { ReleaseType } from "@/types/ReleaseType.ts";
import type { NotAcceptedTasksAction } from "@/pages/CurrentReleasePage/CompleteReleaseModal.tsx";
import type { User } from "@/context/auth/types.ts";
import type { TaskType } from "@/types/ReleaseBoardTypes.ts";

type DeleteResponse = {
    message: string;
};

type CollaboratorsResponse = {
    collaborators: User[];
    invited_users: User[];
};

type InviteUserResponse = {
    message: string;
    status: string;
    user: User;
};

type LeaveWorkspaceResponse = {
    message: string;
    workspace: WorkspaceType;
};

type DeleteUserResponse = {
    message: string;
};

type CancelUserInvitationResponse = {
    message: string;
};

type DeclineUserInvitationResponse = {
    message: string;
};

type AcceptUserInvitationResponse = {
    message: string;
    workspace: WorkspaceType;
};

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
    update: (workspaceId: string, data: Partial<WorkspaceType>, onSuccess: (response: WorkspaceType) => void, onError?: (error: unknown) => void) => {
        api.put(`/workspaces/${workspaceId}`, data)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    delete: (workspaceId: string, onSuccess: (response: DeleteResponse) => void, onError?: (error: unknown) => void) => {
        api.delete(`/workspaces/${workspaceId}`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    getCollaborators: (workspaceId: string, onSuccess: (response: CollaboratorsResponse) => void, onError?: (error: unknown) => void) => {
        api.get(`/workspaces/${workspaceId}/collaborators`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    inviteUser: (workspaceId: string, data: { username: string }, onSuccess: (response: InviteUserResponse) => void, onError?: (error: unknown) => void) => {
        api.post(`/workspaces/${workspaceId}/invite_user`, data)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    getInvitation: (onSuccess: (response: WorkspaceInvitationType[]) => void, onError?: (error: unknown) => void) => {
        api.get(`/workspaces/invitation`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    getBacklog: (workspaceId: string, onSuccess: (response: TaskType[]) => void, onError?: (error: unknown) => void) => {
        api.get(`/workspaces/${workspaceId}/backlog`, { data: { workspace_id: workspaceId } })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    acceptInvitation: (workspaceId: string, onSuccess: (response: AcceptUserInvitationResponse) => void, onError?: (error: unknown) => void) => {
        api.post(`/workspaces/${workspaceId}/accept_invitation`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    declineInvitation: (
        workspaceId: string,
        data: { name: string },
        onSuccess: (response: DeclineUserInvitationResponse) => void,
        onError?: (error: unknown) => void,
    ) => {
        api.delete(`/workspaces/${workspaceId}/decline_invitation`, { data })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    cancelInvitation: (
        workspaceId: string,
        data: { invited_user_id: string },
        onSuccess: (response: CancelUserInvitationResponse) => void,
        onError?: (error: unknown) => void,
    ) => {
        api.delete(`/workspaces/${workspaceId}/cancel_invitation`, { data })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    deleteUser: (
        workspaceId: string,
        data: { user_id: string; username: string },
        onSuccess: (response: DeleteUserResponse) => void,
        onError?: (error: unknown) => void,
    ) => {
        api.delete(`/workspaces/${workspaceId}/delete_user`, { data })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    leaveWorkspace: (workspaceId: string, onSuccess: (response: LeaveWorkspaceResponse) => void, onError?: (error: unknown) => void) => {
        api.delete(`/workspaces/${workspaceId}/leave_workspace`)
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
