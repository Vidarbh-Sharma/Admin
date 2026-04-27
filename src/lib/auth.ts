import NextAuth from "next-auth";
import { NextRequest } from "next/server";
import { publicApi } from "./api-client";

// ✅ Register User Function
export async function registerUser(data: {
  full_name: string;
  email: string;
  password: string;
  password_confirm?: string;
}) {
  try {
    const response = await publicApi.post("/auth/register/", {
      full_name: data.full_name,
      email: data.email,
      password: data.password,
      password_confirm: data.password_confirm || data.password,
    });
    return { success: true, data: response.data };
  } catch (error: any) {
    console.error("Register API Error:", error);

    // Backend se error message nikalo
    if (error.response?.data) {
      const errData = error.response.data;
      // Django validation errors handle karo
      const message =
        errData.detail ||
        errData.email?.[0] ||
        errData.password?.[0] ||
        errData.non_field_errors?.[0] ||
        "Registration failed. Please try again.";
      return { success: false, error: message };
    }

    // Network error
    if (error.code === "ERR_NETWORK") {
      return {
        success: false,
        error: "Cannot connect to server. Please check your connection.",
      };
    }

    return { success: false, error: "Something went wrong. Please try again." };
  }
}

// ✅ Login User Function
export async function loginUser(data: { email: string; password: string }) {
  try {
    const response = await publicApi.post("/auth/login/", data);
    const { access, refresh } = response.data;

    if (typeof window !== "undefined") {
      localStorage.setItem("accessToken", access);
      localStorage.setItem("refreshToken", refresh);
    }

    // Return with both field names for compatibility
    return {
      success: true,
      data: {
        ...response.data,
        access_token: access,
        refresh_token: refresh
      }
    };
  } catch (error: any) {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.non_field_errors?.[0] ||
      "Invalid email or password.";
    return { success: false, error: message };
  }
}

// ✅ NextAuth Config
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [],
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request }: { auth: any; request: NextRequest }) {
      const nextUrl = request.nextUrl;
      const isLoggedIn = !!auth?.user;
      const isAuthPage = [
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password",
      ].includes(nextUrl.pathname);

      if (isAuthPage) {
        if (isLoggedIn)
          return Response.redirect(
            new URL("/employer/dashboard", nextUrl)
          );
        return true;
      }
      return isLoggedIn;
    },
  },
});