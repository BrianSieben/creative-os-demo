"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Shot } from "@/types";
import { useUIStore } from "@/store/useUIStore";

interface ShotNodeProps {
  shot: Shot;
  isSelected: boolean;
}

export function ShotNode({ shot, isSelected }: ShotNodeProps) {
  const setSelectedShotId = useUIStore((s) => s.setSelectedShotId);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: shot.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const assetCount = shot.assets.length;

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => setSelectedShotId(shot.id)}
      className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-all group relative ${
        isSelected
          ? "bg-accent-dim text-accent"
          : "hover:bg-bg-tertiary text-text-secondary"
      } ${isDragging ? "shadow-lg z-10 bg-bg-elevated" : ""}`}
    >
      {/* 选中指示条 */}
      {isSelected && (
        <div className="absolute left-0 top-1 bottom-1 w-0.5 bg-accent rounded-full" />
      )}

      {/* 拖拽手柄 */}
      <button
        {...attributes}
        {...listeners}
        className="flex-shrink-0 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity text-text-tertiary hover:text-text-secondary"
      >
        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="9" cy="5" r="1.5" />
          <circle cx="15" cy="5" r="1.5" />
          <circle cx="9" cy="12" r="1.5" />
          <circle cx="15" cy="12" r="1.5" />
          <circle cx="9" cy="19" r="1.5" />
          <circle cx="15" cy="19" r="1.5" />
        </svg>
      </button>

      {/* 镜头图标 */}
      <svg
        className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? "text-accent" : "text-text-tertiary"}`}
        viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      >
        <polygon points="23 7 16 12 23 17 23 7" />
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
      </svg>

      {/* 镜头名称 */}
      <span className="text-xs truncate flex-1">{shot.name}</span>

      {/* 素材 badge */}
      {assetCount > 0 && (
        <span
          className={`text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0 ${
            isSelected
              ? "bg-accent/20 text-accent"
              : "bg-bg-elevated text-text-tertiary"
          }`}
        >
          {assetCount}
        </span>
      )}
    </div>
  );
}
