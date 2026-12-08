import type { User } from "../context/auth/types.ts";

export type DocumentType = {
    id: string;
    name: string;
    owner: User;
    updated_at: string;
};
