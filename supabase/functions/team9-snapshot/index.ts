// Team 9 boss view: password-checked read/write of a single read-only snapshot row.
// The table has RLS on and no policies, so only this function (service role, injected by Supabase) can touch it.
// The password is the Team Task Tracker access code; only its SHA-256 lives here.
import { createClient } from "npm:@supabase/supabase-js@2";

const PASSWORD_SHA256 = "92050f605d973135e2ece407e1fc70f01300880e406afa1e85ea2b337e958086";
const ROW_ID = "team9";
const MAX_BYTES = 300_000;
const MAX_FAILS = 10;
const WINDOW_MS = 15 * 60 * 1000;

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

async function sha256Hex(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function clientIp(req: Request) {
  return (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Bad request." }, 400); }
  const action = body && body.action;
  const password = body && typeof body.password === "string" ? body.password.slice(0, 200) : "";
  if (!["read", "publish", "clear", "check"].includes(action)) return json({ error: "Bad request." }, 400);

  // Throttle wrong guesses per IP.
  const ip = clientIp(req);
  const now = Date.now();
  const { data: att } = await sb.from("team9_snapshot_attempts").select("*").eq("ip", ip).maybeSingle();
  let fails = att ? att.fails : 0;
  let windowStart = att ? new Date(att.window_start).getTime() : now;
  if (att && now - windowStart > WINDOW_MS) { fails = 0; windowStart = now; }
  if (fails >= MAX_FAILS) return json({ error: "Too many wrong tries. Wait a few minutes." }, 429);

  const ok = same(await sha256Hex(password), PASSWORD_SHA256);
  if (!ok) {
    await sb.from("team9_snapshot_attempts").upsert({
      ip, fails: fails + 1, window_start: new Date(windowStart).toISOString(),
    });
    await new Promise((r) => setTimeout(r, 400));
    return json({ error: "Wrong password." }, 401);
  }
  if (att && fails) await sb.from("team9_snapshot_attempts").delete().eq("ip", ip);

  if (action === "check") return json({ ok: true });

  if (action === "read") {
    const { data, error } = await sb.from("team9_snapshot").select("data, updated_at").eq("id", ROW_ID).maybeSingle();
    if (error) return json({ error: "Could not read." }, 500);
    return json({ ok: true, snapshot: data ? data.data : null, updatedAt: data ? data.updated_at : null });
  }

  if (action === "clear") {
    const { error } = await sb.from("team9_snapshot").upsert({ id: ROW_ID, data: null, updated_at: new Date().toISOString() });
    if (error) return json({ error: "Could not update." }, 500);
    return json({ ok: true });
  }

  // publish
  const snap = body.snapshot;
  if (!snap || typeof snap !== "object" || Array.isArray(snap)) return json({ error: "Bad snapshot." }, 400);
  if (JSON.stringify(snap).length > MAX_BYTES) return json({ error: "Snapshot too large." }, 413);
  const updatedAt = new Date().toISOString();
  const { error } = await sb.from("team9_snapshot").upsert({ id: ROW_ID, data: snap, updated_at: updatedAt });
  if (error) return json({ error: "Could not save." }, 500);
  return json({ ok: true, updatedAt });
});
