"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useProjectStore } from "@/store/useProjectStore";

interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (projectId: string) => void;
}

/** 用 Canvas API 生成黑底白字封面（微软雅黑） */
function generateTextCover(name: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 270; // 16:9

  const ctx = canvas.getContext("2d")!;
  // 黑底
  ctx.fillStyle = "#0a0a0c";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 文字
  ctx.fillStyle = "#ece6d5";
  ctx.font = "bold 28px 'Microsoft YaHei', '微软雅黑', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // 多行截断
  const maxWidth = canvas.width - 80;
  const lines = wrapText(ctx, name, maxWidth, 3);
  const lineHeight = 40;
  const startY = canvas.height / 2 - ((lines.length - 1) * lineHeight) / 2;

  lines.forEach((line, i) => {
    ctx.fillText(line, canvas.width / 2, startY + i * lineHeight);
  });

  return canvas.toDataURL("image/png");
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const lines: string[] = [];
  let current = "";

  for (const char of text) {
    const test = current + char;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = char;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function CreateProjectModal({ open, onClose, onCreated }: CreateProjectModalProps) {
  const createProject = useProjectStore((s) => s.createProject);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState<string>("");
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName("");
      setDescription("");
      setCoverUrl("");
      setSubmitting(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const handleCoverFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setCoverUrl(url);
  }, []);

  const handleCoverDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingCover(true);
  };

  const handleCoverDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingCover(false);
  };

  const handleCoverDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingCover(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleCoverFile(file);
  };

  const handleSubmit = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    setSubmitting(true);

    // 如果没有上传封面，自动生成
    const finalCoverUrl = coverUrl || generateTextCover(trimmedName);
    const project = createProject(trimmedName, description.trim(), finalCoverUrl);
    onCreated(project.id);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === "Escape") {
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-bg-surface border border-border-primary rounded-2xl shadow-2xl shadow-black/50 w-full max-w-md mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="px-6 py-4 border-b border-border-primary">
          <h2 className="text-base font-semibold text-text-primary">新建项目</h2>
          <p className="text-xs text-text-tertiary mt-0.5">填写项目基本信息</p>
        </div>

        {/* 表单 */}
        <div className="px-6 py-5 space-y-4">
          {/* 封面上传区域 */}
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              项目封面
            </label>
            <div
              onDragOver={handleCoverDragOver}
              onDragLeave={handleCoverDragLeave}
              onDrop={handleCoverDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative aspect-[16/9] rounded-xl overflow-hidden cursor-pointer transition-all duration-200 group
                ${coverUrl
                  ? "border-2 border-border-primary"
                  : isDraggingCover
                    ? "border-2 border-dashed border-accent bg-accent/5"
                    : "border-2 border-dashed border-border-primary/50 bg-bg-tertiary/30 hover:border-border-accent/40 hover:bg-bg-tertiary/50"}
              `}
            >
              {coverUrl ? (
                <>
                  <img
                    src={coverUrl}
                    alt="项目封面"
                    className="w-full h-full object-cover"
                  />
                  {/* 重新选择蒙层 */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-xs text-white/80 font-medium">点击更换封面</span>
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-text-tertiary">
                  <svg
                    className={`w-8 h-8 mb-2 transition-colors ${isDraggingCover ? "text-accent" : ""}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <span className="text-xs">
                    {isDraggingCover ? "松开以上传" : "点击或拖拽上传封面"}
                  </span>
                  <span className="text-[10px] mt-0.5 opacity-50">
                    未上传将自动生成文字封面
                  </span>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleCoverFile(file);
                e.target.value = "";
              }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              项目名称 <span className="text-accent">*</span>
            </label>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="例如：深海回响、城市边界"
              className="w-full bg-bg-primary border border-border-primary rounded-lg px-3 py-2 text-sm text-text-primary
                placeholder:text-text-tertiary outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
              autoComplete="off"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              项目描述
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="简短描述项目内容、风格或用途"
              rows={3}
              className="w-full bg-bg-primary border border-border-primary rounded-lg px-3 py-2 text-sm text-text-primary
                placeholder:text-text-tertiary outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-none"
            />
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="px-6 py-4 border-t border-border-primary flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-bg-tertiary rounded-lg transition-colors cursor-pointer"
            disabled={submitting}
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!name.trim() || submitting}
            className={`px-5 py-2 text-sm font-medium rounded-lg transition-all cursor-pointer
              ${name.trim() && !submitting
                ? "bg-accent hover:bg-accent-hover text-bg-primary shadow-lg shadow-accent/20"
                : "bg-bg-tertiary text-text-tertiary cursor-not-allowed"}
            `}
          >
            {submitting ? "创建中..." : "创建项目"}
          </button>
        </div>
      </div>
    </div>
  );
}
