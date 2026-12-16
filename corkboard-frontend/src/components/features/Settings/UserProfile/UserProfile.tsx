import "./UserProfile.scss";
import SettingsSection from "@/features/Settings/SettingsSection.tsx";
import { useAuth } from "@/context/auth/useAuth.ts";
import Loading from "@/ui/Loading/Loading.tsx";
import Switch from "@/ui/Switch/Switch.tsx";
import usersApi from "@/api/users.ts";
import sessionApi from "@/api/session.ts";
import { Button } from "@/ui/Button/Button.tsx";
import ConfirmationModal from "@/ui/Modals/ConfirmationModal.tsx";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/useToast.ts";
import { useRef, useState } from "react";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { LabeledInput } from "@/ui/LabeledInput/LabeledInput.tsx";
import type { TaskDisplayType } from "@/types/TaskDisplayType.ts";
import Tooltip from "@/ui/Tooltip/Tooltip.tsx";
import { Icon } from "@/ui/Icons/Icon.tsx";
import { UserAvatar } from "@/ui/UserAvatar/UserAvatar.tsx";
import { CropImageModal } from "@/features/CropModal/CropModal.tsx";
import { api } from "@/api/api.ts";

const colors = ["#10A876", "#20B356", "#07A5C0", "#3676DF", "#5A5DDB", "#7E54DF", "#D6428B", "#DD3A56", "#E16915", "#DE900C", "#67676F"];

const UserProfile = () => {
    const { user, loading, setUser } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();
    const [showDeleteModal, setSHowDeleteModal] = useState<boolean>(false);
    const [showLogoutModal, setSHowLogoutModal] = useState<boolean>(false);
    const resetWorkspaceStore = useWorkspaceStore((state) => state.reset);
    const [username, setUsername] = useState<string>(user ? user.username : "");
    const [avatar, setAvatar] = useState<string | null>(null);
    const avatarInput = useRef<HTMLInputElement>(null);

    const handleChangeUsername = (value: string) => {
        if (!user || user.username === value) return;

        usersApi.update(user.id, { username: value }, (response) => {
            setUser(response);
        });
    };

    const handleChangeTaskDisplay = (value: TaskDisplayType) => {
        usersApi.updatePreferences({ task_display: value }, (response) => {
            setUser(response);
        });
    };

    const handleChangeShowBoardTags = (value: boolean) => {
        usersApi.updatePreferences({ show_board_tags: value }, (response) => {
            setUser(response);
        });
    };

    const handleChangeSpellcheck = (value: boolean) => {
        usersApi.updatePreferences({ spellcheck: value }, (response) => {
            setUser(response);
        });
    };

    const handleLogout = () => {
        sessionApi.logout((response) => {
            localStorage.setItem("token", "");
            navigate("/");
            resetWorkspaceStore();
            toast.success(response.message);
        });
    };

    const handleDelete = () => {
        if (!user) return;

        usersApi.delete(user.id, (response) => {
            localStorage.setItem("token", "");
            navigate("/");
            resetWorkspaceStore();
            toast.success(response.message);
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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !file.type.startsWith("image/")) return;

        const reader = new FileReader();
        reader.onload = () => setAvatar(reader.result as string);
        reader.readAsDataURL(file);

        e.target.value = "";
    };

    const handleAvatarClick = () => {
        if (!avatarInput.current) return;

        avatarInput.current.click();
    };

    return (
        <div className="user-profile">
            {avatar && <CropImageModal imagePath={avatar} onConfirm={handleAvatarSave} onClose={() => setAvatar(null)} />}
            <span className="title">My settings</span>
            <SettingsSection>
                <SettingsSection.Info title="Profile" description="Your personal information and account security settings" />
                <SettingsSection.Content className="profile">
                    {/*TODO: Make it as a component to use in workspace settings as well*/}
                    <div className="photo-upload">
                        {user && <UserAvatar user={user} />}
                        <div className="avatar-controls">
                            <div className="avatar-actions">
                                <Button color="secondary" onClick={handleAvatarClick}>
                                    + Upload photo
                                </Button>
                                <Button className="clear">Clear</Button>
                            </div>
                            <input type="file" accept="image/*" ref={avatarInput} onChange={(e) => handleFileChange(e)} style={{ display: "none" }} />
                            <div className="colors">
                                {colors.map((color) => (
                                    <div className="color" style={{ backgroundColor: color }}></div>
                                ))}
                                <Button className="color custom">+</Button>
                            </div>
                        </div>
                    </div>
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
