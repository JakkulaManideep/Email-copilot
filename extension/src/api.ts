import type {
  DraftGenerationRequest,
  DraftGenerationResponse,
  DraftIntent,
  DraftVariant,
  RewriteMode,
  RewriteResponse
} from "@email-copilot/shared";

export async function getSettings() {
  return chrome.storage.sync.get({
    apiBaseUrl: "http://localhost:4000",
    userId: "",
    userEmail: "",
    emailCopilotEnabled: true
  });
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const settings = await getSettings();
  const response = await fetch(`${settings.apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {})
    }
  });
  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json() as Promise<T>;
}

export async function generateDraft(input: Omit<DraftGenerationRequest, "userId">) {
  const settings = await getSettings();
  return apiFetch<DraftGenerationResponse & { draftEventId?: string }>("/drafts/generate", {
    method: "POST",
    body: JSON.stringify({ ...input, userId: settings.userId })
  });
}

export async function rewriteSelected(fullDraft: string, selectedText: string, mode: RewriteMode) {
  const settings = await getSettings();
  return apiFetch<RewriteResponse>("/drafts/rewrite", {
    method: "POST",
    body: JSON.stringify({ userId: settings.userId, fullDraft, selectedText, mode })
  });
}

export async function startOAuth(userHint?: string) {
  return apiFetch<{ url: string }>("/auth/google/start", {
    method: "POST",
    body: JSON.stringify({ userHint })
  });
}

export async function scanProfile(maxMessages: number) {
  const settings = await getSettings();
  return apiFetch("/profile/scan", {
    method: "POST",
    body: JSON.stringify({ userId: settings.userId, maxMessages })
  });
}

export const intents: Array<{ label: string; value: DraftIntent }> = [
  { label: "Accept", value: "accept" },
  { label: "Decline", value: "decline" },
  { label: "Clarify", value: "clarify" },
  { label: "Follow up", value: "follow_up" },
  { label: "Apologize", value: "apologize" }
];

export const variants: Array<{ label: string; value: DraftVariant }> = [
  { label: "Concise", value: "concise" },
  { label: "Warm", value: "warm" },
  { label: "Direct", value: "direct" },
  { label: "Formal", value: "formal" }
];
