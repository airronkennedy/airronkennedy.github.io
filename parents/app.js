const SUPABASE_URL = "https://agdjsmtluawwmrkqazfl.supabase.co";
const SUPABASE_KEY = "sb_publishable_Dt4XzAh4Ac_xfhekaV7mMw_onG3Ajwx";
const REDIRECT_URL = "https://airronkennedy.com/parents/";
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

const appEl = document.getElementById("app");

const state = {
  loading: true,
  authUser: null,
  status: "signed_out", // signed_out | not_invited | ready
  notInvitedEmail: "",
  member: null,
  household: null,
  members: [],
  threads: [],
  messages: [],
  reads: [],
  attachments: [],
  rules: [],
  events: [],
  swaps: [],
  swapHistory: [],
  expenses: [],
  expenseEvents: [],
  payments: [],
  infoFields: [],
  infoHistory: [],
  journal: [],
  checkins: [],
  route: "home", // home | letters | thread | days | costs | more | file | notebook | handoff | packet | household
  activeThreadId: null,
  calMonth: toMonthKey(new Date()),
  selectedDate: toDateKey(new Date()),
  daysTab: "calendar", // calendar | rules | events | trades
  costsTab: "expenses", // expenses | payments
  notebookFilter: "all", // all | private | shared
  packetFrom: shiftDays(toDateKey(new Date()), -30),
  packetTo: toDateKey(new Date()),
  signInEmail: "",
  otpSent: false,
  bannerError: "",
  bannerNotice: "",
  busy: false,
};

/* ---------- Icons (crisp inline SVG, zero emojis) ---------- */
const ICONS = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
  letters: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  days: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>',
  costs: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M16 13h4"/><path d="M6 6V4h12v2"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>',
  chevron: '<svg class="icon" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
  back: '<svg class="icon" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>',
  pin: '<svg class="icon" viewBox="0 0 24 24"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  file: '<svg class="icon" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/></svg>',
  lock: '<svg class="icon" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  print: '<svg class="icon" viewBox="0 0 24 24"><path d="M6 9V3h12v6"/><rect x="6" y="14" width="12" height="7"/><path d="M4 9h16a2 2 0 0 1 2 2v5h-4v-2H6v2H2v-5a2 2 0 0 1 2-2Z"/></svg>',
};

/* ---------- Utility helpers ---------- */
function esc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toDateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toMonthKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function parseDateUtc(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function shiftDays(key, delta) {
  const d = parseDateUtc(key);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

function eachDate(from, to) {
  const out = [];
  let cur = from;
  let guard = 0;
  while (cur <= to && guard < 400) {
    out.push(cur);
    cur = shiftDays(cur, 1);
    guard++;
  }
  return out;
}

function fmtDate(key) {
  if (!key) return "";
  const d = parseDateUtc(key.slice(0, 10));
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

function fmtDateLong(key) {
  if (!key) return "";
  const d = parseDateUtc(key.slice(0, 10));
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function fmtStamp(iso) {
  if (!iso) return "";
  const tz = state.household?.timezone || "America/Los_Angeles";
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: tz,
      timeZoneName: "short",
    });
  } catch {
    return new Date(iso).toLocaleString("en-US");
  }
}

function fmtMoney(n) {
  const num = Number(n || 0);
  return num.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function moneyRound(n) {
  return Math.round(Number(n || 0) * 100) / 100;
}

function memberById(id) {
  return state.members.find((m) => Number(m.id) === Number(id)) || null;
}

function memberName(id) {
  const m = memberById(id);
  return m ? m.display_name : "Member";
}

function parentBySlot(slot) {
  return state.members.find((m) => m.role === "parent" && m.parent_slot === slot) || null;
}

function slotName(slot) {
  if (!slot) return "Unassigned";
  const p = parentBySlot(slot);
  return p ? p.display_name : slot === "a" ? "Parent A" : "Parent B";
}

function isParent() {
  return state.member?.role === "parent";
}

/* ---------- Tone checker (local, before send) ---------- */
const TONE_HOSTILE = [
  "idiot", "stupid", "dumb", "pathetic", "worthless", "liar", "shut up",
  "hate you", "i hate", "crazy", "psycho", "useless", "disgusting", "loser",
];
const TONE_LOADED = [
  "you always", "you never", "always late", "never listen", "your fault",
  "you refuse", "you don't care", "you do not care", "typical of you",
  "as usual", "once again you",
];
const TONE_THREATS = [
  "you'll regret", "you will regret", "i'll make sure", "i will make sure",
  "take the kids", "you'll be sorry", "watch your back",
];

function checkTone(body) {
  const flags = [];
  const lower = String(body || "").toLowerCase();
  for (const phrase of TONE_HOSTILE) {
    if (lower.includes(phrase)) {
      flags.push({ kind: "hostile", phrase, hint: "This wording can read as an attack. A calmer rewrite is more likely to be useful later." });
    }
  }
  for (const phrase of TONE_LOADED) {
    if (lower.includes(phrase)) {
      flags.push({ kind: "loaded", phrase, hint: "Absolute or blaming language often escalates. Describe the specific event instead." });
    }
  }
  for (const phrase of TONE_THREATS) {
    if (lower.includes(phrase)) {
      flags.push({ kind: "threat", phrase, hint: "Threatening language is rarely helpful in a co-parenting record." });
    }
  }
  const letters = String(body || "").replace(/[^A-Za-z]/g, "");
  if (letters.length >= 12 && letters === letters.toUpperCase()) {
    flags.push({ kind: "hostile", phrase: "all caps", hint: "All-caps text often reads as shouting." });
  }
  if ((String(body || "").match(/!/g) || []).length >= 3) {
    flags.push({ kind: "loaded", phrase: "multiple exclamation marks", hint: "Several exclamation marks can make a note feel heated." });
  }
  return flags;
}

/* ---------- Schedule engine ---------- */
function inRange(date, start, end) {
  if (!start) return false;
  return date >= start && date <= (end || start);
}

function weeksBetween(anchor, date) {
  const ms = parseDateUtc(date).getTime() - parseDateUtc(anchor).getTime();
  return Math.round(ms / (7 * 24 * 60 * 60 * 1000));
}

function assignDay(date) {
  const approvedSwaps = state.swaps.filter((s) => s.status === "approved");
  const swap = [...approvedSwaps].reverse().find((s) => date >= s.from_date && date <= s.to_date);
  if (swap) return { date, parentSlot: swap.proposed_parent_slot, source: "Approved trade" };

  const holiday = state.rules.find((r) => r.kind === "holiday" && inRange(date, r.start_date, r.end_date));
  if (holiday) return { date, parentSlot: holiday.parent_slot, source: holiday.label };

  const custom = state.rules.find((r) => r.kind === "custom_range" && inRange(date, r.start_date, r.end_date));
  if (custom) return { date, parentSlot: custom.parent_slot, source: custom.label };

  const wd = parseDateUtc(date).getUTCDay();
  if (wd === 0 || wd === 6) {
    const wk = state.rules.find((r) => r.kind === "alternating_weekends" && r.anchor_date);
    if (wk) {
      const saturday = wd === 6 ? date : shiftDays(date, -1);
      const even = Math.abs(weeksBetween(wk.anchor_date, saturday)) % 2 === 0;
      const slot = even ? wk.parent_slot : (wk.parent_slot === "a" ? "b" : "a");
      return { date, parentSlot: slot, source: wk.label };
    }
  }

  const wdr = state.rules.find((r) => r.kind === "weekday" && Number(r.weekday) === wd);
  if (wdr) return { date, parentSlot: wdr.parent_slot, source: wdr.label };

  return { date, parentSlot: null, source: "Unassigned" };
}

/* ---------- Balance math ---------- */
function computeBalance() {
  const parentA = parentBySlot("a");
  const parentB = parentBySlot("b");
  let netOwedToA = 0;

  for (const exp of state.expenses) {
    if (!["logged", "requested", "approved"].includes(exp.status)) continue;
    const share = moneyRound((Number(exp.amount) * Number(exp.other_share_percent)) / 100);
    const paidBy = Number(exp.paid_by);
    if (parentA && paidBy === Number(parentA.id)) netOwedToA += share;
    if (parentB && paidBy === Number(parentB.id)) netOwedToA -= share;
  }

  for (const p of state.payments) {
    const amt = moneyRound(p.amount);
    const from = Number(p.from_member);
    const to = Number(p.to_member);
    if (parentA && parentB && from === Number(parentB.id) && to === Number(parentA.id)) netOwedToA -= amt;
    if (parentA && parentB && from === Number(parentA.id) && to === Number(parentB.id)) netOwedToA += amt;
  }

  netOwedToA = moneyRound(netOwedToA);
  let label = "Settled";
  if (!parentA || !parentB) label = "Add the second parent to track a balance";
  else if (netOwedToA > 0) label = `${parentB.display_name} owes ${parentA.display_name}`;
  else if (netOwedToA < 0) label = `${parentA.display_name} owes ${parentB.display_name}`;

  return { amount: Math.abs(netOwedToA), netOwedToA, label };
}

function unreadMessagesCount() {
  if (!isParent()) return 0;
  const readSet = new Set(state.reads.map((r) => Number(r.message_id)));
  return state.messages.filter((m) => Number(m.sender_id) !== Number(state.member.id) && !readSet.has(Number(m.id))).length;
}

/* ---------- Data loading ---------- */
async function bootstrapAndLoad() {
  state.loading = true;
  render();
  try {
    const { data: { session }, error: sessErr } = await sb.auth.getSession();
    if (sessErr) throw sessErr;
    if (!session?.user) {
      state.authUser = null;
      state.status = "signed_out";
      state.loading = false;
      render();
      return;
    }

    state.authUser = session.user;
    const { data: boot, error: bootErr } = await sb.rpc("wfw_claim_or_bootstrap");
    if (bootErr) throw bootErr;

    if (!boot || boot.status !== "ok") {
      state.status = "not_invited";
      state.notInvitedEmail = boot?.email || session.user.email || "";
      state.loading = false;
      render();
      return;
    }

    state.member = boot.member;
    state.household = boot.household;
    state.status = "ready";
    await refreshAllData();
  } catch (err) {
    state.bannerError = err?.message || "Could not load the household record.";
  } finally {
    state.loading = false;
    render();
  }
}

async function refreshAllData() {
  const parent = isParent();
  const baseQueries = [
    sb.from("wfw_members").select("*").order("id", { ascending: true }),
    sb.from("wfw_schedule_rules").select("*").order("id", { ascending: true }),
    sb.from("wfw_calendar_events").select("*").order("starts_at", { ascending: true }),
    sb.from("wfw_swap_requests").select("*").order("created_at", { ascending: false }),
    sb.from("wfw_swap_history").select("*").order("created_at", { ascending: true }),
    sb.from("wfw_info_fields").select("*").order("category", { ascending: true }).order("label", { ascending: true }),
    sb.from("wfw_info_history").select("*").order("changed_at", { ascending: false }),
    sb.from("wfw_checkins").select("*").order("checked_at", { ascending: false }),
  ];

  const parentQueries = parent ? [
    sb.from("wfw_message_threads").select("*").order("created_at", { ascending: false }),
    sb.from("wfw_messages").select("*").order("sent_at", { ascending: true }),
    sb.from("wfw_message_reads").select("*"),
    sb.from("wfw_attachments").select("*").order("created_at", { ascending: true }),
    sb.from("wfw_expenses").select("*").order("incurred_on", { ascending: false }),
    sb.from("wfw_expense_events").select("*").order("created_at", { ascending: true }),
    sb.from("wfw_payments").select("*").order("paid_on", { ascending: false }),
    sb.from("wfw_journal_entries").select("*").order("updated_at", { ascending: false }),
  ] : [];

  const [baseRes, parentRes] = await Promise.all([
    Promise.all(baseQueries),
    Promise.all(parentQueries),
  ]);

  for (const r of [...baseRes, ...parentRes]) {
    if (r.error) throw r.error;
  }

  state.members = baseRes[0].data || [];
  state.rules = baseRes[1].data || [];
  state.events = baseRes[2].data || [];
  state.swaps = baseRes[3].data || [];
  state.swapHistory = baseRes[4].data || [];
  state.infoFields = baseRes[5].data || [];
  state.infoHistory = baseRes[6].data || [];
  state.checkins = baseRes[7].data || [];

  const freshSelf = state.members.find((m) => Number(m.id) === Number(state.member.id));
  if (freshSelf) state.member = freshSelf;

  if (parent) {
    state.threads = parentRes[0].data || [];
    state.messages = parentRes[1].data || [];
    state.reads = parentRes[2].data || [];
    state.attachments = parentRes[3].data || [];
    state.expenses = parentRes[4].data || [];
    state.expenseEvents = parentRes[5].data || [];
    state.payments = parentRes[6].data || [];
    state.journal = parentRes[7].data || [];
  }
}

async function uploadAttachment(file, ownerKind, ownerId) {
  if (!file) return null;
  if (!ALLOWED_MIME.has(file.type)) {
    throw new Error("Only JPEG, PNG, WebP, or PDF files are allowed.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Attachments must be 2 MB or smaller.");
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const path = `${state.household.id}/${ownerKind}/${ownerId}/${crypto.randomUUID()}-${safeName}`;
  const { error: upErr } = await sb.storage.from("wfw-attachments").upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (upErr) throw upErr;

  const { error: metaErr } = await sb.from("wfw_attachments").insert({
    household_id: state.household.id,
    owner_kind: ownerKind,
    owner_id: ownerId,
    storage_path: path,
    filename: file.name.slice(0, 120),
    content_type: file.type,
    byte_size: file.size,
    uploaded_by: state.member.id,
  });
  if (metaErr) throw metaErr;
}

async function openAttachment(attId) {
  const att = state.attachments.find((a) => Number(a.id) === Number(attId));
  if (!att) return;
  const { data, error } = await sb.storage.from("wfw-attachments").createSignedUrl(att.storage_path, 120);
  if (error || !data?.signedUrl) {
    setFeedback("Could not open attachment.", true);
    return;
  }
  window.open(data.signedUrl, "_blank", "noopener");
}

async function markThreadRead(threadId) {
  if (!isParent()) return;
  const readSet = new Set(state.reads.map((r) => Number(r.message_id)));
  const unread = state.messages.filter(
    (m) => Number(m.thread_id) === Number(threadId) && Number(m.sender_id) !== Number(state.member.id) && !readSet.has(Number(m.id))
  );
  if (!unread.length) return;
  for (const m of unread) {
    await sb.from("wfw_message_reads").insert({
      message_id: m.id,
      household_id: state.household.id,
      viewed_by: state.member.id,
    });
  }
  const { data } = await sb.from("wfw_message_reads").select("*");
  if (data) state.reads = data;
}

function setFeedback(msg, isError = false) {
  state.bannerError = isError ? msg : "";
  state.bannerNotice = isError ? "" : msg;
  render();
}

function clearFeedback() {
  state.bannerError = "";
  state.bannerNotice = "";
}

/* ---------- Render ---------- */
function render() {
  if (state.loading) {
    appEl.innerHTML = `
      <header class="topbar">
        <div>
          <div class="brand">Weston's Family Wizard</div>
          <div class="muted small">A calm shared record for co-parents</div>
        </div>
        <a class="pill" href="/">Home sky</a>
      </header>
      <main class="page"><div class="card">Loading the household record...</div></main>
    `;
    return;
  }

  if (state.status === "signed_out") {
    renderSignIn();
    return;
  }

  if (state.status === "not_invited") {
    renderNotInvited();
    return;
  }

  if (!state.household.setup_complete && isParent()) {
    renderSetup();
    return;
  }

  const parent = isParent();
  const allowedRoutes = parent
    ? ["home", "letters", "thread", "days", "costs", "more", "file", "notebook", "handoff", "packet", "household"]
    : ["home", "days", "handoff", "file", "more"];
  if (!allowedRoutes.includes(state.route)) state.route = "home";

  const childLabel = state.household.child_name
    ? `Household for ${esc(state.household.child_name)}`
    : "Shared co-parenting household";

  let bodyHtml = "";
  if (state.route === "home") bodyHtml = viewHome();
  else if (state.route === "letters") bodyHtml = viewLetters();
  else if (state.route === "thread") bodyHtml = viewThread();
  else if (state.route === "days") bodyHtml = viewDays();
  else if (state.route === "costs") bodyHtml = viewCosts();
  else if (state.route === "more") bodyHtml = viewMore();
  else if (state.route === "file") bodyHtml = viewChildFile();
  else if (state.route === "notebook") bodyHtml = viewNotebook();
  else if (state.route === "handoff") bodyHtml = viewHandoff();
  else if (state.route === "packet") bodyHtml = viewPacket();
  else if (state.route === "household") bodyHtml = viewHousehold();

  const feedbackHtml = (state.bannerError ? `<div class="error no-print">${esc(state.bannerError)}</div>` : "")
    + (state.bannerNotice ? `<div class="notice no-print">${esc(state.bannerNotice)}</div>` : "");

  appEl.innerHTML = `
    <header class="topbar no-print">
      <div>
        <div class="brand">Weston's Family Wizard</div>
        <div class="muted small">${childLabel}</div>
      </div>
      <span class="pill ${state.member.parent_slot === "b" ? "clay" : ""}">${esc(state.member.display_name)}${parent ? "" : " (Helper)"}</span>
    </header>
    <main class="page">
      ${feedbackHtml}
      ${bodyHtml}
    </main>
    ${renderNav()}
  `;

  bindEvents();
}

function renderNav() {
  const parent = isParent();
  const items = parent
    ? [
        { id: "home", label: "Home", icon: ICONS.home },
        { id: "letters", label: "Letters", icon: ICONS.letters, active: ["letters", "thread"] },
        { id: "days", label: "Days", icon: ICONS.days },
        { id: "costs", label: "Costs", icon: ICONS.costs },
        { id: "more", label: "More", icon: ICONS.more, active: ["more", "file", "notebook", "handoff", "packet", "household"] },
      ]
    : [
        { id: "home", label: "Home", icon: ICONS.home },
        { id: "days", label: "Days", icon: ICONS.days },
        { id: "handoff", label: "Handoff", icon: ICONS.pin },
        { id: "file", label: "Child file", icon: ICONS.file },
        { id: "more", label: "More", icon: ICONS.more },
      ];

  return `
    <nav class="nav no-print" aria-label="Main navigation">
      ${items.map((it) => {
        const active = (it.active || [it.id]).includes(state.route);
        return `<button type="button" class="${active ? "active" : ""}" data-nav="${it.id}">${it.icon}<span>${it.label}</span></button>`;
      }).join("")}
    </nav>
  `;
}

function renderSignIn() {
  appEl.innerHTML = `
    <header class="topbar">
      <div>
        <div class="brand">Weston's Family Wizard</div>
        <div class="muted small">A calm shared record for co-parents</div>
      </div>
      <a class="pill" href="/">Home sky</a>
    </header>
    <main class="page">
      ${state.bannerError ? `<div class="error">${esc(state.bannerError)}</div>` : ""}
      ${state.bannerNotice ? `<div class="notice">${esc(state.bannerNotice)}</div>` : ""}
      <div class="card stack">
        <h1>Sign in</h1>
        <p class="muted">
          Enter your email for a one-time sign-in link or 6-digit code. Only invited household members can read or add records.
        </p>
        <form id="signin-form" class="stack">
          <label>
            Email address
            <input type="email" name="email" required autocomplete="email" placeholder="you@example.com" value="${esc(state.signInEmail)}" />
          </label>
          <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>${state.otpSent ? "Send another email" : "Send sign-in link / code"}</button>
        </form>
        ${state.otpSent ? `
          <div class="divider"></div>
          <form id="otp-form" class="stack">
            <p class="small muted">Check your inbox for the sign-in link, or enter the 6-digit code below.</p>
            <label>
              6-digit code
              <input type="text" name="token" inputmode="numeric" pattern="[0-9]{6,8}" maxlength="8" placeholder="123456" required />
            </label>
            <button class="btn secondary" type="submit" ${state.busy ? "disabled" : ""}>Verify code</button>
          </form>
        ` : ""}
      </div>
      <div class="card soft stack-sm">
        <h3>How access works</h3>
        <p class="small muted">The first person to sign in sets up the empty household as Parent A, then invites the other parent and any view-only helpers by email from Household.</p>
      </div>
    </main>
  `;

  document.getElementById("signin-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = new FormData(e.target).get("email").toString().trim().toLowerCase();
    if (!email) return;
    state.signInEmail = email;
    state.busy = true;
    clearFeedback();
    render();
    try {
      const { error } = await sb.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: REDIRECT_URL },
      });
      if (error) throw error;
      state.otpSent = true;
      state.bannerNotice = "Sign-in email sent. Open the link or enter the code from your inbox.";
    } catch (err) {
      state.bannerError = err?.message || "Could not send sign-in email.";
    } finally {
      state.busy = false;
      render();
    }
  });

  document.getElementById("otp-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const token = new FormData(e.target).get("token").toString().trim();
    if (!token || !state.signInEmail) return;
    state.busy = true;
    clearFeedback();
    render();
    try {
      const { error } = await sb.auth.verifyOtp({
        email: state.signInEmail,
        token,
        type: "email",
      });
      if (error) throw error;
      await bootstrapAndLoad();
    } catch (err) {
      state.bannerError = err?.message || "Invalid or expired code.";
      state.busy = false;
      render();
    }
  });
}

function renderNotInvited() {
  appEl.innerHTML = `
    <header class="topbar">
      <div>
        <div class="brand">Weston's Family Wizard</div>
        <div class="muted small">Private household</div>
      </div>
      <a class="pill" href="/">Home sky</a>
    </header>
    <main class="page">
      <div class="card stack">
        <h1>Not on the invite list</h1>
        <p class="muted">You are signed in as <strong>${esc(state.notInvitedEmail)}</strong>, which has not been invited to this household yet. Ask a parent to add this email in Household, then sign in again.</p>
        <div class="row">
          <button class="btn secondary" id="retry-boot">Check again</button>
          <button class="btn ghost" id="signout-btn">Sign out</button>
        </div>
      </div>
    </main>
  `;
  document.getElementById("retry-boot")?.addEventListener("click", () => bootstrapAndLoad());
  document.getElementById("signout-btn")?.addEventListener("click", signOut);
}

function renderSetup() {
  appEl.innerHTML = `
    <header class="topbar">
      <div>
        <div class="brand">Weston's Family Wizard</div>
        <div class="muted small">Initial setup</div>
      </div>
      <button class="btn ghost sm" id="signout-btn">Sign out</button>
    </header>
    <main class="page">
      ${state.bannerError ? `<div class="error">${esc(state.bannerError)}</div>` : ""}
      <form id="setup-form" class="card stack">
        <h1>Set up the household</h1>
        <p class="muted">Starts completely empty. Add names here, then invite the other parent and any view-only helpers from Household.</p>
        <label>
          Child name
          <input name="childName" required placeholder="e.g. Weston" value="${esc(state.household.child_name)}" />
        </label>
        <label>
          Your display name
          <input name="displayName" required placeholder="e.g. Airron" value="${esc(state.member.display_name)}" />
        </label>
        <label>
          Time zone
          <input name="timezone" required value="${esc(state.household.timezone || "America/Los_Angeles")}" />
        </label>
        <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Save and continue</button>
      </form>
    </main>
  `;
  document.getElementById("signout-btn")?.addEventListener("click", signOut);
  document.getElementById("setup-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const childName = fd.get("childName").toString().trim();
    const displayName = fd.get("displayName").toString().trim();
    const timezone = fd.get("timezone").toString().trim() || "America/Los_Angeles";
    if (!childName || !displayName) return;
    state.busy = true;
    clearFeedback();
    render();
    try {
      const { data: hh, error: e1 } = await sb
        .from("wfw_households")
        .update({ child_name: childName, timezone, setup_complete: true })
        .eq("id", state.household.id)
        .select()
        .single();
      if (e1) throw e1;
      const { data: mem, error: e2 } = await sb
        .from("wfw_members")
        .update({ display_name: displayName })
        .eq("id", state.member.id)
        .select()
        .single();
      if (e2) throw e2;
      state.household = hh;
      state.member = mem;
      await refreshAllData();
    } catch (err) {
      state.bannerError = err?.message || "Could not save setup.";
    } finally {
      state.busy = false;
      render();
    }
  });
}

/* ---------- Views ---------- */
function viewHome() {
  const parent = isParent();
  const today = toDateKey(new Date());
  const next14 = eachDate(today, shiftDays(today, 13)).map((d) => assignDay(d));
  const pendingTrades = state.swaps.filter((s) => s.status === "pending").length;
  const openReimb = state.expenses.filter((e) => ["logged", "requested", "approved"].includes(e.status)).length;
  const bal = computeBalance();
  const unread = unreadMessagesCount();
  const recentCheckins = state.checkins.slice(0, 3);

  return `
    <div class="stack-sm">
      <h1>Home</h1>
      <p class="muted">${parent ? "Upcoming time, unread letters, pending requests, and the shared balance." : "Upcoming schedule, child file, and handoff check-ins."}</p>
    </div>

    ${parent ? `
      <div class="grid-2">
        <button type="button" class="card stack-sm" style="text-align:left;cursor:pointer" data-nav="letters">
          <span class="muted small">Unread letters</span>
          <span class="stat-num">${unread}</span>
        </button>
        <button type="button" class="card stack-sm" style="text-align:left;cursor:pointer" data-nav="days" data-days-tab="trades">
          <span class="muted small">Pending trades</span>
          <span class="stat-num">${pendingTrades}</span>
        </button>
        <button type="button" class="card stack-sm" style="text-align:left;cursor:pointer" data-nav="costs">
          <span class="muted small">Open reimbursements</span>
          <span class="stat-num">${openReimb}</span>
        </button>
        <button type="button" class="card stack-sm" style="text-align:left;cursor:pointer" data-nav="costs">
          <span class="muted small">Balance</span>
          <span class="stat-num">${fmtMoney(bal.amount)}</span>
          <span class="muted xs">${esc(bal.label)}</span>
        </button>
      </div>
    ` : ""}

    <section class="card stack">
      <div class="spread">
        <h2>Next two weeks</h2>
        <button type="button" class="btn ghost sm" data-nav="days">Open Days</button>
      </div>
      <div>
        ${next14.map((day) => `
          <div class="list-row">
            <div>
              <div>${fmtDate(day.date)}</div>
              <div class="xs muted">${esc(day.source)}</div>
            </div>
            <span class="pill ${day.parentSlot === "b" ? "clay" : day.parentSlot === "a" ? "" : "neutral"}">${esc(slotName(day.parentSlot))}</span>
          </div>
        `).join("")}
      </div>
    </section>

    <section class="card stack">
      <div class="spread">
        <h2>Recent handoffs</h2>
        <button type="button" class="btn ghost sm" data-nav="handoff">Log handoff</button>
      </div>
      ${recentCheckins.length ? recentCheckins.map((c) => `
        <div class="list-row">
          <div>
            <div><strong>${c.kind === "pickup" ? "Pickup" : "Drop-off"}</strong> by ${esc(memberName(c.member_id))}</div>
            <div class="xs muted">${fmtStamp(c.checked_at)}${c.location_label ? " · " + esc(c.location_label) : ""}</div>
          </div>
          <span class="pill ${c.kind === "pickup" ? "" : "clay"}">${c.kind === "pickup" ? "Pickup" : "Drop-off"}</span>
        </div>
      `).join("") : '<p class="muted small">No handoff check-ins yet.</p>'}
    </section>
  `;
}

function viewLetters() {
  const readSet = new Set(state.reads.map((r) => Number(r.message_id)));
  const threadCards = state.threads.map((t) => {
    const msgs = state.messages.filter((m) => Number(m.thread_id) === Number(t.id));
    const last = msgs[msgs.length - 1];
    const unread = msgs.filter((m) => Number(m.sender_id) !== Number(state.member.id) && !readSet.has(Number(m.id))).length;
    return `
      <button type="button" class="card stack-sm" style="text-align:left;cursor:pointer;width:100%" data-open-thread="${t.id}">
        <div class="spread">
          <strong>${esc(t.subject)}</strong>
          ${unread ? `<span class="pill warn">${unread} unread</span>` : `<span class="pill neutral">${msgs.length} msg${msgs.length === 1 ? "" : "s"}</span>`}
        </div>
        ${last ? `<p class="small muted">${esc(memberName(last.sender_id))}: ${esc(last.body.slice(0, 110))}${last.body.length > 110 ? "..." : ""}</p>
          <span class="xs muted">${fmtStamp(last.sent_at)}</span>` : ""}
      </button>
    `;
  }).join("");

  return `
    <div class="stack-sm">
      <h1>Letters</h1>
      <p class="muted">Permanent co-parent messages with server timestamps and first-view receipts. Letters cannot be edited or deleted once sent.</p>
    </div>

    <form id="new-thread-form" class="card stack">
      <h2>Start a new letter</h2>
      <label>
        Subject
        <input name="subject" required maxlength="140" placeholder="e.g. Spring break pickup time" />
      </label>
      <label>
        Message
        <textarea name="body" id="new-letter-body" required placeholder="Keep it clear, brief, and focused on the child."></textarea>
      </label>
      <div id="new-letter-tone"></div>
      <label>
        Optional attachment (JPEG, PNG, WebP, or PDF, max 2 MB)
        <input type="file" name="file" accept="image/jpeg,image/png,image/webp,application/pdf" />
      </label>
      <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Send letter</button>
    </form>

    <div class="stack">
      <h2>Threads</h2>
      ${threadCards || '<div class="card"><p class="muted small">No letters yet.</p></div>'}
    </div>
  `;
}

function viewThread() {
  const thread = state.threads.find((t) => Number(t.id) === Number(state.activeThreadId));
  if (!thread) {
    state.route = "letters";
    return viewLetters();
  }
  const msgs = state.messages.filter((m) => Number(m.thread_id) === Number(thread.id));
  const readByMsg = new Map(state.reads.map((r) => [Number(r.message_id), r]));

  return `
    <div class="row">
      <button type="button" class="btn ghost sm" data-nav="letters">${ICONS.back} All letters</button>
    </div>
    <div class="stack-sm">
      <h1>${esc(thread.subject)}</h1>
      <p class="muted small">Started ${fmtStamp(thread.created_at)} by ${esc(memberName(thread.created_by))}</p>
    </div>

    <div class="stack">
      ${msgs.map((m) => {
        const mine = Number(m.sender_id) === Number(state.member.id);
        const receipt = readByMsg.get(Number(m.id));
        const atts = state.attachments.filter((a) => a.owner_kind === "message" && Number(a.owner_id) === Number(m.id));
        return `
          <article class="msg-bubble ${mine ? "mine" : ""}">
            <div class="spread">
              <strong>${esc(memberName(m.sender_id))}</strong>
              <span class="xs muted">${fmtStamp(m.sent_at)}</span>
            </div>
            <div class="msg-body">${esc(m.body)}</div>
            ${atts.length ? `<div class="row">${atts.map((a) => `<button type="button" class="btn ghost sm" data-open-att="${a.id}">${ICONS.file} ${esc(a.filename)}</button>`).join("")}</div>` : ""}
            <div class="xs muted">
              ${receipt ? `First viewed ${fmtStamp(receipt.viewed_at)} by ${esc(memberName(receipt.viewed_by))}` : (mine ? "Not yet viewed by the other parent" : "Viewed")}
            </div>
          </article>
        `;
      }).join("")}
    </div>

    <form id="reply-form" class="card stack">
      <h3>Reply</h3>
      <label>
        Message (permanent once sent)
        <textarea name="body" id="reply-letter-body" required placeholder="Write a reply..."></textarea>
      </label>
      <div id="reply-letter-tone"></div>
      <label>
        Optional attachment (JPEG, PNG, WebP, or PDF, max 2 MB)
        <input type="file" name="file" accept="image/jpeg,image/png,image/webp,application/pdf" />
      </label>
      <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Send reply</button>
    </form>
  `;
}

function viewDays() {
  const parent = isParent();
  const [y, m] = state.calMonth.split("-").map(Number);
  const firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const monthLabel = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const today = toDateKey(new Date());

  const prevM = new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
  const nextM = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);

  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push('<div class="cal-day empty"></div>');
  for (let day = 1; day <= daysInMonth; day++) {
    const key = `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const info = assignDay(key);
    const dayEvents = state.events.filter((ev) => ev.starts_at.slice(0, 10) === key);
    const cls = [
      "cal-day",
      info.parentSlot === "a" ? "slot-a" : info.parentSlot === "b" ? "slot-b" : "",
      key === today ? "today" : "",
      key === state.selectedDate ? "selected" : "",
    ].join(" ");
    cells.push(`
      <button type="button" class="${cls}" data-select-day="${key}">
        <span>${day}</span>
        <span class="cal-dots">${dayEvents.slice(0, 3).map(() => '<span class="cal-dot"></span>').join("")}</span>
      </button>
    `);
  }

  const selInfo = assignDay(state.selectedDate);
  const selEvents = state.events.filter((ev) => ev.starts_at.slice(0, 10) === state.selectedDate);
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return `
    <div class="stack-sm">
      <h1>Days</h1>
      <p class="muted">Shared parenting schedule, events, and trade requests.</p>
    </div>

    <div class="tabs">
      <button type="button" class="tab-btn ${state.daysTab === "calendar" ? "active" : ""}" data-days-tab="calendar">Calendar</button>
      ${parent ? `
        <button type="button" class="tab-btn ${state.daysTab === "rules" ? "active" : ""}" data-days-tab="rules">Patterns</button>
        <button type="button" class="tab-btn ${state.daysTab === "events" ? "active" : ""}" data-days-tab="events">Events</button>
        <button type="button" class="tab-btn ${state.daysTab === "trades" ? "active" : ""}" data-days-tab="trades">Trades (${state.swaps.filter((s) => s.status === "pending").length})</button>
      ` : ""}
    </div>

    ${state.daysTab === "calendar" ? `
      <section class="card stack">
        <div class="spread">
          <button type="button" class="btn ghost sm" data-cal-month="${prevM}">Prev</button>
          <h2>${esc(monthLabel)}</h2>
          <button type="button" class="btn ghost sm" data-cal-month="${nextM}">Next</button>
        </div>
        <div class="row xs">
          <span class="pill">${esc(slotName("a"))}</span>
          <span class="pill clay">${esc(slotName("b"))}</span>
          <span class="pill neutral">Unassigned</span>
        </div>
        <div class="cal">
          ${dayNames.map((d) => `<div class="dow">${d}</div>`).join("")}
          ${cells.join("")}
        </div>
      </section>

      <section class="card stack">
        <div class="spread">
          <h3>${fmtDateLong(state.selectedDate)}</h3>
          <span class="pill ${selInfo.parentSlot === "b" ? "clay" : selInfo.parentSlot === "a" ? "" : "neutral"}">${esc(slotName(selInfo.parentSlot))}</span>
        </div>
        <p class="small muted">Rule: ${esc(selInfo.source)}</p>
        ${selEvents.length ? selEvents.map((ev) => `
          <div class="list-row">
            <div>
              <div><strong>${esc(ev.title)}</strong> <span class="pill neutral">${esc(ev.kind)}</span></div>
              <div class="xs muted">${ev.all_day ? "All day" : fmtStamp(ev.starts_at)}${ev.location ? " · " + esc(ev.location) : ""}</div>
              ${ev.notes ? `<div class="xs muted">${esc(ev.notes)}</div>` : ""}
            </div>
            ${parent ? `<button type="button" class="btn ghost sm" data-del-event="${ev.id}">Remove</button>` : ""}
          </div>
        `).join("") : '<p class="small muted">No events on this day.</p>'}
      </section>
    ` : ""}

    ${state.daysTab === "rules" && parent ? `
      <form id="rule-form" class="card stack">
        <h2>Add schedule pattern</h2>
        <div class="grid-2 stack-mobile">
          <label>
            Rule type
            <select name="kind" id="rule-kind">
              <option value="weekday">Weekday pattern</option>
              <option value="alternating_weekends">Alternating weekends</option>
              <option value="holiday">Holiday override</option>
              <option value="custom_range">Custom date range</option>
            </select>
          </label>
          <label>
            Parent
            <select name="parent_slot">
              <option value="a">${esc(slotName("a"))}</option>
              <option value="b">${esc(slotName("b"))}</option>
            </select>
          </label>
        </div>
        <label>
          Label
          <input name="label" required placeholder="e.g. Mondays with Airron, Alternating weekends, Thanksgiving" />
        </label>
        <div id="rule-extra-weekday">
          <label>
            Day of week
            <select name="weekday">
              ${dayNames.map((d, i) => `<option value="${i}">${d}</option>`).join("")}
            </select>
          </label>
        </div>
        <div id="rule-extra-anchor" style="display:none">
          <label>
            Anchor Saturday (the selected parent gets this weekend and every second weekend after)
            <input type="date" name="anchor_date" value="${state.selectedDate}" />
          </label>
        </div>
        <div id="rule-extra-range" style="display:none" class="grid-2 stack-mobile">
          <label>Start date <input type="date" name="start_date" value="${state.selectedDate}" /></label>
          <label>End date <input type="date" name="end_date" value="${state.selectedDate}" /></label>
        </div>
        <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Save pattern</button>
      </form>

      <section class="card stack">
        <h2>Active rules</h2>
        ${state.rules.length ? state.rules.map((r) => `
          <div class="list-row">
            <div>
              <div><strong>${esc(r.label)}</strong> <span class="pill ${r.parent_slot === "b" ? "clay" : ""}">${esc(slotName(r.parent_slot))}</span></div>
              <div class="xs muted">${esc(r.kind.replace("_", " "))}${r.kind === "weekday" ? " · " + dayNames[r.weekday] : ""}${r.anchor_date ? " · Anchor " + r.anchor_date : ""}${r.start_date ? " · " + r.start_date + " to " + (r.end_date || r.start_date) : ""}</div>
            </div>
            <button type="button" class="btn ghost sm" data-del-rule="${r.id}">Remove</button>
          </div>
        `).join("") : '<p class="small muted">No schedule rules yet.</p>'}
      </section>
    ` : ""}

    ${state.daysTab === "events" && parent ? `
      <form id="event-form" class="card stack">
        <h2>Add calendar event</h2>
        <label>Title <input name="title" required placeholder="e.g. Pediatrician checkup" /></label>
        <div class="grid-2 stack-mobile">
          <label>
            Category
            <select name="kind">
              <option value="school">School</option>
              <option value="medical">Medical</option>
              <option value="activity">Activity</option>
              <option value="holiday">Holiday</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label>Date <input type="date" name="date" required value="${state.selectedDate}" /></label>
        </div>
        <div class="grid-2 stack-mobile">
          <label>Time (optional) <input type="time" name="time" /></label>
          <label>Location (optional) <input name="location" placeholder="Clinic or school" /></label>
        </div>
        <label>Notes (optional) <textarea name="notes" style="min-height:70px"></textarea></label>
        <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Add event</button>
      </form>

      <section class="card stack">
        <h2>Upcoming events</h2>
        ${state.events.length ? state.events.map((ev) => `
          <div class="list-row">
            <div>
              <div><strong>${esc(ev.title)}</strong> <span class="pill neutral">${esc(ev.kind)}</span></div>
              <div class="xs muted">${ev.all_day ? fmtDateLong(ev.starts_at) + " (All day)" : fmtStamp(ev.starts_at)}${ev.location ? " · " + esc(ev.location) : ""}</div>
            </div>
            <button type="button" class="btn ghost sm" data-del-event="${ev.id}">Remove</button>
          </div>
        `).join("") : '<p class="small muted">No events yet.</p>'}
      </section>
    ` : ""}

    ${state.daysTab === "trades" && parent ? `
      <form id="swap-form" class="card stack">
        <h2>Request a schedule trade</h2>
        <div class="grid-2 stack-mobile">
          <label>From date <input type="date" name="from_date" required value="${state.selectedDate}" /></label>
          <label>To date <input type="date" name="to_date" required value="${state.selectedDate}" /></label>
        </div>
        <label>
          Proposed parent for these dates
          <select name="proposed_parent_slot">
            <option value="a">${esc(slotName("a"))}</option>
            <option value="b">${esc(slotName("b"))}</option>
          </select>
        </label>
        <label>Reason <input name="reason" placeholder="e.g. Work travel, family event" /></label>
        <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Submit trade request</button>
      </form>

      <section class="stack">
        ${state.swaps.length ? state.swaps.map((s) => {
          const hist = state.swapHistory.filter((h) => Number(h.swap_id) === Number(s.id));
          const mine = Number(s.requested_by) === Number(state.member.id);
          const pillCls = s.status === "approved" ? "ok" : s.status === "declined" ? "bad" : s.status === "pending" ? "warn" : "neutral";
          return `
            <div class="card stack-sm">
              <div class="spread">
                <strong>${fmtDate(s.from_date)}${s.to_date !== s.from_date ? " to " + fmtDate(s.to_date) : ""}</strong>
                <span class="pill ${pillCls}">${esc(s.status)}</span>
              </div>
              <p class="small">Proposed: <strong>${esc(slotName(s.proposed_parent_slot))}</strong> · Requested by ${esc(memberName(s.requested_by))}</p>
              ${s.reason ? `<p class="small muted">Reason: ${esc(s.reason)}</p>` : ""}
              ${s.status === "pending" ? `
                <div class="row">
                  ${!mine ? `
                    <button type="button" class="btn sm" data-swap-act="${s.id}:approved">Approve</button>
                    <button type="button" class="btn danger sm" data-swap-act="${s.id}:declined">Decline</button>
                  ` : `
                    <button type="button" class="btn ghost sm" data-swap-act="${s.id}:cancelled">Cancel request</button>
                  `}
                </div>
              ` : ""}
              ${hist.length ? `
                <div class="divider"></div>
                <div class="stack-sm">
                  ${hist.map((h) => `<div class="xs muted">${fmtStamp(h.created_at)} · ${esc(memberName(h.actor_id))} ${esc(h.action)}${h.note ? " — " + esc(h.note) : ""}</div>`).join("")}
                </div>
              ` : ""}
            </div>
          `;
        }).join("") : '<div class="card"><p class="small muted">No trade requests yet.</p></div>'}
      </section>
    ` : ""}
  `;
}

function viewCosts() {
  const bal = computeBalance();
  const parents = state.members.filter((m) => m.role === "parent");
  const today = toDateKey(new Date());

  return `
    <div class="stack-sm">
      <h1>Shared costs</h1>
      <p class="muted">Track child expenses, 50/50 or custom splits, and recorded payments. Records only; no money moves inside this app.</p>
    </div>

    <div class="card spread">
      <div>
        <div class="muted small">Running balance</div>
        <div class="stat-num">${fmtMoney(bal.amount)}</div>
        <div class="small muted">${esc(bal.label)}</div>
      </div>
      <span class="pill ${bal.amount === 0 ? "ok" : "warn"}">${bal.amount === 0 ? "Settled" : "Open"}</span>
    </div>

    <div class="tabs">
      <button type="button" class="tab-btn ${state.costsTab === "expenses" ? "active" : ""}" data-costs-tab="expenses">Expenses (${state.expenses.length})</button>
      <button type="button" class="tab-btn ${state.costsTab === "payments" ? "active" : ""}" data-costs-tab="payments">Payments (${state.payments.length})</button>
    </div>

    ${state.costsTab === "expenses" ? `
      <form id="expense-form" class="card stack">
        <h2>Log an expense</h2>
        <label>Description <input name="description" required placeholder="e.g. Dental copay, winter coat" /></label>
        <div class="grid-2 stack-mobile">
          <label>
            Category
            <select name="category">
              <option value="medical">Medical</option>
              <option value="dental">Dental</option>
              <option value="vision">Vision</option>
              <option value="school">School</option>
              <option value="activities">Activities</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label>Amount (USD) <input type="number" step="0.01" min="0.01" name="amount" required placeholder="44.00" /></label>
        </div>
        <div class="grid-2 stack-mobile">
          <label>Date incurred <input type="date" name="incurred_on" required value="${today}" /></label>
          <label>Other parent's share (%) <input type="number" step="1" min="0" max="100" name="other_share_percent" value="50" required /></label>
        </div>
        <label>
          Paid by
          <select name="paid_by">
            ${parents.map((p) => `<option value="${p.id}" ${Number(p.id) === Number(state.member.id) ? "selected" : ""}>${esc(p.display_name)}</option>`).join("")}
          </select>
        </label>
        <label>
          Optional receipt (JPEG, PNG, WebP, or PDF, max 2 MB)
          <input type="file" name="file" accept="image/jpeg,image/png,image/webp,application/pdf" />
        </label>
        <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Save expense</button>
      </form>

      <div class="stack">
        ${state.expenses.length ? state.expenses.map((exp) => {
          const share = moneyRound((Number(exp.amount) * Number(exp.other_share_percent)) / 100);
          const atts = state.attachments.filter((a) => a.owner_kind === "expense" && Number(a.owner_id) === Number(exp.id));
          const evs = state.expenseEvents.filter((ev) => Number(ev.expense_id) === Number(exp.id));
          const pillCls = exp.status === "paid" ? "ok" : exp.status === "approved" ? "" : exp.status === "disputed" ? "bad" : "warn";
          return `
            <div class="card stack-sm">
              <div class="spread">
                <strong>${esc(exp.description)}</strong>
                <span class="pill ${pillCls}">${esc(exp.status)}</span>
              </div>
              <p class="small">${fmtMoney(exp.amount)} total · Other share (${Number(exp.other_share_percent)}%): <strong>${fmtMoney(share)}</strong></p>
              <p class="xs muted">${esc(exp.category)} · ${fmtDateLong(exp.incurred_on)} · Paid by ${esc(memberName(exp.paid_by))}</p>
              ${atts.length ? `<div class="row">${atts.map((a) => `<button type="button" class="btn ghost sm" data-open-att="${a.id}">${ICONS.file} ${esc(a.filename)}</button>`).join("")}</div>` : ""}
              ${exp.status !== "paid" ? `
                <div class="row">
                  ${exp.status === "logged" ? `<button type="button" class="btn secondary sm" data-exp-act="${exp.id}:requested">Request reimbursement</button>` : ""}
                  ${["logged", "requested", "disputed"].includes(exp.status) ? `<button type="button" class="btn sm" data-exp-act="${exp.id}:approved">Approve</button>` : ""}
                  ${["logged", "requested", "approved"].includes(exp.status) ? `<button type="button" class="btn danger sm" data-exp-act="${exp.id}:disputed">Dispute</button>` : ""}
                  <button type="button" class="btn ghost sm" data-exp-act="${exp.id}:paid">Mark paid</button>
                </div>
              ` : ""}
              ${evs.length ? `
                <div class="divider"></div>
                ${evs.map((ev) => `<div class="xs muted">${fmtStamp(ev.created_at)} · ${esc(memberName(ev.actor_id))} marked ${esc(ev.action)}${ev.note ? " — " + esc(ev.note) : ""}</div>`).join("")}
              ` : ""}
            </div>
          `;
        }).join("") : '<div class="card"><p class="small muted">No expenses logged yet.</p></div>'}
      </div>
    ` : `
      <form id="payment-form" class="card stack">
        <h2>Record a payment</h2>
        ${parents.length < 2 ? '<p class="small muted">Invite the second parent in Household to record payments between parents.</p>' : `
          <div class="grid-2 stack-mobile">
            <label>
              From
              <select name="from_member">
                ${parents.map((p) => `<option value="${p.id}">${esc(p.display_name)}</option>`).join("")}
              </select>
            </label>
            <label>
              To
              <select name="to_member">
                ${parents.map((p, i) => `<option value="${p.id}" ${i === 1 ? "selected" : ""}>${esc(p.display_name)}</option>`).join("")}
              </select>
            </label>
          </div>
          <div class="grid-2 stack-mobile">
            <label>Amount (USD) <input type="number" step="0.01" min="0.01" name="amount" required placeholder="22.00" /></label>
            <label>Date paid <input type="date" name="paid_on" required value="${today}" /></label>
          </div>
          <label>Note (optional) <input name="note" placeholder="e.g. Venmo, Zelle, check #104" /></label>
          <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Record payment</button>
        `}
      </form>

      <div class="stack">
        ${state.payments.length ? state.payments.map((p) => `
          <div class="card stack-sm">
            <div class="spread">
              <strong>${fmtMoney(p.amount)}</strong>
              <span class="xs muted">${fmtDateLong(p.paid_on)}</span>
            </div>
            <p class="small">${esc(memberName(p.from_member))} paid ${esc(memberName(p.to_member))}</p>
            ${p.note ? `<p class="xs muted">${esc(p.note)}</p>` : ""}
          </div>
        `).join("") : '<div class="card"><p class="small muted">No recorded payments yet.</p></div>'}
      </div>
    `}
  `;
}

function viewMore() {
  const parent = isParent();
  return `
    <div class="stack-sm">
      <h1>More</h1>
      <p class="muted">Records, tools, and household settings.</p>
    </div>
    <div class="stack">
      <button type="button" class="menu-link" data-nav="file">
        <div><strong>Child file</strong><div class="xs muted">Shared medical, school, emergency info &amp; change log</div></div>
        ${ICONS.chevron}
      </button>
      ${parent ? `
        <button type="button" class="menu-link" data-nav="notebook">
          <div><strong>Notebook</strong><div class="xs muted">Private personal notes and optional shared notes</div></div>
          ${ICONS.chevron}
        </button>
      ` : ""}
      <button type="button" class="menu-link" data-nav="handoff">
        <div><strong>Handoff</strong><div class="xs muted">Timestamped pickup and drop-off check-ins</div></div>
        ${ICONS.chevron}
      </button>
      ${parent ? `
        <button type="button" class="menu-link" data-nav="packet">
          <div><strong>Case packet</strong><div class="xs muted">Printable dated record for mediation or court</div></div>
          ${ICONS.chevron}
        </button>
        <button type="button" class="menu-link" data-nav="household">
          <div><strong>Household</strong><div class="xs muted">Invite the other parent and view-only helpers</div></div>
          ${ICONS.chevron}
        </button>
      ` : ""}
      <a class="menu-link" href="/">
        <div><strong>Back to Airron Kennedy</strong><div class="xs muted">Return to the home sky</div></div>
        ${ICONS.chevron}
      </a>
      <button type="button" class="menu-link" id="signout-btn">
        <div><strong>Sign out</strong><div class="xs muted">Signed in as ${esc(state.member.email)}</div></div>
        ${ICONS.chevron}
      </button>
    </div>
  `;
}

function viewChildFile() {
  const parent = isParent();
  return `
    <div class="stack-sm">
      <h1>Child file</h1>
      <p class="muted">Shared reference details for ${esc(state.household.child_name || "your child")}, with a full change log.</p>
    </div>

    ${parent ? `
      <form id="info-form" class="card stack">
        <h2>Add or update an entry</h2>
        <div class="grid-2 stack-mobile">
          <label>
            Category
            <select name="category">
              <option value="Medical">Medical</option>
              <option value="School">School</option>
              <option value="Contacts">Contacts</option>
              <option value="Routine">Routine</option>
              <option value="Allergies & Meds">Allergies &amp; Meds</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <label>Label <input name="label" required placeholder="e.g. Pediatrician, School phone" /></label>
        </div>
        <label>Details <textarea name="value" required style="min-height:80px" placeholder="Name, phone number, address, or instructions"></textarea></label>
        <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Save entry</button>
      </form>
    ` : ""}

    <div class="stack">
      ${state.infoFields.length ? state.infoFields.map((f) => {
        const hist = state.infoHistory.filter((h) => Number(h.field_id) === Number(f.id)).slice(0, 5);
        return `
          <div class="card stack-sm">
            <div class="spread">
              <strong>${esc(f.label)}</strong>
              <span class="pill neutral">${esc(f.category)}</span>
            </div>
            <p class="msg-body">${esc(f.value)}</p>
            <p class="xs muted">Last updated ${fmtStamp(f.updated_at)} by ${esc(memberName(f.updated_by))}</p>
            ${hist.length ? `
              <div class="divider"></div>
              ${hist.map((h) => `<div class="xs muted">${fmtStamp(h.changed_at)} · ${esc(memberName(h.changed_by))}: ${h.old_value ? '"' + esc(h.old_value) + '" -> ' : ""}"${esc(h.new_value)}"</div>`).join("")}
            ` : ""}
          </div>
        `;
      }).join("") : '<div class="card"><p class="small muted">No child file entries yet.</p></div>'}
    </div>
  `;
}

function viewNotebook() {
  const entries = state.journal.filter((j) => state.notebookFilter === "all" || j.visibility === state.notebookFilter);
  return `
    <div class="stack-sm">
      <h1>Notebook</h1>
      <p class="muted">Keep private notes that only you can read, or share a note with the other parent.</p>
    </div>

    <form id="journal-form" class="card stack">
      <h2>New note</h2>
      <div class="grid-2 stack-mobile">
        <label>Title <input name="title" required placeholder="e.g. Pickup note, school update" /></label>
        <label>
          Visibility
          <select name="visibility">
            <option value="private">Private (only me)</option>
            <option value="shared">Shared with other parent</option>
          </select>
        </label>
      </div>
      <label>Note <textarea name="body" required placeholder="Write your note..."></textarea></label>
      <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Save note</button>
    </form>

    <div class="tabs">
      <button type="button" class="tab-btn ${state.notebookFilter === "all" ? "active" : ""}" data-nb-filter="all">All</button>
      <button type="button" class="tab-btn ${state.notebookFilter === "private" ? "active" : ""}" data-nb-filter="private">Private</button>
      <button type="button" class="tab-btn ${state.notebookFilter === "shared" ? "active" : ""}" data-nb-filter="shared">Shared</button>
    </div>

    <div class="stack">
      ${entries.length ? entries.map((j) => {
        const mine = Number(j.author_id) === Number(state.member.id);
        return `
          <article class="card stack-sm">
            <div class="spread">
              <strong>${esc(j.title)}</strong>
              <span class="pill ${j.visibility === "private" ? "neutral" : ""}">${j.visibility === "private" ? ICONS.lock + " Private" : "Shared"}</span>
            </div>
            <p class="msg-body">${esc(j.body)}</p>
            <div class="spread xs muted">
              <span>${fmtStamp(j.created_at)} · ${esc(memberName(j.author_id))}</span>
              ${mine ? `<button type="button" class="btn ghost sm" data-del-journal="${j.id}">Delete</button>` : ""}
            </div>
          </article>
        `;
      }).join("") : '<div class="card"><p class="small muted">No notes here yet.</p></div>'}
    </div>
  `;
}

function viewHandoff() {
  return `
    <div class="stack-sm">
      <h1>Handoff</h1>
      <p class="muted">Log a pickup or drop-off with a server timestamp and optional location.</p>
    </div>

    <form id="checkin-form" class="card stack">
      <h2>Log a check-in</h2>
      <label>
        Exchange type
        <select name="kind">
          <option value="pickup">Pickup</option>
          <option value="dropoff">Drop-off</option>
        </select>
      </label>
      <label>
        Location label (optional)
        <input name="location_label" placeholder="e.g. School front loop, Eugene library" />
      </label>
      <div class="row">
        <button type="button" class="btn secondary sm" id="geo-btn">${ICONS.pin} Attach current GPS coordinates</button>
        <span id="geo-status" class="xs muted"></span>
      </div>
      <input type="hidden" name="latitude" id="geo-lat" />
      <input type="hidden" name="longitude" id="geo-lng" />
      <label>Note (optional) <input name="note" placeholder="e.g. On time, backpack handed off" /></label>
      <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Record handoff</button>
    </form>

    <div class="stack">
      <h2>Check-in log</h2>
      ${state.checkins.length ? state.checkins.map((c) => `
        <div class="card stack-sm">
          <div class="spread">
            <strong>${c.kind === "pickup" ? "Pickup" : "Drop-off"}</strong>
            <span class="pill ${c.kind === "pickup" ? "" : "clay"}">${esc(memberName(c.member_id))}</span>
          </div>
          <p class="small">${fmtStamp(c.checked_at)}</p>
          ${c.location_label ? `<p class="small muted">Location: ${esc(c.location_label)}</p>` : ""}
          ${c.latitude != null && c.longitude != null ? `<p class="xs muted">GPS: ${Number(c.latitude).toFixed(5)}, ${Number(c.longitude).toFixed(5)}</p>` : ""}
          ${c.note ? `<p class="small muted">${esc(c.note)}</p>` : ""}
        </div>
      `).join("") : '<div class="card"><p class="small muted">No handoffs logged yet.</p></div>'}
    </div>
  `;
}

function viewPacket() {
  const from = state.packetFrom;
  const to = state.packetTo;
  const inWin = (iso) => {
    const d = String(iso || "").slice(0, 10);
    return d >= from && d <= to;
  };

  const msgs = state.messages.filter((m) => inWin(m.sent_at));
  const readByMsg = new Map(state.reads.map((r) => [Number(r.message_id), r]));
  const threadById = new Map(state.threads.map((t) => [Number(t.id), t]));
  const swaps = state.swaps.filter((s) => s.from_date <= to && s.to_date >= from);
  const events = state.events.filter((e) => inWin(e.starts_at));
  const expenses = state.expenses.filter((e) => inWin(e.incurred_on));
  const payments = state.payments.filter((p) => inWin(p.paid_on));
  const checkins = state.checkins.filter((c) => inWin(c.checked_at));
  const bal = computeBalance();

  return `
    <div class="stack-sm no-print">
      <h1>Case packet</h1>
      <p class="muted">Generate a dated, print-ready record for mediation or court.</p>
    </div>

    <div class="card stack no-print">
      <div class="grid-2 stack-mobile">
        <label>From date <input type="date" id="packet-from" value="${from}" /></label>
        <label>To date <input type="date" id="packet-to" value="${to}" /></label>
      </div>
      <div class="row">
        <button type="button" class="btn" id="print-packet-btn">${ICONS.print} Print / Save as PDF</button>
      </div>
    </div>

    <div class="card stack">
      <h2>Weston's Family Wizard — Case Packet</h2>
      <p class="small">Child: <strong>${esc(state.household.child_name || "Household")}</strong> · Period: <strong>${fmtDateLong(from)}</strong> through <strong>${fmtDateLong(to)}</strong></p>
      <p class="xs muted">Generated ${fmtStamp(new Date().toISOString())} by ${esc(state.member.display_name)} (${esc(state.member.email)})</p>
    </div>

    <section class="card stack">
      <h2>Letters (${msgs.length})</h2>
      ${msgs.length ? msgs.map((m) => {
        const th = threadById.get(Number(m.thread_id));
        const rec = readByMsg.get(Number(m.id));
        return `
          <div class="list-row" style="align-items:flex-start;flex-direction:column;gap:4px">
            <div class="spread" style="width:100%">
              <strong>${esc(th?.subject || "Thread")} — ${esc(memberName(m.sender_id))}</strong>
              <span class="xs muted">${fmtStamp(m.sent_at)}</span>
            </div>
            <div class="msg-body small">${esc(m.body)}</div>
            <div class="xs muted">${rec ? `First viewed ${fmtStamp(rec.viewed_at)} by ${esc(memberName(rec.viewed_by))}` : "No read receipt recorded"}</div>
          </div>
        `;
      }).join("") : '<p class="small muted">No letters in this date range.</p>'}
    </section>

    <section class="card stack">
      <h2>Calendar trades &amp; events (${swaps.length + events.length})</h2>
      ${swaps.map((s) => `
        <div class="list-row">
          <div>
            <div><strong>Trade (${esc(s.status)})</strong>: ${fmtDateLong(s.from_date)} to ${fmtDateLong(s.to_date)} -> ${esc(slotName(s.proposed_parent_slot))}</div>
            <div class="xs muted">Requested by ${esc(memberName(s.requested_by))}${s.reason ? " · " + esc(s.reason) : ""}</div>
          </div>
        </div>
      `).join("")}
      ${events.map((e) => `
        <div class="list-row">
          <div>
            <div><strong>Event (${esc(e.kind)})</strong>: ${esc(e.title)}</div>
            <div class="xs muted">${e.all_day ? fmtDateLong(e.starts_at) : fmtStamp(e.starts_at)}${e.location ? " · " + esc(e.location) : ""}</div>
          </div>
        </div>
      `).join("")}
      ${!swaps.length && !events.length ? '<p class="small muted">No trades or events in this date range.</p>' : ""}
    </section>

    <section class="card stack">
      <h2>Shared costs &amp; payments</h2>
      <p class="small">Overall household balance: <strong>${fmtMoney(bal.amount)}</strong> (${esc(bal.label)})</p>
      ${expenses.map((e) => `
        <div class="list-row">
          <div>
            <div><strong>${esc(e.description)}</strong> (${esc(e.category)}, ${esc(e.status)})</div>
            <div class="xs muted">${fmtDateLong(e.incurred_on)} · Paid by ${esc(memberName(e.paid_by))} · Split ${Number(e.other_share_percent)}%</div>
          </div>
          <strong>${fmtMoney(e.amount)}</strong>
        </div>
      `).join("")}
      ${payments.map((p) => `
        <div class="list-row">
          <div>
            <div><strong>Payment</strong>: ${esc(memberName(p.from_member))} to ${esc(memberName(p.to_member))}</div>
            <div class="xs muted">${fmtDateLong(p.paid_on)}${p.note ? " · " + esc(p.note) : ""}</div>
          </div>
          <strong>${fmtMoney(p.amount)}</strong>
        </div>
      `).join("")}
      ${!expenses.length && !payments.length ? '<p class="small muted">No expenses or payments in this date range.</p>' : ""}
    </section>

    <section class="card stack">
      <h2>Handoff check-ins (${checkins.length})</h2>
      ${checkins.length ? checkins.map((c) => `
        <div class="list-row">
          <div>
            <div><strong>${c.kind === "pickup" ? "Pickup" : "Drop-off"}</strong> by ${esc(memberName(c.member_id))}</div>
            <div class="xs muted">${fmtStamp(c.checked_at)}${c.location_label ? " · " + esc(c.location_label) : ""}${c.note ? " · " + esc(c.note) : ""}</div>
          </div>
        </div>
      `).join("") : '<p class="small muted">No handoffs in this date range.</p>'}
    </section>
  `;
}

function viewHousehold() {
  const hasParentB = Boolean(parentBySlot("b"));
  return `
    <div class="stack-sm">
      <h1>Household</h1>
      <p class="muted">Manage names and invite the other parent or view-only helpers by email.</p>
    </div>

    <form id="hh-settings-form" class="card stack">
      <h2>Household details</h2>
      <div class="grid-2 stack-mobile">
        <label>Child name <input name="child_name" required value="${esc(state.household.child_name)}" /></label>
        <label>Time zone <input name="timezone" required value="${esc(state.household.timezone)}" /></label>
      </div>
      <button class="btn secondary" type="submit" ${state.busy ? "disabled" : ""}>Save details</button>
    </form>

    <form id="invite-form" class="card stack">
      <h2>Invite someone</h2>
      <p class="small muted">Add their email here, then share <strong>https://airronkennedy.com/parents/</strong> so they can sign in with their one-time email link or code.</p>
      <div class="grid-2 stack-mobile">
        <label>Email <input type="email" name="email" required placeholder="name@example.com" /></label>
        <label>Display name <input name="display_name" required placeholder="e.g. Allyson, Grandma" /></label>
      </div>
      <label>
        Role
        <select name="role">
          ${!hasParentB ? '<option value="parent">Co-parent (full access, slot B)</option>' : ""}
          <option value="helper">Helper (view schedule &amp; child file, log handoffs)</option>
        </select>
      </label>
      <button class="btn" type="submit" ${state.busy ? "disabled" : ""}>Add to household</button>
    </form>

    <section class="card stack">
      <h2>Members</h2>
      ${state.members.map((m) => `
        <div class="list-row">
          <div>
            <div><strong>${esc(m.display_name)}</strong> <span class="pill ${m.parent_slot === "b" ? "clay" : m.role === "helper" ? "neutral" : ""}">${m.role === "parent" ? "Parent " + (m.parent_slot || "").toUpperCase() : "Helper"}</span></div>
            <div class="xs muted">${esc(m.email)} · ${m.user_id ? "Active" : "Invited (waiting for first sign-in)"}</div>
          </div>
          ${Number(m.id) !== Number(state.member.id) ? `<button type="button" class="btn ghost sm" data-del-member="${m.id}">Remove</button>` : '<span class="xs muted">You</span>'}
        </div>
      `).join("")}
    </section>
  `;
}

/* ---------- Event bindings ---------- */
function renderTonePreview(textareaId, boxId) {
  const ta = document.getElementById(textareaId);
  const box = document.getElementById(boxId);
  if (!ta || !box) return;
  const update = () => {
    const flags = checkTone(ta.value);
    if (!flags.length) {
      box.innerHTML = "";
      return;
    }
    box.innerHTML = `
      <div class="tone-box">
        <strong>Tone check before sending</strong>
        ${flags.map((f) => `<div><strong>"${esc(f.phrase)}"</strong> — ${esc(f.hint)}</div>`).join("")}
      </div>
    `;
  };
  ta.addEventListener("input", update);
}

function bindEvents() {
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", () => {
      clearFeedback();
      state.route = el.getAttribute("data-nav");
      const dt = el.getAttribute("data-days-tab");
      if (dt) state.daysTab = dt;
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  });

  document.querySelectorAll("[data-open-thread]").forEach((el) => {
    el.addEventListener("click", async () => {
      clearFeedback();
      state.activeThreadId = Number(el.getAttribute("data-open-thread"));
      state.route = "thread";
      render();
      await markThreadRead(state.activeThreadId);
      render();
    });
  });

  document.querySelectorAll("[data-open-att]").forEach((el) => {
    el.addEventListener("click", () => openAttachment(el.getAttribute("data-open-att")));
  });

  document.querySelectorAll("[data-days-tab]").forEach((el) => {
    el.addEventListener("click", () => {
      state.daysTab = el.getAttribute("data-days-tab");
      render();
    });
  });

  document.querySelectorAll("[data-costs-tab]").forEach((el) => {
    el.addEventListener("click", () => {
      state.costsTab = el.getAttribute("data-costs-tab");
      render();
    });
  });

  document.querySelectorAll("[data-nb-filter]").forEach((el) => {
    el.addEventListener("click", () => {
      state.notebookFilter = el.getAttribute("data-nb-filter");
      render();
    });
  });

  document.querySelectorAll("[data-cal-month]").forEach((el) => {
    el.addEventListener("click", () => {
      state.calMonth = el.getAttribute("data-cal-month");
      render();
    });
  });

  document.querySelectorAll("[data-select-day]").forEach((el) => {
    el.addEventListener("click", () => {
      state.selectedDate = el.getAttribute("data-select-day");
      render();
    });
  });

  document.getElementById("signout-btn")?.addEventListener("click", signOut);

  // Live tone check
  renderTonePreview("new-letter-body", "new-letter-tone");
  renderTonePreview("reply-letter-body", "reply-letter-tone");

  // New thread
  document.getElementById("new-thread-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const subject = fd.get("subject").toString().trim();
    const body = fd.get("body").toString().trim();
    const file = fd.get("file");
    if (!subject || !body) return;
    await runAction(async () => {
      const { data: th, error: e1 } = await sb
        .from("wfw_message_threads")
        .insert({ household_id: state.household.id, subject, created_by: state.member.id })
        .select()
        .single();
      if (e1) throw e1;
      const { data: msg, error: e2 } = await sb
        .from("wfw_messages")
        .insert({ household_id: state.household.id, thread_id: th.id, sender_id: state.member.id, body, tone_flags: checkTone(body) })
        .select()
        .single();
      if (e2) throw e2;
      if (file && file.size > 0) await uploadAttachment(file, "message", msg.id);
      await refreshAllData();
      state.activeThreadId = th.id;
      state.route = "thread";
      state.bannerNotice = "Letter sent.";
    });
  });

  // Reply
  document.getElementById("reply-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = fd.get("body").toString().trim();
    const file = fd.get("file");
    if (!body) return;
    await runAction(async () => {
      const { data: msg, error } = await sb
        .from("wfw_messages")
        .insert({ household_id: state.household.id, thread_id: state.activeThreadId, sender_id: state.member.id, body, tone_flags: checkTone(body) })
        .select()
        .single();
      if (error) throw error;
      if (file && file.size > 0) await uploadAttachment(file, "message", msg.id);
      await refreshAllData();
      state.bannerNotice = "Reply sent.";
    });
  });

  // Schedule rule type toggle
  const ruleKind = document.getElementById("rule-kind");
  if (ruleKind) {
    const syncRuleFields = () => {
      const v = ruleKind.value;
      document.getElementById("rule-extra-weekday").style.display = v === "weekday" ? "block" : "none";
      document.getElementById("rule-extra-anchor").style.display = v === "alternating_weekends" ? "block" : "none";
      document.getElementById("rule-extra-range").style.display = (v === "holiday" || v === "custom_range") ? "grid" : "none";
    };
    ruleKind.addEventListener("change", syncRuleFields);
    syncRuleFields();
  }

  document.getElementById("rule-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const kind = fd.get("kind").toString();
    const row = {
      household_id: state.household.id,
      kind,
      label: fd.get("label").toString().trim(),
      parent_slot: fd.get("parent_slot").toString(),
      weekday: kind === "weekday" ? Number(fd.get("weekday")) : null,
      anchor_date: kind === "alternating_weekends" ? fd.get("anchor_date").toString() : null,
      start_date: (kind === "holiday" || kind === "custom_range") ? fd.get("start_date").toString() : null,
      end_date: (kind === "holiday" || kind === "custom_range") ? fd.get("end_date").toString() : null,
      created_by: state.member.id,
    };
    await runAction(async () => {
      const { error } = await sb.from("wfw_schedule_rules").insert(row);
      if (error) throw error;
      await refreshAllData();
      state.bannerNotice = "Schedule pattern saved.";
    });
  });

  document.querySelectorAll("[data-del-rule]").forEach((el) => {
    el.addEventListener("click", () => runAction(async () => {
      const { error } = await sb.from("wfw_schedule_rules").delete().eq("id", el.getAttribute("data-del-rule"));
      if (error) throw error;
      await refreshAllData();
    }));
  });

  document.getElementById("event-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const date = fd.get("date").toString();
    const time = fd.get("time").toString();
    const allDay = !time;
    const startsAt = allDay ? `${date}T12:00:00Z` : new Date(`${date}T${time}`).toISOString();
    await runAction(async () => {
      const { error } = await sb.from("wfw_calendar_events").insert({
        household_id: state.household.id,
        title: fd.get("title").toString().trim(),
        kind: fd.get("kind").toString(),
        starts_at: startsAt,
        all_day: allDay,
        location: fd.get("location").toString().trim() || null,
        notes: fd.get("notes").toString().trim() || null,
        created_by: state.member.id,
      });
      if (error) throw error;
      await refreshAllData();
      state.bannerNotice = "Event added.";
    });
  });

  document.querySelectorAll("[data-del-event]").forEach((el) => {
    el.addEventListener("click", () => runAction(async () => {
      const { error } = await sb.from("wfw_calendar_events").delete().eq("id", el.getAttribute("data-del-event"));
      if (error) throw error;
      await refreshAllData();
    }));
  });

  document.getElementById("swap-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fromDate = fd.get("from_date").toString();
    const toDate = fd.get("to_date").toString() || fromDate;
    const proposed = fd.get("proposed_parent_slot").toString();
    const orig = assignDay(fromDate).parentSlot || (proposed === "a" ? "b" : "a");
    const reason = fd.get("reason").toString().trim() || null;
    await runAction(async () => {
      const { data: sw, error: e1 } = await sb.from("wfw_swap_requests").insert({
        household_id: state.household.id,
        requested_by: state.member.id,
        from_date: fromDate,
        to_date: toDate < fromDate ? fromDate : toDate,
        original_parent_slot: orig,
        proposed_parent_slot: proposed,
        reason,
        status: "pending",
      }).select().single();
      if (e1) throw e1;
      await sb.from("wfw_swap_history").insert({
        household_id: state.household.id,
        swap_id: sw.id,
        actor_id: state.member.id,
        action: "requested",
        note: reason,
      });
      await refreshAllData();
      state.bannerNotice = "Trade request submitted.";
    });
  });

  document.querySelectorAll("[data-swap-act]").forEach((el) => {
    el.addEventListener("click", () => {
      const [id, status] = el.getAttribute("data-swap-act").split(":");
      runAction(async () => {
        const { error } = await sb.from("wfw_swap_requests").update({
          status,
          decided_by: state.member.id,
          decided_at: new Date().toISOString(),
        }).eq("id", id);
        if (error) throw error;
        await sb.from("wfw_swap_history").insert({
          household_id: state.household.id,
          swap_id: Number(id),
          actor_id: state.member.id,
          action: status,
        });
        await refreshAllData();
      });
    });
  });

  document.getElementById("expense-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const file = fd.get("file");
    await runAction(async () => {
      const { data: exp, error } = await sb.from("wfw_expenses").insert({
        household_id: state.household.id,
        description: fd.get("description").toString().trim(),
        category: fd.get("category").toString(),
        amount: Number(fd.get("amount")),
        incurred_on: fd.get("incurred_on").toString(),
        paid_by: Number(fd.get("paid_by")),
        other_share_percent: Number(fd.get("other_share_percent")),
        status: "logged",
        created_by: state.member.id,
      }).select().single();
      if (error) throw error;
      await sb.from("wfw_expense_events").insert({
        household_id: state.household.id,
        expense_id: exp.id,
        actor_id: state.member.id,
        action: "logged",
      });
      if (file && file.size > 0) await uploadAttachment(file, "expense", exp.id);
      await refreshAllData();
      state.bannerNotice = "Expense saved.";
    });
  });

  document.querySelectorAll("[data-exp-act]").forEach((el) => {
    el.addEventListener("click", () => {
      const [id, status] = el.getAttribute("data-exp-act").split(":");
      runAction(async () => {
        const { error } = await sb.from("wfw_expenses").update({ status }).eq("id", id);
        if (error) throw error;
        await sb.from("wfw_expense_events").insert({
          household_id: state.household.id,
          expense_id: Number(id),
          actor_id: state.member.id,
          action: status,
        });
        await refreshAllData();
      });
    });
  });

  document.getElementById("payment-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fromId = Number(fd.get("from_member"));
    const toId = Number(fd.get("to_member"));
    if (fromId === toId) {
      setFeedback("Pick two different parents for a payment.", true);
      return;
    }
    await runAction(async () => {
      const { error } = await sb.from("wfw_payments").insert({
        household_id: state.household.id,
        from_member: fromId,
        to_member: toId,
        amount: Number(fd.get("amount")),
        paid_on: fd.get("paid_on").toString(),
        note: fd.get("note").toString().trim() || null,
        recorded_by: state.member.id,
      });
      if (error) throw error;
      await refreshAllData();
      state.bannerNotice = "Payment recorded.";
    });
  });

  document.getElementById("info-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const category = fd.get("category").toString();
    const label = fd.get("label").toString().trim();
    const value = fd.get("value").toString().trim();
    await runAction(async () => {
      const existing = state.infoFields.find((f) => f.category === category && f.label.toLowerCase() === label.toLowerCase());
      if (existing) {
        const { error } = await sb.from("wfw_info_fields").update({ value, updated_by: state.member.id }).eq("id", existing.id);
        if (error) throw error;
        await sb.from("wfw_info_history").insert({
          household_id: state.household.id,
          field_id: existing.id,
          old_value: existing.value,
          new_value: value,
          changed_by: state.member.id,
        });
      } else {
        const { data: created, error } = await sb.from("wfw_info_fields").insert({
          household_id: state.household.id,
          category,
          label,
          value,
          updated_by: state.member.id,
        }).select().single();
        if (error) throw error;
        await sb.from("wfw_info_history").insert({
          household_id: state.household.id,
          field_id: created.id,
          old_value: null,
          new_value: value,
          changed_by: state.member.id,
        });
      }
      await refreshAllData();
      state.bannerNotice = "Child file saved.";
    });
  });

  document.getElementById("journal-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await runAction(async () => {
      const { error } = await sb.from("wfw_journal_entries").insert({
        household_id: state.household.id,
        author_id: state.member.id,
        visibility: fd.get("visibility").toString(),
        title: fd.get("title").toString().trim(),
        body: fd.get("body").toString().trim(),
      });
      if (error) throw error;
      await refreshAllData();
      state.bannerNotice = "Note saved.";
    });
  });

  document.querySelectorAll("[data-del-journal]").forEach((el) => {
    el.addEventListener("click", () => runAction(async () => {
      const { error } = await sb.from("wfw_journal_entries").delete().eq("id", el.getAttribute("data-del-journal"));
      if (error) throw error;
      await refreshAllData();
    }));
  });

  document.getElementById("geo-btn")?.addEventListener("click", () => {
    const statusEl = document.getElementById("geo-status");
    if (!navigator.geolocation) {
      if (statusEl) statusEl.textContent = "Location unavailable on this device.";
      return;
    }
    if (statusEl) statusEl.textContent = "Locating...";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        document.getElementById("geo-lat").value = pos.coords.latitude.toFixed(6);
        document.getElementById("geo-lng").value = pos.coords.longitude.toFixed(6);
        if (statusEl) statusEl.textContent = `Attached (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`;
      },
      () => {
        if (statusEl) statusEl.textContent = "Could not read location.";
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  document.getElementById("checkin-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const lat = fd.get("latitude").toString();
    const lng = fd.get("longitude").toString();
    await runAction(async () => {
      const { error } = await sb.from("wfw_checkins").insert({
        household_id: state.household.id,
        member_id: state.member.id,
        kind: fd.get("kind").toString(),
        location_label: fd.get("location_label").toString().trim() || null,
        latitude: lat ? Number(lat) : null,
        longitude: lng ? Number(lng) : null,
        note: fd.get("note").toString().trim() || null,
      });
      if (error) throw error;
      await refreshAllData();
      state.bannerNotice = "Handoff check-in recorded.";
    });
  });

  document.getElementById("packet-from")?.addEventListener("change", (e) => {
    state.packetFrom = e.target.value;
    render();
  });
  document.getElementById("packet-to")?.addEventListener("change", (e) => {
    state.packetTo = e.target.value;
    render();
  });
  document.getElementById("print-packet-btn")?.addEventListener("click", () => window.print());

  document.getElementById("hh-settings-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await runAction(async () => {
      const { data, error } = await sb.from("wfw_households").update({
        child_name: fd.get("child_name").toString().trim(),
        timezone: fd.get("timezone").toString().trim() || "America/Los_Angeles",
      }).eq("id", state.household.id).select().single();
      if (error) throw error;
      state.household = data;
      state.bannerNotice = "Household details updated.";
    });
  });

  document.getElementById("invite-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const role = fd.get("role").toString();
    await runAction(async () => {
      const { error } = await sb.from("wfw_members").insert({
        household_id: state.household.id,
        email: fd.get("email").toString().trim().toLowerCase(),
        display_name: fd.get("display_name").toString().trim(),
        role,
        parent_slot: role === "parent" ? "b" : null,
      });
      if (error) throw error;
      await refreshAllData();
      state.bannerNotice = "Invite added. They can now sign in at airronkennedy.com/parents/ with that email.";
    });
  });

  document.querySelectorAll("[data-del-member]").forEach((el) => {
    el.addEventListener("click", () => runAction(async () => {
      const { error } = await sb.from("wfw_members").delete().eq("id", el.getAttribute("data-del-member"));
      if (error) throw error;
      await refreshAllData();
    }));
  });
}

async function runAction(fn) {
  state.busy = true;
  clearFeedback();
  render();
  try {
    await fn();
  } catch (err) {
    state.bannerError = err?.message || "Something went wrong.";
  } finally {
    state.busy = false;
    render();
  }
}

async function signOut() {
  await sb.auth.signOut();
  state.authUser = null;
  state.member = null;
  state.household = null;
  state.status = "signed_out";
  state.otpSent = false;
  clearFeedback();
  render();
}

sb.auth.onAuthStateChange((event) => {
  if (event === "SIGNED_IN" && state.status !== "ready") {
    bootstrapAndLoad();
  } else if (event === "SIGNED_OUT") {
    state.status = "signed_out";
    render();
  }
});

bootstrapAndLoad();
