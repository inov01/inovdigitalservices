import type { Context, Hono } from "npm:hono";
import type { SupabaseClient, User } from "jsr:@supabase/supabase-js@2.49.8";
import { renderEmail, type EmailBrand } from "./emailTemplates.ts";

const LABELS = {
  approved: "Votre candidature est approuvée. Votre statut est visible dans votre compte INOV.",
  rejected: "Votre candidature n’a pas été retenue. Vous pouvez consulter son statut dans votre compte INOV.",
  suspended: "Votre accès collaborateur a été suspendu. Votre compte client INOV reste accessible.",
} as const;
const STATUS = ["pending", ...Object.keys(LABELS)];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validRate = (rate: unknown): rate is number | null =>
  rate === null || (typeof rate === "number" && Number.isInteger(rate) && rate >= 0 && rate <= 10000);
const validStatus = (status: unknown): status is string => typeof status === "string" && STATUS.includes(status);

type Dependencies = {
  db: SupabaseClient;
  requireAdmin: (c: Context) => Promise<User | Response>;
  sendMail: (message: { to: string; subject: string; html: string; text: string }) => Promise<void>;
  emailBrand: EmailBrand;
};

// The token is read here only after Supabase Auth has validated it in requireAdmin.
function isAal2(header: string | undefined) {
  try {
    const payload = header?.split(".")[1];
    return !!payload && JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))).aal === "aal2";
  } catch { return false; }
}

export function registerFreelanceRoutes(app: Hono, prefix: string, { db, requireAdmin, sendMail, emailBrand }: Dependencies) {
  const path = `${prefix}/freelance-admin`;

  app.use(`${path}/*`, async (c, next) => {
    c.header("Cache-Control", "private, no-store");
    await next();
  });

  async function owner(c: Context) {
    const user = await requireAdmin(c);
    if (user instanceof Response) return user;
    if (!user.email_confirmed_at || !isAal2(c.req.header("Authorization"))) {
      return c.json({ error: "verified_admin_mfa_required" }, 403);
    }
    return user;
  }

  function failed(c: Context, error: { code?: string }) {
    if (["42P01", "PGRST202", "PGRST205"].includes(error.code ?? "")) {
      return c.json({ error: "freelance_migration_required" }, 503);
    }
    if (["23505", "22023", "23514"].includes(error.code ?? "")) return c.json({ error: "freelance_conflict" }, 409);
    console.error("[freelance] operation failed", error.code);
    return c.json({ error: "freelance_unavailable" }, 500);
  }

  const instructorPath = `${path}/instructors`;
  app.get(instructorPath, async (c) => {
    const user = await owner(c);
    if (user instanceof Response) return user;
    const status = c.req.query("status") ?? "pending";
    const page = Number(c.req.query("page") ?? 0);
    if (!(status === "invited" || validStatus(status)) || !Number.isInteger(page) || page < 0 || page > 1000) {
      return c.json({ error: "invalid_filter" }, 400);
    }
    const [settings, profiles] = await Promise.all([
      db.from("instructor_settings").select("default_rate_bps,active_terms_version").single(),
      db.from("instructor_profiles").select("user_id,status,topic,experience,example_url,details,freelance_profiles(display_name)")
        .eq("status", status).order("updated_at", { ascending: false }).order("user_id").range(page * 20, page * 20 + 20),
    ]);
    if (settings.error || profiles.error) return failed(c, (settings.error || profiles.error)!);
    return c.json({ settings: settings.data, profiles: profiles.data.slice(0, 20), hasMore: profiles.data.length > 20 });
  });

  app.post(`${instructorPath}/invite/:id`, async (c) => {
    const user = await owner(c);
    if (user instanceof Response) return user;
    const id = c.req.param("id");
    if (!UUID.test(id)) return c.json({ error: "invalid_application" }, 400);
    const { error } = await db.rpc("admin_invite_instructor", { p_user: id, p_actor: user.id });
    return error ? failed(c, error) : c.json({ ok: true });
  });

  app.patch(`${instructorPath}/reviews/:id`, async (c) => {
    const user = await owner(c);
    if (user instanceof Response) return user;
    const id = c.req.param("id");
    const body = await c.req.json<Record<string, unknown>>().catch(() => null);
    if (!UUID.test(id) || !validStatus(body?.status) || !validStatus(body?.expected_status)
      || typeof body?.note !== "string" || body.note.length > 1000) return c.json({ error: "invalid_review" }, 400);
    const { error } = await db.rpc("admin_review_instructor", {
      p_user: id, p_actor: user.id, p_status: body.status, p_expected: body.expected_status, p_note: body.note,
    });
    return error ? failed(c, error) : c.json({ ok: true });
  });

  app.post(`${instructorPath}/terms`, async (c) => {
    const user = await owner(c);
    if (user instanceof Response) return user;
    const body = await c.req.json<Record<string, unknown>>().catch(() => null);
    if (typeof body?.version !== "string" || !/^[A-Za-z0-9._-]{1,40}$/.test(body.version)
      || typeof body.body !== "string" || !body.body.trim() || body.body.length > 25000) return c.json({ error: "invalid_terms" }, 400);
    const { error } = await db.rpc("admin_publish_instructor_terms", { p_version: body.version, p_body: body.body });
    return error ? failed(c, error) : c.json({ ok: true });
  });

  async function notify(id: number, userId: string) {
    const { data: event } = await db.from("freelance_reviews")
      .update({ email_state: "sending", email_attempted_at: new Date().toISOString() })
      .eq("id", id).eq("user_id", userId).in("email_state", ["pending", "failed"])
      .select("status").maybeSingle();
    if (!event) return;

    let state = "failed";
    try {
      const { data, error } = await db.auth.admin.getUserById(userId);
      const recipient = data?.user;
      const text = LABELS[event.status as keyof typeof LABELS];
      if (error || !recipient?.email || !recipient.email_confirmed_at || !text) throw new Error("notification unavailable");
      await sendMail({ to: recipient.email, subject: "INOV Digital Services — Statut de votre candidature freelance", text, html: renderEmail(emailBrand, { title: "Statut de votre candidature", label: "Collaboration", paragraphs: [text] }) });
      state = "sent";
    } catch { /* Keep the decision and let the admin retry the notification. */ }
    const { error } = await db.from("freelance_reviews").update({ email_state: state }).eq("id", id).eq("email_state", "sending");
    if (error) console.error("[freelance] notification state unavailable", error.code);
  }

  app.get(`${path}/applications`, async (c) => {
    const user = await owner(c);
    if (user instanceof Response) return user;
    const status = c.req.query("status") ?? "pending";
    const page = Number(c.req.query("page") ?? 0);
    if (!STATUS.includes(status) || !Number.isInteger(page) || page < 0 || page > 1000) {
      return c.json({ error: "invalid_filter" }, 400);
    }
    const [settings, applications] = await Promise.all([
      db.from("freelance_settings").select("active_terms_version,default_rate_bps").eq("singleton", true).single(),
      db.from("freelance_profiles")
        .select("*,freelance_reviews(id,status,note,created_at,email_state)")
        .eq("status", status).order("terms_accepted_at", { ascending: false }).order("user_id")
        .order("id", { referencedTable: "freelance_reviews", ascending: false }).limit(5, { referencedTable: "freelance_reviews" })
        .range(page * 20, page * 20 + 20),
    ]);
    if (settings.error || applications.error) return failed(c, (settings.error || applications.error)!);
    return c.json({ settings: settings.data, profiles: applications.data.slice(0, 20), hasMore: applications.data.length > 20 });
  });

  app.post(`${path}/terms`, async (c) => {
    const user = await owner(c);
    if (user instanceof Response) return user;
    const body = await c.req.json<Record<string, unknown>>().catch(() => null);
    if (typeof body?.version !== "string" || !/^[A-Za-z0-9._-]{1,40}$/.test(body.version)
      || typeof body.body !== "string" || !body.body.trim() || body.body.length > 25000) return c.json({ error: "invalid_terms" }, 400);
    const { error } = await db.rpc("publish_freelance_terms", { new_version: body.version, new_body: body.body });
    return error ? failed(c, error) : c.json({ ok: true });
  });

  app.put(`${path}/rate`, async (c) => {
    const user = await owner(c);
    if (user instanceof Response) return user;
    const body = await c.req.json<Record<string, unknown>>().catch(() => null);
    if (!validRate(body?.rate_bps)) return c.json({ error: "invalid_rate" }, 400);
    const { error } = await db.from("freelance_settings").update({ default_rate_bps: body.rate_bps }).eq("singleton", true);
    return error ? failed(c, error) : c.json({ ok: true });
  });

  app.patch(`${path}/applications/:id`, async (c) => {
    const user = await owner(c);
    if (user instanceof Response) return user;
    const id = c.req.param("id");
    const body = await c.req.json<Record<string, unknown>>().catch(() => null);
    if (!UUID.test(id) || !validStatus(body?.status) || !validStatus(body?.expected_status)
      || !validRate(body?.rate_bps) || typeof body?.note !== "string" || body.note.length > 1000) {
      return c.json({ error: "invalid_review" }, 400);
    }
    const { data, error } = await db.rpc("review_freelance_application", {
      applicant: id, reviewer: user.id, expected_status: body.expected_status,
      next_status: body.status, new_rate_bps: body.rate_bps, internal_note: body.note,
    });
    if (error) return failed(c, error);
    if (data != null) await notify(data, id);
    return c.json({ ok: true });
  });

  app.post(`${path}/applications/:id/retry-email`, async (c) => {
    const user = await owner(c);
    if (user instanceof Response) return user;
    const id = c.req.param("id");
    if (!UUID.test(id)) return c.json({ error: "invalid_application" }, 400);
    const { data: latest, error } = await db.from("freelance_reviews").select("id")
      .eq("user_id", id).order("id", { ascending: false }).limit(1).maybeSingle();
    if (error) return failed(c, error);
    if (latest) await notify(latest.id, id);
    return c.json({ ok: true });
  });
}
