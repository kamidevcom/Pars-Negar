import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/database";
import { writeAdminAudit } from "@/lib/server/admin-audit";
import { isAdminRequest, isSameOriginRequest } from "@/lib/server/admin-auth";

const statuses = ["new", "in_progress", "completed", "cancelled"] as const;
type SubmissionStatus = (typeof statuses)[number];

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function isSubmissionStatus(value: unknown): value is SubmissionStatus {
  return typeof value === "string" && statuses.includes(value as SubmissionStatus);
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مشاهده درخواست‌ها وارد پنل شوید." }, 401);
  const search = request.nextUrl.searchParams;
  const rawOffset = Number(search.get("offset") ?? 0);
  const offset = Number.isInteger(rawOffset) && rawOffset >= 0 ? Math.min(rawOffset, 100_000) : 0;
  const requestedStatus = search.get("status");
  const status = requestedStatus && isSubmissionStatus(requestedStatus) ? requestedStatus : null;
  const requestedKind = search.get("kind");
  const kind = requestedKind === "inquiry" || requestedKind === "consultation" ? requestedKind : null;
  const query = search.get("q")?.trim().slice(0, 120) || null;

  try {
    const sql = getDatabase();
    const [rows, totals, counts] = await Promise.all([
      sql`
        SELECT id, kind, reference_id, requester_name, contact_value,
               preferred_contact, payload, status, internal_note, created_at, updated_at
        FROM form_submissions
        WHERE (${status}::text IS NULL OR status = ${status})
          AND (${kind}::text IS NULL OR kind = ${kind})
          AND (${query}::text IS NULL
            OR POSITION(LOWER(${query}) IN LOWER(requester_name)) > 0
            OR POSITION(LOWER(${query}) IN LOWER(contact_value)) > 0
            OR POSITION(LOWER(${query}) IN LOWER(reference_id)) > 0)
        ORDER BY created_at DESC
        LIMIT 50 OFFSET ${offset}
      `,
      sql`
        SELECT COUNT(*)::integer AS count
        FROM form_submissions
        WHERE (${status}::text IS NULL OR status = ${status})
          AND (${kind}::text IS NULL OR kind = ${kind})
          AND (${query}::text IS NULL
            OR POSITION(LOWER(${query}) IN LOWER(requester_name)) > 0
            OR POSITION(LOWER(${query}) IN LOWER(contact_value)) > 0
            OR POSITION(LOWER(${query}) IN LOWER(reference_id)) > 0)
      `,
      sql`
        SELECT status, COUNT(*)::integer AS count
        FROM form_submissions
        GROUP BY status
      `,
    ]);
    return json({ submissions: rows, counts, total: Number(totals[0]?.count ?? 0), offset, pageSize: 50 });
  } catch {
    return json({ error: "دریافت درخواست‌ها با خطا روبه‌رو شد." }, 503);
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مدیریت درخواست‌ها وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "درخواست معتبر نیست." }, 400);
  }

  if (!body || typeof body !== "object" || !("id" in body) || !("status" in body) || !("internalNote" in body)) {
    return json({ error: "اطلاعات درخواست کامل نیست." }, 422);
  }

  const { id, status, internalNote } = body;
  if (typeof id !== "string" || !/^\d+$/.test(id) || !isSubmissionStatus(status)) {
    return json({ error: "وضعیت یا شناسه درخواست معتبر نیست." }, 422);
  }
  if (typeof internalNote !== "string" || internalNote.length > 2000) {
    return json({ error: "یادداشت داخلی حداکثر ۲۰۰۰ نویسه است." }, 422);
  }

  try {
    const sql = getDatabase();
    const updated = await sql`
      UPDATE form_submissions
      SET status = ${status}, internal_note = ${internalNote.trim() || null}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, status, internal_note, updated_at
    `;
    if (updated.length === 0) return json({ error: "درخواست پیدا نشد." }, 404);
    await writeAdminAudit("submission.updated", "submission", String(id), { status });
    return json({ submission: updated[0] });
  } catch {
    return json({ error: "ذخیره تغییرات با خطا روبه‌رو شد." }, 503);
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای حذف درخواست وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "درخواست معتبر نیست." }, 400);
  }

  if (!body || typeof body !== "object" || !("id" in body)) return json({ error: "شناسهٔ درخواست معتبر نیست." }, 422);
  const id = (body as { id?: unknown }).id;
  if (typeof id !== "string" || !/^\d+$/.test(id)) return json({ error: "شناسهٔ درخواست معتبر نیست." }, 422);

  try {
    const sql = getDatabase();
    const deleted = await sql`DELETE FROM form_submissions WHERE id = ${id} RETURNING id, reference_id AS "referenceId"`;
    if (!deleted.length) return json({ error: "درخواست پیدا نشد." }, 404);
    const submission = deleted[0];
    await writeAdminAudit("submission.deleted", "submission", String(submission.id), { referenceId: submission.referenceId });
    return json({ deleted: true, referenceId: submission.referenceId });
  } catch {
    return json({ error: "حذف درخواست انجام نشد." }, 503);
  }
}
