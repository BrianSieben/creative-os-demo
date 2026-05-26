"use client";

import Link from "next/link";
import { useUIStore } from "@/store/useUIStore";
import { RoleSwitcher } from "./RoleSwitcher";

export function AppHeader() {
  const isAuthenticated = useUIStore((s) => s.isAuthenticated);

  if (!isAuthenticated) return null;

  return (
    <header className="h-14 bg-bg-secondary border-b border-border-primary flex items-center justify-between px-6 flex-shrink-0 z-50">
      <Link href="/" className="flex items-center gap-3 no-underline">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-hover flex items-center justify-center shadow-md shadow-accent/20">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0a0a0c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="23 7 16 12 23 17 23 7" />
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
          </svg>
        </div>
        <span className="font-semibold text-text-primary text-sm tracking-tight">
          影视素材管理
        </span>
      </Link>
      <RoleSwitcher />
    </header>
  );
}
