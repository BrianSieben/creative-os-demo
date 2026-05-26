"use client";

import { Project } from "@/types";
import Link from "next/link";

interface ProjectCardProps {
  project: Project;
  assetCount: number;
}

export function ProjectCard({ project, assetCount }: ProjectCardProps) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="group block bg-bg-secondary rounded-xl overflow-hidden border border-border-primary hover:border-border-accent hover:shadow-lg hover:shadow-accent/5 transition-all duration-500"
    >
      {/* 封面 */}
      <div className="relative aspect-[16/9] overflow-hidden bg-bg-tertiary">
        <img
          src={project.coverUrl}
          alt={project.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        {/* 底部渐变装饰 */}
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      {/* 信息 */}
      <div className="p-3">
        <div className="flex items-start justify-between gap-1.5">
          <h3 className="font-semibold text-text-primary text-sm leading-snug group-hover:text-accent transition-colors truncate">
            {project.name}
          </h3>
          <span className="flex-shrink-0 text-[10px] font-medium text-accent bg-accent-dim border border-border-accent px-1.5 py-0.5 rounded-full">
            {assetCount}
          </span>
        </div>
        <p className="mt-1 text-xs text-text-secondary line-clamp-1">
          {project.description}
        </p>
        <div className="mt-2 flex items-center gap-1 text-[10px] text-text-tertiary">
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <span>{project.createdAt}</span>
        </div>
      </div>
    </Link>
  );
}
