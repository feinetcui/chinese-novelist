"use client";

const phases = [
  { key: "init", label: "初始化" },
  { key: "qa", label: "问答" },
  { key: "plan", label: "规划" },
  { key: "write", label: "创作" },
  { key: "verify", label: "校验" },
];

interface ProgressStepperProps {
  currentPhase: number;
}

export default function ProgressStepper({ currentPhase }: ProgressStepperProps) {
  const currentStep = Math.min(currentPhase, phases.length - 1);

  return (
    <div className="flex items-center justify-center gap-2">
      {phases.map((phase, i) => {
        const isCompleted = i < currentStep;
        const isActive = i === currentStep;

        return (
          <div key={phase.key} className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                isCompleted
                  ? "bg-green-500/20 text-green-400"
                  : isActive
                    ? "bg-blue-500/20 text-blue-400"
                    : "bg-gray-800 text-gray-500"
              }`}
            >
              {isCompleted ? (
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <span className="h-3.5 w-3.5 flex items-center justify-center rounded-full border border-current" />
              )}
              {phase.label}
            </div>
            {i < phases.length - 1 && (
              <div
                className={`h-px w-6 ${
                  isCompleted ? "bg-green-500/40" : "bg-gray-700"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
