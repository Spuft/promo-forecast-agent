import { NextRequest } from "next/server";

const GREENNODE_API_URL =
  "https://aiplatform.console.greennode.ai/v1/chat/completions";
const DEFAULT_MODEL = "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, system } = body;

    if (!messages || messages.length === 0) {
      return new Response("Messages are required", { status: 400 });
    }

    const chatMessages = [];
    if (system) {
      chatMessages.push({ role: "system", content: system });
    }
    chatMessages.push(...messages);

    const response = await fetch(GREENNODE_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GREENNODE_API_KEY}`,
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages: chatMessages,
        stream: true,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "Unknown error" }));
      console.error("GreenNode API error:", error);
      return new Response(JSON.stringify(error), {
        status: response.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}
