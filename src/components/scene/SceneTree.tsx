"use client";

import { useState, useMemo } from "react";
import { useProjectStore } from "@/store/useProjectStore";
import { useUIStore } from "@/store/useUIStore";
import { usePermission } from "@/store/permissions";
import { SceneNode } from "./SceneNode";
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

interface SceneTreeProps {
  projectId: string;
}

export function SceneTree({ projectId }: SceneTreeProps) {
  const allScenes = useProjectStore((s) => s.scenes);
  const allProjects = useProjectStore((s) => s.projects);
  const moveScene = useProjectStore((s) => s.moveScene);
  const addScene = useProjectStore((s) => s.addScene);
  const setSelectedShotId = useUIStore((s) => s.setSelectedShotId);
  const selectedShotId = useUIStore((s) => s.selectedShotId);
  const expandAll = useUIStore((s) => s.expandAll);
  const { canCreateScene } = usePermission();

  const scenes = useMemo(
    () =>
      allScenes
        .filter((s) => s.projectId === projectId)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [allScenes, projectId]
  );

  const project = useMemo(
    () => allProjects.find((p) => p.id === projectId),
    [allProjects, projectId]
  );

  const [isAdding, setIsAdding] = useState(false);
  const [newSceneName, setNewSceneName] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    moveScene(projectId, String(active.id), String(over.id));
  };

  const handleAddScene = () => {
    if (newSceneName.trim()) {
      addScene(projectId, newSceneName.trim());
      setNewSceneName("");
      setIsAdding(false);
    }
  };

  const totalAssets = scenes.reduce(
    (sum, s) => sum + s.shots.reduce((s2, sh) => s2 + sh.assets.length, 0),
    0
  );

  const sceneIds = scenes.map((s) => s.id);

  return (
    <div className="h-full flex flex-col bg-bg-sidebar border-r border-border-primary">
      {/* 项目头部 */}
      <div className="p-4 border-b border-border-primary">
        <h2 className="font-semibold text-text-primary truncate text-sm">
          {project?.name || "项目"}
        </h2>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-text-tertiary">
            {scenes.length} 场 · {totalAssets} 素材
          </span>
        </div>
      </div>

      {/* 操作栏 */}
      <div className="px-3 py-2 flex items-center gap-2">
        <button
          onClick={() => expandAll(sceneIds)}
          className="text-xs text-text-secondary hover:text-text-primary px-2 py-1 rounded-md hover:bg-bg-hover transition-colors cursor-pointer"
        >
          全部展开
        </button>
        {canCreateScene && (
          <button
            onClick={() => {
              setIsAdding(true);
              setNewSceneName(`第${scenes.length + 1}场`);
            }}
            className="ml-auto text-xs font-medium text-accent hover:text-accent-hover px-2 py-1 rounded-md hover:bg-accent-dim transition-colors cursor-pointer"
          >
            + 新建场
          </button>
        )}
      </div>

      {/* 场列表 */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {isAdding && (
          <div className="px-2 py-1.5 mb-1">
            <input
              autoFocus
              value={newSceneName}
              onChange={(e) => setNewSceneName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddScene();
                if (e.key === "Escape") {
                  setIsAdding(false);
                  setNewSceneName("");
                }
              }}
              onBlur={() => {
                if (!newSceneName.trim()) {
                  setIsAdding(false);
                  setNewSceneName("");
                } else {
                  handleAddScene();
                }
              }}
              placeholder="输入场次名称..."
              className="w-full px-2 py-1.5 text-sm border border-border-accent rounded-md focus:outline-none focus:ring-1 focus:ring-accent/50 bg-bg-tertiary text-text-primary placeholder:text-text-tertiary"
            />
          </div>
        )}

        {scenes.length === 0 && !isAdding && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-xs text-text-tertiary">暂无场景</p>
            {canCreateScene && (
              <button
                onClick={() => setIsAdding(true)}
                className="mt-2 text-xs text-accent hover:text-accent-hover cursor-pointer"
              >
                创建第一个场景
              </button>
            )}
          </div>
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis]}
        >
          <SortableContext items={sceneIds} strategy={verticalListSortingStrategy}>
            {scenes.map((scene) => (
              <SceneNode key={scene.id} scene={scene} selectedShotId={selectedShotId} />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
