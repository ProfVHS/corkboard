import "./UserNotifications.scss";
import { Button } from "@/ui/Button/Button.tsx";
import { Icon } from "@/ui/Icons/Icon.tsx";
import type { WorkspaceType } from "@/types/WorkspaceType.ts";
import { useMyInvitations, useMyInvitationsCache } from "@/query/useMyInvitations.ts";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/useToast.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useInvitationAccept, useInvitationDecline } from "@/query/useWorkspaces.ts";

interface UserNotificationsProps {
    updateWorkspaces: (workspace: WorkspaceType) => void;
}

export const UserNotifications = ({ updateWorkspaces }: UserNotificationsProps) => {
    const { data: invitations = [] } = useMyInvitations();
    const [showNotifications, setShowNotifications] = useState(false);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const toast = useToast();
    const setWorkspace = useWorkspaceStore((state) => state.setWorkspace);
    const { removeInvitation } = useMyInvitationsCache();
    const { mutate: acceptInvitation } = useInvitationAccept();
    const { mutate: declineInvitation } = useInvitationDecline();

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;

            if (triggerRef.current && !triggerRef.current.contains(target) && menuRef.current && !menuRef.current.contains(target)) {
                setShowNotifications(false);
            }
        };

        if (showNotifications) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showNotifications, setShowNotifications]);

    const handleAcceptInvitation = (workspaceId: string) => {
        acceptInvitation(workspaceId, {
            onSuccess: (response) => {
                removeInvitation(workspaceId);
                toast.success(response.message);
                updateWorkspaces(response.workspace);
                setWorkspace(response.workspace);
            },
        });
    };

    const handleDeclineInvitation = (workspaceId: string, invitationName: string) => {
        declineInvitation(
            { workspaceId, payload: { name: invitationName } },
            {
                onSuccess: (response) => {
                    removeInvitation(workspaceId);
                    toast.success(response.message);
                },
            },
        );
    };

    return (
        <div className="user-notifications">
            {showNotifications && (
                <div className="menu" ref={menuRef}>
                    <div className="header">
                        <Icon icon="bell" />
                        <span>Notifications</span>
                    </div>
                    {invitations.map((invitation, index) => (
                        <div key={index} className="notification">
                            <div className="user-notifications__message">
                                {invitation.invited_by} invited you to {invitation.workspace.name}
                            </div>
                            <div className="user-notifications__buttons">
                                <Button color="outlined" size="small" onClick={() => handleAcceptInvitation(invitation.workspace.id)}>
                                    Accept
                                </Button>
                                <Button
                                    color="outlined"
                                    size="small"
                                    onClick={() => handleDeclineInvitation(invitation.workspace.id, invitation.workspace.name)}
                                >
                                    Decline
                                </Button>
                            </div>
                        </div>
                    ))}

                    {invitations.length === 0 && <div className="notification">You have no notification</div>}
                </div>
            )}

            <Button
                ref={triggerRef}
                className="trigger"
                variant="icon"
                color="outlined"
                size="small"
                icon="bell"
                onClick={() => setShowNotifications((prev) => !prev)}
            >
                {invitations.length > 0 && <div className="dot" />}
            </Button>
        </div>
    );
};
