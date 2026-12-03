import "./Release.scss";
import { ClassNames } from "@/global/utils.ts";
import { Progress } from "@/ui/ProgressBar/Progress.tsx";
import type { ReleaseType } from "@/types/ReleaseType.ts";
import { useCallback, useEffect, useRef, useState } from "react";
import { draggable } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { ContextMenu, type ContextMenuItem } from "@/ui/ContextMenu/ContextMenu.tsx";
import { useNavigate } from "react-router-dom";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";

type ReleasesListItemProps = {
    release: ReleaseType;
    onDeleteClick: () => void;
    onEditClick: () => void;
    isNotDraggable?: boolean;
    readOnly?: boolean;
};

export const Release = ({ release, onDeleteClick, onEditClick, isNotDraggable, readOnly }: ReleasesListItemProps) => {
    const [isDragging, setIsDragging] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const releaseId = release.id;
    const navigate = useNavigate();
    const workspaceId = useWorkspaceStore((state) => state.workspace?.id);

    useEffect(() => {
        if (!ref.current || isNotDraggable || readOnly) return;

        return draggable({
            element: ref.current,
            getInitialData: () => ({ type: "release", releaseId }),
            onDragStart: () => setIsDragging(true),
            onDrop: () => setIsDragging(false),
        });
    }, [releaseId, isNotDraggable, readOnly]);

    const contextMenuOptions = useCallback(
        (): ContextMenuItem[] => [
            {
                type: "button",
                label: "Rename",
                icon: "edit",
                onClick: () => onEditClick(),
            },
            {
                type: "hr",
            },
            {
                type: "button",
                label: "Delete",
                color: "red",
                icon: "trash",
                onClick: () => onDeleteClick(),
            },
        ],
        [onEditClick, onDeleteClick],
    );

    const content = (
        <div
            className={ClassNames("release", {
                ghost: isDragging,
                "not-draggable": isNotDraggable || readOnly,
                "read-only": readOnly,
            })}
            ref={isNotDraggable || readOnly ? null : ref}
            onClick={() => navigate(`/workspaces/${workspaceId}/backlog/${releaseId}`)}
        >
            <div className="name">
                <div className="number">{release.position + 1}</div>
                {release.name}
                <div
                    className={ClassNames("badge", {
                        current: release.current,
                        next: release.next,
                    })}
                >
                    {release.current && "Current"}
                    {release.next && "Next"}
                </div>
            </div>

            <Progress className="progress" maxValue={release.progress?.tasks} value={release.progress?.accepted_tasks} />
        </div>
    );

    return readOnly ? content : <ContextMenu items={contextMenuOptions()}>{content}</ContextMenu>;
};
