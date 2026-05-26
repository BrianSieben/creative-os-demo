// ============================================================
// AI Creative Asset OS — TypeScript 类型定义
// ============================================================

export type AssetType = "image" | "video";

export type AssetStatus = "normal" | "ok" | "backup";

export type AssetCategory = "character" | "scene" | "prop" | "costume";

export const ASSET_CATEGORY_LABELS: Record<AssetCategory, string> = {
  character: "人物角色",
  scene: "场景",
  prop: "道具",
  costume: "服装",
};

/** 素材版本类型 — 对应 Kocard 交付报告的小档/大档/净版/字幕版本体系 */
export type AssetVersion = "master" | "proxy" | "clean" | "subtitle" | "graded";

export const ASSET_VERSION_LABELS: Record<AssetVersion, string> = {
  master: "母版",
  proxy: "代理小档",
  clean: "净版",
  subtitle: "字幕版",
  graded: "调色版",
};

/** 版本标签配色（SIENA 暗调电影感） */
export const ASSET_VERSION_COLORS: Record<AssetVersion, string> = {
  master:     "bg-amber-600/15 text-amber-400 border border-amber-600/30",
  proxy:      "bg-emerald-600/15 text-emerald-400 border border-emerald-600/30",
  clean:      "bg-sky-600/15 text-sky-400 border border-sky-600/30",
  subtitle:   "bg-violet-600/15 text-violet-400 border border-violet-600/30",
  graded:     "bg-rose-600/15 text-rose-400 border border-rose-600/30",
};

/** 项目统计数据结构 */
export interface ProjectStats {
  totalAssets: number;
  totalImages: number;
  totalVideos: number;
  okCount: number;
  backupCount: number;
  totalSize: string; // Mock: "XX GB"
  categoryBreakdown: Record<AssetCategory, number>;
  versionBreakdown: Record<string, number>;
}

export type AppRole = "creative" | "director" | "pm" | "admin";

export interface Project {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  createdAt: string;
}

export interface Scene {
  id: string;
  projectId: string;
  name: string;
  template: string; // 场次描述
  sortOrder: number;
  shots: Shot[];
}

export interface Shot {
  id: string;
  sceneId: string;
  name: string;
  shotTemplate: string; // 分镜描述
  sortOrder: number;
  assets: Asset[];
}

export interface Asset {
  id: string;
  shotId: string;
  type: AssetType;
  assetStatus: AssetStatus;
  category: AssetCategory;
  url: string;
  thumbnailUrl: string;
  fileName: string;
  uploadedBy: string;
  createdAt: string;
  /** 素材版本标签 */
  version?: AssetVersion;
  /** xxHash-64 校验码（仿 Kocard 交付规范） */
  checksum?: string;
  // 仅视频有
  takeNumber?: number;
  duration?: string; // "00:42"
  resolution?: string; // "3840×2160"
  fileSize?: string; // "2.3 GB"
  frameRate?: string; // "24fps"
}
