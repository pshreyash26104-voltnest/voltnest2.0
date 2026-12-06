import { NextResponse } from "next/server";
import { generateAssistantReply } from "@/lib/assistant-engine";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { assistantMessageSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "assistant"), 20, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Assistant rate limit reached. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = assistantMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid query" },
      { status: 400 }
    );
  }

  const result = await generateAssistantReply(parsed.data);
  return NextResponse.json(result);
}
