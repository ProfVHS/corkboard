import "./WorkspaceMenuItem.scss";
import { useNavigate } from "react-router-dom";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useWorkspaceMenuStore } from "@/store/workspaceMenuStore.ts";
import type { User } from "@/context/auth/types.ts";
import usersApi from "@/api/users.ts";
import { useAuth } from "@/context/auth/useAuth.ts";

type WorkspaceMenuItemProps = {
    id: string;
    name: string;
    owner: User;
    number_of_members: number;
    code_prefix: string;
    code_prefix_enabled: boolean;
};

export const WorkspaceMenuItem = ({ id, name, owner, number_of_members, code_prefix, code_prefix_enabled }: WorkspaceMenuItemProps) => {
    const setWorkspace = useWorkspaceStore((state) => state.setWorkspace);
    const setMenuOpen = useWorkspaceMenuStore((state) => state.setOpen);
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleSwitchWorkspace = () => {
        if (!user) return;

        localStorage.setItem("workspace_id", id);
        usersApi.update(user.id, { last_workspace_id: id }, () => {});
        setWorkspace({ id, name, logo: "", owner, number_of_members, code_prefix, code_prefix_enabled });
        setMenuOpen(false);
        navigate(`/workspaces/${id}/current_release`);
    };

    return (
        <button key={id} className="workspace-menu__workspace" onClick={handleSwitchWorkspace}>
            <div className="workspace-menu__workspace-logo">{name[0].toUpperCase()}</div>
            <div className="workspace-menu__workspace-name">{name}</div>
        </button>
    );
};
