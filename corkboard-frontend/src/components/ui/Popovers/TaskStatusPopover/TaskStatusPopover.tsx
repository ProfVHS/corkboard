import "./TaskStatusPopover.scss";
import classNames from "classnames";
import { upperCase } from "lodash";
import Popover from "@/ui/Popover/Popover.tsx";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useCurrentRelease } from "@/query/useReleases.ts";
import type { TaskStatus } from "@/types/ReleaseBoardTypes.ts";
import { useMoveTask } from "@/query/useTasks.ts";

interface TaskStatusPopoverProps {
    taskId: string;
    taskStatus: string;
}

const statuses = [
    { name: "ADJUSTMENTS", value: "adjustments" },
    { name: "TODO", value: "todo" },
    { name: "IN PROGRESS", value: "in_progress" },
    { name: "REVIEW PENDING", value: "review_pending" },
    { name: "TESTING", value: "testing" },
    { name: "ACCEPTED", value: "accepted" },
];

const TaskStatusPopover = ({ taskId, taskStatus }: TaskStatusPopoverProps) => {
    const workspaceId = useWorkspaceStore((state) => state.workspace?.id);
    const { data: release } = useCurrentRelease(workspaceId);
    const { mutate: moveTask } = useMoveTask();

    const handleUpdateTaskStatus = (value: string) => {
        if (taskStatus === value) return;

        moveTask({ taskId: taskId, payload: { status: value as TaskStatus, release_id: value === "backlog" ? null : release!.id } });
    };

    return (
        <div className="task-status-popover">
            <Popover
                trigger={
                    <div className={classNames(taskStatus)}>
                        <div className="dot"></div>
                        <span>{upperCase(taskStatus)}</span>
                    </div>
                }
            >
                {statuses.map((status) => (
                    <Popover.PopoverItem
                        icon={<div className={classNames("dot", status.value)}></div>}
                        label={status.name}
                        value={status.value}
                        selected={status.value === taskStatus}
                        onSelect={handleUpdateTaskStatus}
                    />
                ))}
            </Popover>
        </div>
    );
};

export default TaskStatusPopover;
