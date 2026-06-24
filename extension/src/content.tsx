import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import type { DraftIntent, DraftVariant, RewriteMode } from "@email-copilot/shared";
import { generateDraft, getSettings, intents, rewriteSelected, variants } from "./api";
import { extractThreadText, getComposeText, getSelectedText, insertDraftIntoCompose, replaceSelectedText } from "./gmailDom";
import css from "./styles.css?inline";

function CopilotPanel() {
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState<DraftIntent>("follow_up");
  const [variant, setVariant] = useState<DraftVariant>("concise");
  const [instruction, setInstruction] = useState("");
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");
  const [analysis, setAnalysis] = useState<any>(null);

  async function requireUser() {
    const settings = await getSettings();
    if (!settings.userId) {
      throw new Error("Set your user ID in the extension popup after connecting Gmail.");
    }
    return settings;
  }

  async function onGenerate() {
    try {
      setStatus("Generating...");
      await requireUser();
      const result = await generateDraft({
        threadText: extractThreadText(),
        instruction,
        intent,
        variant
      });
      setDraft(result.draft);
      setAnalysis(result);
      insertDraftIntoCompose(result.draft);
      setStatus("Draft inserted into Gmail.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to generate draft.");
    }
  }

  async function onRewrite(mode: RewriteMode) {
    try {
      setStatus("Rewriting selection...");
      await requireUser();
      const selected = getSelectedText();
      const result = await rewriteSelected(getComposeText(), selected, mode);
      replaceSelectedText(result.rewrittenText);
      setAnalysis(result);
      setStatus("Selection rewritten.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to rewrite selection.");
    }
  }

  return (
    <>
      <button className="ec-button" onClick={() => setOpen((value) => !value)}>Copilot</button>
      {open && (
        <section className="ec-panel">
          <header className="ec-header">
            <h2 className="ec-title">Email Copilot</h2>
            <button className="ec-icon-button" title="Close" onClick={() => setOpen(false)}>x</button>
          </header>

          <div className="ec-section">
            <label className="ec-label">Instruction</label>
            <textarea
              className="ec-textarea"
              rows={3}
              value={instruction}
              onChange={(event) => setInstruction(event.target.value)}
              placeholder="Say yes, but ask if Friday afternoon works."
            />
          </div>

          <div className="ec-section">
            <label className="ec-label">Intent</label>
            <div className="ec-row">
              {intents.map((item) => (
                <button className="ec-chip" data-active={intent === item.value} key={item.value} onClick={() => setIntent(item.value)}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="ec-section">
            <label className="ec-label">Variant</label>
            <div className="ec-row">
              {variants.map((item) => (
                <button className="ec-chip" data-active={variant === item.value} key={item.value} onClick={() => setVariant(item.value)}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="ec-section">
            <button className="ec-primary" disabled={status === "Generating..."} onClick={onGenerate}>
              Generate and insert
            </button>
          </div>

          <div className="ec-section">
            <label className="ec-label">Rewrite selected text</label>
            <div className="ec-row">
              {[
                ["Shorter", "shorter"],
                ["Warmer", "warmer"],
                ["Direct", "more_direct"],
                ["Confident", "more_confident"],
                ["Less sorry", "less_apologetic"],
                ["Formal", "more_formal"],
                ["Like me", "more_like_me"]
              ].map(([label, mode]) => (
                <button className="ec-action" key={mode} onClick={() => onRewrite(mode as RewriteMode)}>{label}</button>
              ))}
            </div>
          </div>

          {analysis && (
            <div className="ec-section ec-score">
              <strong>Voice match: {analysis.voiceMatch?.score ?? "?"}%</strong>
              <span>AI smell: {analysis.aiSlang?.length ? `${analysis.aiSlang.length} phrase(s)` : "clear"}</span>
              {analysis.aiSlang?.map((finding: any) => (
                <div className="ec-finding" key={`${finding.phrase}-${finding.startIndex}`}>
                  <strong>{finding.phrase}</strong><br />
                  {finding.reason}<br />
                  Try: {finding.suggestion}
                </div>
              ))}
            </div>
          )}

          {draft && (
            <div className="ec-section">
              <label className="ec-label">Last draft</label>
              <div className="ec-draft">{draft}</div>
            </div>
          )}

          {status && <div className="ec-section">{status}</div>}
        </section>
      )}
    </>
  );
}

const host = document.createElement("email-copilot-root");
document.documentElement.appendChild(host);
const shadow = host.attachShadow({ mode: "open" });
const style = document.createElement("style");
style.textContent = css;
shadow.appendChild(style);
const mount = document.createElement("div");
shadow.appendChild(mount);
createRoot(mount).render(<CopilotPanel />);
