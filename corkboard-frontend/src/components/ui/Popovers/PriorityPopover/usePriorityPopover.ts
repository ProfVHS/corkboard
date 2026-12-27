import { useUpdateTask } from "@/query/useTasks.ts";

interface usePriorityPopoverProps {
    taskId: string;
    taskPriority: string | null;
}

const usePriorityPopover = ({ taskId, taskPriority }: usePriorityPopoverProps) => {
    const { mutate: updateTask } = useUpdateTask();

    const handleUpdateTaskStatus = (priority: string) => {
        updateTask({ taskId: taskId, payload: { priority: taskPriority === priority ? null : priority } });
    };

    return { handleUpdateTaskStatus };
};

export default usePriorityPopover;
