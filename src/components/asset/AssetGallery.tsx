"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useProjectStore } from "@/store/useProjectStore";
import { useUIStore } from "@/store/useUIStore";
import { usePermission } from "@/store/permissions";
import { Asset, AssetCategory, ASSET_CATEGORY_LABELS } from "@/types";
import { TabBar } from "@/components/ui/TabBar";
import { ImageMasonry } from "./ImageMasonry";
import { VideoTakeCard } from "./VideoTakeCard";
import { UploadButton } from "./UploadButton";
import { UploadDropZone } from "./UploadDropZone";
import { ProjectStatsBar } from "./ProjectStatsBar";

interface AssetGalleryProps {
  projectId: string;
}

export function AssetGallery({ projectId }: AssetGalleryProps) {
  const allScenes = useProjectStore((s) => s.scenes);
  const selectedShotId = useUIStore((s) => s.selectedShotId);
  const assetFilter = useUIStore((s) => s.assetFilter);
  const setAssetFilter = useUIStore((s) => s.setAssetFilter);
  const assetCategory = useUIStore((s) => s.assetCategory);
  const setAssetCategory = useUIStore((s) => s.setAssetCategory);
  const openLightbox = useUIStore((s) => s.openLightbox);
  const openPanel = useUIStore((s) => s.openPanel);
  const { canUpload, canSelect } = usePermission();

  const [activeTab, setActiveTab] = useState<"image" | "video">("image");

  // 当前镜头下所有素材
  const allAssets = useMemo(() => {
    const projectScenes = allScenes.filter((s) => s.projectId === projectId);
    if (selectedShotId) {
      for (const scene of allScenes) {
        const shot = scene.shots.find((sh) => sh.id === selectedShotId);
        if (shot) return shot.assets;
      }
    }
    const result: Asset[] = [];
    for (const scene of projectScenes) {
      for (const shot of scene.shots) {
        result.push(...shot.assets);
      }
    }
    return result;
  }, [allScenes, projectId, selectedShotId]);

  // 按 assetFilter + assetCategory 筛选后的素材
  const filteredAssets = useMemo(() => {
    let result = allAssets;
    if (assetFilter !== "all") {
      result = result.filter((a) => a.assetStatus === assetFilter);
    }
    if (assetCategory !== "all") {
      result = result.filter((a) => a.category === assetCategory);
    }
    return result;
  }, [allAssets, assetFilter, assetCategory]);

  const currentShot = useMemo(() => {
    if (!selectedShotId) return null;
    for (const scene of allScenes) {
      const shot = scene.shots.find((sh) => sh.id === selectedShotId);
      if (shot) return shot;
    }
    return null;
  }, [allScenes, selectedShotId]);

  const images = useMemo(() => filteredAssets.filter((a) => a.type === "image"), [filteredAssets]);
  const videos = useMemo(() => filteredAssets.filter((a) => a.type === "video"), [filteredAssets]);

  // 状态计数
  const okCount = useMemo(() => allAssets.filter((a) => a.assetStatus === "ok").length, [allAssets]);
  const backupCount = useMemo(() => allAssets.filter((a) => a.assetStatus === "backup").length, [allAssets]);

  const tabs = [
    { key: "image", label: "图片", count: images.length },
    { key: "video", label: "视频", count: videos.length },
  ];

  const handleUploaded = useCallback((hasImages: boolean, hasVideos: boolean) => {
    if (hasImages && activeTab !== "image") setActiveTab("image");
    else if (!hasImages && hasVideos && activeTab !== "video") setActiveTab("video");
  }, [activeTab]);

  // 分类下拉开关
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭下拉菜单
  useEffect(() => {
    if (!categoryDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoryDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [categoryDropdownOpen]);

  // 合并的筛选标签：全部 | 项目资产 ▼ | OK 图 | 备用图
  const filterTabsWithCount = useMemo(() => [
    { key: "all", label: "全部" },
    { key: "assets", label: assetCategory === "all" ? "项目资产" : ASSET_CATEGORY_LABELS[assetCategory] },
    { key: "ok", label: "OK 图" },
    { key: "backup", label: "备用图" },
  ] as const, [assetCategory]);

  // 分类子项
  const categoryOptions: { key: AssetCategory; label: string; count: number }[] = useMemo(() => {
    const catKeys: AssetCategory[] = ["character", "scene", "prop", "costume"];
    return catKeys.map((ck) => ({
      key: ck,
      label: ASSET_CATEGORY_LABELS[ck],
      count: allAssets.filter((a) => a.category === ck).length,
    }));
  }, [allAssets]);

  const renderFilterCount = (tab: { key: string; label: string }) => {
    if (tab.key === "all" || tab.key === "assets") return null;
    const count = tab.key === "ok" ? okCount : backupCount;
    return count > 0 ? (
      <span className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full
        ${tab.key === "ok" ? "bg-accent/20 text-accent" : "bg-blue-400/20 text-blue-300"}`}
      >
        {count}
      </span>
    ) : null;
  };

  // 空态：没有素材
  if (allAssets.length === 0 && !canUpload) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full">
        <svg className="w-16 h-16 text-text-tertiary mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M14.5 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <p className="text-text-secondary text-sm mb-1">
          {selectedShotId ? "该镜头暂无素材" : "该项目暂无素材"}
        </p>
        <p className="text-text-tertiary text-xs">切换镜头或上传新素材</p>
      </div>
    );
  }

  // 空态：上传模式
  if (allAssets.length === 0 && canUpload && selectedShotId) {
    return (
      <div className="h-full flex flex-col">
        <div className="px-6 py-4 border-b border-border-primary flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">
              {currentShot ? currentShot.name : "全部素材"}
            </h2>
            {currentShot && (
              <p className="text-xs text-text-tertiary mt-0.5">{currentShot.shotTemplate}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <TabBar tabs={tabs} activeTab={activeTab} onChange={(k) => setActiveTab(k as "image" | "video")} />
            {canUpload && selectedShotId && (
              <UploadButton shotId={selectedShotId} mediaType={activeTab as "image" | "video"} onUploaded={handleUploaded} />
            )}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <UploadDropZone shotId={selectedShotId} mediaType={activeTab} />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* 信息栏 */}
      <div className="px-6 py-4 border-b border-border-primary flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">
              {currentShot ? currentShot.name : "全部素材"}
            </h2>
            {currentShot && (
              <p className="text-xs text-text-tertiary mt-0.5">{currentShot.shotTemplate}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <TabBar tabs={tabs} activeTab={activeTab} onChange={(k) => setActiveTab(k as "image" | "video")} />
            {canUpload && selectedShotId && (
              <UploadButton shotId={selectedShotId} mediaType={activeTab as "image" | "video"} onUploaded={handleUploaded} />
            )}
          </div>
        </div>

        {/* 筛选标签行：全部 | 项目资产 ▼ | OK 图 | 备用图 */}
        <div className="flex items-center gap-1">
          {filterTabsWithCount.map((tab) => {
            const isAssetsBtn = tab.key === "assets";
            const isActive = isAssetsBtn
              ? assetCategory !== "all"
              : tab.key === "all"
                ? assetFilter === "all" && assetCategory === "all"
                : assetFilter === tab.key;

            // 项目资产按钮 + 下拉菜单
            if (isAssetsBtn) {
              return (
                <div key="assets" className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => {
                      setCategoryDropdownOpen(!categoryDropdownOpen);
                    }}
                    className={`flex items-center text-xs px-3 py-1 rounded-full transition-colors cursor-pointer
                      ${isActive || categoryDropdownOpen
                        ? "bg-bg-tertiary text-text-primary border border-border-secondary"
                        : "text-text-tertiary hover:text-text-secondary hover:bg-bg-tertiary/50 border border-transparent"}
                    `}
                  >
                    {tab.label}
                    <svg className={`w-3 h-3 ml-1 transition-transform ${categoryDropdownOpen ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  {categoryDropdownOpen && (
                    <div className="absolute top-full left-0 mt-1 bg-bg-secondary border border-border-primary rounded-lg shadow-xl py-1 z-50 min-w-[120px]">
                      {categoryOptions.map((opt) => (
                        <button
                          key={opt.key}
                          onClick={() => {
                            setAssetCategory(opt.key);
                            setAssetFilter("all");
                            setCategoryDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between text-xs px-3 py-1.5 transition-colors cursor-pointer
                            ${assetCategory === opt.key
                              ? "text-accent bg-bg-tertiary"
                              : "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary"}
                          `}
                        >
                          {opt.label}
                          {opt.count > 0 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-bg-tertiary/80 text-text-secondary ml-2">
                              {opt.count}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            // 普通标签按钮
            return (
              <button
                key={tab.key}
                onClick={() => {
                  if (tab.key === "all") {
                    setAssetFilter("all");
                    setAssetCategory("all");
                  } else {
                    setAssetFilter(tab.key as "all" | "ok" | "backup");
                  }
                  setCategoryDropdownOpen(false);
                }}
                className={`flex items-center text-xs px-3 py-1 rounded-full transition-colors cursor-pointer
                  ${isActive
                    ? (tab.key === "ok"
                        ? "bg-accent/15 text-accent border border-accent/30"
                        : tab.key === "backup"
                          ? "bg-blue-400/15 text-blue-300 border border-blue-400/30"
                          : "bg-bg-tertiary text-text-primary border border-border-secondary")
                    : "text-text-tertiary hover:text-text-secondary hover:bg-bg-tertiary/50 border border-transparent"}
                `}
              >
                {tab.label}
                {renderFilterCount(tab)}
              </button>
            );
          })}
        </div>
      </div>

      {/* 项目统计面板 — 仅在"全部素材"模式下显示 */}
      {!selectedShotId && <ProjectStatsBar assets={allAssets} />}

      {/* 内容区 */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {/* 筛选后空态 */}
        {filteredAssets.length === 0 && (assetFilter !== "all" || assetCategory !== "all") && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <svg className="w-12 h-12 text-text-tertiary mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <p className="text-sm text-text-tertiary">
              {assetFilter === "ok" ? "暂无 OK 图" : assetFilter === "backup" ? "暂无备用图" : "该分类下暂无素材"}
            </p>
            <p className="text-xs text-text-tertiary mt-1">尝试切换其他筛选条件</p>
          </div>
        )}

        {/* 所有素材被筛选掉（有素材但全被过滤） */}
        {filteredAssets.length === 0 && assetFilter === "all" && activeTab === "image" && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <svg className="w-12 h-12 text-text-tertiary mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <p className="text-sm text-text-tertiary">暂无图片素材</p>
          </div>
        )}

        {activeTab === "image" && images.length > 0 && (
          <ImageMasonry
            assets={images}
            onImageClick={(url) => openLightbox(url)}
            onAssetClick={(id) => openPanel(id)}
            selectionEnabled={canSelect}
          />
        )}

        {activeTab === "video" && videos.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {videos.map((video) => (
              <VideoTakeCard
                key={video.id}
                asset={video}
                onClick={(id) => openPanel(id)}
                selectionEnabled={canSelect}
              />
            ))}
          </div>
        )}

        {activeTab === "video" && videos.length === 0 && filteredAssets.length > 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-sm text-text-tertiary">暂无视频素材</p>
          </div>
        )}
      </div>
    </div>
  );
}
