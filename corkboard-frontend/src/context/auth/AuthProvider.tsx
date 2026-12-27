import { useEffect, useState } from "react";
import type { UserSettings } from "./types.ts";
import { AuthContext } from "./AuthContext.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { useGetMe } from "@/query/useUsers.ts";

type AuthProviderProps = {
    children: React.ReactNode;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [user, setUser] = useState<UserSettings | null>(null);
    const [loading, setLoading] = useState(() => !!localStorage.getItem("token"));
    const [token, setToken] = useState<string | null>(null);
    const setWorkspace = useWorkspaceStore((state) => state.setWorkspace);
    const { mutate: getMe } = useGetMe();

    useEffect(() => {
        if (!localStorage.getItem("token")) return;

        getMe(undefined, {
            onSuccess: (data) => {
                if (data.workspace) setWorkspace(data.workspace);
                setToken(localStorage.getItem("token"));
                setUser(data.user);
                setLoading(false);
            },
            onError: () => {
                localStorage.removeItem("token");
                setLoading(false);
            },
        });
    }, [getMe, setWorkspace, token]);

    return <AuthContext.Provider value={{ user, setUser, loading, setLoading, token, setToken }}>{children}</AuthContext.Provider>;
};
