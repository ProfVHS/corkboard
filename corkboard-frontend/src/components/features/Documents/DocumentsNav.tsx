import "./DocumentsNav.scss";
import SubNavbar from "@/layout/SubNavbar/SubNavbar.tsx";
import { NavLink, useNavigate } from "react-router-dom";
import { Icon } from "@/ui/Icons/Icon.tsx";
import { Button } from "@/ui/Button/Button.tsx";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import type { DocumentType } from "@/types/DocumentType.ts";
import { useCreateDocument, useDeleteDocument, useMoveDocument } from "@/query/useDocuments.ts";
import { useToast } from "@/hooks/useToast.ts";
import { buildTree, type DocumentNode } from "@/hooks/documentTree.ts";
import { useEffect, useState } from "react";
import { Fragment } from "react";
import { monitorForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { extractInstruction } from "@atlaskit/pragmatic-drag-and-drop-hitbox/tree-item";
import { DocumentRow } from "@/features/Documents/DocumentRow.tsx";
import classNames from "classnames";
import Tooltip from "@/ui/Tooltip/Tooltip.tsx";

interface DocumentNavProps {
    documents: DocumentType[];
}

const DocumentsNav = ({ documents }: DocumentNavProps) => {
    const workspaceId = useWorkspaceStore((state) => state.workspace?.id);
    const navigate = useNavigate();
    const { mutate: createDocument } = useCreateDocument(workspaceId);
    const { mutate: deleteDocument } = useDeleteDocument(workspaceId);
    const { mutate: moveDocument } = useMoveDocument(workspaceId);
    const toast = useToast();
    const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

    const setOpen = (id: string, open: boolean) =>
        setCollapsed((prev) => {
            const next = new Set(prev);
            if (open) next.delete(id);
            else next.add(id);
            return next;
        });

    const handleCreateDocument = (parentId?: string) => {
        if (!workspaceId) return;
        if (parentId) setOpen(parentId, true);

        createDocument(parentId, {
            onSuccess: (doc) => navigate(`/workspaces/${workspaceId}/documents/${doc.id}`),
        });
    };

    const handleDeleteDocument = (node: DocumentNode) => {
        if (!workspaceId) return;

        deleteDocument(node.id, {
            onSuccess: () => {
                navigate(`/workspaces/${workspaceId}/documents/`);
                toast.success("Successfully deleted document");
            },
        });
    };

    const renderNode = (node: DocumentNode, depth: number) => {
        const isOpen = !collapsed.has(node.id);

        return (
            <Fragment key={node.id}>
                <DocumentRow id={node.id} depth={depth} expanded={isOpen && node.children.length > 0}>
                    <Button
                        className={classNames("toggle", { hidden: !isOpen })}
                        variant="icon"
                        icon="caret"
                        style={{ visibility: node.children.length ? "visible" : "hidden" }}
                        onClick={() => setOpen(node.id, !isOpen)}
                    ></Button>

                    <NavLink className="item" to={`/workspaces/${workspaceId}/documents/${node.id}`} draggable={false}>
                        <Icon icon="document" />
                        <span className="name">{node.name}</span>
                    </NavLink>

                    <Tooltip text="New subpage">
                        <Button className="action" variant="icon" icon="circlePlus" onClick={() => handleCreateDocument(node.id)}></Button>
                    </Tooltip>

                    <Button className="action" variant="icon" icon="trash" onClick={() => handleDeleteDocument(node)}></Button>
                </DocumentRow>

                {isOpen && node.children.map((child) => renderNode(child, depth + 1))}
            </Fragment>
        );
    };

    useEffect(
        () =>
            monitorForElements({
                canMonitor: ({ source }) => source.data.type === "document",
                onDrop: ({ source, location }) => {
                    const over = location.current.dropTargets[0];
                    const instruction = over && extractInstruction(over.data);
                    if (!instruction || instruction.type === "instruction-blocked") return;

                    const targetId = over.data.id as string;
                    if (instruction.type === "make-child") setOpen(targetId, true);
                    moveDocument({ id: source.data.id as string, targetId, placement: instruction.type });
                },
            }),
        [moveDocument],
    );

    return (
        <SubNavbar className="documents-nav">
            <SubNavbar.Body>
                {buildTree(documents).map((node) => renderNode(node, 0))}

                <Button className="create" onClick={() => handleCreateDocument()}>
                    + Add Document
                </Button>
            </SubNavbar.Body>
        </SubNavbar>
    );
};

export default DocumentsNav;
