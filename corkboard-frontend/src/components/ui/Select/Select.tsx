import { useEffect, useId, useMemo, useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import "./MultiSelectSearch.scss";
import { Icon } from "@/ui/Icons/Icon.tsx";
import { Button } from "@/ui/Button/Button.tsx";

export type Option = {
    value: string;
    label: string;
};

type BaseProps = {
    multiple: boolean;
    options: Option[];
    value: string[];
    onChange: (value: string[]) => void;
    placeholder?: string;
    maxVisible?: number;
    emptyText?: string;
    disabled?: boolean;
};

const SearchSelectBase = ({
    multiple,
    options,
    value,
    onChange,
    placeholder = "Search...",
    maxVisible = 10,
    emptyText = "No tasks found",
    disabled = false,
}: BaseProps) => {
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
            .filter((o) => !multiple || !value.includes(o.value))
            .filter((o) => !q || o.label.toLowerCase().includes(q))
            .slice(0, maxVisible);
    }, [multiple, options, value, query, maxVisible]);

    useEffect(() => {
        const onDown = (e: MouseEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) {
                setOpen(false);
                if (!multiple) setQuery("");
            }
        };

        document.addEventListener("mousedown", onDown);

        return () => document.removeEventListener("mousedown", onDown);
    }, [multiple]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setActiveIndex(0);
    }, [query, value]);

    const close = () => {
        setOpen(false);
        if (!multiple) setQuery("");
    };

    const add = (opt: Option) => {
        onChange(multiple ? [...value, opt.value] : [opt.value]);
        setQuery("");
        inputRef.current?.focus();
        if (!multiple) setOpen(false);
    };

    const remove = (val: string) => {
        onChange(value.filter((v) => v !== val));
        inputRef.current?.focus();
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                setOpen(true);
                setActiveIndex((i) => Math.max(0, Math.min(i + 1, visible.length - 1)));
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
            case "Tab":
                close();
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

                {multiple &&
                    selected.map((opt) => (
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
                    className={`input ${!multiple && selected.length ? "has-value" : ""}`}
                    value={query}
                    disabled={disabled}
                    placeholder={multiple ? (selected.length ? "" : placeholder) : (selected[0]?.label ?? placeholder)}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setOpen(true);
                    }}
                    onFocus={() => setOpen(true)}
                    onKeyDown={onKeyDown}
                    role="combobox"
                    aria-expanded={open && !disabled}
                    aria-controls={listId}
                />

                {!multiple && selected[0] && (
                    <Button
                        variant="icon"
                        icon="close"
                        disabled={disabled}
                        onClick={(e) => {
                            e.stopPropagation();
                            remove(selected[0].value);
                        }}
                    />
                )}
            </div>

            {open && !disabled && (
                <ul className="list" id={listId} role="listbox" aria-multiselectable={multiple}>
                    {visible.length === 0 ? (
                        <li className="empty">{emptyText}</li>
                    ) : (
                        visible.map((opt, i) => (
                            <li
                                key={opt.value}
                                role="option"
                                aria-selected={value.includes(opt.value)}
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

type CommonProps = Omit<ComponentProps<typeof SearchSelectBase>, "multiple" | "value" | "onChange">;

type MultiSelectProps = CommonProps & {
    value: string[];
    onChange: (value: string[]) => void;
};

type SelectProps = CommonProps & {
    value: string | null;
    onChange: (value: string | null) => void;
};

export const MultiSelect = (props: MultiSelectProps) => <SearchSelectBase {...props} multiple />;

export const Select = ({ value, onChange, ...props }: SelectProps) => {
    const values = useMemo(() => (value === null ? [] : [value]), [value]);

    return <SearchSelectBase {...props} multiple={false} value={values} onChange={(v) => onChange(v[0] ?? null)} />;
};
