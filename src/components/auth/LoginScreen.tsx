"use client";

import { useState } from "react";
import { useUIStore } from "@/store/useUIStore";

export function LoginScreen() {
  const login = useUIStore((s) => s.login);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    const name = username.trim() || "访客";
    login(name);
  };

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-6 relative overflow-hidden">
      {/* 背景纹理 */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, #c4a24a 1px, transparent 1px), radial-gradient(circle at 80% 30%, #c4a24a 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* 装饰光晕 */}
      <div className="absolute top-1/4 -left-40 w-96 h-96 bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-40 w-80 h-80 bg-accent/8 rounded-full blur-[100px] pointer-events-none" />

      {/* 登录卡片 */}
      <div className="relative w-full max-w-md">
        {/* 顶部装饰线 */}
        <div className="cinematic-divider mb-10" />

        {/* 标题区 */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent to-accent-hover flex items-center justify-center shadow-lg shadow-accent/20">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0a0a0c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="23 7 16 12 23 17 23 7" />
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
              </svg>
            </div>
            <span className="text-xs tracking-[0.3em] uppercase text-accent font-medium">
              Creative Asset OS
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-wide text-text-primary mb-2">
            影视素材管理
          </h1>
          <p className="text-sm text-text-tertiary tracking-wide">
            Film Asset Management System
          </p>
        </div>

        {/* 登录表单 */}
        <div className="bg-bg-secondary border border-border-primary rounded-2xl p-8 space-y-5 backdrop-blur-sm">
          {/* 用户名 */}
          <div className="space-y-1.5">
            <label className="text-xs text-text-secondary tracking-wider uppercase">
              用户名
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              placeholder="请输入用户名"
              className="w-full px-4 py-3 bg-bg-primary border border-border-primary rounded-xl text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
            />
          </div>

          {/* 密码 */}
          <div className="space-y-1.5">
            <label className="text-xs text-text-secondary tracking-wider uppercase">
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              placeholder="请输入密码"
              className="w-full px-4 py-3 bg-bg-primary border border-border-primary rounded-xl text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
            />
          </div>

          {/* 登录按钮 */}
          <button
            onClick={handleLogin}
            disabled={!username.trim() && !password.trim()}
            className="w-full py-3 bg-accent text-text-inverse rounded-xl text-sm font-semibold tracking-wide hover:bg-accent-hover transition-all duration-300 shadow-lg shadow-accent/20 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            登 录
          </button>

          {/* 分割线 */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border-primary" />
            <span className="text-xs text-text-tertiary tracking-wider">测试入口</span>
            <div className="flex-1 h-px bg-border-primary" />
          </div>

          {/* 一键登录 */}
          <button
            onClick={() => login("测试用户")}
            className="w-full py-3 bg-bg-tertiary border border-border-accent text-accent rounded-xl text-sm font-medium tracking-wide hover:bg-bg-elevated hover:border-accent/40 transition-all duration-300 cursor-pointer"
          >
            ⚡ 一键登录（测试专用）
          </button>
        </div>

        {/* 底部信息 */}
        <p className="text-center mt-6 text-xs text-text-tertiary tracking-wide">
          Powered by AI Creative Asset OS
        </p>

        {/* 底部装饰线 */}
        <div className="cinematic-divider mt-8" />
      </div>
    </div>
  );
}
