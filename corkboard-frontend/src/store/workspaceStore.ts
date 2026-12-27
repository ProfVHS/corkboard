import { create } from "zustand";
import type { WorkspaceType } from "@/types/WorkspaceType.ts";
import workspacesApi from "@/api/workspaces.ts";
import type { NotAcceptedTasksAction } from "@/pages/CurrentReleasePage/CompleteReleaseModal.tsx";

interface WorkspaceStore {
    workspace: WorkspaceType | null;
    workspaces: WorkspaceType[];
    setWorkspace: (workspace: WorkspaceType) => void;
    setWorkspaces: (workspaces: WorkspaceType[]) => void;
    activeReleaseId: string | null;
    setActiveReleaseId: (id: string | null) => void;
    fetchWorkspaces: () => Promise<void>;
    createWorkspace: (payload: Partial<WorkspaceType>, onSuccess?: (workspace: WorkspaceType) => void) => Promise<void>;
    completeRelease: (workspaceId: string, tasksAction: NotAcceptedTasksAction, onSuccess?: () => void) => Promise<void>;
    reset: () => void;
}

export const useWorkspaceStore = create<WorkspaceStore>((set, get) => ({
    workspace: null,
    workspaces: [],
    activeReleaseId: null,
    setWorkspace: (workspace) => {
        localStorage.setItem("workspace_id", workspace.id.toString());
        set({ workspace, activeReleaseId: null });
    },
    setWorkspaces: (workspaces) => set({ workspaces }),
    setActiveReleaseId: (activeReleaseId) => set({ activeReleaseId }),
    fetchWorkspaces: async () => {
        try {
            const workspaces = await workspacesApi.getAll();
            set({ workspaces });

            const storageId = localStorage.getItem("workspace_id");
            const selected = workspaces.find((w) => w.id.toString() === storageId) ?? workspaces[0];

            if (selected) get().setWorkspace(selected);
        } catch {
            // error
        }
    },
    createWorkspace: async (payload, onSuccess) => {
        try {
            const workspace = await workspacesApi.create(payload);
            set((state) => ({
                workspaces: [...state.workspaces, workspace],
                workspace,
                activeReleaseId: null,
            }));
            onSuccess?.(workspace);
        } catch {
            // error
        }
    },
    completeRelease: async (workspaceId, tasksAction, onSuccess) => {
        try {
            await workspacesApi.completeRelease(workspaceId, tasksAction);
            set({ activeReleaseId: null });
            onSuccess?.();
        } catch {
            // error
        }
    },
    reset: () => set({ workspace: null }),
}));
