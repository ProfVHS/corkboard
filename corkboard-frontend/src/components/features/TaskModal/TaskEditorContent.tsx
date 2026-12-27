import classNames from "classnames";
import "./TaskEditorContent.scss";
import { useAuth } from "@/context/auth/useAuth.ts";
import { CollaborativeEditor } from "../CollaborativeEditor/CollaborativeEditor.tsx";
import Loading from "@/ui/Loading/Loading.tsx";
import TaskProperties from "../TaskProperties/TaskProperties.tsx";
import { useState } from "react";
import type { TaskType } from "@/types/ReleaseBoardTypes.ts";
import { useTaskDocument, useUpdateTask } from "@/query/useTasks.ts";
import { useTaskStore } from "@/store/taskStore.ts";
import BlockedModal from "@/features/TaskModal/BlockedModal.tsx";

interface TaskEditorContentProps {
    task: TaskType;
    className?: string;
}

export const TaskEditorContent = ({ task, className }: TaskEditorContentProps) => {
    const { user, token } = useAuth();
    const [isDocumentReady, setIsDocumentReady] = useState(false);
    const [draftName, setDraftName] = useState<string | null>(null);
    const taskName = draftName ?? task?.name ?? "";
    const { mutate: updateTask } = useUpdateTask();
    const { data: taskDocument } = useTaskDocument(task.id);
    const documentId = taskDocument?.id;
    const showBlocked = useTaskStore((state) => state.showBlocked);

    const handleNameBlur = (value: string) => {
        const trimmed = value.trim();

        if (!trimmed || !task || task.name === trimmed) return;

        if (task && task.name !== trimmed) {
            updateTask({ taskId: task.id, payload: { name: trimmed } });
        }
    };

    if (!task) return null;

    if (!(user && token && documentId)) {
        return <Loading />;
    }

    return (
        <>
            {!isDocumentReady && <Loading />}

            <div className={classNames("task-editor", className, { hidden: !isDocumentReady })}>
                <textarea
                    className="name"
                    value={taskName}
                    spellCheck={user.preferences.spellcheck}
                    onFocus={() => setDraftName(task.name)}
                    onChange={(e) => setDraftName(e.target.value)}
                    onBlur={(e) => {
                        handleNameBlur(e.target.value);
                        setDraftName(null);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            e.currentTarget.blur();
                        }
                    }}
                />

                <TaskProperties task={task} />

                <CollaborativeEditor documentId={documentId} user={user} authToken={token} onReadyChange={setIsDocumentReady} />
            </div>

            {showBlocked && <BlockedModal task={task} />}
        </>
    );
};
