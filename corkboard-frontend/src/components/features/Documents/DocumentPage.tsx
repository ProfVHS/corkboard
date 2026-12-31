import "./DocumentPage.scss";
import { UserAvatar } from "@/ui/UserAvatar/UserAvatar.tsx";
import type { DocumentType } from "@/types/DocumentType.ts";
import { Input } from "@/ui/Input/Input.tsx";
import { CollaborativeEditor } from "../CollaborativeEditor/CollaborativeEditor.tsx";
import { useAuth } from "@/context/auth/useAuth.ts";
import { useEffect, useState } from "react";
import Loading from "@/ui/Loading/Loading.tsx";
import classNames from "classnames";
import { useUpdateDocument } from "@/query/useDocuments.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import SubDocuments from "@/features/Documents/SubDocuments.tsx";

interface DocumentPageProps {
    document: DocumentType;
}

const DocumentPage = ({ document }: DocumentPageProps) => {
    const { user, token } = useAuth();
    const workspaceId = useWorkspaceStore((state) => state.workspace?.id);
    const [documentName, setDocumentName] = useState("");
    const [isDocumentReady, setIsDocumentReady] = useState<boolean>(false);
    const { mutate: updateDocument } = useUpdateDocument(workspaceId);

    const handleUpdateDocumentName = (value: string) => {
        const trimmed = value.trim();

        if (trimmed && trimmed !== document.name) {
            updateDocument({ documentId: document.id, payload: { name: trimmed } }, { onError: () => setDocumentName(document.name) });
        } else {
            setDocumentName(document.name);
        }
    };

    useEffect(() => {
        setDocumentName(document.name);
    }, [document]);

    return (
        <>
            {!isDocumentReady && <Loading overlay={true} />}

            <div className={classNames("document-page", { hidden: !isDocumentReady })}>
                <Input
                    className="name"
                    value={documentName}
                    onChange={(e) => setDocumentName(e.target.value)}
                    onBlur={(e) => handleUpdateDocumentName(e.target.value)}
                />

                <div className="owner">
                    <UserAvatar user={document.owner} />
                    <span>{document.owner.username}</span>
                    <div className="dot"></div>
                    <span>
                        Last Updated{" "}
                        {new Date(document.updated_at).toLocaleString("pl-PL", {
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                        })}
                    </span>
                </div>

                <SubDocuments documentId={document.id} />

                {user && token && <CollaborativeEditor documentId={document.id} user={user} authToken={token} onReadyChange={setIsDocumentReady} />}
            </div>
        </>
    );
};

export default DocumentPage;
