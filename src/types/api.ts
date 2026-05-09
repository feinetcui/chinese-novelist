export interface ClaudeProxyRequest {
  apiKey: string;
  apiUrl?: string;
  apiProtocol?: "anthropic" | "openai";
  model?: string;
  system: string;
  messages: { role: "user" | "assistant"; content: string }[];
  max_tokens?: number;
  stream?: boolean;
  temperature?: number;
}

export interface ClaudeMessage {
  role: "user" | "assistant";
  content: string;
}
