/** Shared between proxy.ts (edge of the request) and the server auth module. */
export const ADMIN_COOKIE = process.env.NODE_ENV === "production" ? "__Host-shiasi_admin" : "shiasi_admin";
export const USER_COOKIE = process.env.NODE_ENV === "production" ? "__Host-shiasi_user" : "shiasi_user";
export const ADMIN_LOGIN_PATH = "/admins/login";
