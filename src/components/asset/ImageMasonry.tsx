"use client";

import { useState, useRef, useEffect } from "react";
import { Asset, ASSET_VERSION_LABELS, ASSET_VERSION_COLORS } from "@/types";
import { useProjectStore } from "@/store/useProjectStore";
import { useUIStore } from "@/store/useUIStore";
import { SelectionCheckbox } from "./SelectionCheckbox";

interface ImageMasonryProps {
  assets: Asset[];
  onImageClick: (url: string) => void;
  onAssetClick: (assetId: string) => void;
  selectionEnabled?: boolean;
}

export function ImageMasonry({ assets, onImageClick, selectionEnabled = false }: ImageMasonryProps) {
  if (assets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <svg className="w-12 h-12 text-text-tertiary mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <p className="text-sm text-text-tertiary">暂无图片素材</p>
      </div>
    );
  }

  return (
    <div className="masonry">
      {assets.map((asset) => (
        <EditableImageCard key={asset.id} asset={asset} onImageClick={onImageClick} selectionEnabled={selectionEnabled} />
      ))}
    </div>
  );
}

function EditableImageCard({
  asset,
  onImageClick,
  selectionEnabled,
}: {
  asset: Asset;
  onImageClick: (url: string) => void;
  selectionEnabled: boolean;
}) {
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
    if (selectionEnabled) {
      toggleAssetSelection(asset.id);
    } else {
      onImageClick(asset.url);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    deleteAsset(asset.id);
  };

  const statusBadge = asset.assetStatus !== "normal" ? (
    <div className={`absolute top-1.5 right-1.5 z-10 text-[10px] font-semibold px-1.5 py-0.5 rounded
      ${asset.assetStatus === "ok"
        ? "bg-accent/90 text-bg-primary"
        : "bg-blue-500/80 text-white"}
    `}>
      {asset.assetStatus === "ok" ? "OK" : "备用"}
    </div>
  ) : null;

  return (
    <div className={`masonry-item group cursor-pointer`}>
      <div className="relative">
        <SelectionCheckbox assetId={asset.id} enabled={selectionEnabled} />
        {statusBadge}
        {/* 版本标签 — 左上角 */}
        {asset.version && (
          <div className={`absolute top-1.5 left-1.5 z-10 text-[10px] font-medium px-1.5 py-0.5 rounded ${ASSET_VERSION_COLORS[asset.version]}`}>
            {ASSET_VERSION_LABELS[asset.version]}
          </div>
        )}
        <div
          className={`relative aspect-[4/3] overflow-hidden rounded-lg transition-all duration-300 border-2 cursor-pointer
            ${isSelected
              ? "border-accent shadow-lg shadow-accent/20 brightness-105"
              : "border-border-secondary hover:border-border-accent hover:brightness-110"}
          `}
          onClick={handleCardClick}
        >
          <img
            src={asset.thumbnailUrl}
            alt={asset.fileName}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        {/* 选中态删除按钮 */}
        {isSelected && isSelectionMode && (
          <button
            onClick={handleDelete}
            className="absolute bottom-1.5 right-1.5 z-10 w-6 h-6 rounded-md bg-red-600/90 hover:bg-red-500 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
            title="删除此素材"
          >
            <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
          </button>
        )}
      </div>
      <div className="mt-1 px-0.5">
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
            className="w-full text-[10px] text-text-primary bg-bg-tertiary border border-accent/40 rounded px-1.5 py-0.5 outline-none"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <p
            className="text-[10px] text-text-tertiary truncate hover:text-text-secondary transition-colors"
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
