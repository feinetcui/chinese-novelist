export async function POST(request: Request): Promise<Response> {
  const body = await request.json();
  const { apiKey, apiUrl, model, system, messages, max_tokens, stream, temperature, apiProtocol } =
    body;

  if (!apiKey || !system || !messages) {
    return new Response(
      JSON.stringify({ error: "Missing required fields" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Strip trailing /v1 or /v1/ — code appends /v1/... itself
  const baseUrl = (apiUrl || "https://api.anthropic.com").replace(/\/+$/, "").replace(/\/v1$/i, "");

  if (apiProtocol === "openai") {
    return handleOpenAI(baseUrl, apiKey, model, system, messages, max_tokens, stream, temperature);
  } else {
    return handleAnthropic(baseUrl, apiKey, model, system, messages, max_tokens, stream, temperature);
  }
}

// ---------- Anthropic format ----------
async function handleAnthropic(
  baseUrl: string,
  apiKey: string,
  model: string,
  system: string,
  messages: { role: string; content: string }[],
  max_tokens: number,
  stream: boolean,
  temperature: number
): Promise<Response> {
  const apiBody = {
    model: model || "claude-sonnet-4-20250514",
    max_tokens: max_tokens || 8192,
    temperature: temperature ?? 0.7,
    system,
    messages,
    stream: stream ?? false,
  };

  const response = await fetch(`${baseUrl}/v1/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify(apiBody),
  });

  if (!response.ok) {
    const error = await response.text();
    return new Response(error, {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (stream) {
    return new Response(response.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  }

  return new Response(response.body, {
    headers: { "Content-Type": "application/json" },
  });
}

// ---------- OpenAI-compatible format ----------
async function handleOpenAI(
  baseUrl: string,
  apiKey: string,
  model: string,
  system: string,
  messages: { role: string; content: string }[],
  max_tokens: number,
  stream: boolean,
  temperature: number
): Promise<Response> {
  const openaiMessages = [
    { role: "system", content: system },
    ...messages,
  ];

  const apiBody = {
    model: model || "gpt-4o",
    max_tokens: max_tokens || 8192,
    temperature: temperature ?? 0.7,
    messages: openaiMessages,
    stream: stream ?? false,
  };

  const endpoint = `${baseUrl}/v1/chat/completions`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(apiBody),
  });

  if (!response.ok) {
    const error = await response.text();
    return new Response(error, {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (stream) {
    return convertOpenAIStream(response);
  }

  const data = await response.json();
  const converted = {
    content: [{ type: "text", text: data.choices?.[0]?.message?.content ?? "" }],
    model: data.model,
    usage: data.usage,
  };
  return new Response(JSON.stringify(converted), {
    headers: { "Content-Type": "application/json" },
  });
}

// Convert OpenAI streaming chunks to Anthropic-like format
function convertOpenAIStream(response: Response): Response {
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async pull(controller) {
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
          return;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop()!;

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") {
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            controller.close();
            return;
          }

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              const converted = {
                type: "content_block_delta",
                delta: { type: "text_delta", text: delta },
              };
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify(converted)}\n\n`)
              );
            }
          } catch {
            // skip
          }
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
