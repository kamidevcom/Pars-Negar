import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { getDatabase } from "@/lib/server/database";
import { writeAdminAudit } from "@/lib/server/admin-audit";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  adminCookieSecure,
  createAdminSession,
  isAdminConfigured,
  isAdminRequest,
  isSameOriginRequest,
  verifyAdminPassword,
} from "@/lib/server/admin-auth";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: NextRequest) {
  const authenticated = isAdminRequest(request);
  return json({ authenticated });
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  if (!isAdminConfigured()) return json({ error: "ورود مدیر هنوز پیکربندی نشده است." }, 503);
  if (Number(request.headers.get("content-length") ?? 0) > 2048) {
    return json({ error: "درخواست بیش از حد بزرگ است." }, 413);
  }

  const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  try {
    const windowStart = new Date(Math.floor(Date.now() / 600_000) * 600_000).toISOString();
    const ipHash = createHmac("sha256", process.env.ADMIN_SESSION_SECRET!)
      .update(`admin-login:${address}`)
      .digest("hex");
    const sql = getDatabase();
    const attempts = await sql`
      INSERT INTO submission_rate_limits (ip_hash, window_start, request_count)
      VALUES (${ipHash}, ${windowStart}, 1)
      ON CONFLICT (ip_hash, window_start)
      DO UPDATE SET request_count = submission_rate_limits.request_count + 1
      RETURNING request_count
    `;
    if (Number(attempts[0]?.request_count ?? 0) > 10) {
      return json({ error: "تعداد تلاش‌ها زیاد است؛ چند دقیقه دیگر دوباره امتحان کنید." }, 429);
    }
  } catch {
    return json({ error: "ورود مدیر موقتاً در دسترس نیست." }, 503);
  }

  let body: unknown;
  try {
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > 2048) {
      return json({ error: "درخواست بیش از حد بزرگ است." }, 413);
    }
    body = JSON.parse(rawBody);
  } catch {
    return json({ error: "درخواست معتبر نیست." }, 400);
  }

  const password = body && typeof body === "object" && "password" in body && typeof body.password === "string"
    ? body.password
    : "";
  if (password.length > 256 || !verifyAdminPassword(password)) {
    return json({ error: "رمز عبور صحیح نیست." }, 401);
  }

  const response = json({ authenticated: true });
  try {
    await writeAdminAudit("admin.login", "admin", "admin");
  } catch (error) {
    console.error("[api/admin/login] audit write failed after successful auth.", error);
  }
  response.cookies.set(ADMIN_COOKIE_NAME, createAdminSession(), {
    httpOnly: true,
    secure: adminCookieSecure(request),
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  const response = json({ authenticated: false });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    secure: adminCookieSecure(request),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
