#!/usr/bin/env node
// dashboard-backlog-rows-test - build a fixture repo with the shipped generator and run the
// page's own code against a small stand-in for the DOM, then click. The other dashboard tests
// read the embedded data; what a backlog row does when it is opened is in none of it.
//
// The stand-in covers the calls page.js makes and nothing about layout: that a row fits its
// column, or that the sheet fills a phone, is still for a person to look at.
//
// Usage: node tools/dashboard-backlog-rows-test.mjs   # exit 1 on any failure
// Zone 1 tooling - never shipped.

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";

const DASHBOARD = join(process.cwd(), "standard/scripts/generate-dashboard");
const BACKLOG = `# Backlog

## Epic: refunds

| id | type | title | why | DoD | status |
|---|---|---|---|---|---|
| PRICE-1 | task | Write the pricing spec | money path | spec is buildable | doing |
| REFUND-2 | task | Reconcile the refund flow | drift | guard green | blocked:PRICE-1 - the refund amount comes from [pricing](https://example.com) |
| REFUND-3 | task | Email the receipt | asked for | receipt arrives | blocked |
| REFUND-4 | open-question | Who approves a refund | unclear | decided | open |
| IDEA-1 | idea | Refund by text message | asked once | decided | idea |
`;

const root = mkdtempSync(join(tmpdir(), "dashboard-rows-"));
let data;
try {
  writeFileSync(join(root, "backlog.md"), BACKLOG);
  mkdirSync(join(root, "docs/decision-records"), { recursive: true });
  writeFileSync(join(root, "docs/decision-records/ADR-001-x.md"), "# ADR-001: Refund in cash\n\n## Context\n\nAsked once.\n");
  const out = join(root, "out.html");
  const run = spawnSync("node", [join(DASHBOARD, "index.mjs"), root, "--out", out], { encoding: "utf8" });
  if (run.status !== 0) throw new Error(run.stderr || run.stdout);
  data = readFileSync(out, "utf8").match(/<script type="application\/json" id="work-data">([\s\S]*?)<\/script>/)[1];
} finally {
  rmSync(root, { recursive: true, force: true });
}
const CODE = readFileSync(join(DASHBOARD, "src/page.js"), "utf8");

/* ---------- the stand-in ---------- */

class El {
  constructor(tag, doc) {
    Object.assign(this, { tag, doc, attrs: {}, children: [], parentElement: null, on: {}, dataset: {}, style: {}, value: "" });
    const names = () => (this.attrs.class || "").split(" ").filter(Boolean);
    const set = (list) => (this.attrs.class = [...new Set(list)].join(" "));
    this.classList = {
      contains: (c) => names().includes(c),
      add: (c) => set([...names(), c]),
      remove: (c) => set(names().filter((x) => x !== c)),
      toggle: (c, on = !names().includes(c)) => (on ? set([...names(), c]) : set(names().filter((x) => x !== c))),
    };
  }
  get id() { return this.attrs.id || ""; }
  get className() { return this.attrs.class || ""; }
  set className(v) { this.attrs.class = v; }
  get hidden() { return "hidden" in this.attrs; }
  set hidden(v) { if (v) this.attrs.hidden = ""; else delete this.attrs.hidden; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k] ?? null; }
  removeAttribute(k) { delete this.attrs[k]; }
  append(...kids) {
    for (const k of kids) {
      if (k instanceof El) { k.remove(); k.parentElement = this; }
      this.children.push(k);
    }
  }
  replaceChildren(...kids) { this.children = []; this.append(...kids); }
  remove() {
    const p = this.parentElement;
    if (p) p.children = p.children.filter((c) => c !== this);
    this.parentElement = null;
  }
  get nextElementSibling() { const s = this.parentElement.children; return s[s.indexOf(this) + 1] ?? null; }
  get textContent() { return this.children.map((c) => (c instanceof El ? c.textContent : c)).join(""); }
  set textContent(v) { this.children = [String(v)]; }
  get innerHTML() { return this.html ?? ""; }
  set innerHTML(v) { this.html = v; this.children = [v.replace(/<[^>]+>/g, "")]; }
  all(test) { return this.children.flatMap((c) => (c instanceof El ? [...(test(c) ? [c] : []), ...c.all(test)] : [])); }
  querySelectorAll() { return []; }
  addEventListener(ev, fn) { (this.on[ev] ||= []).push(fn); }
  fire(ev, props = {}) { for (const fn of this.on[ev] || []) fn({ target: this, preventDefault() {}, ...props }); }
  click() { this.fire("click"); }
  focus() { this.doc.activeElement = this; }
  scrollIntoView() { this.doc.scrolledTo = this; }
  showModal() { this.open = true; }
  close() { if (this.open) { this.open = false; this.fire("close"); } }
}

function open({ hash = "", phone = false, resume = null, served = null } = {}) {
  const doc = { on: {}, activeElement: null, hidden: false, on: {}, addEventListener: (ev, fn) => (doc.on[ev] = fn) };
  doc.createElement = (t) => new El(t, doc);
  doc.documentElement = new El("html", doc);
  doc.body = new El("body", doc);
  doc.documentElement.append(doc.body);
  const source = new El("script", doc);
  source.attrs.id = "work-data";
  source.textContent = data;
  const app = new El("div", doc);
  app.attrs.id = "app";
  doc.body.append(source, app);
  doc.getElementById = (id) => doc.documentElement.all((n) => n.id === id)[0] ?? null;

  const listeners = {};
  const entries = [{ hash, state: null }];
  let at = 0;
  const net = { fetches: 0, reloads: 0 };
  const location = { protocol: served ? "https:" : "file:", get hash() { return entries[at].hash; }, reload() { net.reloads++; } };
  const hashOf = (url) => url.slice(url.indexOf("#"));
  const history = {
    get state() { return entries[at].state; },
    replaceState: (state, _, url) => (entries[at] = { hash: hashOf(url), state }),
    pushState: (state, _, url) => { entries.splice(++at, Infinity, { hash: hashOf(url), state }); },
    back: () => {
      if (at === 0) throw new Error("the page was left");
      const from = entries[at--].hash;
      if (entries[at].hash !== from) for (const fn of listeners.hashchange || []) fn({});
    },
  };
  const store = new Map(resume ? [["dashboard:resume", JSON.stringify(resume)]] : []);
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  const window = {
    scrollY: 0, scrollTo() {}, addEventListener: (ev, fn) => (listeners[ev] ||= []).push(fn),
    matchMedia: (q) => ({ matches: q.includes("max-width") && phone, addEventListener() {} }),
  };
  vm.runInNewContext(CODE, {
    document: doc, window, location, history, sessionStorage: storage, localStorage: storage, console,
    matchMedia: window.matchMedia, requestAnimationFrame: (fn) => fn(), getSelection: () => "",
    fetch: async () => (net.fetches++, { ok: true, json: async () => served }),
    addEventListener: window.addEventListener, scrollTo() {}, setInterval: (_, ms) => (net.every = ms), setTimeout() {}, clearTimeout() {},
  });
  const row = (id) => doc.getElementById("row-" + id);
  return {
    doc, location, history, entries, row, net, store,
    check: async () => { doc.on.visibilitychange?.(); await new Promise((done) => setImmediate(done)); },
    banner: () => doc.body.all((n) => n.className === "stale")[0],
    dialog: doc.documentElement.all((n) => n.tag === "dialog")[0],
    panel: (id) => doc.getElementById("row-" + id + "-detail"),
    isOpen: (id) => row(id).getAttribute("aria-expanded") === "true" && !doc.getElementById("row-" + id + "-detail").hidden,
    goTo: (h) => { entries.splice(++at, Infinity, { hash: h, state: null }); for (const fn of listeners.hashchange || []) fn({}); },
  };
}

/* ---------- the cases ---------- */

const eq = (got, want, what) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`${what}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);
};
const has = (text, part, what) => {
  if (!text.includes(part)) throw new Error(`${what}: "${part}" is not in "${text}"`);
};

const FINGERPRINT = JSON.parse(data.replace(/\\u003c/g, "<")).meta.fingerprint;

const CASES = [
  ["a repository without sprints gets no sprint tabs", () => {
    const p = open();
    const tabs = p.doc.body.all((n) => n.getAttribute("role") === "tab").map((n) => n.textContent.split(" ")[0]);
    eq(tabs, ["Backlog", "Ideas", "Documents"], "tabs");
  }],
  ["a decision record that names no status says so", () => {
    has(open().doc.body.textContent, "ADR-001Refund in cashno status", "the record's row");
  }],
  ["a stale page reloads and keeps its place, and a current one does nothing", async () => {
    const p = open({ served: { fingerprint: "newer" } });
    await p.check();
    eq([p.net.every, p.net.reloads, p.banner() === undefined, p.store.has("dashboard:resume")], [45000, 1, true, true], "newer");
    const q = open({ served: { fingerprint: FINGERPRINT } });
    await q.check();
    eq([q.net.fetches, q.net.reloads], [1, 0], "the same build");
  }],
  ["a stale page asks a reader who is busy", async () => {
    const p = open({ hash: "#backlog/PRICE-1", served: { fingerprint: "newer", commit: "abc1234" } });
    await p.check();
    eq(p.net.reloads, 0, "reloaded under the reader");
    has(p.banner().textContent, "abc1234", "the banner");
    const [refresh, later] = p.banner().all((n) => n.tag === "button");
    eq([refresh.textContent, later.textContent], ["Refresh", "Later"], "the choices");
    refresh.click();
    eq(p.net.reloads, 1, "Refresh");
    later.click();
    eq(p.banner(), undefined, "Later");
  }],
  ["a page opened as a file never polls", async () => {
    const p = open();
    await p.check();
    eq([p.net.every, p.net.fetches], [undefined, 0], "polling");
  }],
  ["a row opens under itself, a second one beside it, and closes again", () => {
    const p = open();
    eq(p.isOpen("PRICE-1"), false, "closed at first");
    p.row("PRICE-1").click();
    p.row("REFUND-4").click();
    eq([p.isOpen("PRICE-1"), p.isOpen("REFUND-4"), !!p.dialog.open], [true, true, false], "both open, no dialog");
    has(p.panel("PRICE-1").textContent, "money path", "the detail");
    eq(p.panel("PRICE-1").all((n) => n.className === "keycopy").map((n) => n.textContent), ["PRICE-1"], "the key, selectable, under the row");
    eq(p.location.hash, "#backlog/REFUND-4", "the address names the last one opened");
    p.row("REFUND-4").click();
    p.row("PRICE-1").click();
    eq([p.isOpen("PRICE-1"), p.location.hash], [false, "#backlog"], "closed");
  }],
  ["every closed row states its status, and a blocked one states why", () => {
    const p = open();
    for (const [id, status] of [["PRICE-1", "doing"], ["REFUND-2", "blocked"], ["REFUND-4", "open"]]) has(p.row(id).textContent, status, id);
    has(p.row("REFUND-2").textContent, "Waits on PRICE-1 Write the pricing spec", "the blocker");
    has(p.row("REFUND-2").textContent, "the refund amount comes from", "the reason");
    has(p.row("REFUND-3").textContent, "Blocked, with no reason written", "a block with no reason");
    eq(p.row("REFUND-2").all((n) => /<a\b/.test(n.innerHTML)).length, 0, "links inside the row's button");
  }],
  ["an address naming a row opens it, on load and afterwards", () => {
    const p = open({ hash: "#backlog/REFUND-2" });
    eq([p.isOpen("REFUND-2"), p.doc.activeElement === p.row("REFUND-2")], [true, true], "on load");
    p.goTo("#backlog/PRICE-1");
    eq(p.isOpen("PRICE-1"), true, "on a changed address");
    eq(open({ hash: "#backlog/NOPE-9" }).location.hash, "#backlog", "an unknown id");
    eq(open({ hash: "#backlog/%E0%A4%A" }).location.hash, "#backlog", "a malformed id");
  }],
  ["open rows survive a refresh, and do not take the address from another tab", () => {
    const p = open({ hash: "#backlog", resume: { y: 0, rows: ["PRICE-1"] } });
    eq([p.isOpen("PRICE-1"), p.location.hash], [true, "#backlog/PRICE-1"], "on the backlog");
    const q = open({ hash: "#ideas", resume: { y: 0, rows: ["PRICE-1"] } });
    eq([q.isOpen("PRICE-1"), q.location.hash], [true, "#ideas"], "on another tab");
  }],
  ["on a phone a row opens a sheet, and going back closes it", () => {
    const p = open({ phone: true });
    const row = p.row("REFUND-2");
    eq([row.getAttribute("aria-expanded"), row.getAttribute("aria-haspopup"), p.panel("REFUND-2")], [null, "dialog", null], "nothing expands");
    row.click();
    eq([p.dialog.open, p.location.hash], [true, "#backlog/REFUND-2"], "the sheet");
    has(p.dialog.textContent, "guard green", "the record");
    p.history.back();
    eq([p.dialog.open, p.location.hash], [false, "#backlog"], "after going back");
  }],
  ["on a phone closing the sheet leaves no entry that going back would stop at", () => {
    for (const close of [(d) => d.all((n) => n.className === "close")[0].click(), (d) => d.close()]) {
      const p = open({ phone: true });
      p.row("REFUND-2").click();
      close(p.dialog);
      eq([p.dialog.open, p.location.hash, p.history.state], [false, "#backlog", null], "after closing");
      p.row("PRICE-1").click();
      eq([p.dialog.open, p.location.hash], [true, "#backlog/PRICE-1"], "the next sheet");
    }
  }],
];

let failures = 0;
for (const [name, run] of CASES) {
  try {
    await run();
    console.log(`  ok    ${name}`);
  } catch (e) {
    failures++;
    console.error(`  FAIL ${name}\n       ${e.stack.split("\n").slice(0, 3).join("\n       ")}`);
  }
}
if (failures) {
  console.error(`\ndashboard-backlog-rows-test: FAIL - ${failures} of ${CASES.length} cases`);
  process.exit(1);
}
console.log(`\ndashboard-backlog-rows-test: OK - ${CASES.length} cases, a row opens where it stands, as a sheet on a phone, says why it is blocked, and a stale page notices`);
