"use client";

export default function StreamingIndicator() {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-400">正在创作中</span>
      <div className="flex gap-1">
        <span
          className="inline-block h-2 w-2 rounded-full bg-blue-500 animate-bounce-dot"
          style={{ animationDelay: "0ms" }}
        />
        <span
          className="inline-block h-2 w-2 rounded-full bg-blue-500 animate-bounce-dot"
          style={{ animationDelay: "150ms" }}
        />
        <span
          className="inline-block h-2 w-2 rounded-full bg-blue-500 animate-bounce-dot"
          style={{ animationDelay: "300ms" }}
        />
      </div>
    </div>
  );
}
