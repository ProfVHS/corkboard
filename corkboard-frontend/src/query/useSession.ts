import { useMutation } from "@tanstack/react-query";
import sessionApi from "@/api/session.ts";

export const useLogin = () =>
    useMutation({
        mutationFn: sessionApi.login,
    });

export const useSignup = () =>
    useMutation({
        mutationFn: sessionApi.signup,
    });

export const useLogout = () =>
    useMutation({
        mutationFn: sessionApi.logout,
    });
