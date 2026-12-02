import "./Progress.scss";
import { ClassNames } from "@/global/utils.ts";

type ProgressBarProps = {
    maxValue: number;
    value: number;
    className?: string;
};
export const Progress = ({ value, maxValue, className }: ProgressBarProps) => {
    const hasTasks = maxValue > 0;
    const fillWidth = hasTasks ? `${(value / maxValue) * 100}%` : "0%";
    const isComplete = hasTasks && value >= maxValue;

    return (
        <div className={ClassNames("progress", className)}>
            <div className="bar">
                <div className={ClassNames("fill", { complete: isComplete })} style={{ width: fillWidth }} />
            </div>
            <div className="label">
                {value}/{maxValue}
            </div>
        </div>
    );
};
