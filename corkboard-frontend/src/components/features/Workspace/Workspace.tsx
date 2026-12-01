import "./Workspace.scss";
import { forwardRef } from "react";
import { useWorkspaceMenuStore } from "@/store/workspaceMenuStore.ts";
import { Icon } from "@/ui/Icons/Icon.tsx";
import classNames from "classnames";

type WorkspaceProps = {
    name: string;
};

export const Workspace = forwardRef<HTMLDivElement, WorkspaceProps>(({ name }, ref) => {
    const isMenuOpen = useWorkspaceMenuStore((state) => state.isOpen);
    const setMenuOpen = useWorkspaceMenuStore((state) => state.setOpen);

    return (
        <div ref={ref} className="workspace-current" onClick={() => setMenuOpen(!isMenuOpen)}>
            <div className="workspace-current__logo">{name[0].toUpperCase()}</div>
            <span className="workspace-current__name">{name}</span>
            <Icon icon="caretDouble" className={classNames({ flip: isMenuOpen })} />
        </div>
    );
});
