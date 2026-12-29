import "./WorkspaceAvatar.scss";
import type { WorkspaceType } from "@/types/WorkspaceType.ts";
import classNames from "classnames";
import { reverseColor } from "@/global/utils.ts";

type WorkspaceAvatarProps = {
    workspace: WorkspaceType;
    onClick?: () => void;
    className?: string;
};
export const WorkspaceAvatar = ({ workspace, onClick, className }: WorkspaceAvatarProps) => {
    const usernameFirstLetter = workspace.name[0].toUpperCase();
    const fontColor = reverseColor(workspace.color);

    return (
        <div
            onClick={onClick}
            className={classNames("workspace-avatar", className, { clickable: onClick })}
            style={{ backgroundColor: workspace.color, color: fontColor }}
        >
            {workspace.logo_url ? <img src={workspace.logo_url} alt={workspace.name} /> : <span className="letter">{usernameFirstLetter}</span>}
        </div>
    );
};
