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
    try {
        console.log('📝 Registering user:', data.email);

        const response = await publicApi.post("/auth/register/", {
            email: data.email,
            password: data.password,
            password_confirm: data.password_confirm,
            full_name: data.full_name,
            phone_number: data.phone_number || "",
            account_type: data.account_type,
        });

        const result = response.data;
        console.log('✅ Register response:', result);

        return {
            success: true, // If we got here, status was 200-299
            data: result,
            message: 'Registration successful',
            status: response.status
        };
    } catch (error: any) {
        console.log('='.repeat(60));
        console.log('❌ REGISTRATION ERROR');
        console.log('='.repeat(60));

        // Log complete error object
        console.log('error.response:', error.response);
        console.log('error.response?.status:', error.response?.status);
        console.log('error.response?.statusText:', error.response?.statusText);
        console.log('error.response?.data:', error.response?.data);

        // Try to get raw text
        if (error.response?.data) {
            if (typeof error.response.data === 'object') {
                console.log('📝 Data as object:', JSON.stringify(error.response.data, null, 2));
            } else {
                console.log('📝 Data as string:', error.response.data);
            }
        }

        const errorData = error.response?.data || {};

        let errorMsg = 'Registration failed';

        // Check for nested errors object first (Django DRF format)
        if (errorData?.errors && typeof errorData.errors === 'object') {
            console.log('✓ Found errors object:', errorData.errors);
            for (const [key, val] of Object.entries(errorData.errors)) {
                if (Array.isArray(val) && val.length > 0) {
                    errorMsg = `${key}: ${val[0]}`;
                    break;
                } else if (typeof val === 'string') {
                    errorMsg = val;
                    break;
                }
            }
        } else if (typeof errorData === 'string' && errorData.trim()) {
            errorMsg = errorData;
        } else if (errorData?.message) {
            errorMsg = errorData.message;
        } else if (errorData?.detail) {
            errorMsg = errorData.detail;
        } else if (errorData?.password) {
            errorMsg = Array.isArray(errorData.password) ? errorData.password[0] : errorData.password;
        } else if (errorData?.email) {
            errorMsg = Array.isArray(errorData.email) ? errorData.email[0] : errorData.email;
        } else if (errorData?.full_name) {
            errorMsg = Array.isArray(errorData.full_name) ? errorData.full_name[0] : errorData.full_name;
        } else {
            // Last resort: stringify and show
            const allEntries = Object.entries(errorData);
            if (allEntries.length > 0) {
                const [key, val] = allEntries[0];
                if (Array.isArray(val) && val.length > 0) {
                    errorMsg = `${key}: ${val[0]}`;
                } else if (val) {
                    errorMsg = `${key}: ${val}`;
                }
            }
        }

        console.log('✅ FINAL ERROR:', errorMsg);
        console.log('='.repeat(60));

        return {
            success: false,
            data: null,
            error: errorMsg,
            message: errorMsg,
            status: error.response?.status
        };
    }
};

/**
 * POST /auth/login/ - Login with email and password
 */
export const loginUser = async (email: string, password: string) => {
    try {
        const response = await publicApi.post("/auth/login/", {
            email,
            password,
        });

        // Backend returns: {access, refresh, user} or {access_token, refresh_token, user}
        // Frontend expects: {success, data, message}
        const data = response.data;

        console.log('📬 Raw backend response:', data);

        const hasAccess = !!(data?.access || data?.access_token);
        const hasRefresh = !!(data?.refresh || data?.refresh_token);

        console.log('🔍 Token check:', { hasAccess, hasRefresh, keys: Object.keys(data || {}) });

        const result = {
            success: hasAccess && hasRefresh,  // Success if has both tokens
            data: {
                access: data?.access || data?.access_token,
                access_token: data?.access || data?.access_token,
                refresh: data?.refresh || data?.refresh_token,
                refresh_token: data?.refresh || data?.refresh_token,
                user: data?.user
            },
            message: data?.message || (hasAccess && hasRefresh ? 'Login successful' : 'Incomplete response from server'),
            status: response.status
        };

        console.log('✅ Processed login response:', result);
        return result;
    } catch (error: any) {
        console.error('❌ Login API error:', {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });
        throw error;
    }
};

/**
 * POST /auth/logout/ - Logout (token invalidation)
 */
export const logoutUser = async () => {
    const response = await api.post("/auth/logout/");
    return response.data;
};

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
 * POST /auth/password-change/ - Change password (authenticated)
 */
export const changePassword = async (
    old_password: string,
    change_password: string,
    confirm_password: string
) => {
    const response = await api.post("/change-password/", {
        old_password,
        change_password,
        confirm_password,
    });
    return response.data;
};

/**
 * POST /auth/refresh-token/ - Refresh access token using refresh token
 */
export const refreshAccessToken = async (refresh: string) => {
    const response = await publicApi.post("/auth/refresh-token/", {
        refresh,
    });
    return response.data;
};

/**
 * POST /auth/password-reset/ - Request password reset email
 */
// Send OTP for password reset
export const requestPasswordReset = async (email: string) => {
    try {
        const response = await publicApi.post("/auth/forgot-password/", { email });
        return response.data;
    } catch (error: any) {
        throw error;
    }
};

// Reset password using OTP
export const confirmPasswordReset = async (email: string, otp: string, new_password: string, new_password_confirm: string) => {
    try {
        const response = await publicApi.post("/auth/reset-password/", {
            email,
            otp,
            new_password,
            new_password_confirm
        });
        return response.data;
    } catch (error: any) {
        throw error;
    }
};
/**
 * POST /auth/password-reset/confirm/ - Confirm password reset with token
 * Backend expects: uid, token, new_password, new_password_confirm
 * Backend returns: {success: true} or {detail: "message"} or {message: "text"}
 */
// (Removed duplicate token-based confirmPasswordReset)

/**
 * POST /auth/email-verify/ - Verify email with token
 */
/**
 * POST /auth/verify-email/ - Verify email with OTP
 * Backend expects: { email, otp }
 */
/**
 * POST /auth/verify-email/ - Verify email with OTP
 * Backend expects: { email, otp }
 */
export const verifyEmail = async (data: {
    email: string;
    otp: string;
}) => {
    try {
        // ✅ Safety validation
        if (!data?.email || !data?.otp) {
            return {
                success: false,
                data: null,
                message: "Email or OTP missing",
                status: 400,
            };
        }

        console.log("📧 Verifying Email:", data);

        const response = await publicApi.post("/auth/verify-email/", {
            email: data.email,
            otp: String(data.otp), // ✅ always safe
        });

        console.log("✅ Verify success:", response.data);

        return {
            success: true,
            data: response.data,
            message: response.data?.message || "Email verified successfully",
            status: response.status,
        };
    } catch (error: any) {
        console.error("❌ Verify error:", {
            status: error?.response?.status,
            data: error?.response?.data,
            message: error?.message,
        });

        return {
            success: false,
            data: null,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Verification failed",
            status: error?.response?.status,
        };
    }
};