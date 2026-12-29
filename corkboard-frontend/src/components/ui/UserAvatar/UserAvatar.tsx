import "./UserAvatar.scss";
import { ClassNames, reverseColor } from "@/global/utils.ts";
import type { User } from "@/context/auth/types.ts";
import { useAuth } from "@/context/auth/useAuth.ts";

type UserAvatarProps = {
    user: User;
    onClick?: () => void;
};
export const UserAvatar = ({ user, onClick }: UserAvatarProps) => {
    const usernameFirstLetter = user.username[0].toUpperCase();
    const fontColor = reverseColor(user.color);
    const { user: me } = useAuth();
    const showAvatar = user.avatar_url && !["all", "users"].includes(me!.preferences.hide_avatars);

    return (
        <div
            className={ClassNames("user-avatar", { clickable: !!onClick })}
            style={{ background: showAvatar ? "none" : user.color, color: fontColor }}
            onClick={onClick}
        >
            {showAvatar ? <img src={user.avatar_url!} alt={usernameFirstLetter} /> : <span className="letter">{usernameFirstLetter}</span>}
        </div>
    );
};
