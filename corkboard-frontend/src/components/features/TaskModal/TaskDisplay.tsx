import { useTaskStore } from "@/store/taskStore.ts";
import TaskSidebar from "./TaskSidebar.tsx";
import TaskModal from "./TaskModal.tsx";
import { useAuth } from "@/context/auth/useAuth.ts";
import { useTask } from "@/query/useTasks.ts";
import { useEffect } from "react";

const TaskDisplay = () => {
    const isOpen = useTaskStore((state) => state.isOpen);
    const taskId = useTaskStore((state) => state.taskId);
    const setShowBlocked = useTaskStore((state) => state.setShowBlocked);
    const { task } = useTask(taskId!);
    const { user } = useAuth();

    useEffect(() => {
        if (!task) return;

        const blockedBy = task.blocked_by ?? [];
        const value = blockedBy.length > 0;

        setShowBlocked(value);
    }, [setShowBlocked, task, task?.blocked_by, isOpen]);

    if (!isOpen || !taskId || !user || !task) return null;

    return <div className="task-display">{user.preferences.task_display === "sidebar" ? <TaskSidebar task={task} /> : <TaskModal task={task} />}</div>;
};

export default TaskDisplay;
