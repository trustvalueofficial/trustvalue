import crypto from "node:crypto";
import type { NextRequest } from "next/server";

export type AuthChannel = "mobile" | "email";

export interface OtpTokenPayload {
  channel: AuthChannel;
  identifier: string;
  otpHash: string;
  mode: "login" | "signup";
  name?: string;
  exp: number;
}

export interface StoredAccount {
  id: string;
  name: string;
  phone?: string;
  email?: string;
}

export const OTP_COOKIE = "tv_otp_session";
export const ACCOUNTS_COOKIE = "tv_known_accounts";
export const USER_SESSION_COOKIE = "tv_user_session";

function getSigningSecret(): string {
  return process.env.AUTH_OTP_SECRET || process.env.REVALIDATION_SECRET || "trustvalue_otp_dev_secret_2026";
}

export function signData(payload: string): string {
  return crypto.createHmac("sha256", getSigningSecret()).update(payload).digest("base64url");
}

export function encodeSignedToken<T>(data: T): string {
  const json = Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
  return `${json}.${signData(json)}`;
}

export function decodeSignedToken<T>(token: string | undefined): T | null {
  if (!token || !token.includes(".")) return null;
  const [json, sig] = token.split(".");
  if (!json || !sig) return null;
  const expected = signData(json);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(json, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function getVerifiedSessionUser(req: NextRequest): StoredAccount | null {
  const raw = req.cookies.get(USER_SESSION_COOKIE)?.value;
  const user = decodeSignedToken<StoredAccount>(raw);
  if (!user || !user.id || !user.name) return null;
  return user;
}
