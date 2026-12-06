import "server-only";
import { gateway } from "ai";

// All AI goes through Vercel AI Gateway. Locally, set AI_GATEWAY_API_KEY in .env.local.
export const MODEL = process.env.AI_MODEL ?? "anthropic/claude-sonnet-5.5";

export function aiConfigured(): boolean {
  return Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);
}

export function model() {
  return gateway(MODEL);
}
