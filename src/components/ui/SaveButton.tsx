"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useProjectStore } from "@/store/useProjectStore";

type SaveStatus = "idle" | "saving" | "saved" | "error";

export function SaveButton() {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 监听 store 变更，状态从 "saved" 回到 "idle" 时表示有未保存变更
  // persist 中间件自动写 localStorage，这里的按钮是显式确认保存
  const handleSave = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    setStatus("saving");

    try {
      // 强制触发 persist 中间件写入 localStorage
      const projectState = useProjectStore.getState();

      // 触发 zustand persist 的 flush：做一个微小更新再还原
      useProjectStore.setState({
        projects: [...projectState.projects],
      });

      // 短暂延迟模拟保存完成
      setTimeout(() => {
        setStatus("saved");
        timerRef.current = setTimeout(() => setStatus("idle"), 2500);
      }, 300);
    } catch {
      setStatus("error");
      timerRef.current = setTimeout(() => setStatus("idle"), 3000);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const statusConfig: Record<SaveStatus, { icon: string; label: string; className: string }> = {
    idle: {
      icon: "M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z M17 21v-8H7v8 M7 3v5h8",
      label: "保存",
      className: "text-text-secondary hover:text-accent",
    },
    saving: {
      icon: "M12 2a10 10 0 1010 10",
      label: "保存中...",
      className: "text-accent",
    },
    saved: {
      icon: "M20 6L9 17l-5-5",
      label: "已保存",
      className: "text-green-400",
    },
    error: {
      icon: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
      label: "保存失败",
      className: "text-red-400",
    },
  };

  const cfg = statusConfig[status];

  return (
    <button
      onClick={handleSave}
      disabled={status === "saving"}
      className={`flex items-center gap-1.5 text-xs transition-colors duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${cfg.className}`}
      title="保存当前项目状态到本地"
    >
      <svg
        className={`w-3.5 h-3.5 ${status === "saving" ? "animate-spin" : ""}`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={cfg.icon} />
      </svg>
      <span>{cfg.label}</span>
    </button>
  );
}
