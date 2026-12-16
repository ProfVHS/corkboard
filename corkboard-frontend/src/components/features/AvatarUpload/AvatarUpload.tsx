import styles from "./AvatarUpload.module.scss";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/ui/Button/Button.tsx";
import { CropImageModal } from "@/features/CropModal/CropModal.tsx";

const COLORS = ["#10A876", "#20B356", "#07A5C0", "#3676DF", "#5A5DDB", "#7E54DF", "#D6428B", "#DD3A56", "#E16915", "#DE900C", "#67676F"];

type AvatarUploadProps = {
    preview: ReactNode;
    hasImage: boolean;
    onSave: (blob: Blob) => Promise<void> | void;
    onClear?: () => void;
    color?: string;
    onColorChange?: (color: string) => void;
    colors?: string[];
};

export const AvatarUpload = ({ preview, hasImage, onSave, onClear, color, onColorChange, colors = COLORS }: AvatarUploadProps) => {
    const [image, setImage] = useState<string | null>(null);
    const [draftColor, setDraftColor] = useState<string | null>(null);
    const fileInput = useRef<HTMLInputElement>(null);
    const colorInput = useRef<HTMLInputElement>(null);
    const showColors = !!color && !!onColorChange;
    const customColor = draftColor ?? color ?? "#000000";
    const isCustomColor = showColors && !colors.some((c) => c.toLowerCase() === color.toLowerCase());

    useEffect(() => {
        const input = colorInput.current;
        if (!input || !onColorChange) return;

        const handleCommit = () => {
            if (input.value.toLowerCase() !== color?.toLowerCase()) onColorChange(input.value);
            setDraftColor(null);
        };

        input.addEventListener("change", handleCommit);
        return () => input.removeEventListener("change", handleCommit);
    }, [onColorChange, color]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !file.type.startsWith("image/")) return;

        const reader = new FileReader();
        reader.onload = () => setImage(reader.result as string);
        reader.readAsDataURL(file);

        e.target.value = "";
    };

    const handleCustomColorClick = () => {
        const input = colorInput.current;
        if (!input) return;

        if (typeof input.showPicker === "function") input.showPicker();
        else input.click();
    };

    return (
        <div className={styles.photoUpload}>
            {image && (
                <CropImageModal
                    imagePath={image}
                    onConfirm={async (blob) => {
                        await onSave(blob);
                    }}
                    onClose={() => setImage(null)}
                />
            )}
            {preview}
            <div className={styles.avatarControls}>
                <div className={styles.avatarActions}>
                    <Button color="secondary" onClick={() => fileInput.current?.click()}>
                        + Upload photo
                    </Button>
                    {hasImage && onClear && (
                        <Button className={styles.clear} onClick={onClear}>
                            Clear
                        </Button>
                    )}
                </div>
                <input type="file" accept="image/*" ref={fileInput} onChange={handleFileChange} style={{ display: "none" }} />
                {showColors && (
                    <div className={styles.colors}>
                        {colors.map((c) => (
                            <div
                                key={c}
                                className={`${styles.color} ${color.toLowerCase() === c.toLowerCase() ? styles.active : ""}`}
                                style={{ backgroundColor: c }}
                                onClick={() => onColorChange(c)}
                            />
                        ))}
                        <div className={styles.customColor}>
                            <Button className={`${styles.color} ${styles.custom} ${isCustomColor ? styles.active : ""}`} onClick={handleCustomColorClick}>
                                +
                            </Button>
                            <input
                                ref={colorInput}
                                type="color"
                                className={styles.customColorInput}
                                value={customColor}
                                onChange={(e) => setDraftColor(e.target.value)}
                                tabIndex={-1}
                                aria-label="Custom color"
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
