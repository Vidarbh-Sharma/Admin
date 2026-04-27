"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import * as authApi from "@/apis/auth";

interface User {
  id: number;
  email: string;
  full_name: string;
  role: "COMPANY_ADMIN";
  company_id?: number;
  phone_number?: string;
  is_email_verified?: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<void>;
  updateProfile: (data: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const router = useRouter();

  // ===== 1. Check auth on page load =====
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check if tokens exist in localStorage
        const savedAccessToken = localStorage.getItem("accessToken");
        const savedRefreshToken = localStorage.getItem("refreshToken");

        if (savedAccessToken) {
          setAccessToken(savedAccessToken);
          setRefreshToken(savedRefreshToken);

          // Fetch current user profile
          try {
            const response = await authApi.getCurrentUser();
            if (response.success && response.data) {
              setUser(response.data);
            }
          } catch (error) {
            // Token might be expired, try to refresh
            if (savedRefreshToken) {
              try {
                const refreshResponse = await authApi.refreshAccessToken(
                  savedRefreshToken
                );
                if (refreshResponse.success) {
                  const newAccessToken = refreshResponse.data.access_token;
                  setAccessToken(newAccessToken);
                  localStorage.setItem("accessToken", newAccessToken);

                  // Retry getting user
                  const userResponse = await authApi.getCurrentUser();
                  if (userResponse.success) {
                    setUser(userResponse.data);
                  }
                }
              } catch (refreshError) {
                // Refresh failed, clear auth
                localStorage.removeItem("accessToken");
                localStorage.removeItem("refreshToken");
                setAccessToken(null);
                setRefreshToken(null);
              }
            }
          }
        }
      } catch (error) {
        console.error("Auth check failed:", error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // ===== 2. Login =====
  const login = useCallback(async (email: string, password: string) => {
    try {
      setLoading(true);
      const response = await authApi.loginUser(email, password);

      if (!response.success) {
        throw new Error(response.error?.message || "Login failed");
      }

      const { access_token, refresh_token, ...userData } = response.data;

      // Save tokens
      localStorage.setItem("accessToken", access_token);
      localStorage.setItem("refreshToken", refresh_token);

      // Update state
      setAccessToken(access_token);
      setRefreshToken(refresh_token);
      setUser(userData);

      // Redirect: only company admin allowed
      router.push("/employer/dashboard");
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [router]);

  // ===== 3. Register =====
  const register = useCallback(async (data: any) => {
    try {
      setLoading(true);
      const response = await authApi.registerUser(data);

      if (!response.success) {
        throw new Error(response.error?.message || "Registration failed");
      }

      const { access_token, refresh_token, ...userData } = response.data;

      // Save tokens
      localStorage.setItem("accessToken", access_token);
      localStorage.setItem("refreshToken", refresh_token);

      // Update state
      setAccessToken(access_token);
      setRefreshToken(refresh_token);
      setUser(userData);

      // Show email verification message
      alert(
        "Registration successful! Please check your email to verify your account."
      );

      // Redirect: only company admin allowed
      router.push("/employer/dashboard");
    } catch (error) {
      console.error("Registration failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [router]);

  // ===== 4. Logout =====
  const logout = useCallback(async () => {
    console.log('🔴 LOGOUT - Full reset');

    try {
      // Call backend logout API if backend is running
      try {
        await authApi.logoutUser();
      } catch (error) {
        console.log('Backend logout skipped:', error);
      }
    } catch (error) {
      console.error('Logout error:', error);
    }

    // Step 1: Clear all storage
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {
      console.error('Storage clear error:', e);
    }

    // Step 2: Clear cookies
    try {
      document.cookie = "accessToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = "refreshToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    } catch (e) {
      console.error('Cookie clear error:', e);
    }

    // Step 3: Clear state
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);

    // Step 4: Redirect to login
    console.log('🔄 Redirecting to login...');
    window.location.href = "/login";
  }, []);
  // ===== 5. Refresh Token =====
  const refreshAccessToken = useCallback(async () => {
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    try {
      const response = await authApi.refreshAccessToken(refreshToken);

      if (!response.success) {
        throw new Error("Token refresh failed");
      }

      const newAccessToken = response.data.access_token;
      setAccessToken(newAccessToken);
      localStorage.setItem("accessToken", newAccessToken);
    } catch (error) {
      console.error("Token refresh failed:", error);
      // Clear auth on refresh failure
      await logout();
      throw error;
    }
  }, [refreshToken, logout]);

  // ===== 6. Update Profile =====
  const updateProfile = useCallback(async (data: any) => {
    try {
      setLoading(true);
      const response = await authApi.updateUserProfile(data);

      if (!response.success) {
        throw new Error(response.error?.message || "Profile update failed");
      }

      setUser(response.data);
    } catch (error) {
      console.error("Profile update failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: !!user && !!accessToken,
    accessToken,
    refreshToken,
    login,
    register,
    logout,
    refreshAccessToken,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading ? (
        children
      ) : (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};