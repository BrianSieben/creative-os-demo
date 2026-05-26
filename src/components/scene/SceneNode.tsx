"use client";

import { useState, useMemo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Scene } from "@/types";
import { useUIStore } from "@/store/useUIStore";
import { useProjectStore } from "@/store/useProjectStore";
import { usePermission } from "@/store/permissions";
import { ShotNode } from "./ShotNode";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";

interface SceneNodeProps {
  scene: Scene;
  selectedShotId: string | null;
}

export function SceneNode({ scene, selectedShotId }: SceneNodeProps) {
  const toggleScene = useUIStore((s) => s.toggleScene);
  const expandedSceneIds = useUIStore((s) => s.expandedSceneIds);
  const setSelectedShotId = useUIStore((s) => s.setSelectedShotId);
  const moveShot = useProjectStore((s) => s.moveShot);
  const addShot = useProjectStore((s) => s.addShot);
  const { canCreateScene } = usePermission();

  const [isAddingShot, setIsAddingShot] = useState(false);
  const [newShotName, setNewShotName] = useState("");

  const isExpanded = expandedSceneIds.has(scene.id);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: scene.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const shots = useMemo(
    () => [...scene.shots].sort((a, b) => a.sortOrder - b.sortOrder),
    [scene.shots]
  );

  const shotIds = shots.map((s) => s.id);
  const totalAssets = shots.reduce((sum, sh) => sum + sh.assets.length, 0);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    moveShot(scene.id, String(active.id), String(over.id));
  };

  const handleAddShot = () => {
    if (newShotName.trim()) {
      addShot(scene.id, newShotName.trim());
      setNewShotName("");
      setIsAddingShot(false);
      if (!isExpanded) toggleScene(scene.id);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`mb-0.5 ${isDragging ? "shadow-lg z-10" : ""}`}
    >
      {/* 场头部 */}
      <div
        className={`flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors group ${
          isExpanded ? "bg-bg-tertiary" : "hover:bg-bg-tertiary/50"
        }`}
      >
        {/* 拖拽手柄 */}
        <button
          {...attributes}
          {...listeners}
          className="flex-shrink-0 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity text-text-tertiary hover:text-text-secondary"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="9" cy="5" r="1.5" />
            <circle cx="15" cy="5" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="9" cy="19" r="1.5" />
            <circle cx="15" cy="19" r="1.5" />
          </svg>
        </button>

        {/* 展开/折叠 */}
        <button
          onClick={(e) => { e.stopPropagation(); toggleScene(scene.id); }}
          className="flex-shrink-0 w-4 h-4 flex items-center justify-center text-text-tertiary cursor-pointer"
        >
          <svg
            className={`w-3 h-3 transition-transform duration-200 ${isExpanded ? "rotate-90" : ""}`}
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>

        {/* 场名称 */}
        <div className="flex-1 min-w-0" onClick={() => toggleScene(scene.id)}>
          <span className="text-sm font-medium text-text-primary truncate block">
            {scene.name}
          </span>
        </div>

        {/* 素材数量 */}
        {totalAssets > 0 && (
          <span className="text-xs text-text-tertiary bg-bg-elevated px-1.5 py-0.5 rounded-full flex-shrink-0">
            {totalAssets}
          </span>
        )}
      </div>

      {/* 镜头列表 */}
      {isExpanded && (
        <div className="ml-5 pl-3 border-l-2 border-border-primary">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis]}
          >
            <SortableContext items={shotIds} strategy={verticalListSortingStrategy}>
              {shots.map((shot) => (
                <ShotNode key={shot.id} shot={shot} isSelected={selectedShotId === shot.id} />
              ))}
            </SortableContext>
          </DndContext>

          {/* 添加镜头 */}
          {canCreateScene && (
            <div className="mt-0.5">
              {isAddingShot ? (
                <input
                  autoFocus
                  value={newShotName}
                  onChange={(e) => setNewShotName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddShot();
                    if (e.key === "Escape") { setIsAddingShot(false); setNewShotName(""); }
                  }}
                  onBlur={() => {
                    if (!newShotName.trim()) { setIsAddingShot(false); setNewShotName(""); }
                    else handleAddShot();
                  }}
                  placeholder="输入镜头名称..."
                  className="w-full px-2 py-1 text-xs border border-border-accent rounded-md focus:outline-none focus:ring-1 focus:ring-accent/50 bg-bg-tertiary text-text-primary placeholder:text-text-tertiary"
                />
              ) : (
                <button
                  onClick={() => {
                    setIsAddingShot(true);
                    setNewShotName(`第${shots.length + 1}镜`);
                  }}
                  className="w-full text-left px-2 py-1.5 text-xs text-text-tertiary hover:text-accent hover:bg-accent-dim/50 rounded-md transition-colors cursor-pointer"
                >
                  + 新建镜头
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
