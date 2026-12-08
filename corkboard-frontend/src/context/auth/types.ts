export type User = {
    id: string;
    username: string;
    avatar_url: string;
    color: string;
};

export type UserSettings = {
    id: string;
    username: string;
    avatar_url: string | null;
    preferences: UserPreferences;
    role: "user" | "superadmin";
    color: string;
};

export type UserPreferences = {
    task_display: "modal" | "sidebar";
    show_board_tags: boolean;
    spellcheck: boolean;
};

export type AuthContextType = {
    user: UserSettings | null;
    setUser: (user: UserSettings) => void;
    loading: boolean;
    setLoading: (loading: boolean) => void;
    token: string | null;
    setToken: (token: string) => void;
};
