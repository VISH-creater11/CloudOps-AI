// ---- Config: change this if your backend URL differs ----
const API = window.CLOUDOPS_API || window.location.origin;

const $ = (s, r = document) => r.querySelector(s);
const view = $("#view");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = d => { if (d == null || d === "") return "—"; const t = new Date(d); return isNaN(t) ? "—" : t.toLocaleString(); };
const SEV = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
const STATUSES = ["OPEN", "ACKNOWLEDGED", "RESOLVED"];
const S = { incidents: [], f: { q: "", sev: "", status: "", order: "desc" } };

async function api(path, opts = {}) {
  let res;
  try { res = await fetch(API + path, { headers: { "Content-Type": "application/json" }, ...opts }); }
  catch { throw new Error("Cannot reach the backend. Check your connection and that the API allows requests from this origin (CORS)."); }
  if (!res.ok) {
    let d = ""; try { const j = await res.json(); d = Array.isArray(j.detail) ? j.detail.map(x => x.msg).join("; ") : j.detail || ""; } catch {}
    const e = new Error(d || `Request failed (${res.status})`); e.status = res.status; throw e;
  }
  return res.json();
}

function toast(msg, err) {
  const t = document.createElement("div"); t.className = "toast" + (err ? " err" : ""); t.textContent = msg;
  $("#toasts").append(t); setTimeout(() => t.remove(), 5000);
}
const badge = (v, kind) => `<span class="badge b-${esc(v)}">${esc(kind === "s" ? String(v).charAt(0) + String(v).slice(1).toLowerCase() : v)}</span>`;
const errBox = (m, retry) => `<div class="list"><div class="errbox"><strong>Something went wrong</strong>${esc(m)}<div class="actions" style="justify-content:center"><button class="btn" onclick="${retry}">Try again</button></div></div></div>`;
const item = x => typeof x === "string" ? x : (x && (x.text || x.step || x.description)) || Object.values(x || {}).join(" — ");
const list = (arr, ordered) => Array.isArray(arr) && arr.length ? `<${ordered ? "ol" : "ul"}>${arr.map(x => `<li>${esc(item(x))}</li>`).join("")}</${ordered ? "ol" : "ul"}>` : `<p class="muted">Nothing reported for this section.</p>`;

// ---- Health ----
let lastOk = null;
async function checkHealth() {
  const el = $("#health"), b = $("b", el);
  try { await api("/health"); lastOk = new Date(); el.className = "health up"; b.textContent = "Backend healthy · " + lastOk.toLocaleTimeString(); }
  catch { el.className = "health down"; b.textContent = "Backend unavailable" + (lastOk ? " · last OK " + lastOk.toLocaleTimeString() : ""); }
}

// ---- Data ----
async function loadIncidents() { const d = await api("/api/incidents/"); S.incidents = d.incidents || []; return S.incidents; }
const byDate = (a, b) => new Date(b.created_at) - new Date(a.created_at);

// ---- Views ----
async function dashboard() {
  view.innerHTML = `<div class="page-head"><div><h1>Dashboard</h1><div class="muted" id="app">Loading…</div></div><button class="btn" onclick="route()">Refresh</button></div><div class="stats" id="stats"></div><h2>Latest incidents</h2><div id="recent"></div>`;
  const [sum, inc] = await Promise.allSettled([api("/api/dashboard/summary"), loadIncidents()]);
  const resolved = inc.status === "fulfilled" ? S.incidents.filter(i => i.status === "RESOLVED").length : "—";
  if (sum.status === "fulfilled") $("#app").textContent = sum.value.application + " incident overview";
  else $("#app").textContent = "Summary unavailable: " + sum.reason.message;
  const v = k => sum.status === "fulfilled" ? sum.value[k] : "—";
  $("#stats").innerHTML = [["Total incidents", v("total_incidents")], ["Open", v("open_incidents")], ["Critical", v("critical_incidents"), 1], ["Resolved", resolved]]
    .map(([l, n, hot]) => `<div class="stat ${hot && n > 0 ? "hot" : ""}"><div class="n">${esc(n)}</div><div class="l">${l}</div></div>`).join("");
  $("#recent").innerHTML = inc.status === "fulfilled" ? table([...S.incidents].sort(byDate).slice(0, 5)) : errBox(inc.reason.message, "route()");
}

function table(rows) {
  if (!rows.length) return `<div class="list"><div class="empty"><strong>No incidents to show</strong>Adjust your filters, or report an incident to see it here.</div></div>`;
  return `<div class="list"><div class="row head"><span>Incident</span><span>Service</span><span>Message</span><span>Status</span><span>Created</span></div>${rows.map(i => `
    <a class="row" data-sev="${esc(i.severity)}" href="#/incidents/${encodeURIComponent(i.incident_id)}">
      <span><span class="mono">${esc(i.incident_id)}</span><br>${badge(i.severity)}</span>
      <span class="clip">${esc(i.service_name)}<br><span class="muted mono">${esc(i.error_type)}</span></span>
      <span class="clip msg">${esc(i.message)}</span>
      <span>${badge(i.status, "s")}</span>
      <span class="muted">${esc(fmt(i.created_at))}</span></a>`).join("")}</div>`;
}

function filtered() {
  const { q, sev, status, order } = S.f, k = q.trim().toLowerCase();
  return S.incidents.filter(i => (!k || [i.incident_id, i.service_name].some(x => String(x || "").toLowerCase().includes(k))) && (!sev || i.severity === sev) && (!status || i.status === status))
    .sort((a, b) => order === "desc" ? byDate(a, b) : byDate(b, a));
}

async function incidents() {
  view.innerHTML = `<div class="page-head"><div><h1>Incidents</h1><div class="muted" id="count"></div></div></div>
  <div class="tools">
    <input id="q" type="search" placeholder="Search by incident ID or service name" value="${esc(S.f.q)}" aria-label="Search incidents">
    <select id="sev" aria-label="Filter by severity"><option value="">All severities</option>${SEV.map(s => `<option ${S.f.sev === s ? "selected" : ""}>${s}</option>`).join("")}</select>
    <select id="st" aria-label="Filter by status"><option value="">All statuses</option>${STATUSES.map(s => `<option ${S.f.status === s ? "selected" : ""}>${s}</option>`).join("")}</select>
    <select id="ord" aria-label="Sort by date"><option value="desc" ${S.f.order === "desc" ? "selected" : ""}>Newest first</option><option value="asc" ${S.f.order === "asc" ? "selected" : ""}>Oldest first</option></select>
  </div><div id="tbl"><div class="list"><div class="empty">Loading incidents…</div></div></div>`;
  const draw = () => { const r = filtered(); $("#tbl").innerHTML = table(r); $("#count").textContent = `${r.length} of ${S.incidents.length} incidents`; };
  try { await loadIncidents(); draw(); } catch (e) { $("#tbl").innerHTML = errBox(e.message, "route()"); return; }
  $("#q").oninput = e => { S.f.q = e.target.value; draw(); };
  $("#sev").onchange = e => { S.f.sev = e.target.value; draw(); };
  $("#st").onchange = e => { S.f.status = e.target.value; draw(); };
  $("#ord").onchange = e => { S.f.order = e.target.value; draw(); };
}

async function detail(id) {
  view.innerHTML = `<a class="back" href="#/incidents">‹ All incidents</a><div id="d"><div class="list"><div class="empty">Loading incident…</div></div></div>`;
  let inc;
  try { await loadIncidents(); inc = S.incidents.find(i => i.incident_id === id); } catch (e) { $("#d").innerHTML = errBox(e.message, "route()"); return; }
  if (!inc) { $("#d").innerHTML = `<div class="list"><div class="empty"><strong>Incident not found</strong>${esc(id)} doesn't exist. It may have been removed.</div></div>`; return; }
  const a = inc.ai_analysis;
  let conf = a && a.confidence != null ? Number(a.confidence) : null; if (conf != null) conf = Math.round(conf <= 1 ? conf * 100 : conf);
  $("#d").innerHTML = `
  <div class="page-head"><div><h1>${esc(inc.service_name)} · ${esc(inc.error_type)}</h1><div class="muted mono">${esc(inc.incident_id)}</div></div><div>${badge(inc.severity)} ${badge(inc.status, "s")}</div></div>
  <div class="grid2">
    <section class="card"><h2>Incident overview</h2><dl class="kv">
      <dt>Message</dt><dd>${esc(inc.message)}</dd><dt>HTTP status</dt><dd>${esc(inc.http_status)}</dd>
      <dt>Created</dt><dd>${esc(fmt(inc.created_at))}</dd></dl></section>
    <section class="card"><h2>Update status</h2>
      <select id="newst" aria-label="Incident status">${STATUSES.map(s => `<option ${s === inc.status ? "selected" : ""}>${s}</option>`).join("")}</select>
      <div class="actions"><button class="btn" id="apply">Apply status</button>
      <button class="btn" id="ack" ${inc.status !== "OPEN" ? "disabled" : ""}>Acknowledge</button>
      <button class="btn danger" id="res" ${inc.status === "RESOLVED" ? "disabled" : ""}>Resolve</button></div></section>
    ${a ? `
    <section class="card wide"><h2>AI root-cause analysis</h2><div class="rootcause">
      ${conf != null ? `<div class="ring" style="--v:${conf}" title="Model confidence"><span>${conf}%</span></div>` : ""}
      <div><p><strong>${esc(a.root_cause || "No root cause provided")}</strong></p><p class="muted">Impact: ${esc(a.impact || "Not stated")}</p>
      ${conf == null ? '<p class="muted">Confidence not reported.</p>' : '<p class="muted">Model confidence</p>'}</div></div></section>
    <section class="card wide"><h2>Recommended action</h2><p>${esc(a.recommended_action || "No recommendation provided.")}</p></section>
    <section class="card"><h2>Probable causes</h2>${list(a.probable_causes)}</section>
    <section class="card"><h2>Troubleshooting workflow</h2>${list(a.troubleshooting_steps, true)}</section>
    <section class="card"><h2>Prevention recommendations</h2>${list(a.prevention_recommendations)}</section>
    <section class="card"><h2>Evidence gaps</h2>${list(a.evidence_gaps)}</section>`
    : `<section class="card wide pending"><strong>AI analysis isn't available for this incident</strong><p>The incident was saved, but Gemini didn't return an analysis. You can still triage it using the details above.</p></section>`}
  </div>`;
  const set = async (st, btn) => {
    btn.disabled = true;
    try { await api(`/api/incidents/${encodeURIComponent(id)}/status?status=${st}`, { method: "PATCH" }); toast(`Status set to ${st.toLowerCase()}`); await detail(id); checkHealth(); }
    catch (e) { toast(e.message, 1); btn.disabled = false; }
  };
  $("#apply").onclick = e => set($("#newst").value, e.target);
  $("#ack").onclick = e => set("ACKNOWLEDGED", e.target);
  $("#res").onclick = e => { if (confirm(`Resolve ${id}? This marks the incident as fixed.`)) set("RESOLVED", e.target); };
}

async function monitoring() {
  view.innerHTML = `<div class="page-head"><div><h1>Infrastructure monitoring</h1><div class="muted">CPU utilization from Google Cloud Monitoring</div></div><button class="btn" onclick="route()">Refresh</button></div><div id="m"><div class="list"><div class="empty">Loading metrics…</div></div></div>`;
  let m;
  try { m = await api("/api/monitoring/metrics"); }
  catch (e) {
    $("#m").innerHTML = e.status === 404
      ? `<div class="list"><div class="empty"><strong>Monitoring endpoint not available yet</strong>Your backend doesn't expose <span class="mono">GET /api/monitoring/metrics</span>. Add it and this page will show real readings. No placeholder data is shown.</div></div>`
      : errBox(e.message, "route()");
    return;
  }
  const val = m.latest_value, th = m.thresholds || {}, max = Math.max(100, val || 0);
  const age = m.last_updated ? (Date.now() - new Date(m.last_updated)) / 60000 : null;
  const color = m.anomaly_status === "CRITICAL" ? "var(--crit)" : m.anomaly_status === "WARNING" ? "var(--med)" : "var(--ok)";
  $("#m").innerHTML = `
  ${!m.available ? `<div class="notice">No CPU readings are currently available. The Compute Engine instance may be stopped. Start the instance to resume live metric collection.</div>` : age == null ? `<div class="notice">No timestamp was reported, so this reading can't be confirmed as current.</div>` : age > 15 ? `<div class="notice">Showing historical data. The latest reading is ${Math.round(age)} minutes old.</div>` : ""}
  <div class="grid2"><section class="card"><h2>Latest CPU utilization</h2>
    ${val == null ? `<p class="muted">No data points available for this metric.</p>` : `<div class="bigval">${Number(val).toFixed(1)}<span class="muted" style="font-size:1.2rem">%</span></div>
    <div class="meter"><div class="fill" style="width:${Math.min(100, val / max * 100)}%;background:${color}"></div>
    ${th.warning != null ? `<div class="tick" style="left:${th.warning / max * 100}%"><em>Warning ${esc(th.warning)}%</em></div>` : ""}
    ${th.critical != null ? `<div class="tick" style="left:${th.critical / max * 100}%"><em>Critical ${esc(th.critical)}%</em></div>` : ""}</div>`}
    <p>Anomaly status: ${m.anomaly_status ? badge(m.anomaly_status === "WARNING" ? "MEDIUM" : m.anomaly_status) : '<span class="muted">not reported</span>'}</p></section>
  <section class="card"><h2>Source</h2><dl class="kv"><dt>Resource</dt><dd>${esc(m.resource)}</dd><dt>Instance</dt><dd class="mono">${esc(m.instance_id)}</dd>
    <dt>Metric</dt><dd class="mono">${esc(m.metric)}</dd><dt>Last updated</dt><dd>${esc(fmt(m.last_updated))}</dd></dl></section></div>`;
}

// ---- Router ----
async function route() {
  const h = location.hash.replace(/^#/, "") || "/", seg = h.split("/").filter(Boolean);
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.dataset.nav === (seg[0] === "incidents" ? "incidents" : seg[0] === "monitoring" ? "monitoring" : "dash")));
  try {
    if (!seg.length) await dashboard();
    else if (seg[0] === "incidents" && seg[1]) await detail(decodeURIComponent(seg[1]));
    else if (seg[0] === "incidents") await incidents();
    else if (seg[0] === "monitoring") await monitoring();
    else view.innerHTML = `<div class="list"><div class="empty"><strong>Page not found</strong><a href="#/">Go to the dashboard</a></div></div>`;
  } catch (e) { view.innerHTML = errBox(e.message, "route()"); }
  view.focus({ preventScroll: true });
}
window.route = route;
window.addEventListener("hashchange", route);

// ---- Create incident ----
const dlg = $("#dlg"), form = $("#form");
$("#newBtn").onclick = () => { form.reset(); form.http_status.value = 500; dlg.showModal(); };
$("#cancel").onclick = () => dlg.close();
form.onsubmit = async e => {
  e.preventDefault();
  const btn = $("#submit"), fd = Object.fromEntries(new FormData(form));
  const body = { service_name: fd.service_name.trim(), error_type: fd.error_type.trim(), message: fd.message.trim(), http_status: Number(fd.http_status) || 500 };
  btn.disabled = true; btn.textContent = "Analyzing…";
  try {
    const inc = await api("/api/incidents/", { method: "POST", body: JSON.stringify(body) });
    dlg.close(); toast(inc.ai_analysis ? "Incident reported and analyzed" : "Incident reported. AI analysis is unavailable.");
    if (inc.incident_id) location.hash = "#/incidents/" + encodeURIComponent(inc.incident_id); else route();
  } catch (err) { toast(err.message, 1); }
  btn.disabled = false; btn.textContent = "Submit incident";
};

checkHealth(); setInterval(checkHealth, 30000); route();