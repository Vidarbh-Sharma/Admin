// src/apis/auth.ts
// Authentication API methods - Django backend integration
// Backend contract: http://192.168.1.40:8000/api/v1/auth/

import { publicApi } from "@/lib/api-client";
import api from "@/lib/api-client";

/**
 * POST /auth/register/ - Register new account
 */
export const registerUser = async (data: {
    email: string;
    password: string;
    password_confirm: string;
    full_name: string;
    phone_number?: string;
    account_type: "COMPANY_ADMIN" | "CANDIDATE" | "RECRUITER" | "ADMIN";
}) => {
    const response = await publicApi.post("/auth/register/", {
        email: data.email,
        password: data.password,
        password_confirm: data.password_confirm,
        full_name: data.full_name,
        phone_number: data.phone_number || "",
        account_type: data.account_type,
    });
    return response.data;
};

/**
 * POST /auth/login/ - Login with email and password
 */
export const loginUser = async (email: string, password: string) => {
    const response = await publicApi.post("/auth/login/", {
        email,
        password,
    });
    return response.data;
};

/**
 * POST /auth/logout/ - Logout (token invalidation)
 */


/**
 * GET /auth/user/ - Get current logged-in user profile
 */
export const getCurrentUser = async () => {
    const response = await api.get("/auth/user/");
    return response.data;
};

/**
 * PUT /auth/user/update/ - Update user profile
 */
export const updateUserProfile = async (data: {
    full_name?: string;
    phone_number?: string;
    bio?: string;
    profile_picture?: File;
}) => {
    const formData = new FormData();

    if (data.full_name) formData.append("full_name", data.full_name);
    if (data.phone_number) formData.append("phone_number", data.phone_number);
    if (data.bio) formData.append("bio", data.bio);
    if (data.profile_picture) formData.append("profile_picture", data.profile_picture);

    const response = await api.put("/auth/user/update/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
};

/**
 * POST /auth/password-change/ - POST /auth/password-change/ - Change password (authenticated)
 */
export const changePassword = async (old_password: string, new_password: string, new_password_confirm: string) => {
    const response = await api.post("/auth/password-change/", {
        old_password,
        new_password,
        new_password_confirm,
        new_password,
        new_password_confirm: new_password,
    });
    return response.data;
};

/**
 * Request password reset
 */
export const requestPasswordReset = async (email: string) => {
    const response = await api.post("/auth/password-reset/", {
        email,
    });
    return response.data;
};

/**
 * Confirm password reset with token
 */
export const confirmPasswordReset = async (
    token: string,
    new_password: string
) => {
    const response = await api.post("/auth/password-reset/confirm/", {
        token,
        new_password,
        new_password_confirm: new_password,
    });
    return response.data;
};

/**
 * Verify email with token
 */
export const verifyEmail = async (token: string) => {
    const response = await api.post("/auth/email-verify/", {
        token,
    });
    return response.data;
};

/**
 * Refresh access token
 */
export const refreshAccessToken = async (refresh_token: string) => {
    const response = await api.post("/auth/refresh-token/", {
        refresh_token,
    });
    return response.data;
};

/**
 * Logout (notify backend)
 */
export const logoutUser = async () => {
    try {
        const response = await api.post("/auth/logout/");
        return response.data;
    } catch (error) {
        // Logout is best-effort - we clear local state regardless
        console.warn("Logout API call failed:", error);
        return { success: true };
    }
};

export default {
    registerUser,
    loginUser,
    getCurrentUser,
    updateUserProfile,
    changePassword,
    requestPasswordReset,
    confirmPasswordReset,
    verifyEmail,
    refreshAccessToken,
    logoutUser,
};
