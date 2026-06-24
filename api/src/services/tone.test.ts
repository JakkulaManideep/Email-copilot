import { describe, expect, it } from "vitest";
import { buildToneProfile, scoreVoiceMatch } from "./tone.js";

describe("tone profile", () => {
  it("derives profile-only writing traits from sent email samples", () => {
    const profile = buildToneProfile("user-1", [
      { body: "Hi Maya,\n\nSounds good, I can send that today.\n\nThanks" },
      { body: "Hi Sam,\n\nSounds good, I can help with that.\n\nThanks" }
    ]);

    expect(profile.sampleCount).toBe(2);
    expect(profile.greetingPatterns).toContain("Hi Maya");
    expect(profile.signOffPatterns).toContain("Thanks");
    expect(profile.commonPhrases).toContain("sounds good i");
  });

  it("scores drafts higher when they match known user patterns", () => {
    const profile = buildToneProfile("user-1", [
      { body: "Hi Maya,\n\nSounds good, I can send that today.\n\nThanks" },
      { body: "Hi Sam,\n\nSounds good, I can help with that.\n\nThanks" }
    ]);

    const score = scoreVoiceMatch("Hi Maya,\n\nSounds good, I can do that.\n\nThanks", profile);

    expect(score.score).toBeGreaterThanOrEqual(60);
  });
});
