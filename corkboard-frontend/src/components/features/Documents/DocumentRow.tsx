import { useEffect, useRef, useState, type ReactNode } from "react";
import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine";
import { draggable, dropTargetForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { attachInstruction, extractInstruction } from "@atlaskit/pragmatic-drag-and-drop-hitbox/tree-item";

type Props = { id: string; depth: number; expanded: boolean; children: ReactNode };

const shadows: Record<string, string> = {
    "reorder-above": "inset 0 2px 0 #3b82f6",
    "reorder-below": "inset 0 -2px 0 #3b82f6",
    "make-child": "inset 0 0 0 2px #3b82f6",
};

export const DocumentRow = ({ id, depth, expanded, children }: Props) => {
    const ref = useRef<HTMLDivElement>(null);
    const [instruction, setInstruction] = useState<string | null>(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        return combine(
            draggable({ element, getInitialData: () => ({ type: "document", id }) }),
            dropTargetForElements({
                element,
                canDrop: ({ source }) => source.data.type === "document" && source.data.id !== id,
                getData: ({ input }) =>
                    attachInstruction(
                        { id },
                        {
                            element,
                            input,
                            currentLevel: depth,
                            indentPerLevel: 16,
                            mode: expanded ? "expanded" : "standard",
                        },
                    ),
                onDrag: ({ self }) => setInstruction(extractInstruction(self.data)?.type ?? null),
                onDragLeave: () => setInstruction(null),
                onDrop: () => setInstruction(null),
            }),
        );
    }, [id, depth, expanded]);

    return (
        <div ref={ref} className="row" style={{ display: "flex", paddingLeft: depth * 16, boxShadow: instruction ? shadows[instruction] : undefined }}>
            {children}
        </div>
    );
};
