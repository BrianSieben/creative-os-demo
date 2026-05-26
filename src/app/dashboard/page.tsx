"use client";

import { useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/store/useUIStore";
import { useProjectStore } from "@/store/useProjectStore";
import { ProjectGrid } from "@/components/project/ProjectGrid";
import { CreateProjectModal } from "@/components/project/CreateProjectModal";

export function DashboardPage() {
  const router = useRouter();
  const userName = useUIStore((s) => s.userName);
  const logout = useUIStore((s) => s.logout);
  const projects = useProjectStore((s) => s.projects);
  const scenes = useProjectStore((s) => s.scenes);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const assetCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of projects) {
      let count = 0;
      for (const scene of scenes) {
        if (scene.projectId !== p.id) continue;
        for (const shot of scene.shots) {
          count += shot.assets.length;
        }
      }
      counts[p.id] = count;
    }
    return counts;
  }, [projects, scenes]);

  const handleCreated = useCallback((projectId: string) => {
    setShowCreateModal(false);
    router.push(`/projects/${projectId}`);
  }, [router]);

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-7xl mx-auto px-8 py-6">
        {/* 页面标题 */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-text-primary">项目列表</h1>
            <p className="mt-0.5 text-xs text-text-secondary">
              选择项目进入素材管理
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* 新建项目按钮 */}
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-bg-primary text-sm font-medium px-4 py-2 rounded-lg transition-all cursor-pointer shadow-lg shadow-accent/20"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              新建项目
            </button>

            {/* 用户信息 + 退出 */}
            <div className="flex items-center gap-3 pl-4 border-l border-border-primary">
              <span className="text-sm text-text-secondary">
                {userName}
              </span>
              <button
                onClick={logout}
                className="text-xs text-text-tertiary hover:text-danger transition-colors cursor-pointer px-3 py-1.5 rounded-lg hover:bg-danger-bg border border-transparent hover:border-danger-border"
              >
                退出登录
              </button>
            </div>
          </div>
        </div>

        {/* 项目网格 */}
        <ProjectGrid projects={projects} assetCounts={assetCounts} />
      </div>

      {/* 新建项目弹窗 */}
      <CreateProjectModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}

// Next.js route requires default export; also kept named export for src/app/page.tsx
export default DashboardPage;
