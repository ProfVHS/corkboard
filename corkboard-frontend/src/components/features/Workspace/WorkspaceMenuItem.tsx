import "./WorkspaceMenuItem.scss";
import { useNavigate } from "react-router-dom";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useWorkspaceMenuStore } from "@/store/workspaceMenuStore.ts";
import { useAuth } from "@/context/auth/useAuth.ts";
import type { WorkspaceType } from "@/types/WorkspaceType.ts";
import { WorkspaceAvatar } from "@/ui/WorkspaceAvatar/WorkspaceAvatar.tsx";
import { useUpdateUser } from "@/query/useUsers.ts";

type WorkspaceMenuItemProps = {
    workspace: WorkspaceType;
};

export const WorkspaceMenuItem = ({ workspace }: WorkspaceMenuItemProps) => {
    const setWorkspace = useWorkspaceStore((state) => state.setWorkspace);
    const setMenuOpen = useWorkspaceMenuStore((state) => state.setOpen);
    const navigate = useNavigate();
    const { user } = useAuth();
    const { mutate: updateUser } = useUpdateUser();

    const id = workspace.id;

    const handleSwitchWorkspace = () => {
        if (!user) return;

        localStorage.setItem("workspace_id", id.toString());
        updateUser({ userId: user.id, payload: { last_workspace_id: id } });
        setWorkspace(workspace);
        setMenuOpen(false);
        navigate(`/workspaces/${id}/current_release`);
    };

    return (
        <button key={id} className="workspace-menu__workspace" onClick={handleSwitchWorkspace}>
            <WorkspaceAvatar workspace={workspace} />
            <div className="workspace-menu__workspace-name">{workspace.name}</div>
        </button>
    );
};
