export type DraftIntent = "accept" | "decline" | "clarify" | "follow_up" | "apologize" | "custom";

export type DraftVariant = "concise" | "warm" | "direct" | "formal";

export type RewriteMode =
  | "shorter"
  | "warmer"
  | "more_direct"
  | "more_confident"
  | "less_apologetic"
  | "more_formal"
  | "more_like_me";

export interface ToneProfile {
  id: string;
  userId: string;
  formality: number;
  warmth: number;
  directness: number;
  averageSentenceLength: number;
  averageEmailLength: number;
  greetingPatterns: string[];
  signOffPatterns: string[];
  punctuationHabits: string[];
  commonPhrases: string[];
  hedgingMarkers: string[];
  confidenceMarkers: string[];
  sampleCount: number;
  lastScannedAt: string;
}

export interface ContactToneProfile {
  id: string;
  userId: string;
  contactEmail: string;
  relationshipHint?: "client" | "manager" | "teammate" | "recruiter" | "professor" | "friend" | "unknown";
  toneDeltas: Partial<Pick<ToneProfile, "formality" | "warmth" | "directness">>;
  commonPhrases: string[];
  sampleCount: number;
  lastScannedAt: string;
}

export interface DraftGenerationRequest {
  userId: string;
  threadText: string;
  instruction?: string;
  intent: DraftIntent;
  variant?: DraftVariant;
  recipientEmail?: string;
  toneProfileId?: string;
}

export interface DraftGenerationResponse {
  draft: string;
  rationale: string;
  confidence: number;
  unansweredQuestions: string[];
  riskyCommitments: string[];
  voiceMatch: VoiceMatchScore;
  aiSlang: AISlangFinding[];
}

export interface RewriteRequest {
  userId: string;
  fullDraft: string;
  selectedText: string;
  mode: RewriteMode;
  recipientEmail?: string;
}

export interface RewriteResponse {
  rewrittenText: string;
  rationale: string;
  voiceMatch: VoiceMatchScore;
  aiSlang: AISlangFinding[];
}

export interface AISlangFinding {
  phrase: string;
  reason: string;
  suggestion: string;
  severity: "low" | "medium" | "high";
  startIndex?: number;
  endIndex?: number;
}

export interface VoiceMatchScore {
  score: number;
  label: "low" | "medium" | "high";
  notes: string[];
}

export interface DraftFeedbackEvent {
  userId: string;
  draftEventId?: string;
  event:
    | "draft_inserted"
    | "draft_regenerated"
    | "draft_accepted"
    | "manual_edit_detected"
    | "slang_suggestion_accepted"
    | "sounds_like_me_rating";
  rating?: number;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface ProfileScanRequest {
  userId: string;
  maxMessages: number;
  excludedLabels?: string[];
  excludedDomains?: string[];
}
