"use client";

import { useMemo } from "react";
import { Asset, AssetCategory, AssetVersion, ASSET_CATEGORY_LABELS, ASSET_VERSION_LABELS, ASSET_VERSION_COLORS, ProjectStats } from "@/types";

interface ProjectStatsBarProps {
  assets: Asset[];
}

export function ProjectStatsBar({ assets }: ProjectStatsBarProps) {
  const stats: ProjectStats = useMemo(() => computeStats(assets), [assets]);

  if (stats.totalAssets === 0) return null;

  return (
    <div className="w-full bg-bg-secondary border-b border-border-primary px-6 py-3">
      {/* KPI 行 */}
      <div className="flex items-center gap-6">
        {/* 总数 */}
        <StatBlock
          label="素材总数"
          value={String(stats.totalAssets)}
          color="text-text-primary"
        />
        {/* 图片 / 视频 */}
        <StatBlock
          label="图片 / 视频"
          value={`${stats.totalImages} / ${stats.totalVideos}`}
          color="text-text-primary"
        />
        {/* OK 占比 */}
        <StatBlock
          label="OK 占比"
          value={stats.totalAssets > 0
            ? `${Math.round((stats.okCount / stats.totalAssets) * 100)}%`
            : "—"}
          sub={`${stats.okCount} 条`}
          color="text-accent"
        />
        {/* 总大小 */}
        <StatBlock
          label="总大小"
          value={stats.totalSize}
          color="text-text-primary"
        />

        {/* 分隔线 */}
        <div className="w-px h-8 bg-border-primary" />

        {/* 分类分布 — 内联条形图 */}
        <CategoryInlineBar breakdown={stats.categoryBreakdown} total={stats.totalAssets} />

        {/* 分隔线 */}
        <div className="w-px h-8 bg-border-primary" />

        {/* 版本分布 */}
        <VersionInlineBar breakdown={stats.versionBreakdown} total={stats.totalAssets} />
      </div>
    </div>
  );
}

/** 小 KPI 块 */
function StatBlock({
  label, value, sub, color,
}: {
  label: string; value: string; sub?: string; color: string;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] text-text-tertiary uppercase tracking-wider">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className={`text-sm font-semibold ${color}`}>{value}</span>
        {sub && <span className="text-[10px] text-text-tertiary">{sub}</span>}
      </div>
    </div>
  );
}

/** 内联分类条形图 */
function CategoryInlineBar({
  breakdown, total: _total,
}: {
  breakdown: Record<AssetCategory, number>; total: number;
}) {
  const catKeys: AssetCategory[] = ["character", "scene", "prop", "costume"];
  const catColors: Record<AssetCategory, string> = {
    character: "#c4a24a",
    scene: "#50C878",
    prop: "#7AB8E2",
    costume: "#B388FF",
  };

  return (
    <div className="flex items-center gap-3">
      {catKeys.map((ck) => {
        const count = breakdown[ck] ?? 0;
        return (
          <div key={ck} className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: catColors[ck] }} />
            <span className="text-[10px] text-text-tertiary">{ASSET_CATEGORY_LABELS[ck]}</span>
            <span className="text-[10px] text-text-secondary font-medium">{count}</span>
          </div>
        );
      })}
    </div>
  );
}

/** 内联版本分布 */
function VersionInlineBar({
  breakdown, total,
}: {
  breakdown: Record<string, number>; total: number;
}) {
  const vKeys: AssetVersion[] = ["master", "proxy", "clean", "subtitle", "graded"];

  return (
    <div className="flex items-center gap-2">
      {vKeys.map((vk) => {
        const count = breakdown[vk] ?? 0;
        if (count === 0) return null;
        return (
          <div key={vk} className="flex items-center gap-1">
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${ASSET_VERSION_COLORS[vk]}`}>
              {ASSET_VERSION_LABELS[vk]}
            </span>
            <span className="text-[10px] text-text-secondary">{count}</span>
          </div>
        );
      })}
    </div>
  );
}

/** 从素材列表计算统计 */
function computeStats(assets: Asset[]): ProjectStats {
  const totalAssets = assets.length;
  const totalImages = assets.filter((a) => a.type === "image").length;
  const totalVideos = assets.filter((a) => a.type === "video").length;
  const okCount = assets.filter((a) => a.assetStatus === "ok").length;
  const backupCount = assets.filter((a) => a.assetStatus === "backup").length;

  // 计算总大小（每个视频约 2GB 均值，图片忽略不计）
  let sizeGB = 0;
  for (const a of assets) {
    if (a.fileSize) {
      const m = a.fileSize.match(/([\d.]+)/);
      if (m) sizeGB += parseFloat(m[1]);
    }
  }
  const totalSize = sizeGB > 0 ? `${sizeGB.toFixed(1)} GB` : "—";

  const categoryBreakdown: Record<AssetCategory, number> = {
    character: 0, scene: 0, prop: 0, costume: 0,
  };
  for (const a of assets) {
    if (a.category) categoryBreakdown[a.category]++;
  }

  const versionBreakdown: Record<string, number> = {};
  for (const a of assets) {
    const v = a.version ?? "master";
    versionBreakdown[v] = (versionBreakdown[v] ?? 0) + 1;
  }

  return {
    totalAssets, totalImages, totalVideos,
    okCount, backupCount, totalSize,
    categoryBreakdown, versionBreakdown,
  };
}
