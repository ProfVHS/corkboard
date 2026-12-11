import tasksApi from "@/api/tasks.ts";
import { useTaskCache } from "@/query/useTasks.ts";

interface usePriorityPopoverProps {
    taskId: string;
    taskPriority: string | null;
}

const usePriorityPopover = ({ taskId, taskPriority }: usePriorityPopoverProps) => {
    const { updateTask } = useTaskCache();

    const handleUpdateTaskStatus = (priority: string) => {
        tasksApi.update(taskId, { priority: taskPriority === priority ? null : priority }, (response) => {
            updateTask(taskId, response);
        });
    };

    return { handleUpdateTaskStatus };
};

export default usePriorityPopover;
