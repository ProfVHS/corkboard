import "./BlockesModal.scss";
import { Icon } from "@/ui/Icons/Icon.tsx";
import { Button } from "@/ui/Button/Button.tsx";
import { useTaskStore } from "@/store/taskStore.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import type { TaskType } from "@/types/ReleaseBoardTypes.ts";
import { useBlockTask, useUnblockTask } from "@/query/useTasks.ts";

interface BlockedModalProps {
    task: TaskType;
}

const BlockedModal = ({ task }: BlockedModalProps) => {
    const setIsOpen = useTaskStore((state) => state.setIsOpen);
    const setTaskId = useTaskStore((state) => state.setTaskId);
    const setShowBlocked = useTaskStore((state) => state.setShowBlocked);
    const workspace = useWorkspaceStore((state) => state.workspace);
    const { mutate: unblockTask } = useUnblockTask();
    const { mutate: blockTask } = useBlockTask();

    const handleUnblock = (blocker: TaskType) => {
        unblockTask({ taskId: task.id, blockedByIds: [blocker.id] });
    };

    const handleUnblockAll = () => {
        blockTask({ taskId: task.id, blockedByIds: task.blocked_by.flatMap((b) => b.id) });
    };

    return (
        <div className="blocked-overlay">
            <div className="blocked-container">
                <div className="content">
                    <div className="icon-box">
                        <Icon icon="lock" />
                    </div>
                    <div className="title">Blocked by {task.blocked_by?.length == 1 ? "1 task" : `${task.blocked_by?.length} tasks`}</div>
                    <div className="description">
                        This task is waiting on the dependencies below. You can still edit details freely, or remove blockers if they’re no longer needed.
                    </div>
                    <div className="blockers">
                        {task.blocked_by.map((blocker) => (
                            <div className="blocker">
                                {workspace?.code_prefix_enabled && <div className="code-name">{blocker.code_name}</div>}
                                <div className="name">{blocker.name}</div>
                                <div className="icons">
                                    <Button variant="icon" icon="show" onClick={() => setTaskId(blocker.id)} />
                                    <Button variant="icon" icon="unlock" onClick={() => handleUnblock(blocker)} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="footer">
                    <Button className="cancel" onClick={() => setIsOpen(false)}>
                        Cancel
                    </Button>
                    <Button color="secondary" onClick={() => setShowBlocked(false)}>
                        Show
                    </Button>

                    <Button color="primary" onClick={handleUnblockAll}>
                        {task.blocked_by?.length == 1 ? "Unblock" : `Unblock all (${task.blocked_by?.length})`}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default BlockedModal;
