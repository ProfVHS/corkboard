import "./SubDocuments.scss";
import { Link } from "react-router-dom";
import { useDocuments } from "@/query/useDocuments.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { UserAvatar } from "@/ui/UserAvatar/UserAvatar.tsx";
import { Icon } from "@/ui/Icons/Icon.tsx";

const SubDocuments = ({ documentId }: { documentId: string }) => {
    const workspaceId = useWorkspaceStore((state) => state.workspace?.id);
    const { data: children = [] } = useDocuments(workspaceId, (documents) =>
        documents.filter((d) => d.parent_id === documentId).sort((a, b) => a.position - b.position),
    );

    if (children.length === 0) return null;

    return (
        <div className="sub-documents">
            <div className="title">
                Subpages <span>{children.length}</span>
            </div>

            {children.map((child) => (
                <Link key={child.id} className="sub-document" to={`/workspaces/${workspaceId}/documents/${child.id}`}>
                    <Icon icon="document" />
                    <span className="name">{child.name}</span>
                    <span className="date">{new Date(child.updated_at).toLocaleDateString("pl-PL")}</span>
                    <UserAvatar user={child.owner} />
                </Link>
            ))}
        </div>
    );
};

export default SubDocuments;
