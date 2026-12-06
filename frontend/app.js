// Point this at your running Mule app (Anypoint Studio default port 8081).
const API_BASE = "http://localhost:8081/api";
const STATUSES = ["ALL", "NEW", "SHIPPED", "DELIVERED", "CANCELLED"];
const COLORS = { NEW: "var(--new)", SHIPPED: "var(--shipped)", DELIVERED: "var(--delivered)", CANCELLED: "var(--cancelled)" };
const $ = id => document.getElementById(id);
const inr = n => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

let all = [], status = "ALL", query = "";

async function load() {
  try {
    const res = await fetch(`${API_BASE}/orders`);
    if (!res.ok) throw new Error(res.status);
    all = await res.json();
    $("source").innerHTML = "Data source: <b>MuleSoft API</b>";
  } catch {
    all = await (await fetch("mock/orders.json")).json();
    $("source").innerHTML = "Data source: <b>demo data</b> (Mule API not reachable)";
  }
  render();
}

function visible() {
  const q = query.toLowerCase();
  return all.filter(o => (status === "ALL" || o.status === status) &&
    (!q || o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q)));
}

function render() {
  const list = visible();
  const live = all.filter(o => o.status !== "CANCELLED");
  const stats = [
    ["Total orders", all.length],
    ["Revenue", inr(live.reduce((s, o) => s + o.totalAmount, 0))],
    ["In transit", all.filter(o => o.status === "SHIPPED").length],
    ["Delivered", all.filter(o => o.status === "DELIVERED").length]
  ];
  $("stats").innerHTML = stats.map(([l, v]) => `<div class="stat"><span>${l}</span><strong>${v}</strong></div>`).join("");

  $("chips").innerHTML = STATUSES.map(s =>
    `<button class="chip" data-s="${s}" aria-pressed="${s === status}">${s === "ALL" ? "All" : s[0] + s.slice(1).toLowerCase()}</button>`).join("");

  $("bars").innerHTML = STATUSES.slice(1).map(s =>
    `<i title="${s}: ${all.filter(o => o.status === s).length}" style="width:${all.filter(o => o.status === s).length / (all.length || 1) * 100}%;background:${COLORS[s]}"></i>`).join("");

  $("rows").innerHTML = list.map(o => `<tr data-id="${o.id}" tabindex="0">
    <td><b>${o.id}</b></td><td>${o.customer}, ${o.city}</td>
    <td><span class="badge ${o.status}">${o.statusLabel}</span></td>
    <td class="num">${o.itemCount}</td><td class="num">${inr(o.totalAmount)}</td><td class="num">${o.daysSinceOrder}d</td></tr>`).join("");
  $("empty").hidden = list.length > 0;
}

function openDetail(id) {
  const o = all.find(x => x.id === id);
  if (!o) return;
  $("detail").innerHTML = `<h2>${o.id}</h2><span class="badge ${o.status}">${o.statusLabel}</span>
    <dl><dt>Customer</dt><dd>${o.customer}</dd><dt>City</dt><dd>${o.city}</dd>
    <dt>Placed</dt><dd>${new Date(o.orderDate).toLocaleDateString("en-IN", { dateStyle: "medium" })}</dd>
    <dt>Total</dt><dd>${inr(o.totalAmount)}</dd></dl>
    ${o.items.map(i => `<div class="line"><span>${i.qty} × ${i.sku}</span><span>${inr(i.qty * i.price)}</span></div>`).join("")}`;
  $("drawer").classList.add("open");
  $("drawer").setAttribute("aria-hidden", "false");
  $("close").focus();
}
const closeDetail = () => { $("drawer").classList.remove("open"); $("drawer").setAttribute("aria-hidden", "true"); };

$("chips").addEventListener("click", e => { if (e.target.dataset.s) { status = e.target.dataset.s; render(); } });
$("search").addEventListener("input", e => { query = e.target.value; render(); });
$("rows").addEventListener("click", e => { const r = e.target.closest("tr"); if (r) openDetail(r.dataset.id); });
$("rows").addEventListener("keydown", e => { if (e.key === "Enter") { const r = e.target.closest("tr"); if (r) openDetail(r.dataset.id); } });
$("close").addEventListener("click", closeDetail);
addEventListener("keydown", e => { if (e.key === "Escape") closeDetail(); });

load();
