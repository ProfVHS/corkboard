import { api } from "@/api";
import type { LoginResponse, MessageResponse, SignupResponse } from "@/types/ResponsesType.ts";

const sessionApi = {
    login: (data: { username: string; password: string }, onSuccess: (response: LoginResponse) => void, onError?: (error: unknown) => void) => {
        api.post("/login", { user: data })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    signup: (
        data: { username: string; password: string; confirmPassword: string },
        onSuccess: (response: SignupResponse) => void,
        onError?: (error: unknown) => void,
    ) => {
        api.post(`/signup`, { user: data })
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
    logout: (onSuccess: (response: MessageResponse) => void, onError?: (error: unknown) => void) => {
        api.delete(`/logout`)
            .then((response) => onSuccess(response.data))
            .catch(onError);
    },
};

export default sessionApi;
