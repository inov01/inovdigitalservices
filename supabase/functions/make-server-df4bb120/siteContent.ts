import type { Context, Hono } from "npm:hono";
import type { SupabaseClient, User } from "jsr:@supabase/supabase-js@2.49.8";

// Admin-editable overrides for the site's built-in texts (i18n dictionary) and
// images. Stored under one KV key; the defaults in the code stay the fallback,
// so removing an override always restores the original content.
type Dependencies = {
  db: SupabaseClient;
  kv: { get: (key: string) => Promise<unknown>; set: (key: string, value: unknown) => Promise<void> };
  requireAdmin: (c: Context) => Promise<User | Response>;
  newId: () => string;
  safeName: (name: string) => string;
};

const KEY = "site-content";
const LANGS = ["fr", "en", "es", "ht", "pt", "it", "de", "ar"];
const TEXT_PATH = /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+){0,6}$/;
const IMAGE_KEY = /^[a-z][A-Za-z0-9]{1,40}$/;
const MAX_TEXTS_PER_LANG = 2500;
const MAX_TEXT_LENGTH = 4000;
const MAX_IMAGES = 60;
const BUCKET = "site-media";
const MAX_BYTES = 6 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

export type SiteContent = { texts: Record<string, Record<string, string>>; images: Record<string, string> };

function isAal2(header: string | undefined) {
  try {
    const payload = header?.split(".")[1];
    return !!payload && JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))).aal === "aal2";
  } catch { return false; }
}

// Images must be served from our own site or from the public site-media bucket.
function allowedImage(value: string, mediaPrefix: string) {
  return value.startsWith(mediaPrefix) || (/^\/[A-Za-z0-9/_.-]{1,200}$/.test(value) && !value.includes(".."));
}

export function cleanSiteContent(input: unknown, mediaPrefix: string): SiteContent | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as { texts?: unknown; images?: unknown };
  const texts: SiteContent["texts"] = {};
  if (raw.texts !== undefined) {
    if (!raw.texts || typeof raw.texts !== "object" || Array.isArray(raw.texts)) return null;
    for (const [lang, entries] of Object.entries(raw.texts as Record<string, unknown>)) {
      if (!LANGS.includes(lang) || !entries || typeof entries !== "object" || Array.isArray(entries)) return null;
      const clean: Record<string, string> = {};
      for (const [path, value] of Object.entries(entries as Record<string, unknown>)) {
        if (!TEXT_PATH.test(path) || typeof value !== "string" || value.length > MAX_TEXT_LENGTH) return null;
        clean[path] = value;
      }
      if (Object.keys(clean).length > MAX_TEXTS_PER_LANG) return null;
      if (Object.keys(clean).length) texts[lang] = clean;
    }
  }
  const images: SiteContent["images"] = {};
  if (raw.images !== undefined) {
    if (!raw.images || typeof raw.images !== "object" || Array.isArray(raw.images)) return null;
    for (const [key, value] of Object.entries(raw.images as Record<string, unknown>)) {
      if (!IMAGE_KEY.test(key) || typeof value !== "string" || !allowedImage(value, mediaPrefix)) return null;
      images[key] = value;
    }
    if (Object.keys(images).length > MAX_IMAGES) return null;
  }
  return { texts, images };
}

export function registerSiteContentRoutes(app: Hono, prefix: string, { db, kv, requireAdmin, newId, safeName }: Dependencies) {
  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const mediaPrefix = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/`;
  let bucketReady = false;

  async function owner(c: Context) {
    const user = await requireAdmin(c);
    if (user instanceof Response) return user;
    if (!user.email_confirmed_at || !isAal2(c.req.header("Authorization"))) {
      return c.json({ error: "verified_admin_mfa_required" }, 403);
    }
    return user;
  }

  // Public: the browser applies these on top of the built-in content.
  app.get(`${prefix}/site-content`, async (c) => {
    const stored = (await kv.get(KEY)) as SiteContent | null;
    c.header("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    return c.json({ content: stored ?? { texts: {}, images: {} } });
  });

  app.put(`${prefix}/admin/site-content`, async (c) => {
    c.header("Cache-Control", "private, no-store");
    const user = await owner(c);
    if (user instanceof Response) return user;
    const clean = cleanSiteContent(await c.req.json().catch(() => null), mediaPrefix);
    if (!clean) return c.json({ error: "invalid_site_content" }, 400);
    await kv.set(KEY, clean);
    return c.json({ ok: true, content: clean });
  });

  // Admin: one-shot signed upload URL into the public site-media bucket.
  app.post(`${prefix}/admin/site-content/upload-url`, async (c) => {
    c.header("Cache-Control", "private, no-store");
    const user = await owner(c);
    if (user instanceof Response) return user;
    const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
    const size = typeof body.size === "number" ? body.size : 0;
    if (!TYPES.includes(String(body.type)) || size <= 0 || size > MAX_BYTES) {
      return c.json({ error: "invalid_image" }, 400);
    }
    if (!bucketReady) {
      const { data } = await db.storage.getBucket(BUCKET);
      if (!data) {
        await db.storage.createBucket(BUCKET, { public: true, fileSizeLimit: MAX_BYTES, allowedMimeTypes: TYPES })
          .catch(() => { /* concurrent create */ });
      }
      bucketReady = true;
    }
    const name = safeName(typeof body.filename === "string" ? body.filename : "image");
    const path = `site/${new Date().getFullYear()}/${newId()}-${name}`;
    const { data, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !data) return c.json({ error: "upload_url_failed" }, 500);
    const { data: pub } = db.storage.from(BUCKET).getPublicUrl(data.path);
    return c.json({ ok: true, path: data.path, token: data.token, bucket: BUCKET, publicUrl: pub.publicUrl });
  });
}
