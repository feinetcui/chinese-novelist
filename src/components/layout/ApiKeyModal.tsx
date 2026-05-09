"use client";

import { useAppStore } from "@/lib/state/app-store";
import type { ApiProtocol } from "@/lib/state/app-store";
import { useState, useEffect } from "react";

const PRESET_MODELS = [
  { label: "Sonnet 4", value: "claude-sonnet-4-20250514", url: "https://api.anthropic.com", protocol: "anthropic" as ApiProtocol },
  { label: "Haiku 4.5", value: "claude-haiku-4-5-20251001", url: "https://api.anthropic.com", protocol: "anthropic" as ApiProtocol },
  { label: "Opus 4.7", value: "claude-opus-4-7", url: "https://api.anthropic.com", protocol: "anthropic" as ApiProtocol },
  { label: "DeepSeek Chat", value: "deepseek-chat", url: "https://api.deepseek.com", protocol: "openai" as ApiProtocol },
  { label: "DeepSeek Reasoner", value: "deepseek-reasoner", url: "https://api.deepseek.com", protocol: "openai" as ApiProtocol },
];

export default function SettingsModal() {
  const {
    apiKey,
    apiUrl,
    modelName,
    apiProtocol,
    apiKeyModalOpen,
    setApiKey,
    setApiUrl,
    setModelName,
    setApiProtocol,
    setApiKeyModalOpen,
  } = useAppStore();

  const [inputKey, setInputKey] = useState("");
  const [inputUrl, setInputUrl] = useState("");
  const [inputModel, setInputModel] = useState("");
  const [inputProtocol, setInputProtocol] = useState<ApiProtocol>("anthropic");

  useEffect(() => {
    if (apiKeyModalOpen) {
      setInputKey("");
      setInputUrl(apiUrl);
      setInputModel(modelName);
      setInputProtocol(apiProtocol);
    }
  }, [apiKeyModalOpen, apiUrl, modelName, apiProtocol]);

  if (!apiKeyModalOpen) return null;

  const handleSave = () => {
    if (inputKey.trim()) setApiKey(inputKey.trim());
    if (inputUrl.trim()) setApiUrl(inputUrl.trim().replace(/\/+$/, ""));
    if (inputModel.trim()) setModelName(inputModel.trim());
    setApiProtocol(inputProtocol);
    setApiKeyModalOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") setApiKeyModalOpen(false);
  };

  const maskedKey = apiKey
    ? apiKey.slice(0, 7) + "*".repeat(12) + apiKey.slice(-4)
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setApiKeyModalOpen(false)}
      />
      <div className="relative w-full max-w-md mx-4 rounded-xl bg-gray-900 border border-gray-700 p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-gray-100 mb-5">
          设置
        </h2>

        {/* API Protocol */}
        <div className="mb-4">
          <label className="block text-sm text-gray-400 mb-1.5">
            API 协议
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setInputProtocol("anthropic")}
              className={`flex-1 rounded-lg px-3 py-2 text-sm transition-colors ${
                inputProtocol === "anthropic"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:text-gray-200 hover:bg-gray-700"
              }`}
            >
              Anthropic
            </button>
            <button
              onClick={() => setInputProtocol("openai")}
              className={`flex-1 rounded-lg px-3 py-2 text-sm transition-colors ${
                inputProtocol === "openai"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:text-gray-200 hover:bg-gray-700"
              }`}
            >
              OpenAI 兼容
            </button>
          </div>
          <p className="mt-1 text-xs text-gray-600">
            {inputProtocol === "anthropic"
              ? "使用 Anthropic Messages API 格式"
              : "使用 OpenAI Chat Completions 格式，支持各类中转服务"}
          </p>
        </div>

        {/* API URL */}
        <div className="mb-4">
          <label className="block text-sm text-gray-400 mb-1.5">
            API 地址
          </label>
          <input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={inputProtocol === "anthropic" ? "https://api.anthropic.com" : "https://api.example.com"}
            className="w-full rounded-lg bg-gray-800 border border-gray-700 px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:border-blue-500 focus:outline-none text-sm"
          />
          <p className="mt-1 text-xs text-gray-600">
            {inputProtocol === "anthropic"
              ? "默认 Anthropic 官方地址"
              : "填写中转服务地址，如 NewAPI、OneAPI 等"}
          </p>
        </div>

        {/* API Key */}
        <div className="mb-4">
          <label className="block text-sm text-gray-400 mb-1.5">
            API Key
          </label>
          {maskedKey && !inputKey && (
            <div className="mb-2 rounded-lg bg-gray-800 px-4 py-2 text-sm text-gray-400 font-mono">
              当前：{maskedKey}
            </div>
          )}
          <input
            type="password"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={apiKey ? "留空保持不变" : "sk-..."}
            className="w-full rounded-lg bg-gray-800 border border-gray-700 px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:border-blue-500 focus:outline-none text-sm"
          />
        </div>

        {/* Model Name */}
        <div className="mb-6">
          <label className="block text-sm text-gray-400 mb-1.5">
            模型名称
          </label>
          <input
            type="text"
            value={inputModel}
            onChange={(e) => setInputModel(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={inputProtocol === "anthropic" ? "claude-sonnet-4-20250514" : "gpt-4o / deepseek-chat"}
            className="w-full rounded-lg bg-gray-800 border border-gray-700 px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:border-blue-500 focus:outline-none text-sm"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESET_MODELS.filter(
              (m) => inputProtocol === "anthropic" ? m.protocol === "anthropic" : m.protocol === "openai"
            ).map((m) => (
              <button
                key={m.value}
                onClick={() => {
                  setInputModel(m.value);
                  if (m.url) setInputUrl(m.url);
                }}
                className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                  inputModel === m.value
                    ? "bg-blue-600 text-white"
                    : "bg-gray-800 text-gray-400 hover:text-gray-200 hover:bg-gray-700"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={() => setApiKeyModalOpen(false)}
            className="rounded-lg px-4 py-2 text-sm text-gray-400 hover:text-gray-200 hover:bg-gray-800"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
