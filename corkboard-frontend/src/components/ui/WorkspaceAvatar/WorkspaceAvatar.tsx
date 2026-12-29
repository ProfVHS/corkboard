import "./WorkspaceAvatar.scss";
import type { WorkspaceType } from "@/types/WorkspaceType.ts";
import classNames from "classnames";
import { reverseColor } from "@/global/utils.ts";
import { useAuth } from "@/context/auth/useAuth.ts";

type WorkspaceAvatarProps = {
    workspace: WorkspaceType;
    onClick?: () => void;
    className?: string;
};
export const WorkspaceAvatar = ({ workspace, onClick, className }: WorkspaceAvatarProps) => {
    const usernameFirstLetter = workspace.name[0].toUpperCase();
    const fontColor = reverseColor(workspace.color);
    const { user } = useAuth();
    const showLogo = workspace.logo_url && !["all", "workspaces"].includes(user!.preferences.hide_avatars);

    return (
        <div
            onClick={onClick}
            className={classNames("workspace-avatar", className, { clickable: onClick })}
            style={{ backgroundColor: showLogo ? "none" : workspace.color, color: fontColor }}
        >
            {showLogo ? <img src={workspace.logo_url!} alt={workspace.name} /> : <span className="letter">{usernameFirstLetter}</span>}
        </div>
    );
};
