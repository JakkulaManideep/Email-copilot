import crypto from "node:crypto";
import { config } from "../config.js";

function key() {
  const raw = config.tokenEncryptionKey;
  if (!raw) {
    return crypto.createHash("sha256").update("development-token-key").digest();
  }
  try {
    const decoded = Buffer.from(raw, "base64");
    return decoded.length === 32 ? decoded : crypto.createHash("sha256").update(raw).digest();
  } catch {
    return crypto.createHash("sha256").update(raw).digest();
  }
}

export function encryptSecret(value?: string | null) {
  if (!value) return "";
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function decryptSecret(value?: string | null) {
  if (!value) return "";
  const payload = Buffer.from(value, "base64");
  const iv = payload.subarray(0, 12);
  const tag = payload.subarray(12, 28);
  const encrypted = payload.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}
