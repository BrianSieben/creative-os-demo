"use client";

import { useUIStore } from "@/store/useUIStore";
import { AppRole } from "@/types";

const roleLabels: Record<AppRole, string> = {
  creative: "🎨 创意",
  director: "🎬 导演",
  pm: "📋 项目经理",
  admin: "⚙️ 管理员",
};

const roleColors: Record<AppRole, string> = {
  creative: "bg-purple-500/15 text-purple-300 border-purple-500/20",
  director: "bg-blue-500/15 text-blue-300 border-blue-500/20",
  pm: "bg-accent/15 text-accent border-border-accent",
  admin: "bg-danger-bg text-red-300 border-danger-border",
};

export function RoleSwitcher() {
  const currentRole = useUIStore((s) => s.currentRole);
  const setRole = useUIStore((s) => s.setRole);

  return (
    <div className="relative group">
      <button
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium transition-all cursor-pointer ${roleColors[currentRole]}`}
      >
        <span>{roleLabels[currentRole]}</span>
        <svg className="w-3.5 h-3.5 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <div className="absolute right-0 top-full mt-1 w-44 bg-bg-elevated rounded-xl shadow-xl border border-border-primary py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
        {(Object.keys(roleLabels) as AppRole[]).map((role) => (
          <button
            key={role}
            onClick={() => setRole(role)}
            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-bg-hover transition-colors flex items-center gap-2 ${
              role === currentRole ? "font-semibold bg-bg-hover text-text-primary" : "text-text-secondary"
            }`}
          >
            <span>{roleLabels[role]}</span>
            {role === currentRole && (
              <svg className="w-4 h-4 ml-auto text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
