"use client";

import { useUIStore } from "@/store/useUIStore";
import { LoginScreen } from "@/components/auth/LoginScreen";
import { DashboardPage } from "./dashboard/page";

export default function HomePage() {
  const isAuthenticated = useUIStore((s) => s.isAuthenticated);

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return <DashboardPage />;
}
