"use client";

interface StatusBadgeProps {
  status: "pending" | "in_progress" | "completed" | "failed";
}

const statusConfig = {
  pending: {
    label: "待写作",
    className: "bg-gray-700 text-gray-300",
  },
  in_progress: {
    label: "写作中",
    className: "bg-yellow-500/20 text-yellow-400 animate-pulse-glow",
  },
  completed: {
    label: "已完成",
    className: "bg-green-500/20 text-green-400",
  },
  failed: {
    label: "失败",
    className: "bg-red-500/20 text-red-400",
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.className}`}
    >
      {status === "in_progress" && (
        <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-yellow-400 animate-pulse" />
      )}
      {config.label}
    </span>
  );
}
