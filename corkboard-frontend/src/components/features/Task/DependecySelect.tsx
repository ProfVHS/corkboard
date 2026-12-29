import { useMemo } from "react";
import { useAllTasks } from "@/query/useTasks.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { MultiSelect, type Option } from "@/ui/Select/Select.tsx";

type DependencySelectProps = {
    taskId: string;
    value: string[];
    onChange: (taskIds: string[]) => void;
};

const DependencySelect = ({ taskId, value, onChange }: DependencySelectProps) => {
    const workspace = useWorkspaceStore((s) => s.workspace);
    const { tasks, isLoading } = useAllTasks();
    const useCodePrefix = !!workspace?.code_prefix_enabled;

    const options = useMemo<Option[]>(
        () =>
            tasks
                .filter((t) => t.id !== taskId)
                .sort((a, b) =>
                    useCodePrefix
                        ? String(b.code_name).localeCompare(String(a.code_name), undefined, { numeric: true })
                        : a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
                )
                .map((t) => ({
                    value: t.id,
                    label: useCodePrefix ? `${t.code_name} ${t.name}` : t.name,
                })),
        [tasks, taskId, useCodePrefix],
    );

    return (
        <MultiSelect
            options={options}
            value={value}
            onChange={onChange}
            searchable={true}
            disabled={isLoading}
            maxVisible={5}
            placeholder={isLoading ? "Loading..." : "Search tasks..."}
            emptyText="No tasks found"
        />
    );
};

export default DependencySelect;
