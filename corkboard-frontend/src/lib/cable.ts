import { createConsumer } from "@rails/actioncable";
const WS_URL = import.meta.env.VITE_WS_URL;

const getToken = () => {
    const token = localStorage.getItem("token");
    return token ? token.replace(/^Bearer\s+/i, "") : "";
};

export const cable = createConsumer(() => {
    const token = getToken();
    return `${WS_URL}?token=${encodeURIComponent(token)}`;
});
