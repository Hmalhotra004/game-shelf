import { redis } from "@/lib/redis";
import axios from "axios";
import nodemailer from "nodemailer";

export const ACCESS_TOKEN_KEY = "google:gmail:access_token";
export const EXPIRY_BUFFER_SECONDS = 60;

// Builds the raw MIME message only (does not send anything)
export const composer = nodemailer.createTransport({
  streamTransport: true,
  buffer: true,
  newline: "windows",
});

// Prevents concurrent sends from each triggering their own refresh
let inFlight: Promise<string> | null = null;

export async function fetchNewAccessToken(): Promise<string> {
  try {
    const { data } = await axios.post<{
      expires_in: string;
      access_token: string;
    }>(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        refresh_token: process.env.GOOGLE_REFRESH_TOKEN!,
        grant_type: "refresh_token",
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
    );

    const ttl = Number(data.expires_in) - EXPIRY_BUFFER_SECONDS;
    try {
      await redis.set(ACCESS_TOKEN_KEY, data.access_token, { EX: ttl });
    } catch {
      // Redis down: still return the token, just don't cache it
    }

    return data.access_token;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      throw new Error(
        `Google token refresh failed: ${JSON.stringify(err.response?.data ?? err.message)}`,
        { cause: err },
      );
    }
    throw err;
  }
}

export async function getAccessToken(): Promise<string> {
  try {
    const cached = await redis.get(ACCESS_TOKEN_KEY);
    if (cached) return cached;
  } catch {
    // Redis down: fall through to a fresh token
  }

  inFlight ??= fetchNewAccessToken().finally(() => {
    inFlight = null;
  });
  return inFlight;
}
