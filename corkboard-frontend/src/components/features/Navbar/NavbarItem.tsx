import styles from "./NavbarItem.module.scss";
import { Icon, type IconNames } from "@/ui/Icons/Icon.tsx";
import { useLocation, useNavigate } from "react-router-dom";
import classNames from "classnames";

type NavbarItemProps = {
    icon: IconNames;
    label: string;
    path: string;
    isActive?: boolean;
};

export const NavbarItem = ({ icon, label, path, isActive }: NavbarItemProps) => {
    const navigate = useNavigate();
    const location = useLocation();
    const handleNavigation = () => navigate(path);

    return (
        <div className={classNames(styles.item, { [styles.active]: location.pathname === path || isActive })} onClick={handleNavigation}>
            <Icon icon={icon} className={styles.icon} />
            <span className={styles.label}>{label}</span>
        </div>
    );
};
