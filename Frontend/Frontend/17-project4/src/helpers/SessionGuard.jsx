import { Global } from "./Global";

export const setupSessionGuard = () => {
    const originalFetch = window.fetch;

    window.fetch = async (...args) => {
        const response = await originalFetch(...args);

        const url = typeof args[0] === "string" ? args[0] : (args[0]?.url ?? "");
        const isApi = url.startsWith(Global.url);
        const isAuthRoute = url.includes("user/login") || url.includes("user/register");

        // 401 = token vencido o inválido, 403 = falta el token
        if (isApi && !isAuthRoute && (response.status === 401 || response.status === 403)) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            if (window.location.pathname !== "/login") {
                window.location.href = "/login";
            }
        }

        return response;
    };
};