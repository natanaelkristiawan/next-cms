"use client";

import { ReactNode } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { AuthContext, AuthContextType, User } from "./context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();

  // Convert NextAuth session to our User type
  const user: User | null = session?.user
    ? {
        id: typeof session.user.id === 'number' ? session.user.id : Number(session.user.id) || 0,
        name: session.user.name || null,
        email: session.user.email || "",
        role: session.user.role || "user",
        image: session.user.image || null,
      }
    : null;

  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        return { success: false, error: result.error };
      }

      if (result?.ok) {
        return { success: true };
      }

      return { success: false, error: "Login failed. Please try again." };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "An error occurred",
      };
    }
  };

  const logout = async () => {
    await signOut({ redirect: false });
  };

  const value: AuthContextType = {
    user,
    isLoading: status === "loading",
    login,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

