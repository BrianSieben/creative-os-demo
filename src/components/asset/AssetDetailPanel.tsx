"use client";

import { useEffect, useState } from "react";
import { useUIStore } from "@/store/useUIStore";
import { useProjectStore } from "@/store/useProjectStore";
import { usePermission } from "@/store/permissions";
import { Asset, ASSET_VERSION_LABELS, ASSET_VERSION_COLORS } from "@/types";

export function AssetDetailPanel() {
  const panelOpen = useUIStore((s) => s.panelOpen);
  const panelAssetId = useUIStore((s) => s.panelAssetId);
  const closePanel = useUIStore((s) => s.closePanel);
  const getAsset = useProjectStore((s) => s.getAsset);
  const getShot = useProjectStore((s) => s.getShot);
  const deleteAsset = useProjectStore((s) => s.deleteAsset);
  const { canDelete, canDownload } = usePermission();

  const [checksumCopied, setChecksumCopied] = useState(false);

  const asset: Asset | undefined = panelAssetId ? getAsset(panelAssetId) : undefined;
  const shot = asset ? getShot(asset.shotId) : undefined;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePanel();
    };
    if (panelOpen) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [panelOpen, closePanel]);

  if (!panelOpen || !asset) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={closePanel} />

      <div
        className={`fixed right-0 top-14 bottom-0 w-[400px] bg-bg-secondary shadow-2xl border-l border-border-primary z-50 flex flex-col overflow-y-auto transition-transform duration-300 ${
          panelOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* 关闭按钮 */}
        <button
          onClick={closePanel}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg hover:bg-bg-hover flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors cursor-pointer z-10"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        {/* 预览区 */}
        <div className="bg-black">
          {asset.type === "image" ? (
            <img src={asset.url} alt={asset.fileName} className="w-full aspect-video object-contain" />
          ) : (
            <div className="relative aspect-video bg-black">
              <video src={asset.url} controls className="w-full h-full object-contain" poster={asset.thumbnailUrl}>
                您的浏览器不支持视频播放
              </video>
            </div>
          )}
        </div>

        {/* 信息区 */}
        <div className="flex-1 p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-text-primary break-all">{asset.fileName}</h3>
            <div className="flex items-center gap-2 mt-1.5">
              <p className="text-xs text-text-tertiary">{asset.uploadedBy} · {asset.createdAt}</p>
              {asset.version && (
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${ASSET_VERSION_COLORS[asset.version]}`}>
                  {ASSET_VERSION_LABELS[asset.version]}
                </span>
              )}
            </div>
          </div>

          {/* 面包屑导航 */}
          {shot && (
            <div className="flex items-center gap-1.5 text-xs text-text-tertiary">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18M9 21V9" />
              </svg>
              <span>{shot.name}</span>
            </div>
          )}

          {/* 参数表格 */}
          <div className="bg-bg-tertiary rounded-xl p-4 space-y-2 border border-border-primary">
            <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">素材参数</h4>

            {asset.type === "image" ? (
              <>
                <DetailRow label="类型" value="图片" />
                <DetailRow label="分辨率" value={asset.resolution || "1200×800"} />
                <DetailRow label="文件大小" value={asset.fileSize || "2.1 MB"} />
              </>
            ) : (
              <>
                <DetailRow label="Take #" value={String(asset.takeNumber || "—").padStart(2, "0")} />
                <DetailRow label="分辨率" value={asset.resolution || "—"} />
                <DetailRow label="时长" value={asset.duration || "—"} />
                <DetailRow label="帧率" value={asset.frameRate || "24fps"} />
                <DetailRow label="文件大小" value={asset.fileSize || "—"} />
              </>
            )}
            <DetailRow label="类型" value={asset.type === "image" ? "图片" : "视频"} />
            {asset.checksum && (
              <ChecksumRow checksum={asset.checksum} copied={checksumCopied} onCopy={() => {
                navigator.clipboard.writeText(asset.checksum!);
                setChecksumCopied(true);
                setTimeout(() => setChecksumCopied(false), 1500);
              }} />
            )}
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-2 pt-2">
            {canDownload && (
              <button className="flex-1 px-4 py-2.5 bg-accent text-text-inverse rounded-xl text-sm font-medium hover:bg-accent-hover transition-colors cursor-pointer shadow-lg shadow-accent/20"
                onClick={() => {}}>
                下载
              </button>
            )}
            {canDelete && (
              <button className="flex-1 px-4 py-2.5 bg-danger-bg text-red-300 border border-danger-border rounded-xl text-sm font-medium hover:bg-red-950/50 transition-colors cursor-pointer"
                onClick={() => { deleteAsset(asset.id); closePanel(); }}>
                删除
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center text-xs">
      <span className="text-text-tertiary">{label}</span>
      <span className="text-text-secondary font-medium">{value}</span>
    </div>
  );
}

function ChecksumRow({ checksum, copied, onCopy }: {
  checksum: string; copied: boolean; onCopy: () => void;
}) {
  return (
    <div className="flex justify-between items-center text-xs">
      <span className="text-text-tertiary">xxHash</span>
      <button
        onClick={onCopy}
        className="group flex items-center gap-1 text-text-secondary font-mono hover:text-accent transition-colors cursor-pointer"
        title="点击复制校验码"
      >
        <span className="text-[10px]">{checksum}</span>
        {copied ? (
          <svg className="w-3 h-3 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : (
          <svg className="w-3 h-3 opacity-40 group-hover:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
        )}
      </button>
    </div>
  );
}
