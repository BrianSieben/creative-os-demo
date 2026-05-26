"use client";

import { useMemo, useState } from "react";
import { useUIStore } from "@/store/useUIStore";
import { useProjectStore } from "@/store/useProjectStore";
import { usePermission } from "@/store/permissions";

export function DirectorSelectionBar() {
  const selectedAssetIds = useUIStore((s) => s.selectedAssetIds);
  const clearAssetSelection = useUIStore((s) => s.clearAssetSelection);
  const getAsset = useProjectStore((s) => s.getAsset);
  const batchDeleteAssets = useProjectStore((s) => s.batchDeleteAssets);
  const batchMarkAssetStatus = useProjectStore((s) => s.batchMarkAssetStatus);
  const { canDownload, canMarkOk, canMarkBackup } = usePermission();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [processingAction, setProcessingAction] = useState<"ok" | "backup" | null>(null);

  const count = selectedAssetIds.size;
  const visible = count > 0;

  const selectionArray = useMemo(() => {
    return Array.from(selectedAssetIds);
  }, [selectedAssetIds]);

  const selectedAssets = useMemo(() => {
    const assets = [];
    for (const id of selectedAssetIds) {
      const asset = getAsset(id);
      if (asset) assets.push(asset);
    }
    return assets;
  }, [selectedAssetIds, getAsset]);

  const handleDownload = () => {
    if (!canDownload) return;

    const remoteUrls: string[] = [];
    const localAssets: { url: string; fileName: string }[] = [];

    for (const asset of selectedAssets) {
      if (asset.url.startsWith("blob:")) {
        localAssets.push({ url: asset.url, fileName: asset.fileName });
      } else {
        remoteUrls.push(asset.url);
      }
    }

    for (const local of localAssets) {
      const a = document.createElement("a");
      a.href = local.url;
      a.download = local.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    for (const url of remoteUrls) {
      window.open(url, "_blank");
    }
  };

  const handleDelete = () => {
    batchDeleteAssets(selectionArray);
    clearAssetSelection();
    setShowDeleteConfirm(false);
  };

  const handleMarkOk = () => {
    batchMarkAssetStatus(selectionArray, "ok");
    clearAssetSelection();
  };

  const handleMarkBackup = () => {
    batchMarkAssetStatus(selectionArray, "backup");
    clearAssetSelection();
  };

  return (
    <>
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 h-12 bg-bg-surface/95 backdrop-blur-md border-t border-border-primary
          flex items-center justify-between px-4 shadow-2xl shadow-black/40
          transition-all duration-300
          ${visible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"}
        `}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-accent flex items-center justify-center">
              <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span className="text-sm text-text-primary">
              已选中 <span className="font-semibold text-accent">{count}</span> 个素材
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* 删除按钮 */}
          {showDeleteConfirm ? (
            <div className="flex items-center gap-1">
              <span className="text-xs text-red-400 mr-1">确认删除 {count} 个素材？</span>
              <button
                onClick={handleDelete}
                className="text-xs bg-red-600 hover:bg-red-500 text-white px-2.5 py-1 rounded-md transition-colors cursor-pointer"
              >
                确认
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="text-xs text-text-secondary hover:text-text-primary px-2 py-1 rounded-md hover:bg-bg-tertiary transition-colors cursor-pointer"
              >
                取消
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 hover:bg-red-400/10 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
              删除
            </button>
          )}

          <button
            onClick={clearAssetSelection}
            className="text-xs text-text-secondary hover:text-text-primary px-3 py-1.5 rounded-lg hover:bg-bg-tertiary transition-colors cursor-pointer"
          >
            清空选择
          </button>

          {/* 标记为备用图 */}
          {canMarkBackup && (
            <button
              onClick={handleMarkBackup}
              className="flex items-center gap-1.5 border border-blue-400/40 text-blue-300 hover:text-blue-200 hover:border-blue-400/60 hover:bg-blue-400/10 text-xs font-medium px-4 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
              </svg>
              标记为备用
            </button>
          )}

          {/* 标记为OK图 */}
          {canMarkOk && (
            <button
              onClick={handleMarkOk}
              className="flex items-center gap-1.5 bg-accent hover:bg-accent-hover text-bg-primary text-xs font-medium px-4 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              标记为 OK 图
            </button>
          )}

          {/* 批量下载 */}
          <button
            onClick={handleDownload}
            className={`flex items-center gap-1.5 text-xs font-medium px-4 py-1.5 rounded-lg transition-colors cursor-pointer
              ${canDownload
                ? "bg-accent hover:bg-accent-hover text-bg-primary"
                : "bg-bg-tertiary text-text-tertiary cursor-not-allowed"}`}
            disabled={!canDownload}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {canDownload ? "批量下载" : "无下载权限"}
          </button>
        </div>
      </div>

      {/* 删除确认遮罩 */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-40 bg-black/30"
          onClick={() => setShowDeleteConfirm(false)}
        />
      )}
    </>
  );
}
