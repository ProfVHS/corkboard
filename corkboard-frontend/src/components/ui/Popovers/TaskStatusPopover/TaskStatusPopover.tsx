import "./TaskStatusPopover.scss";
import classNames from "classnames";
import { upperCase } from "lodash";
import Popover from "@/ui/Popover/Popover.tsx";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useCurrentRelease } from "@/query/useReleases.ts";
import tasksApi from "@/api/tasks.ts";
import type { TaskStatus } from "@/types/ReleaseBoardTypes.ts";
import { useTaskCache } from "@/query/useTasks.ts";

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
    const { setBoardTasks, setBacklogTasks } = useTaskCache();

    const handleUpdateTaskStatus = (value: string) => {
        if (taskStatus === value) return;

        tasksApi.move(taskId, { status: value as TaskStatus, release_id: value === "backlog" ? null : release!.id }, (response) => {
            if (response.board_tasks) setBoardTasks(response.board_tasks, response.release_id);
            if (response.backlog_tasks) setBacklogTasks(response.backlog_tasks);
        });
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
