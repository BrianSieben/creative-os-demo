"use client";

export function EmptyProjectState() {
  return (
    <div className="flex flex-col items-center justify-center py-32 text-center">
      <div className="w-24 h-24 rounded-3xl bg-bg-tertiary border border-border-primary flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-text-tertiary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z" />
          <polyline points="13 2 13 9 20 9" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-text-secondary mb-1">暂无项目</h3>
      <p className="text-sm text-text-tertiary mb-6 max-w-sm">
        创建一个项目开始管理您的影视素材，每个项目可以包含多个场景和镜头
      </p>
      <button className="px-6 py-2.5 bg-accent text-text-inverse rounded-xl text-sm font-medium hover:bg-accent-hover transition-colors shadow-lg shadow-accent/20 cursor-pointer">
        + 创建项目
      </button>
    </div>
  );
}
