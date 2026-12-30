import type { User } from "../context/auth/types.ts";

export type DocumentType = {
    id: string;
    name: string;
    owner: User;
    parent_id: string | null;
    position: number;
    updated_at: string;
};
