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

export function isSameOriginRequest(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
