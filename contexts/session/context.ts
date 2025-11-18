"use client";

import { createContext, useContext } from "react";
import { SessionProvider } from "next-auth/react";
import type { SessionProviderProps } from "next-auth/react";

export const SessionContext = createContext<SessionProviderProps | undefined>(undefined);

export function useSessionContext() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error("useSessionContext must be used within a SessionProvider");
  }
  return context;
}

