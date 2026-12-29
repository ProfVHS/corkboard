import "./UserProfile.scss";
import SettingsSection from "@/features/Settings/SettingsSection.tsx";
import { useAuth } from "@/context/auth/useAuth.ts";
import Loading from "@/ui/Loading/Loading.tsx";
import Switch from "@/ui/Switch/Switch.tsx";
import { Button } from "@/ui/Button/Button.tsx";
import ConfirmationModal from "@/ui/Modals/ConfirmationModal.tsx";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/useToast.ts";
import { useState } from "react";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { LabeledInput } from "@/ui/LabeledInput/LabeledInput.tsx";
import type { TaskDisplayType } from "@/types/TaskDisplayType.ts";
import Tooltip from "@/ui/Tooltip/Tooltip.tsx";
import { Icon } from "@/ui/Icons/Icon.tsx";
import { CropImageModal } from "@/features/CropModal/CropModal.tsx";
import { api } from "@/api/api.ts";
import { AvatarUpload } from "@/features/AvatarUpload/AvatarUpload.tsx";
import { UserAvatar } from "@/ui/UserAvatar/UserAvatar.tsx";
import { useLogout } from "@/query/useSession.ts";
import { useDeleteUser, useUpdatePreferences, useUpdateUser } from "@/query/useUsers.ts";
import { Select } from "@/ui/Select/Select.tsx";
import type { HideAvatars } from "@/context/auth/types.ts";
import { HIDE_OPTIONS } from "@/global/utils.ts";

const UserProfile = () => {
    const { user, loading, setUser } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();
    const [showDeleteModal, setSHowDeleteModal] = useState<boolean>(false);
    const [showLogoutModal, setSHowLogoutModal] = useState<boolean>(false);
    const resetWorkspaceStore = useWorkspaceStore((state) => state.reset);
    const [username, setUsername] = useState<string>(user ? user.username : "");
    const [avatar, setAvatar] = useState<string | null>(null);
    const { mutate: logout } = useLogout();
    const { mutate: updateUser } = useUpdateUser();
    const { mutate: updatePreferences } = useUpdatePreferences();
    const { mutate: deleteUser } = useDeleteUser();

    const handleChangeUsername = (value: string) => {
        if (!user || user.username === value) return;

        updateUser({ userId: user.id, payload: { username: value } });
    };

    const handleChangeTaskDisplay = (value: TaskDisplayType) => {
        updatePreferences({ task_display: value });
    };

    const handleChangeShowBoardTags = (value: boolean) => {
        updatePreferences({ show_board_tags: value });
    };

    const handleChangeSpellcheck = (value: boolean) => {
        updatePreferences({ spellcheck: value });
    };

    const handleChangeHideElements = (value: string | null) => {
        updatePreferences({ hide_avatars: (value ?? "none") as HideAvatars });
    };

    const handleLogout = () => {
        logout(undefined, {
            onSuccess: (response) => {
                localStorage.setItem("token", "");
                navigate("/");
                resetWorkspaceStore();
                toast.success(response.message);
            },
        });
    };

    const handleDelete = () => {
        if (!user) return;

        deleteUser(user.id, {
            onSuccess: (response) => {
                localStorage.setItem("token", "");
                navigate("/");
                resetWorkspaceStore();
                toast.success(response.message);
            },
        });
    };

    if (loading) return <Loading />;

    const handleAvatarSave = (value: Blob) => {
        if (!user) return Promise.reject();

        const formData = new FormData();

        formData.append("avatar", value, "avatar.jpg");

        return api
            .put(`users/${user.id}`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            .then((response) => {
                setUser(response.data);
            })
            .catch((error) => {
                toast.error("Failed to upload avatar");
                throw error;
            });
    };

    const handleAvatarClear = () => {
        if (!user) return;

        updateUser({ userId: user.id, payload: { remove_avatar: true } });
    };

    const handleAvatarColorChange = (color: string) => {
        if (!user || user.color === color) return;

        updateUser({ userId: user.id, payload: { color: color } });
    };

    return (
        <div className="user-profile">
            {avatar && <CropImageModal imagePath={avatar} onConfirm={handleAvatarSave} onClose={() => setAvatar(null)} />}
            <span className="title">My settings</span>
            <SettingsSection>
                <SettingsSection.Info title="Profile" description="Your personal information and account security settings" />
                <SettingsSection.Content className="profile">
                    {user && (
                        <AvatarUpload
                            preview={<UserAvatar user={user} />}
                            hasImage={!!user.avatar_url}
                            color={user.color}
                            onSave={handleAvatarSave}
                            onClear={handleAvatarClear}
                            onColorChange={handleAvatarColorChange}
                        />
                    )}
                    <LabeledInput
                        label="Full Name"
                        value={username}
                        autoFocus={false}
                        onChange={(e) => setUsername(e.target.value)}
                        onBlur={(e) => handleChangeUsername(e.target.value)}
                    />
                </SettingsSection.Content>
            </SettingsSection>

            <SettingsSection>
                <SettingsSection.Info title="Preferences" description="Choose how task details should open — as a modal window or a side panel" />
                <SettingsSection.Content className="task-display">
                    <label className="radio-option">
                        <input
                            type="radio"
                            name="taskDisplay"
                            value="modal"
                            checked={user?.preferences.task_display === "modal"}
                            onChange={() => handleChangeTaskDisplay("modal")}
                        />
                        <span className="icon icon-modal">
                            <span className="shape" />
                        </span>
                        <span className="label">Modal</span>
                    </label>
                    <label className="radio-option">
                        <input
                            type="radio"
                            name="taskDisplay"
                            value="sidebar"
                            checked={user?.preferences.task_display === "sidebar"}
                            onChange={() => handleChangeTaskDisplay("sidebar")}
                        />
                        <span className="icon icon-sidebar">
                            <span className="shape" />
                        </span>
                        <span className="label">Panel</span>
                    </label>
                </SettingsSection.Content>

                <SettingsSection.Info
                    description={
                        <>
                            Show tags on board?
                            <Tooltip text="Show tags on board cards. They're always visible in task details">
                                <span className="info-icon">
                                    <Icon icon="info" />
                                </span>
                            </Tooltip>
                        </>
                    }
                />
                <SettingsSection.Content>
                    <Switch defaultChecked={user?.preferences.show_board_tags} onChange={handleChangeShowBoardTags} />
                </SettingsSection.Content>
                <SettingsSection.Info description="Enable documents and inputs spellcheck" />
                <SettingsSection.Content>
                    <Switch defaultChecked={user?.preferences.spellcheck} onChange={handleChangeSpellcheck} />
                </SettingsSection.Content>

                <SettingsSection.Info description="Choose which avatars to hide" />
                <SettingsSection.Content className="hide-avatars">
                    <Select options={HIDE_OPTIONS} value={user?.preferences.hide_avatars ?? "none"} onChange={handleChangeHideElements} clearable={false} />
                </SettingsSection.Content>
            </SettingsSection>

            <SettingsSection>
                <SettingsSection.Info title="Danger zone" description="Proceed with caution" />
                <SettingsSection.Content>
                    <Button color="secondary" onClick={() => setSHowLogoutModal(true)}>
                        Log out
                    </Button>
                    <Button color="red" onClick={() => setSHowDeleteModal(true)}>
                        Delete account
                    </Button>
                    {showDeleteModal && (
                        <ConfirmationModal
                            title="Delete account?"
                            message={
                                <span>
                                    Your account will be <b>permanently deleted</b>, along with your workspaces and all the releases, tasks, and documents in
                                    them. This cannot be undone.
                                </span>
                            }
                            onDelete={handleDelete}
                            onClose={() => setSHowDeleteModal(false)}
                        />
                    )}
                    {showLogoutModal && (
                        <ConfirmationModal
                            title="Log out?"
                            message={<span>Are you sure you want to log out of your account? You will need to sign in again to access your workspace.</span>}
                            onDelete={handleLogout}
                            onClose={() => setSHowLogoutModal(false)}
                        />
                    )}
                </SettingsSection.Content>
            </SettingsSection>
        </div>
    );
};

export default UserProfile;
