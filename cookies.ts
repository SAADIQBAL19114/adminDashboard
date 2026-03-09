import Cookies from "js-cookie";

export const setCookie = (key: string, value: any, options?: { expires?: number | Date; path?: string; domain?: string; secure?: boolean; sameSite?: "lax" | "strict" | "none"; }) => {
    Cookies.set(key, JSON.stringify(value), options);
};

export const getCookie = (key: string) => {
    const value = Cookies.get(key);
    return value ? JSON.parse(value) : null;
};

export const removeCookie = (key: string) => {
    Cookies.remove(key);
};