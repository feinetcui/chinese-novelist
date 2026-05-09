"use client";

import { getProject } from "@/lib/db/projects";
import type { Project } from "@/types/project";
import StatusBadge from "@/components/ui/StatusBadge";
import WritingDashboard from "@/components/writing/WritingDashboard";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = params.id as string;
    getProject(id).then((p) => {
      if (p) {
        setProject(p);
      }
      setLoading(false);
    });
  }, [params.id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="text-gray-400">项目不存在</div>
        <Link href="/" className="text-blue-400 text-sm mt-2 inline-block">
          返回首页
        </Link>
      </div>
    );
  }

  const statusLabel: Record<string, string> = {
    creating: "创作配置中",
    planning: "规划完成",
    in_progress: "写作中",
    validating: "校验中",
    completed: "已完成",
  };

  const mapStatus = (s: string): "pending" | "in_progress" | "completed" | "failed" => {
    if (s === "completed") return "completed";
    if (s === "in_progress" || s === "validating") return "in_progress";
    return "pending";
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">
            《{project.title}》
          </h1>
          <div className="mt-1 flex items-center gap-3">
            <StatusBadge status={mapStatus(project.status)} />
            <span className="text-sm text-gray-500">
              {statusLabel[project.status] || project.status}
            </span>
            <span className="text-sm text-gray-600">|</span>
            <span className="text-sm text-gray-500">{project.config.genre}</span>
            <span className="text-sm text-gray-600">|</span>
            <span className="text-sm text-gray-500">
              {project.writingPlan.totalChapters} 章
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          {project.status === "completed" && (
            <Link
              href={`/projects/${project.id}/read`}
              className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-500"
            >
              阅读
            </Link>
          )}
          <button
            onClick={() => router.push("/")}
            className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-400 hover:text-gray-200"
          >
            返回
          </button>
        </div>
      </div>

      {/* Writing dashboard for in-progress / completed projects */}
      <WritingDashboard project={project} />
    </div>
  );
}
