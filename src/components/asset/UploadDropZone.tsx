"use client";

import { useState, useCallback, useRef } from "react";
import { useUIStore } from "@/store/useUIStore";
import { useProjectStore } from "@/store/useProjectStore";
import { processFiles } from "@/hooks/useFileUpload";

interface UploadDropZoneProps {
  shotId: string;
  mediaType?: "image" | "video";
}

export function UploadDropZone({ shotId, mediaType = "image" }: UploadDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dragCounter = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const userName = useUIStore((s) => s.userName);
  const addAssets = useProjectStore((s) => s.addAssets);

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const assets = await processFiles(files, {
        shotId,
        uploadedBy: userName || "Creative",
      });
      if (assets.length > 0) {
        addAssets(shotId, assets);
      }
    },
    [shotId, userName, addAssets]
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      dragCounter.current = 0;

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles]
  );

  const handleClickUpload = () => {
    fileInputRef.current?.click();
  };

  const isImage = mediaType === "image";
  const dragLabel = isImage ? "拖拽图片到此处" : "拖拽视频到此处";
  const clickLabel = isImage ? "点击上传图片" : "点击上传视频";
  const acceptType = isImage ? "image/*" : "video/*";

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={acceptType}
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFiles(e.target.files);
            e.target.value = "";
          }
        }}
      />
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleClickUpload}
        className={`
          flex flex-col items-center justify-center py-16 rounded-2xl border-2 border-dashed
          transition-all duration-300 cursor-pointer
          ${isDragging
            ? "border-accent bg-accent/5 scale-[1.01]"
            : "border-border-primary/50 bg-bg-tertiary/30 hover:border-border-accent/40 hover:bg-bg-tertiary/50"}
        `}
      >
        <svg
          className={`w-10 h-10 mb-3 transition-colors ${isDragging ? "text-accent" : "text-text-tertiary"}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <p className={`text-sm font-medium transition-colors ${isDragging ? "text-accent" : "text-text-secondary"}`}>
          {isDragging ? "松开以上传文件" : dragLabel}
        </p>
        <p className="mt-1 text-xs text-text-tertiary">
          {clickLabel}
        </p>
        <p className="mt-0.5 text-[10px] text-text-tertiary opacity-50">
          {isImage ? "支持 JPG、PNG、GIF、WebP" : "支持 MP4、MOV、WebM"}
        </p>
      </div>
    </>
  );
}
