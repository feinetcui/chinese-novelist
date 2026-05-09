"use client";

interface WordCountBadgeProps {
  count: number;
  min: number;
  passed: boolean | null;
}

export default function WordCountBadge({ count, min, passed }: WordCountBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        passed
          ? "bg-green-500/20 text-green-400"
          : passed === false
            ? "bg-red-500/20 text-red-400"
            : "bg-gray-700 text-gray-400"
      }`}
    >
      {count.toLocaleString()}字 / {min.toLocaleString()}字
    </span>
  );
}
