"use client";

import { useParams } from "next/navigation";
import { AssetGallery } from "@/components/asset/AssetGallery";

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();

  return <AssetGallery projectId={id} />;
}
