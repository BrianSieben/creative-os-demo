"use client";

import { useUIStore } from "@/store/useUIStore";
import { AppRole } from "@/types";

export function hasPermission(role: AppRole, action: string): boolean {
  const permissions: Record<string, AppRole[]> = {
    deleteAsset: ["creative", "director", "pm", "admin"],
    downloadAsset: ["director", "pm", "admin"],
    editScene: ["director", "pm", "admin"],
    manageMembers: ["pm", "admin"],
    uploadAsset: ["creative", "director", "pm", "admin"],
    createScene: ["director", "pm", "admin"],
    selectAsset: ["director", "pm", "admin"],
    markOk: ["director", "pm", "admin"],
    markBackup: ["director", "pm", "admin"],
  };

  return (permissions[action] || []).includes(role);
}

export function usePermission() {
  const role = useUIStore((s) => s.currentRole);
  return {
    role,
    canDelete: hasPermission(role, "deleteAsset"),
    canDownload: hasPermission(role, "downloadAsset"),
    canEdit: hasPermission(role, "editScene"),
    canManageMembers: hasPermission(role, "manageMembers"),
    canUpload: hasPermission(role, "uploadAsset"),
    canCreateScene: hasPermission(role, "createScene"),
    canSelect: hasPermission(role, "selectAsset"),
    canMarkOk: hasPermission(role, "markOk"),
    canMarkBackup: hasPermission(role, "markBackup"),
  };
}
