import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { motion } from "framer-motion";
import classNames from "classnames";
import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine";
import { draggable, dropTargetForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { attachInstruction, extractInstruction } from "@atlaskit/pragmatic-drag-and-drop-hitbox/tree-item";

type Props = { id: string; depth: number; expanded: boolean; children: ReactNode };

export const DocumentRow = ({ id, depth, expanded, children }: Props) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const rowRef = useRef<HTMLDivElement>(null);
    const [instruction, setInstruction] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        const wrapper = wrapperRef.current;
        const row = rowRef.current;
        if (!wrapper || !row) return;

        return combine(
            draggable({
                element: row,
                getInitialData: () => ({ type: "document", id }),
                onDragStart: () => setIsDragging(true),
                onDrop: () => setIsDragging(false),
            }),
            dropTargetForElements({
                element: wrapper,
                canDrop: ({ source }) => source.data.type === "document" && source.data.id !== id,
                getData: ({ input }) =>
                    attachInstruction(
                        { id },
                        {
                            element: row,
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
        <motion.div className="node" layout="position" ref={wrapperRef} transition={{ type: "spring", stiffness: 500, damping: 40, mass: 0.8 }}>
            <div
                ref={rowRef}
                className={classNames("row", { ghost: isDragging })}
                data-drop={instruction}
                style={{ paddingLeft: depth * 16, "--indent": `${depth * 16}px` } as CSSProperties}
            >
                {children}
            </div>
        </motion.div>
    );
};
