import { create } from "zustand";
import type { WorkspaceType } from "@/types/WorkspaceType.ts";

interface WorkspaceStore {
    workspace: WorkspaceType | null;
    setWorkspace: (workspace: WorkspaceType) => void;
    activeReleaseId: string | null;
    setActiveReleaseId: (id: string | null) => void;
    reset: () => void;
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
    workspace: null,
    activeReleaseId: null,
    setWorkspace: (workspace) => set({ workspace }),
    setActiveReleaseId: (activeReleaseId) => set({ activeReleaseId }),
    reset: () => set({ workspace: null }),
}));
