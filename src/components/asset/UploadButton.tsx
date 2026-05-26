"use client";

import { useRef, useCallback } from "react";
import { useUIStore } from "@/store/useUIStore";
import { useProjectStore } from "@/store/useProjectStore";
import { processFiles } from "@/hooks/useFileUpload";

interface UploadButtonProps {
  shotId: string;
  mediaType?: "image" | "video";
  onUploaded?: (hasImages: boolean, hasVideos: boolean) => void;
}

export function UploadButton({ shotId, mediaType = "image", onUploaded }: UploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const userName = useUIStore((s) => s.userName);
  const addAssets = useProjectStore((s) => s.addAssets);

  const handleFiles = useCallback(
    async (files: FileList) => {
      const assets = await processFiles(files, { shotId, uploadedBy: userName || "Creative" });
      if (assets.length === 0) return;
      addAssets(shotId, assets);

      const hasImages = assets.some((a) => a.type === "image");
      const hasVideos = assets.some((a) => a.type === "video");
      onUploaded?.(hasImages, hasVideos);
    },
    [shotId, userName, addAssets, onUploaded]
  );

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={mediaType === "image" ? "image/*" : "video/*"}
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFiles(e.target.files);
            e.target.value = ""; // 允许重复选择同一文件
          }
        }}
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-1.5 bg-accent hover:bg-accent-hover text-bg-primary text-xs font-medium px-3 py-1.5 rounded-lg transition-colors duration-200 cursor-pointer"
      >
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        <span>{mediaType === "image" ? "上传图片" : "上传视频"}</span>
      </button>
    </>
  );
}
