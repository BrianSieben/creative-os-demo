"use client";

import { Project } from "@/types";
import { ProjectCard } from "./ProjectCard";
import { EmptyProjectState } from "./EmptyProjectState";

interface ProjectGridProps {
  projects: Project[];
  assetCounts: Record<string, number>;
}

export function ProjectGrid({ projects, assetCounts }: ProjectGridProps) {
  if (projects.length === 0) {
    return <EmptyProjectState />;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          assetCount={assetCounts[project.id] || 0}
        />
      ))}
    </div>
  );
}
