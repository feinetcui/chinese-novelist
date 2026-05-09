import { useAppStore } from "@/lib/state/app-store";

export async function callClaude(
  system: string,
  messages: { role: "user" | "assistant"; content: string }[],
  options?: {
    max_tokens?: number;
    temperature?: number;
    model?: string;
  }
): Promise<string> {
  const { apiKey, apiUrl, modelName, apiProtocol } = useAppStore.getState();
  if (!apiKey) throw new Error("未设置 API Key");

  const res = await fetch("/api/claude", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      apiKey,
      apiUrl,
      apiProtocol,
      system,
      messages,
      stream: false,
      max_tokens: options?.max_tokens ?? 8192,
      temperature: options?.temperature ?? 0.7,
      model: options?.model ?? modelName,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API 调用失败: ${res.status} - ${err}`);
  }

  const data = await res.json();
  const textBlock = data.content?.find((b: { type: string }) => b.type === "text");
  return textBlock?.text ?? "";
}

export async function streamClaude(
  system: string,
  messages: { role: "user" | "assistant"; content: string }[],
  onToken: (text: string) => void,
  options?: {
    max_tokens?: number;
    temperature?: number;
    model?: string;
  }
): Promise<string> {
  const { apiKey, apiUrl, modelName, apiProtocol } = useAppStore.getState();
  if (!apiKey) throw new Error("未设置 API Key");

  const res = await fetch("/api/claude", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      apiKey,
      apiUrl,
      apiProtocol,
      system,
      messages,
      stream: true,
      max_tokens: options?.max_tokens ?? 8192,
      temperature: options?.temperature ?? 0.7,
      model: options?.model ?? modelName,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API 调用失败: ${res.status} - ${err}`);
  }

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop()!;

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6).trim();
        if (data === "[DONE]") return fullText;
        try {
          const parsed = JSON.parse(data);
          if (
            parsed.type === "content_block_delta" &&
            parsed.delta?.text
          ) {
            fullText += parsed.delta.text;
            onToken(parsed.delta.text);
          }
        } catch {
          /* skip unparseable */
        }
      }
    }
  }

  return fullText;
}
