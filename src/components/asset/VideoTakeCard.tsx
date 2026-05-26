"use client";

import { useState, useRef, useEffect } from "react";
import { Asset, ASSET_VERSION_LABELS, ASSET_VERSION_COLORS } from "@/types";
import { useProjectStore } from "@/store/useProjectStore";
import { useUIStore } from "@/store/useUIStore";
import { SelectionCheckbox } from "./SelectionCheckbox";

interface VideoTakeCardProps {
  asset: Asset;
  onClick: (assetId: string) => void;
  selectionEnabled?: boolean;
}

export function VideoTakeCard({ asset, onClick, selectionEnabled = false }: VideoTakeCardProps) {
  const renameAsset = useProjectStore((s) => s.renameAsset);
  const deleteAsset = useProjectStore((s) => s.deleteAsset);
  const selectedAssetIds = useUIStore((s) => s.selectedAssetIds);
  const toggleAssetSelection = useUIStore((s) => s.toggleAssetSelection);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(asset.fileName);
  const inputRef = useRef<HTMLInputElement>(null);
  const isSelected = selectedAssetIds.has(asset.id);
  const isSelectionMode = selectionEnabled && selectedAssetIds.size > 0;

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== asset.fileName) {
      renameAsset(asset.id, trimmed);
    } else {
      setDraft(asset.fileName);
    }
    setEditing(false);
  };

  const handleCardClick = () => {
    if (editing) return;
    if (selectionEnabled) {
      toggleAssetSelection(asset.id);
    } else {
      onClick(asset.id);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    deleteAsset(asset.id);
  };

  return (
    <div
      onClick={handleCardClick}
      className={`bg-bg-secondary rounded-lg border-2 overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer group
        ${isSelected
          ? "border-accent shadow-lg shadow-accent/20"
          : "border-border-primary hover:border-border-accent hover:shadow-accent/5"}
      `}
    >
      {/* 缩略图 */}
      <div className="relative aspect-video bg-black overflow-hidden">
        <SelectionCheckbox assetId={asset.id} enabled={selectionEnabled} />

        {/* 状态徽章 */}
        {asset.assetStatus !== "normal" && (
          <div className={`absolute top-1.5 right-1.5 z-10 text-[10px] font-semibold px-1.5 py-0.5 rounded
            ${asset.assetStatus === "ok"
              ? "bg-accent/90 text-bg-primary"
              : "bg-blue-500/80 text-white"}
          `}>
            {asset.assetStatus === "ok" ? "OK" : "备用"}
          </div>
        )}

        <img
          src={asset.thumbnailUrl}
          alt={asset.fileName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full bg-white/90 shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg className="w-4 h-4 text-gray-800 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5,3 19,12 5,21" />
            </svg>
          </div>
        </div>
        {/* Take# + 版本标签 — 左上角 */}
        <div className="absolute top-1.5 left-1.5 z-10 flex items-center gap-1">
          {asset.takeNumber && (
            <div className="bg-black/60 text-text-primary text-[10px] px-1.5 py-0.5 rounded font-mono">
              Take #{String(asset.takeNumber).padStart(2, "0")}
            </div>
          )}
          {asset.version && (
            <div className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${ASSET_VERSION_COLORS[asset.version]}`}>
              {ASSET_VERSION_LABELS[asset.version]}
            </div>
          )}
        </div>
        {asset.duration && (
          <div className="absolute bottom-1.5 right-1.5 bg-black/70 text-text-primary text-[10px] px-1 py-0.5 rounded font-mono">
            {asset.duration}
          </div>
        )}

        {/* 选中态删除按钮 */}
        {isSelected && isSelectionMode && (
          <button
            onClick={handleDelete}
            className="absolute bottom-1.5 left-1.5 z-10 w-6 h-6 rounded-md bg-red-600/90 hover:bg-red-500 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
            title="删除此素材"
          >
            <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
          </button>
        )}
      </div>

      {/* 信息 */}
      <div className="p-2">
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-[10px] font-medium text-text-primary">
            Take #{String(asset.takeNumber || 1).padStart(2, "0")}
          </span>
          <span className="text-[10px] text-text-tertiary">{asset.duration || "—"}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-text-tertiary mb-0.5">
          <span>{asset.resolution || "—"}</span>
        </div>
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit();
              if (e.key === "Escape") {
                setDraft(asset.fileName);
                setEditing(false);
              }
            }}
            className="w-full text-[10px] text-text-primary bg-bg-tertiary border border-accent/40 rounded px-1.5 py-0.5 outline-none font-mono"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <p
            className="text-[10px] text-text-secondary truncate font-mono hover:text-accent transition-colors cursor-text"
            onClick={(e) => {
              e.stopPropagation();
              setDraft(asset.fileName);
              setEditing(true);
            }}
            title="点击编辑文件名"
          >
            {asset.fileName}
          </p>
        )}
      </div>
    </div>
  );
}
