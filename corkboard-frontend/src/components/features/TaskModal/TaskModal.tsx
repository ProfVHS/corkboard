import "./TaskModal.scss";
import Modal from "@/ui/Modal/Modal.tsx";
import { useTaskStore } from "@/store/taskStore.ts";
import { TaskEditorContent } from "./TaskEditorContent.tsx";
import type { TaskType } from "@/types/ReleaseBoardTypes.ts";
import BlockedModal from "@/features/TaskModal/BlockedModal.tsx";

interface TaskModalProps {
    task: TaskType;
}

const TaskModal = ({ task }: TaskModalProps) => {
    const setIsOpen = useTaskStore((state) => state.setIsOpen);
    const showBlocked = useTaskStore((state) => state.showBlocked);

    return (
        <Modal className="task-modal" onClose={() => setIsOpen(false)}>
            <Modal.Body>
                <TaskEditorContent key={task.id} task={task} />

                {showBlocked && <BlockedModal task={task} />}
            </Modal.Body>
        </Modal>
    );
};

export default TaskModal;
