import { google } from "googleapis";
import { config } from "../config.js";
import { decryptSecret } from "./crypto.js";
import { OAuthTokenModel } from "../models.js";

export const gmailScopes = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/gmail.readonly"
];

export function oauthClient() {
  return new google.auth.OAuth2(
    config.google.clientId,
    config.google.clientSecret,
    config.google.redirectUri
  );
}

export async function gmailForUser(userId: string) {
  const token = await OAuthTokenModel.findOne({ userId, provider: "google" }).lean();
  if (!token) throw new Error("Google account is not connected.");

  const client = oauthClient();
  client.setCredentials({
    access_token: decryptSecret(token.encryptedAccessToken),
    refresh_token: decryptSecret(token.encryptedRefreshToken),
    expiry_date: token.expiryDate
  });
  return google.gmail({ version: "v1", auth: client });
}

export async function fetchSentEmailBodies(userId: string, maxMessages: number) {
  const gmail = await gmailForUser(userId);
  const list = await gmail.users.messages.list({
    userId: "me",
    labelIds: ["SENT"],
    maxResults: Math.min(maxMessages, 500)
  });

  const messages = list.data.messages ?? [];
  const bodies: string[] = [];
  for (const message of messages) {
    if (!message.id) continue;
    const detail = await gmail.users.messages.get({
      userId: "me",
      id: message.id,
      format: "full"
    });
    const body = extractBody(detail.data.payload);
    if (body) bodies.push(body);
  }
  return bodies;
}

function extractBody(payload: any): string {
  if (!payload) return "";
  if (payload.body?.data) return decode(payload.body.data);
  for (const part of payload.parts ?? []) {
    const found = extractBody(part);
    if (found) return found;
  }
  return "";
}

function decode(data: string) {
  return Buffer.from(data.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
}
