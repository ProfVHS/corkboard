import { useEffect, useId, useMemo, useRef, useState } from "react";
import "./MultiSelectSearch.scss";
import { Icon } from "@/ui/Icons/Icon.tsx";
import { Button } from "@/ui/Button/Button.tsx";

export type Option = {
    value: string;
    label: string;
};

type Props = {
    options: Option[];
    value: string[];
    onChange: (value: string[]) => void;
    placeholder?: string;
    maxVisible?: number;
    emptyText?: string;
    disabled?: boolean;
};

const MultiSelectSearch = ({ options, value, onChange, placeholder = "Search...", maxVisible = 10, emptyText = "No tasks found", disabled = false }: Props) => {
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listId = useId();

    const selected = useMemo(() => value.map((v) => options.find((o) => o.value === v)).filter((o): o is Option => Boolean(o)), [value, options]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return options
            .filter((o) => !value.includes(o.value))
            .filter((o) => !q || o.label.toLowerCase().includes(q))
            .slice(0, maxVisible);
    }, [options, value, query, maxVisible]);

    useEffect(() => {
        const onDown = (e: MouseEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", onDown);

        return () => document.removeEventListener("mousedown", onDown);
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setActiveIndex(0);
    }, [query, value]);

    const add = (opt: Option) => {
        onChange([...value, opt.value]);
        setQuery("");
        inputRef.current?.focus();
    };

    const remove = (val: string) => {
        onChange(value.filter((v) => v !== val));
        inputRef.current?.focus();
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                setOpen(true);
                setActiveIndex((i) => Math.min(i + 1, visible.length - 1));
                break;
            case "ArrowUp":
                e.preventDefault();
                setActiveIndex((i) => Math.max(i - 1, 0));
                break;
            case "Enter":
                e.preventDefault();
                if (open && visible[activeIndex]) add(visible[activeIndex]);
                break;
            case "Escape":
                setOpen(false);
                break;
            case "Backspace":
                if (!query && value.length) remove(value[value.length - 1]);
                break;
        }
    };

    return (
        <div className="multi-select-search" ref={rootRef}>
            <div
                className={`control ${open ? "open" : ""} ${disabled ? "disabled" : ""}`}
                onClick={() => {
                    if (disabled) return;
                    inputRef.current?.focus();
                    setOpen(true);
                }}
            >
                <Icon icon="magnifyingGlass" />

                {selected.map((opt) => (
                    <span className="chip" key={opt.value}>
                        {opt.label}
                        <Button
                            variant="icon"
                            icon="close"
                            disabled={disabled}
                            onClick={(e) => {
                                e.stopPropagation();
                                remove(opt.value);
                            }}
                        />
                    </span>
                ))}

                <input
                    ref={inputRef}
                    className="input"
                    value={query}
                    disabled={disabled}
                    placeholder={selected.length ? "" : placeholder}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setOpen(true);
                    }}
                    onFocus={() => setOpen(true)}
                    onKeyDown={onKeyDown}
                    role="combobox"
                />
            </div>

            {open && !disabled && (
                <ul className="list" id={listId} role="listbox" aria-multiselectable>
                    {visible.length === 0 ? (
                        <li className="empty">{emptyText}</li>
                    ) : (
                        visible.map((opt, i) => (
                            <li
                                key={opt.value}
                                role="option"
                                aria-selected={false}
                                className={`option ${i === activeIndex ? "active" : ""}`}
                                onMouseEnter={() => setActiveIndex(i)}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => add(opt)}
                            >
                                {opt.label}
                            </li>
                        ))
                    )}
                </ul>
            )}
        </div>
    );
};

export default MultiSelectSearch;
