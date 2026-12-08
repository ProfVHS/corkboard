import "./UserPopover.scss";
import { Button } from "@/ui/Button/Button.tsx";
import { UserAvatar } from "@/ui/UserAvatar/UserAvatar.tsx";
import type { User } from "@/context/auth/types.ts";
import Popover from "@/ui/Popover/Popover.tsx";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useCollaborators } from "@/query/useCollaborators.ts";
import { api } from "@/api";

interface UserSelectProps {
    taskId: string;
    taskUsers: User[];
    variant?: string;
}

const UserPopover = ({ taskId, taskUsers, variant = "task" }: UserSelectProps) => {
    const workspace = useWorkspaceStore((state) => state.workspace);
    const { data: users = [] } = useCollaborators(workspace?.id);
    const assignedIds = new Set(taskUsers.map((u) => u.id));

    const handleAssignUserToTask = (user: User) => {
        api.post(`/tasks/${taskId}/assign`, { user_id: user.id }).then((response) => {
            console.log(response.data);
        });
    };

    const handleUnassignUserFromTask = (user: User) => {
        api.delete(`/tasks/${taskId}/unassign`, { data: { user_id: user.id } }).then((response) => {
            console.log(response.data);
        });
    };

    const handleToggleUser = (user: User) => {
        if (assignedIds.has(user.id)) {
            handleUnassignUserFromTask(user);
        } else {
            handleAssignUserToTask(user);
        }
    };

    return (
        <div className="user-popover" onClick={(e) => e.stopPropagation()}>
            <Popover
                trigger={
                    <div className="users">
                        {taskUsers.length > 0 ? (
                            <>
                                {variant === "modal" ? (
                                    taskUsers.map((user) => <UserAvatar key={user.id} user={user} />)
                                ) : (
                                    <>
                                        <UserAvatar user={taskUsers[0]} />
                                        {taskUsers.length > 1 && <div className="more">+{taskUsers.length - 1}</div>}
                                    </>
                                )}
                            </>
                        ) : (
                            <>{variant === "modal" ? <span>Empty</span> : <Button color="outlined" size="small" variant="icon" icon="circleUser" />}</>
                        )}
                    </div>
                }
            >
                {users.length > 0 ? (
                    users.map((user) => (
                        <Popover.PopoverItem
                            key={user.id}
                            icon={<UserAvatar user={user} />}
                            label={user.username}
                            value={user}
                            selected={taskUsers.some((u) => u.id === user.id)}
                            onSelect={handleToggleUser}
                            closeOnSelect={false}
                        />
                    ))
                ) : (
                    <>No users found</>
                )}
            </Popover>
        </div>
    );
};

export default UserPopover;
