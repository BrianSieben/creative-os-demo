"use client";

import { useUIStore } from "@/store/useUIStore";

interface SelectionCheckboxProps {
  assetId: string;
  enabled: boolean;
}

export function SelectionCheckbox({ assetId, enabled }: SelectionCheckboxProps) {
  const selectedAssetIds = useUIStore((s) => s.selectedAssetIds);
  const toggleAssetSelection = useUIStore((s) => s.toggleAssetSelection);

  if (!enabled) return null;

  const isSelected = selectedAssetIds.has(assetId);

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        toggleAssetSelection(assetId);
      }}
      className={`
        absolute top-1.5 left-1.5 z-10 w-5 h-5 rounded-md
        flex items-center justify-center
        transition-all duration-200 cursor-pointer
        ${isSelected
          ? "bg-accent shadow-lg shadow-accent/30 scale-100"
          : "bg-black/40 backdrop-blur-sm border border-white/20 hover:scale-110"}
      `}
      title={isSelected ? "取消选中" : "选中此素材"}
    >
      {isSelected && (
        <svg
          className="w-3 h-3 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </button>
  );
}
