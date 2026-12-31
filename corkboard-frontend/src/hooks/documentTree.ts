import type { DocumentType } from "@/types/DocumentType.ts";

export type DocumentNode = DocumentType & { children: DocumentNode[] };

export const buildTree = (documents: DocumentType[]): DocumentNode[] => {
    const nodes = new Map<string, DocumentNode>(documents.map((d) => [d.id, { ...d, children: [] }]));
    const roots: DocumentNode[] = [];

    const sorted = [...nodes.values()].sort((a, b) => a.position - b.position);

    for (const node of sorted) {
        const parent = node.parent_id ? nodes.get(node.parent_id) : undefined;
        (parent ? parent.children : roots).push(node);
    }

    return roots;
};

export const removeBranch = (documents: DocumentType[], id: string): DocumentType[] =>
    documents
        .filter((d) => d.parent_id === id)
        .reduce((list, child) => removeBranch(list, child.id), documents)
        .filter((d) => d.id !== id);
