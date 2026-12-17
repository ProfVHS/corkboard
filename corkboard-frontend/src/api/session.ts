import { api } from "@/api";
import type { LoginResponse, MessageResponse, SignupResponse } from "@/types/ResponsesType.ts";

const sessionApi = {
    login: async (data: { username: string; password: string }) => {
        const { data: response } = await api.post<LoginResponse>("/login", { user: data });
        return response;
    },
    signup: async (data: { username: string; password: string; confirmPassword: string }) => {
        const { data: response } = await api.post<SignupResponse>("/signup", { user: data });
        return response;
    },
    logout: async () => {
        const { data } = await api.delete<MessageResponse>("/logout");
        return data;
    },
};

export default sessionApi;
