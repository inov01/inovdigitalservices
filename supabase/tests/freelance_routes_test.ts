import { Hono } from "npm:hono";
import { registerFreelanceRoutes } from "../functions/make-server-df4bb120/freelance.ts";

const prefix = "/site/freelance-admin";
const id = "4f322540-773d-4db8-bbe6-fd2607741401";
const reviewer = "4f322540-773d-4db8-bbe6-fd2607741404";
const token = (aal: string) => `Bearer header.${btoa(JSON.stringify({ aal }))}.signature`;

function equal(actual: unknown, expected: unknown) {
  if (actual !== expected) throw new Error(`Expected ${expected}, received ${actual}`);
}

Deno.test("requires verified admin MFA before returning or updating freelance records", async () => {
  const app = new Hono();
  registerFreelanceRoutes(app, "/site", {
    db: {} as never,
    requireAdmin: (c) => Promise.resolve(
      c.req.header("X-Test-Admin") ? { id: reviewer, email_confirmed_at: "verified" } as never : new Response(null, { status: 403 }),
    ),
    sendMail: () => Promise.reject(new Error("should not send")),
  });
  equal((await app.request(`${prefix}/applications`, { headers: { Authorization: token("aal2") } })).status, 403);
  const blocked = await app.request(`${prefix}/applications`, { headers: { Authorization: token("aal1"), "X-Test-Admin": "yes" } });
  equal(blocked.status, 403);
  equal((await blocked.json()).error, "verified_admin_mfa_required");
  const malformed = await app.request(`${prefix}/rate`, {
    method: "PUT", headers: { Authorization: token("aal2"), "X-Test-Admin": "yes" }, body: '{"rate_bps":-1}',
  });
  equal(malformed.status, 400);
});

Deno.test("SMTP failure preserves the decision and retry does not create another review", async () => {
  const app = new Hono();
  let reviews = 0;
  let sends = 0;
  let state = "";
  const db = {
    rpc: (_name: string, args: { reviewer: string }) => {
      equal(args.reviewer, reviewer);
      reviews++;
      state = "pending";
      return Promise.resolve({ data: 5, error: null });
    },
    from: () => {
      let update = "";
      const query = {
        update: (patch: { email_state: string }) => { update = patch.email_state; return query; },
        eq: () => query, in: () => query, order: () => query, limit: () => query, select: () => query,
        maybeSingle: () => {
          if (!update) return Promise.resolve({ data: { id: 5 }, error: null });
          if (!["pending", "failed"].includes(state)) return Promise.resolve({ data: null, error: null });
          state = update;
          return Promise.resolve({ data: { status: "approved" }, error: null });
        },
        then: (resolve: (result: { error: null }) => void) => {
          state = update;
          resolve({ error: null });
        },
      };
      return query;
    },
    auth: { admin: { getUserById: () => Promise.resolve({ data: { user: { email_confirmed_at: "verified", email: "verified@example.test" } }, error: null }) } },
  };
  registerFreelanceRoutes(app, "/site", {
    db: db as never,
    requireAdmin: () => Promise.resolve({ id: reviewer, email_confirmed_at: "verified" } as never),
    sendMail: ({ to }) => {
      equal(to, "verified@example.test");
      return ++sends === 1 ? Promise.reject(new Error("SMTP offline")) : Promise.resolve();
    },
  });
  const headers = { Authorization: token("aal2"), "Content-Type": "application/json" };
  equal((await app.request(`${prefix}/applications/${id}`, {
    method: "PATCH", headers, body: JSON.stringify({ expected_status: "pending", status: "approved", rate_bps: 4050, note: "" }),
  })).status, 200);
  equal(state, "failed");
  equal((await app.request(`${prefix}/applications/${id}/retry-email`, { method: "POST", headers })).status, 200);
  equal(state, "sent");
  equal((await app.request(`${prefix}/applications/${id}/retry-email`, { method: "POST", headers })).status, 200);
  equal(sends, 2);
  equal(reviews, 1);
});

Deno.test("instructor invitations require MFA and record the authenticated admin", async () => {
  const app = new Hono();
  let calls = 0;
  registerFreelanceRoutes(app, "/site", {
    db: { rpc: (name: string, args: { p_user: string; p_actor: string }) => {
      equal(name, "admin_invite_instructor");
      equal(args.p_user, id);
      equal(args.p_actor, reviewer);
      calls++;
      return Promise.resolve({ error: null });
    } } as never,
    requireAdmin: () => Promise.resolve({ id: reviewer, email_confirmed_at: "verified" } as never),
    sendMail: () => Promise.reject(new Error("should not send")),
  });
  const url = `${prefix}/instructors/invite/${id}`;
  equal((await app.request(url, { method: "POST", headers: { Authorization: token("aal1") } })).status, 403);
  equal(calls, 0);
  equal((await app.request(url, { method: "POST", headers: { Authorization: token("aal2") } })).status, 200);
  equal(calls, 1);
});
