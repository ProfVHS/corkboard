import type { User, UserSettings } from "@/context/auth/types.ts";
import type { TaskStatus, TaskType } from "@/types/ReleaseBoardTypes.ts";
import type { WorkspaceType } from "@/types/WorkspaceType.ts";
import type { ReleaseType } from "@/types/ReleaseType.ts";

// ---------- Commons ----------

export type MessageResponse = {
    message: string;
};

// ---------- Releases ----------

export type BoardResponse = {
    id: TaskStatus;
    tasks: TaskType[];
};

// ---------- Session ----------

export type LoginResponse = {
    message: string;
    token: string;
    user: UserSettings;
    workspace_id: string;
};

export type SignupResponse = {
    message: string;
    token: string;
};

// ---------- Tasks ----------

export type TaskStateResponse = {
    board_tasks: TaskType[];
    backlog_tasks: TaskType[];
    release_id: string;
};

// ---------- Users ----------

export type MeResponse = {
    user: UserSettings;
    workspace: WorkspaceType;
    release: ReleaseType | null;
    next_release: ReleaseType | null;
};

// ---------- Workspaces ----------

export type CollaboratorsResponse = {
    collaborators: User[];
    invited_users: User[];
};

export type InviteUserResponse = {
    message: string;
    status: string;
    user: User;
};

export type LeaveWorkspaceResponse = {
    message: string;
    workspace: WorkspaceType;
};

export type AcceptUserInvitationResponse = {
    message: string;
    workspace: WorkspaceType;
};
