"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth/context";
import { Button } from "@/components/ui/button";

export default function AdminPage() {
  const router = useRouter();
  const { logout, user } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push("/admin/login");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="rounded-lg border bg-white dark:bg-black p-6 shadow-sm">
          <h1 className="text-2xl font-semibold mb-2">Admin Dashboard</h1>
          {user && (
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">Welcome,</p>
              <p className="font-medium">{user.name || user.email}</p>
              <p className="text-xs text-muted-foreground">Role: {user.role}</p>
            </div>
          )}
          <Button onClick={handleLogout} variant="destructive" className="w-full">
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
