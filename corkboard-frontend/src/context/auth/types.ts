export type User = {
    id: string;
    username: string;
    avatar_url: string | null;
    color: string;
};

export type UserSettings = User & {
    preferences: UserPreferences;
    role: "user" | "superadmin";
};

export type HideAvatars = "none" | "all" | "workspaces" | "users";

export type UserPreferences = {
    task_display: "modal" | "sidebar";
    show_board_tags: boolean;
    spellcheck: boolean;
    hide_avatars: HideAvatars;
};

export type AuthContextType = {
    user: UserSettings | null;
    setUser: (user: UserSettings | null) => void;
    loading: boolean;
    setLoading: (loading: boolean) => void;
    token: string | null;
    setToken: (token: string) => void;
};
