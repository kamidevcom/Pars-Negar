import "server-only";

import { createHmac, createHash, timingSafeEqual, randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "pars_negar_admin";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

function sessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters.");
  }
  return secret;
}

function signature(payload: string) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

export function isAdminConfigured() {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  return Boolean(password && password.length >= 16 && secret && secret.length >= 32);
}

export function verifyAdminPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;

  const actualHash = createHash("sha256").update(password).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(actualHash, expectedHash);
}

export function createAdminSession() {
  const payload = `${Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000}.${randomUUID()}`;
  return `${payload}.${signature(payload)}`;
}

export function verifyAdminSession(token: string | undefined) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [expiresAt, nonce, suppliedSignature] = parts;
  if (!/^\d+$/.test(expiresAt) || !nonce || !suppliedSignature) return false;
  if (Number(expiresAt) <= Date.now()) return false;

  try {
    const payload = `${expiresAt}.${nonce}`;
    const expectedSignature = Buffer.from(signature(payload));
    const actualSignature = Buffer.from(suppliedSignature);
    return expectedSignature.length === actualSignature.length && timingSafeEqual(expectedSignature, actualSignature);
  } catch {
    return false;
  }
}

export function isAdminRequest(request: NextRequest) {
  return verifyAdminSession(request.cookies.get(ADMIN_COOKIE_NAME)?.value);
}

function requestHost(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = (forwarded || request.headers.get("host") || "").split(",")[0]?.trim();
  return host.toLowerCase();
}

function requestIsHttps(request: NextRequest) {
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (proto === "https") return true;
  if (proto === "http") return false;
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return process.env.NODE_ENV === "production";
  }
}

/** Cookie Secure flag must follow the public request scheme behind Liara/Vercel proxies. */
export function adminCookieSecure(request: NextRequest) {
  return requestIsHttps(request);
}

/**
 * Behind reverse proxies, `request.url` can be an internal http origin while the
 * browser Origin is the public https domain. Compare against Host / X-Forwarded-Host.
 */
export function isSameOriginRequest(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const host = requestHost(request);
    if (!host) return false;
    return originHost === host || originHost.split(":")[0] === host.split(":")[0];
  } catch {
    return false;
  }
}
