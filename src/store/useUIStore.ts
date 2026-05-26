"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AppRole, AssetCategory } from "@/types";

type AssetFilter = "all" | "ok" | "backup";
type CategoryFilter = AssetCategory | "all";

interface UIState {
  // 认证
  isAuthenticated: boolean;
  userName: string;
  login: (name: string) => void;
  logout: () => void;

  // 角色
  currentRole: AppRole;
  setRole: (role: AppRole) => void;

  // 选中的镜头 ID
  selectedShotId: string | null;
  setSelectedShotId: (id: string | null) => void;

  // 素材详情面板
  panelOpen: boolean;
  panelAssetId: string | null;
  openPanel: (assetId: string) => void;
  closePanel: () => void;

  // Lightbox
  lightboxOpen: boolean;
  lightboxUrl: string | null;
  openLightbox: (url: string) => void;
  closeLightbox: () => void;

  // 展开的场 ID 集合
  expandedSceneIds: Set<string>;
  toggleScene: (sceneId: string) => void;
  expandAll: (sceneIds: string[]) => void;

  // 导演选片
  selectedAssetIds: Set<string>;
  toggleAssetSelection: (assetId: string) => void;
  selectAssets: (assetIds: string[]) => void;
  clearAssetSelection: () => void;
  isAssetSelected: (assetId: string) => boolean;

  // 素材筛选（OK图 / 备用图）
  assetFilter: AssetFilter;
  setAssetFilter: (filter: AssetFilter) => void;

  // 素材分类筛选（人物角色 / 场景 / 道具 / 服装）
  assetCategory: CategoryFilter;
  setAssetCategory: (cat: CategoryFilter) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      userName: "",
      login: (name) => set({ isAuthenticated: true, userName: name }),
      logout: () => set({ isAuthenticated: false, userName: "" }),

      currentRole: "director",
      setRole: (role) => set({ currentRole: role }),

      selectedShotId: null,
      setSelectedShotId: (id) => set({ selectedShotId: id }),

      panelOpen: false,
      panelAssetId: null,
      openPanel: (assetId) => set({ panelOpen: true, panelAssetId: assetId }),
      closePanel: () => set({ panelOpen: false, panelAssetId: null }),

      lightboxOpen: false,
      lightboxUrl: null,
      openLightbox: (url) => set({ lightboxOpen: true, lightboxUrl: url }),
      closeLightbox: () => set({ lightboxOpen: false, lightboxUrl: null }),

      expandedSceneIds: new Set<string>(),
      toggleScene: (sceneId) =>
        set((state) => {
          const next = new Set(state.expandedSceneIds);
          if (next.has(sceneId)) next.delete(sceneId);
          else next.add(sceneId);
          return { expandedSceneIds: next };
        }),
      expandAll: (sceneIds) =>
        set(() => ({ expandedSceneIds: new Set(sceneIds) })),

      selectedAssetIds: new Set<string>(),
      toggleAssetSelection: (assetId) =>
        set((state) => {
          const next = new Set(state.selectedAssetIds);
          if (next.has(assetId)) next.delete(assetId);
          else next.add(assetId);
          return { selectedAssetIds: next };
        }),
      selectAssets: (assetIds) =>
        set((state) => {
          const next = new Set(state.selectedAssetIds);
          for (const id of assetIds) next.add(id);
          return { selectedAssetIds: next };
        }),
      clearAssetSelection: () =>
        set({ selectedAssetIds: new Set<string>() }),
      isAssetSelected: (assetId) => {
        return useUIStore.getState().selectedAssetIds.has(assetId);
      },

      assetFilter: "all",
      setAssetFilter: (filter) => set({ assetFilter: filter }),

      assetCategory: "all",
      setAssetCategory: (cat) => set({ assetCategory: cat }),
    }),
    {
      name: "ui-storage",
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        userName: state.userName,
        currentRole: state.currentRole,
        selectedShotId: state.selectedShotId,
        expandedSceneIds: [...state.expandedSceneIds],
        assetFilter: state.assetFilter,
        assetCategory: state.assetCategory,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...(persisted as Partial<UIState>),
        // 恢复 Set 类型
        expandedSceneIds: new Set<string>(
          (persisted as Record<string, unknown>)?.expandedSceneIds as string[] || []
        ),
        // 以下状态不持久化，始终用默认值
        selectedAssetIds: new Set<string>(),
        panelOpen: false,
        panelAssetId: null,
        lightboxOpen: false,
        lightboxUrl: null,
      }),
    }
  )
);
