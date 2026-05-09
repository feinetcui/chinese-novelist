"use client";

import { getAllProjects } from "@/lib/db/projects";
import type { Project } from "@/types/project";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllProjects()
      .then((ps) => setProjects(ps))
      .finally(() => setLoading(false));
  }, []);

  const incompleteProjects = projects.filter(
    (p) => p.status === "creating" || p.status === "planning" || p.status === "in_progress"
  );
  const recentProjects = projects.slice(0, 10);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-100 mb-6">我的创作工坊</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Start new creation card */}
        <Link
          href="/create"
          className="group rounded-xl border-2 border-dashed border-gray-700 bg-gray-900 p-6 hover:border-blue-500 hover:bg-gray-800/50"
        >
          <div className="text-center">
            <div className="mb-3 text-4xl">✦</div>
            <h2 className="text-lg font-semibold text-gray-100 group-hover:text-blue-400">
              开始新创作
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              创建一部新的小说
            </p>
          </div>
        </Link>

        {/* Incomplete projects */}
        {incompleteProjects.map((p) => (
          <Link
            key={p.id}
            href={`/projects/${p.id}`}
            className="group rounded-xl border border-gray-700 bg-gray-900 p-6 hover:border-blue-500/50 hover:bg-gray-800/50"
          >
            <h3 className="font-semibold text-gray-100 group-hover:text-blue-400 mb-2">
              {p.title || "未命名项目"}
            </h3>
            <p className="text-sm text-gray-500">
              {p.status === "creating"
                ? "创作配置中"
                : p.status === "planning"
                  ? "规划中"
                  : "写作中"}
            </p>
            <div className="mt-3">
              <span className="text-xs text-blue-400">继续创作 →</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent projects list */}
      {recentProjects.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-200 mb-4">最近项目</h2>
          <div className="space-y-2">
            {recentProjects.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="flex items-center justify-between rounded-lg bg-gray-900 px-4 py-3 hover:bg-gray-800"
              >
                <div>
                  <span className="text-sm font-medium text-gray-200">
                    {p.title || "未命名项目"}
                  </span>
                  <span className="ml-2 text-xs text-gray-500">
                    {p.config.genre}
                  </span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(p.updatedAt).toLocaleDateString("zh-CN")}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center text-gray-500 py-8">加载中...</div>
      )}
    </div>
  );
}
