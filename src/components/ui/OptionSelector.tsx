"use client";

interface OptionSelectorProps {
  question: string;
  options: { label: string; value: string; starred?: boolean }[];
  allowCustomInput?: boolean;
  allowRandom?: boolean;
  allowSkip?: boolean;
  selectedValue?: string;
  onSelect: (value: string) => void;
}

export default function OptionSelector({
  question,
  options,
  allowCustomInput = false,
  allowRandom = false,
  allowSkip = false,
  selectedValue,
  onSelect,
}: OptionSelectorProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-100">{question}</h3>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onSelect(opt.value)}
            className={`relative rounded-xl border px-4 py-3 text-sm text-left transition-all ${
              selectedValue === opt.value
                ? "border-blue-500 bg-blue-500/10 text-blue-300 ring-1 ring-blue-500"
                : "border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600 hover:bg-gray-750"
            }`}
          >
            {opt.starred && (
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-yellow-500 text-[10px] font-bold text-gray-900">
                ★
              </span>
            )}
            {opt.label}
          </button>
        ))}
      </div>

      {(allowCustomInput || allowRandom || allowSkip) && (
        <div className="flex flex-wrap gap-3 pt-2">
          {allowCustomInput && (
            <button
              onClick={() => onSelect("__custom__")}
              className={`rounded-lg border px-4 py-2 text-sm ${
                selectedValue === "__custom__"
                  ? "border-purple-500 bg-purple-500/10 text-purple-300"
                  : "border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600"
              }`}
            >
              自由描述
            </button>
          )}
          {allowRandom && (
            <button
              onClick={() => onSelect("__random__")}
              className={`rounded-lg border px-4 py-2 text-sm ${
                selectedValue === "__random__"
                  ? "border-yellow-500 bg-yellow-500/10 text-yellow-300"
                  : "border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600"
              }`}
            >
              🎲 随机生成
            </button>
          )}
          {allowSkip && (
            <button
              onClick={() => onSelect("__skip__")}
              className={`rounded-lg border px-4 py-2 text-sm ${
                selectedValue === "__skip__"
                  ? "border-gray-500 bg-gray-700 text-gray-300"
                  : "border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600"
              }`}
            >
              跳过
            </button>
          )}
        </div>
      )}
    </div>
  );
}
