import { create } from "zustand";
import type { WorkspaceType } from "@/types/WorkspaceType.ts";

interface WorkspaceStore {
    workspace: WorkspaceType | null;
    workspaces: WorkspaceType[];
    activeReleaseId: string | null;
    setWorkspace: (workspace: WorkspaceType) => void;
    setWorkspaces: (workspaces: WorkspaceType[]) => void;
    addWorkspace: (workspace: WorkspaceType) => void;
    updateWorkspace: (updated: WorkspaceType) => void;
    deleteWorkspace: (id: string) => void;
    setActiveReleaseId: (id: string | null) => void;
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
    addWorkspace: (workspace) => {
        set((state) => ({ workspaces: [...state.workspaces, workspace] }));
    },
    updateWorkspace: (updated) =>
        set((state) => ({
            workspaces: state.workspaces.map((w) => (w.id === updated.id ? updated : w)),
            workspace: state.workspace?.id === updated.id ? updated : state.workspace,
        })),
    deleteWorkspace: (id) => {
        const workspaces = get().workspaces.filter((w) => w.id !== id);
        set({ workspaces });

        if (get().workspace?.id !== id) return;

        if (workspaces[0]) {
            get().setWorkspace(workspaces[0]);
        } else {
            set({ workspace: null, activeReleaseId: null });
        }
    },
    setActiveReleaseId: (activeReleaseId) => set({ activeReleaseId }),
    reset: () => set({ workspace: null }),
}));
