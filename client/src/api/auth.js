import { api } from "./client.js";

const post = (path, body) => api(path, { method: "POST", body, auth: false });

export const registerRequest = (payload) => post("/auth/register", payload);
export const verifyOtpRequest = (payload) => post("/auth/verify-otp", payload);
export const resendOtpRequest = (payload) => post("/auth/resend-otp", payload);
export const loginRequest = (payload) => post("/auth/login", payload);
export const logoutRequest = () => post("/auth/logout");
export const forgotPasswordRequest = (payload) => post("/auth/forgot-password", payload);
export const resetPasswordRequest = (payload) => post("/auth/reset-password", payload);
export const getMeRequest = () => api("/auth/me");
