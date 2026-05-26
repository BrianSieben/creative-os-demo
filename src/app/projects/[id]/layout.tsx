"use client";

import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { useMemo } from "react";
import { Lightbox } from "@/components/asset/Lightbox";
import { DirectorSelectionBar } from "@/components/selection/DirectorSelectionBar";
import { SaveButton } from "@/components/ui/SaveButton";
import { useUIStore } from "@/store/useUIStore";
import { useProjectStore } from "@/store/useProjectStore";

const SceneTree = dynamic(
  () => import("@/components/scene/SceneTree").then((m) => ({ default: m.SceneTree })),
  { ssr: false }
);

const AssetDetailPanel = dynamic(
  () => import("@/components/asset/AssetDetailPanel").then((m) => ({ default: m.AssetDetailPanel })),
  { ssr: false }
);

export default function ProjectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const lightboxOpen = useUIStore((s) => s.lightboxOpen);
  const lightboxUrl = useUIStore((s) => s.lightboxUrl);
  const closeLightbox = useUIStore((s) => s.closeLightbox);
  const allProjects = useProjectStore((s) => s.projects);
  const projectName = useMemo(
    () => allProjects.find((p) => p.id === id)?.name ?? "项目详情",
    [allProjects, id]
  );

  return (
    <div className="h-full flex flex-col">
      {/* 顶部导航栏 */}
      <div className="flex-shrink-0 h-10 bg-bg-secondary border-b border-border-primary flex items-center px-3 gap-3">
        <button
          onClick={() => router.push("/dashboard")}
          className="flex items-center gap-1 text-text-tertiary hover:text-accent transition-colors cursor-pointer"
          title="返回项目列表"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span className="text-xs">返回</span>
        </button>
        <span className="text-text-tertiary select-none">/</span>
        <span className="text-sm font-medium text-text-primary truncate">{projectName}</span>

        {/* 右侧操作区 */}
        <div className="ml-auto flex items-center gap-3">
          <SaveButton />
        </div>
      </div>

      {/* 主体区域 */}
      <div className="flex-1 min-h-0 flex">
        {/* 左侧树形导航 */}
        <div className="w-[280px] flex-shrink-0 h-full">
          <SceneTree projectId={id} />
        </div>

        {/* 右侧内容区 */}
        <div className="flex-1 min-w-0 overflow-hidden bg-bg-primary">
          {children}
        </div>

        {/* 全局浮层 */}
        {lightboxOpen && lightboxUrl && (
          <Lightbox url={lightboxUrl} onClose={closeLightbox} />
        )}
        <AssetDetailPanel />
      </div>

      {/* 底部导演选片工具栏 */}
      <DirectorSelectionBar />
    </div>
  );
}
