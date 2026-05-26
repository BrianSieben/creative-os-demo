"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Project, Scene, Shot, Asset, AssetStatus } from "@/types";
import { mockProjects, mockScenes } from "@/data/mock";

interface ProjectState {
  projects: Project[];
  scenes: Scene[];

  // 项目
  getProject: (id: string) => Project | undefined;
  createProject: (name: string, description: string, coverUrl?: string) => Project;

  // 场
  getScenesByProject: (projectId: string) => Scene[];
  moveScene: (projectId: string, activeId: string, overId: string) => void;
  addScene: (projectId: string, name: string) => void;

  // 镜头
  getShot: (shotId: string) => Shot | undefined;
  getShotsByScene: (sceneId: string) => Shot[];
  moveShot: (sceneId: string, activeId: string, overId: string) => void;
  addShot: (sceneId: string, name: string) => void;

  // 素材
  getAssetsByShot: (shotId: string) => Asset[];
  getAllAssetsByProject: (projectId: string) => Asset[];
  getAsset: (assetId: string) => Asset | undefined;
  deleteAsset: (assetId: string) => void;
  batchDeleteAssets: (assetIds: string[]) => void;
  renameAsset: (assetId: string, newName: string) => void;
  addAsset: (shotId: string, asset: Asset) => void;
  addAssets: (shotId: string, assets: Asset[]) => void;

  // 素材标记（OK图 / 备用图）
  markAssetStatus: (assetId: string, status: AssetStatus) => void;
  batchMarkAssetStatus: (assetIds: string[], status: AssetStatus) => void;
  getOkAssets: (projectId: string) => Asset[];
  getBackupAssets: (projectId: string) => Asset[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const createProjectStore = (set: any, get: any): ProjectState => ({
  projects: mockProjects,
  scenes: mockScenes,

  getProject: (id) => get().projects.find((p) => p.id === id),

  createProject: (name, description, coverUrl) => {
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name,
      description,
      coverUrl: coverUrl || "",
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ projects: [...state.projects, newProject] }));
    return newProject;
  },

  getScenesByProject: (projectId) =>
    get()
      .scenes.filter((s) => s.projectId === projectId)
      .sort((a, b) => a.sortOrder - b.sortOrder),

  moveScene: (projectId, activeId, overId) =>
    set((state) => {
      const projectScenes = state.scenes
        .filter((s) => s.projectId === projectId)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const oldIndex = projectScenes.findIndex((s) => s.id === activeId);
      const newIndex = projectScenes.findIndex((s) => s.id === overId);
      if (oldIndex === -1 || newIndex === -1) return state;

      const reordered = [...projectScenes];
      const [moved] = reordered.splice(oldIndex, 1);
      reordered.splice(newIndex, 0, moved);

      const updated = reordered.map((s, i) => ({ ...s, sortOrder: i + 1 }));
      const otherScenes = state.scenes.filter((s) => s.projectId !== projectId);
      return { scenes: [...otherScenes, ...updated] };
    }),

  addScene: (projectId, name) =>
    set((state) => {
      const projectScenes = state.scenes.filter(
        (s) => s.projectId === projectId
      );
      const newScene: Scene = {
        id: `scene-${Date.now()}`,
        projectId,
        name,
        template: "",
        sortOrder: projectScenes.length + 1,
        shots: [],
      };
      return { scenes: [...state.scenes, newScene] };
    }),

  getShot: (shotId) => {
    for (const scene of get().scenes) {
      const shot = scene.shots.find((s) => s.id === shotId);
      if (shot) return shot;
    }
    return undefined;
  },

  getShotsByScene: (sceneId) => {
    const scene = get().scenes.find((s) => s.id === sceneId);
    if (!scene) return [];
    return [...scene.shots].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  moveShot: (sceneId, activeId, overId) =>
    set((state) => {
      const scene = state.scenes.find((s) => s.id === sceneId);
      if (!scene) return state;

      const shots = [...scene.shots].sort((a, b) => a.sortOrder - b.sortOrder);
      const oldIndex = shots.findIndex((sh) => sh.id === activeId);
      const newIndex = shots.findIndex((sh) => sh.id === overId);
      if (oldIndex === -1 || newIndex === -1) return state;

      const reordered = [...shots];
      const [moved] = reordered.splice(oldIndex, 1);
      reordered.splice(newIndex, 0, moved);

      const updatedShots = reordered.map((sh, i) => ({ ...sh, sortOrder: i + 1 }));
      const updatedScene = { ...scene, shots: updatedShots };
      const otherScenes = state.scenes.filter((s) => s.id !== sceneId);
      return { scenes: [...otherScenes, updatedScene] };
    }),

  addShot: (sceneId, name) =>
    set((state) => {
      const sceneIdx = state.scenes.findIndex((s) => s.id === sceneId);
      if (sceneIdx === -1) return state;
      const scene = state.scenes[sceneIdx];
      const newShot: Shot = {
        id: `shot-${Date.now()}`,
        sceneId,
        name,
        shotTemplate: "",
        sortOrder: scene.shots.length + 1,
        assets: [],
      };
      const updatedScene = {
        ...scene,
        shots: [...scene.shots, newShot],
      };
      const newScenes = [...state.scenes];
      newScenes[sceneIdx] = updatedScene;
      return { scenes: newScenes };
    }),

  getAssetsByShot: (shotId) => {
    for (const scene of get().scenes) {
      const shot = scene.shots.find((s) => s.id === shotId);
      if (shot) return shot.assets;
    }
    return [];
  },

  getAllAssetsByProject: (projectId) => {
    const projectScenes = get().scenes.filter(
      (s) => s.projectId === projectId
    );
    const allAssets: Asset[] = [];
    for (const scene of projectScenes) {
      for (const shot of scene.shots) {
        allAssets.push(...shot.assets);
      }
    }
    return allAssets;
  },

  getAsset: (assetId) => {
    for (const scene of get().scenes) {
      for (const shot of scene.shots) {
        const asset = shot.assets.find((a) => a.id === assetId);
        if (asset) return asset;
      }
    }
    return undefined;
  },

  deleteAsset: (assetId) =>
    set((state) => {
      const newScenes = state.scenes.map((scene) => ({
        ...scene,
        shots: scene.shots.map((shot) => ({
          ...shot,
          assets: shot.assets.filter((a) => a.id !== assetId),
        })),
      }));
      return { scenes: newScenes };
    }),

  renameAsset: (assetId, newName) =>
    set((state) => {
      const newScenes = state.scenes.map((scene) => ({
        ...scene,
        shots: scene.shots.map((shot) => ({
          ...shot,
          assets: shot.assets.map((a) =>
            a.id === assetId ? { ...a, fileName: newName } : a
          ),
        })),
      }));
      return { scenes: newScenes };
    }),

  addAsset: (shotId, asset) =>
    set((state) => {
      const newScenes = state.scenes.map((scene) => ({
        ...scene,
        shots: scene.shots.map((shot) =>
          shot.id === shotId
            ? { ...shot, assets: [...shot.assets, asset] }
            : shot
        ),
      }));
      return { scenes: newScenes };
    }),

  addAssets: (shotId, assets) =>
    set((state) => {
      const newScenes = state.scenes.map((scene) => ({
        ...scene,
        shots: scene.shots.map((shot) =>
          shot.id === shotId
            ? { ...shot, assets: [...shot.assets, ...assets] }
            : shot
        ),
      }));
      return { scenes: newScenes };
    }),

  // ============ 素材标记（OK图 / 备用图）============
  markAssetStatus: (assetId, status) =>
    set((state) => ({
      scenes: state.scenes.map((scene) => ({
        ...scene,
        shots: scene.shots.map((shot) => ({
          ...shot,
          assets: shot.assets.map((a) =>
            a.id === assetId ? { ...a, assetStatus: status } : a
          ),
        })),
      })),
    })),

  batchMarkAssetStatus: (assetIds, status) =>
    set((state) => {
      const idSet = new Set(assetIds);
      return {
        scenes: state.scenes.map((scene) => ({
          ...scene,
          shots: scene.shots.map((shot) => ({
            ...shot,
            assets: shot.assets.map((a) =>
              idSet.has(a.id) ? { ...a, assetStatus: status } : a
            ),
          })),
        })),
      };
    }),

  getOkAssets: (projectId) => {
    const projectScenes = get().scenes.filter((s) => s.projectId === projectId);
    const result: Asset[] = [];
    for (const scene of projectScenes) {
      for (const shot of scene.shots) {
        result.push(...shot.assets.filter((a) => a.assetStatus === "ok"));
      }
    }
    return result;
  },

  getBackupAssets: (projectId) => {
    const projectScenes = get().scenes.filter((s) => s.projectId === projectId);
    const result: Asset[] = [];
    for (const scene of projectScenes) {
      for (const shot of scene.shots) {
        result.push(...shot.assets.filter((a) => a.assetStatus === "backup"));
      }
    }
    return result;
  },

  batchDeleteAssets: (assetIds) =>
    set((state) => {
      const idSet = new Set(assetIds);
      return {
        scenes: state.scenes.map((scene) => ({
          ...scene,
          shots: scene.shots.map((shot) => ({
            ...shot,
            assets: shot.assets.filter((a) => !idSet.has(a.id)),
          })),
        })),
      };
    }),
});

export const useProjectStore = create<ProjectState>()(
  persist(createProjectStore, {
    name: "project-storage",
    partialize: (state) => ({
      projects: state.projects,
      scenes: state.scenes,
    }),
  })
);
