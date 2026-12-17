import "./DocumentsNav.scss";
import SubNavbar from "@/layout/SubNavbar/SubNavbar.tsx";
import { NavLink, useNavigate } from "react-router-dom";
import { Icon } from "@/ui/Icons/Icon.tsx";
import { Button } from "@/ui/Button/Button.tsx";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import type { DocumentType } from "@/types/DocumentType.ts";
import { useCreateDocument, useDeleteDocument } from "@/query/useDocuments.ts";
import { useToast } from "@/hooks/useToast.ts";

interface DocumentNavProps {
    documents: DocumentType[];
}

const DocumentsNav = ({ documents }: DocumentNavProps) => {
    const workspaceId = useWorkspaceStore((state) => state.workspace?.id);
    const navigate = useNavigate();
    const { mutate: createDocument } = useCreateDocument(workspaceId);
    const { mutate: deleteDocument } = useDeleteDocument(workspaceId);
    const toast = useToast();

    const handleCreateDocument = () => {
        if (!workspaceId) return;
        createDocument();
    };

    const handleDeleteDocument = (id: string) => {
        if (!workspaceId) return;

        deleteDocument(id, {
            onSuccess: () => {
                navigate(`/workspaces/${workspaceId}/documents/`);
                toast.success("Successfully deleted document");
            },
        });
    };

    return (
        <SubNavbar className="documents-nav">
            <SubNavbar.Body>
                {documents.length > 0 &&
                    documents.map((document) => (
                        <NavLink className="item" to={`/workspaces/${workspaceId}/documents/${document.id}`}>
                            <Icon icon="document" />

                            <span className="name">{document.name}</span>

                            <Button onClick={() => handleDeleteDocument(document.id)}>
                                <Icon icon="trash" />
                            </Button>
                        </NavLink>
                    ))}

                <Button className="create" onClick={handleCreateDocument}>
                    + Add Document
                </Button>
            </SubNavbar.Body>
        </SubNavbar>
    );
};

export default DocumentsNav;
