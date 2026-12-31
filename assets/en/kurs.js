/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const $ = id => document.getElementById(id);
const register = [...document.querySelectorAll("main > section")];
const seiten = [...document.querySelectorAll(".seite")];
const fertig = new Set(), beimZeigen = {};
let jetzt = -1;
const sprachlink = document.querySelector(".sprachwahl a"), andereSprache = sprachlink?.getAttribute("href");
{ const m = location.hash.match(/^#([\w-]+)!([\d.]*)$/); if (m) history.replaceState({ fertig: m[2].split(".").filter(Boolean).map(Number) }, "", "#" + m[1]); }
const sprachlinkStellen = () => { if (sprachlink) sprachlink.href = `${andereSprache}#${seiten[jetzt].id}!${seiten.flatMap((x, i) => fertig.has(x) ? [i] : []).join(".")}`; };
const SYMBOLE = document.currentScript.src.replace(/en\/[^/]*$/, "") + "symbole.svg?v=8b1740d82c#";
const symbol = n => `<svg class="symbol" aria-hidden="true"><use href="${SYMBOLE}${n}"/></svg>`;
const symboleSetzen = (wo = document) => wo.querySelectorAll("[data-symbol]").forEach(e => { e.querySelector(".symbol")?.remove(); e.insertAdjacentHTML("afterbegin", symbol(e.dataset.symbol)); });
function pfeil(bereit) {
  const b = document.createElement("button"); b.type = "button"; b.className = "pfeil"; 
  b.onclick = () => zeige(jetzt + 1); stellen(b, bereit); return b;
}
function stellen(b, bereit) { b.classList.toggle("bereit", bereit); b.innerHTML = symbol(bereit ? "arrow-right" : "skip-forward"); b.title = bereit ? "Next" : "Skip"; b.setAttribute("aria-label", b.title);
  if (!bereit && b.classList.contains("nur-film")) b.insertAdjacentHTML("afterbegin", "<span>Skip</span>"); }
const inSicht = (() => {
  const alle = [...document.querySelectorAll(".seite .rahmen")], fest = r => r.classList.contains("klebt") && r.offsetHeight > 0 && getComputedStyle(r).position === "sticky", wollen = new Set(); let bald = false, gesehen = null;
  const offeneFrage = () => [...(seiten[jetzt] ?? document).querySelectorAll(".aufgabe:not(.geloest) > p")].find(e => e.getClientRects().length && e.textContent.trim());
  const mass = r => { const h = r.classList.contains("klebt") ? r.offsetHeight : 0; if (!h && r.classList.contains("klebt")) return;
    r.classList.toggle("zu-hoch", h > .55 * innerHeight || h > 0 && innerHeight - h < 280); if (!h && r.classList.contains("weicht")) r.classList.remove("weicht");
    r.parentElement.style.setProperty("--klebt", Math.max(0, ...alle.filter(x => x.parentElement === r.parentElement && fest(x)).map(x => x.offsetHeight + 14)) + "px"); };
  const rollen = () => {
    bald = false; const l = [...wollen].filter(e => e.isConnected && e.getClientRects().length), hier = seiten[jetzt], unten = innerHeight; wollen.clear();
    alle.filter(r => r.classList.contains("weicht")).forEach(r => { r.classList.remove("weicht"); mass(r); });
    const letzte = l.at(-1), r = alle.find(x => hier.contains(x) && fest(x)), platz = r ? r.offsetHeight + 14 : 0, ort = e => e.getBoundingClientRect();
    const spanne = () => [Math.min(...l.map(e => ort(e).top)), Math.max(...l.map(e => ort(e).bottom + (e.classList.contains("antwort") ? 16 : 0)))];
    if (r) { const p = offeneFrage(), neu = p !== gesehen; gesehen = p;
      if (p && r.compareDocumentPosition(p) & 4 && !l.includes(p)) { let d = 0; if (l.length) { const [o, u] = spanne(); d = u > unten ? u - unten : o < platz ? o - platz : 0; } if (ort(p).top - d < platz && (neu || ort(p).bottom - d > 0)) l.unshift(p); }
      if (l.length) { const [o, u] = spanne(); if (u - o > unten - platz) { r.classList.add("weicht"); mass(r); } } }
    if (!l.length) return; const [o, u] = spanne(), frei = r && fest(r) ? platz : 0;
    const e = u - o > unten - frei ? letzte || l[0] : u > unten ? l.reduce((a, b) => ort(b).bottom > ort(a).bottom ? b : a) : o < frei ? l.reduce((a, b) => ort(b).top < ort(a).top ? b : a) : letzte || l[0];
    e.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); };
  const plane = () => { if (!bald) { bald = true; requestAnimationFrame(rollen); } };
  const neu = new MutationObserver(l => l.forEach(({ target: r, oldValue }) => { if (r.className === oldValue) return; mass(r); if (r.classList.contains("klebt") && !/\bklebt\b/.test(oldValue || "")) plane(); })), gross = new ResizeObserver(l => l.forEach(e => mass(e.target)));
  alle.forEach(r => { neu.observe(r, { attributes: true, attributeFilter: ["class"], attributeOldValue: true }); gross.observe(r); }); addEventListener("resize", () => alle.forEach(mass));
  addEventListener("click", () => { gesehen = offeneFrage(); }, true); addEventListener("click", () => { if (offeneFrage() !== gesehen) plane(); });
  return e => { wollen.delete(e); wollen.add(e); plane(); };
})();
const regVon = s => register.indexOf(s.closest("section"));
const seitenIn = r => seiten.filter(s => regVon(s) === r);
function leiste() {
  const s = seiten[jetzt], r = regVon(s), hier = seitenIn(r);
  $("nav").replaceChildren(...register.map((x, i) => {
    const li = document.createElement("li"), b = document.createElement("button"), f = seitenIn(i).every(y => fertig.has(y));
    b.type = "button"; b.innerHTML = `<b>${f ? "✓" : i + 1}</b><span class="name"> ${x.dataset.titel}</span>`;
    b.setAttribute("aria-label", `${i + 1}: ${x.dataset.titel}${f ? ", done" : ""}`);
    b.classList.toggle("fertig", f); if (i === r) b.setAttribute("aria-current", "step");
    b.onclick = () => zeige(seiten.indexOf(seitenIn(i)[0]));
    li.append(b); return li;
  }));
  $("pfad-hier").textContent = register[r].dataset.titel;
  $("punkte").innerHTML = hier.length < 2 ? "" : hier.map(x => `<i class="${x === s ? "hier" : fertig.has(x) ? "war" : ""}"></i>`).join("");
  $("punkte").setAttribute("aria-label", `Page ${hier.indexOf(s) + 1} of ${hier.length}`);
  $("zurueck").hidden = jetzt === 0;
  sprachlinkStellen();
}
function zeige(n, merken = true) {
  if (n < 0 || n >= seiten.length) return;
  jetzt = n; const s = seiten[n], r = regVon(s);
  register.forEach((x, i) => { x.hidden = i !== r; }); seiten.forEach(x => { x.hidden = x !== s; });
  document.body.classList.toggle("anfang", n === 0); document.body.classList.toggle("schluss", n === seiten.length - 1);
  if (!("aufgabe" in s.dataset)) fertig.add(s);
  s.querySelectorAll(".pfeil").forEach(b => stellen(b, fertig.has(s)));
  leiste();
  const f = beimZeigen[s.id]; if (f) { if (f.einmal) delete beimZeigen[s.id]; f(); }
  const stand = () => ({ fertig: seiten.flatMap((x, i) => fertig.has(x) ? [i] : []) });
  if (!merken) history.replaceState(stand(), "");
  else {
    history.pushState(stand(), "", `#${s.id}`);
    const h = s.querySelector("h2, h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  scrollTo(0, 0);
}
function fertigMit(s) { fertig.add(s); s.querySelectorAll(".pfeil").forEach(b => stellen(b, true)); if (seiten[jetzt] === s) leiste(); else sprachlinkStellen();
  history.replaceState({ fertig: seiten.flatMap((x, i) => fertig.has(x) ? [i] : []) }, ""); }
function geloest(ziel, antwort) {
  const s = ziel.closest(".seite"); fertigMit(s);
  if (antwort && s !== seiten[seiten.length - 1]) { antwort.classList.add("mit-pfeil"); antwort.append(pfeil(true));
    s.querySelector(".rahmen > .pfeil:not(.nur-film)")?.classList.add("weg"); }
}
function starten() {
  seiten.filter(s => "aufgabe" in s.dataset && !s.classList.contains("film") && !s.querySelector('[id^="a-"]')).forEach(s => [...s.querySelectorAll(":scope > .kern:not(.gleichung,.zwei)")].pop()?.classList.add("dein-auftrag"));
  seiten.slice(0, -1).forEach(s => s.querySelector(".rahmen").append(pfeil(false)));
  (history.state?.fertig || []).forEach(i => seiten[i] && fertig.add(seiten[i]));
  $("pfad-lektion").onclick = e => { e.preventDefault(); zeige(0); };
  symboleSetzen();
  $("zurueck").onclick = () => zeige(jetzt - 1);
  addEventListener("popstate", () => zeige(Math.max(0, seiten.findIndex(s => "#" + s.id === location.hash)), false));
  zeige(Math.max(0, seiten.findIndex(s => "#" + s.id === location.hash)), false);
}
const zweideutig = t => { const m = t.trim().match(/^([^\d.,/]*)([1-9]\d{0,2})\.(\d{3})(?![\d.,/])/); if (!m || m[3] === "000") return ""; const v = /[−–-]\s*$/.test(m[1]) ? "−" : ""; return ""; };
const bruchZeichen = t => String(t).replace(/(\d?)\s*([¼-¾⅐-⅞])/g, (g, d, b) => (d && d + " ") + b.normalize("NFKD")).replace(/⁄/g, "/");

/* English numbers and rounding phrases → the German notation this file works with. Built by tools/englisch.py, do not edit. */
const aufDeutsch = t => String(t ?? "").replace(/(^|[^\d.,])([1-9]\d{0,2}(?:,\d{3})+)(?!\d)/g, (g, v, z) => v + z.replace(/,/g, "")).replace(/(^|[^\d.])(\d*)\.(?=\d)/g, (g, v, z) => v + (z || "0") + ",");
const rundenDeutsch = t => t.replace(/\bround(?:ed)?\b/gi, "runde").replace(/\bto (?:the )?(?:nearest )?(one|two|three|four|\d+) decimal places?/gi, (g, z) => `auf ${{ one: 1, two: 2, three: 3, four: 4 }[z.toLowerCase()] ?? z} Stellen nach dem Komma`)
  .replace(/\bto the nearest (cent|tenth|hundredth|thousandth|whole)\b/gi, (g, z) => "auf " + { cent: "Cent", tenth: "Zehntel", hundredth: "Hundertstel", thousandth: "Tausendstel", whole: "ganze" }[z.toLowerCase()]);
const liesEn = t => lies(aufDeutsch(t));
const glattZahl = t => bruchZeichen(t).replace(/[‐‑]/g, "-").replace(/—/g, "–")
  .replace(/^(\s*(?:[a-z]\s*=\s*)?)\(\s*([+−–-]?\s*[\d.,][^()|;]*)\)/i, "$1$2").replace(/^(\s*(?:[a-z]\s*=\s*)?[+−–-]?\s*)[.,](?=\d)/i, "$10,");
const gemischtAlsKomma = t => { const komma = x => String(x).replace(".", ","), teil = b => { const [o, u] = b.normalize("NFKD").split("⁄"); return o / u; };
  return String(t).replace(/(^|[^\d.,^])(\d+)\s*([¼-¾⅐-⅞])/g, (g, v, a, b) => v + komma(+a + teil(b))).replace(/[¼-¾⅐-⅞]/g, b => komma(teil(b))).replace(/⁄/g, "/")
    .replace(/(^|[^\d.,^])(\d+)\s+(\d+)\s*\/\s*([1-9]\d*)(?![\d.,])/g, (g, v, a, b, c) => +b < +c ? v + komma(+a + b / c) : g); };
const euroHinten = t => glattZahl(t).replace(/^\s*€\s*(\d[\d.,\s]*)$/, "$1 €");
const lies = t => {
  let s = euroHinten(t).trim().replace(/^[a-z]\s*=\s*/i, "").replace(/(m|meter)\s*\^?[23]$/i, "$1").replace(/\s+\d+stel$/i, "").replace(/\s*[.-]?\s*[a-zäöüß°%‰€][a-zäöüß°²³%‰€/.\s-]*$/i, "").replace(/^[−–-]\s*/, "-").replace(/^\+\s*/, "");
  if (/^-?[1-9]\d{0,2}(\s\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\s/g, "");
  else if (/^-?[1-9]\d{0,2}(\.000|(\.\d{3}){2,}|(\.\d{3})+(?=,))(,\d+)?$/.test(s)) s = s.replace(/\./g, "");
  else if (/^-?[1-9]\d{0,2}\.\d{3}$/.test(s)) return NaN;
  s = s.replace(",", "."); const b = s.match(/^(-?\d+)\s*\/\s*([1-9]\d*)$/); const g = s.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*([1-9]\d*)$/); if (g && +g[3] < +g[4]) return (g[1] ? -1 : 1) * (+g[2] + g[3] / g[4]);
  return b ? b[1] / b[2] : /^-?\d+(\.\d+)?$/.test(s) ? +s : NaN;
};
const EINHEITEN = ["mm millimeter millimeters millimetre millimetres", "cm centimeter centimeters centimetre centimetres", "dm decimeter decimeters", "m meter meters metre metres", "km kilometer kilometers kilometre kilometres", "mm² millimeter² millimeters² millimetres²", "cm² centimeter² centimeters² centimetres²", "dm² decimeter² decimeters²", "m² meter² meters² metres²", "km² kilometer² kilometers² kilometres²", "ha hectare hectares", "mm³ millimeter³ millimeters³", "cm³ centimeter³ centimeters³ centimetres³ ml milliliter milliliters", "dm³ decimeter³ decimeters³ l liter liters litre litres", "m³ meter³ meters³ metres³", "cl centiliter centiliters", "hl hectoliter hectoliters",
  "mg milligram milligrams", "g gram grams", "kg kilo kilos kilogram kilograms", "t ton tons tonne tonnes", "s sec second seconds", "min minute minutes", "h hr hrs hour hours", "day days d", "week weeks", "month months", "year years", "€ euro euros eur", "ct cent cents", "% percent", "‰ permille", "percentage", "° degree degrees °c c celsius", "km/h kmh kph", "m/s", "mb megabyte", "gb gigabyte", "w watt watts", "kw kilowatt kilowatts", "kwh", "in inch inches", "ft foot feet", "yd yard yards", "mi mile miles", "lb lbs pound pounds", "oz ounce ounces"].map(z => z.split(" "));
const einheitArt = u => {
  u = u.toLowerCase().replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().replace(/^-/, "").replace(/\s*\/\s*/g, "/").replace(/m\s*\^?2\b/, "m²").replace(/m\s*\^?3\b/, "m³").replace(/ (per|an|a) (?=(h|s|hour|sec|second)\b)/, "/");
  if (/^(square|sq)\b/.test(u)) u = u.replace(/^(square|sq\.?)\s*/, "") + "²"; if (/^(cubic|cu)\b/.test(u)) u = u.replace(/^(cubic|cu\.?)\s*/, "") + "³";
  const such = w => EINHEITEN.findIndex(z => z.includes(w.replace(/\.$/, ""))); return such(u) >= 0 || /\/| per /.test(u) ? such(u) : such(u.split(" ")[0]);
};
const NENNEN = { "€": "euros", "%": "percent", "‰": "per mille", "°": "degrees", "°C": "degrees" };
function einheitSatz(t, einheit = "", { frage = "", nurZahl = false } = {}) {
  t = euroHinten(t).trim(); if (/^[^a-zäöü]*\d\s*(\^\s*\d*|[²³])/i.test(t)) return `Write your answer as a plain number, without ${/\^/.test(t) ? "^" : "the small " + t.match(/[²³]/)[0]}.`;
  const m = t.replace(/m\s*\^?2\.?$/i, "m²").replace(/m\s*\^?3\.?$/i, "m³").match(/^(?:[a-z]\s*=\s*)?[≈~+−–-]?\s*\d[\d.,/\s]*?\s*-?\s*([a-zäöüß°%‰€][a-zäöüß°²³%‰€/.\s-]*)$/i); if (!m) return "";
  const u = m[1].trim().replace(/\.$/, ""), soll = einheit.replace(/<[^>]*>/g, "").replace(/\u2011/g, "-").replace(/\s+/g, " ").trim(), mal = /^-?times\b/i.test(soll);
  if (/^[xyz][²³]?$/i.test(u)) return !nurZahl || mal || /^[xyz]\b/i.test(soll) || /many\s+[xyz]\b/i.test(frage.replace(/<[^>]*>/g, "")) ? "" : `Only the number is needed. Write it without ${u}.`;
  if (/^(thousand|k|million|millions|billion|billions)\b/i.test(u)) return !soll || /thousand|[mb]illion/i.test(soll) ? "" : "Please write the whole number in digits, with all the zeros.";
  const wort = soll.split(" ").at(-1), da = einheitArt(u); let g = einheitArt(soll), name = soll; if (g < 0 && einheitArt(wort) >= 0) { g = einheitArt(wort); name = wort; }
  if (da < 0 || !soll || g === da || /^(LE|FE|VE|squares|units)$/.test(wort) || soll === "o’clock" && da === einheitArt("h") || soll === "days" && u === "T") return "";
  const du = `You wrote ${NENNEN[u] || u}.`; if (mal) return `Only the number before “times” is needed. ${du}`;
  if (g < 0 && !/^[a-zäöüß][a-zäöüß\s-]{2,}$/i.test(soll)) return ""; name = NENNEN[name] || name;
  return `The answer should be in ${name}. ${du} Write your answer in ${name}.`.replace(/ Write your answer in [^.]*\.$/, g < 0 ? "" : "$&");
}
document.addEventListener("submit", e => {
  const f = e.target; if (f._aufgabe || f.matches(".term, .ungl") || f.closest(".geloest")) return; const aus = f.querySelector(".antwort") || f.parentNode.querySelector(".antwort"); if (!aus) return;
  for (const i of f.querySelectorAll("input[type=text]")) {
    if (i.readOnly || i.matches(".term") || /term|ungleichung/i.test(i.getAttribute("aria-label") || "")) continue; const n = i.nextSibling, name = (i.getAttribute("aria-label") || "").match(/ in (\S+)$/)?.[1];
    const s = einheitSatz(i.value, name || (n && (n.nodeType === 3 || n.nodeName === "SPAN") && einheitArt(n.textContent) >= 0 ? n.textContent : "")); if (!s) continue;
    e.preventDefault(); e.stopImmediatePropagation(); aus.hidden = false; aus.className = "antwort hinweis runden"; aus.innerHTML = `<p>${s}</p>`; inSicht(aus); i.focus({ preventScroll: true }); return i.select();
  }
}, true);
const nahe = (a, b, tol) => Math.abs(a - b) <= tol + 1e-9;
const beispielZahl = (loesungen, fehler = [], auswahl = [7.5, 12.5, 7, 8, 9, 11, 13]) => auswahl.find(z => ![...[].concat(loesungen), ...fehler.flatMap(f => Array.isArray(f) ? f.filter(v => typeof v === "number") : f.wert)].some(v => Math.abs(Math.abs(v) - z) < .06)) ?? auswahl[0];
function naechsterFehler(fehler, n, tol, fest) {
  let bester, d = Infinity;
  for (const x of fehler) { const a = Array.isArray(n) ? Math.max(...n.map((v, i) => x[i] === null ? 0 : Math.abs(v - x[i]))) : Math.abs(n - x.wert); if (a <= (fest ?? x.tol ?? tol) + 1e-9 && a < d - 1e-9) { bester = x; d = a; } }
  return bester;
}
const [genauerSatz, nochRunden] = (() => {
const runde = (x, d) => { const [a, b = 0] = String(Math.abs(x)).split("e"); return Math.sign(x) * +(Math.round(+(a + "e" + (+b + d))) + "e-" + d); };
function rundeAuf(t) {
  const WORT = { ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, cent: 2, zehntel: 1, hundertstel: 2, tausendstel: 3 }, da = new Set();
  for (const [, m, z] of t.matchAll(/\brund(?:e|en|est)\b([^.?!:]*?)\bauf\s+([^.?!]*)/gi)) { if (/nicht/i.test(m)) continue; const w = z.match(/^(\d+|ein|eine|zwei|drei|vier)\s+(?:Stellen?|Nachkommastellen?|Dezimalstellen?)\b|^(?:eine\s+)?(Cent|Zehntel|Hundertstel|Tausendstel|ganze)\b/i), k = (w?.[1] || w?.[2] || "").toLowerCase(); da.add(!w ? null : k === "ganze" ? 0 : WORT[k] ?? +k); }
  return da.size ? da.size === 1 ? [...da][0] : null : undefined;
}
const nackt = t => rundenDeutsch(aufDeutsch(t)).replace(/<[^>]*>/g, " ").replace(/&nbsp;|\u00a0/g, " "), gleich = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a));
function nochRunden(roh, n, { frage, ok, hilfen = [], wert, auch, stellen, umfeld = "", alsText }, gilt = false) {
  const verlangt = t => { const a = nackt(t).replace(/\b(rund(?:e|en|est))\b([^.?!:]*?)(?=\s+auf\b)/gi, (g, r, m) => /\d|\b(?:deine|die|diese) Zahl/.test(m) ? "" : g); return [rundeAuf(a), a]; };
  let [d, t] = verlangt(frage); if (d === undefined) [d, t] = verlangt(umfeld); d = stellen ?? d; if (d === undefined || d === null) return "";
  const k = (roh.match(/[.,](\d+)/)?.[1] || "").length, zuCent = d === 2 && /\bauf Cent\b/i.test(t), STELLEN = ["", "one decimal place", "two decimal places", "three decimal places", "four decimal places"][d];
  const naeher = w => (nackt([ok, ...hilfen].join(" ")).replace(/(\d)[\s\u202f](?=\d{3}(?!\d))/g, "$1").replace(/−/g, "-").match(/-?\d+,\d+/g) || []).map(z => [+z.replace(",", "."), z.split(",")[1].length]).filter(([z, s]) => s > d && Math.abs(z - w) <= .51 * 10 ** -d);
  if (k < d && !gilt && !/\//.test(roh)) {
    if (!k && (nackt(frage + " " + umfeld).match(/\d+(?:,\d+)?/g) || []).some(z => +z.replace(",", ".") === Math.abs(n)) || ![+wert, +auch].some(w => (k || Math.abs(n - w) <= .1 * Math.abs(w)) && !gleich(n, w) && [w, ...naeher(w).map(z => z[0])].some(z => gleich(runde(z, k), n)))) return "";
    return `Almost. You rounded too much. Round to ${zuCent ? "the nearest cent: " : ""}${STELLEN}.`;
  }
  const w = [+wert, +auch].find(w => gleich(runde(w, d), runde(n, d))); if (k <= d || w === undefined) return "";
  const genau = naeher(w);
  if (!gleich(w, runde(w, d))) genau.push([w, 9]);
  if (genau.length ? !genau.some(([z, s]) => nahe(n, z, 10 ** -Math.min(k, s))) : .5 * 10 ** -d > .02 * Math.abs(w)) return "";
  const ganze = null;
  const x = runde(w, d), auf = `to ${d === 0 ? ganze || "the nearest whole number" : zuCent ? "the nearest cent" : STELLEN}`;
  return gilt ? `Rounded ${d === 2 && alsText && /%$/.test(alsText(x)) ? "to a whole percent" : auf}: ${alsText ? alsText(x) : x.toFixed(d).replace("-", "−")}.` : `<strong>Your calculation is right.</strong> Now round ${auf}.`;
}
return [function (roh, n, { frage, ok, wert, auch, tol, tolAuch = Math.min(.006, tol), stellen, umfeld = "", alsText }) {
  frage = nackt(frage); ok = nackt(ok); wert = +wert; auch = +auch;
  if (/\bmeasure\b|drawing|estimat|\babout\b|roughly|approximately|\bread\b/i.test(frage) || n === wert || n === auch) return "";
  const nah = [wert, auch].filter((w, i) => nahe(n, w, i ? tolAuch : tol)), glatt = w => [0, 1, 2, 3].find(d => gleich(runde(w, d), w)), k = /\//.test(roh) ? 9 : (roh.match(/[.,](\d+)/)?.[1] || "").length; if (!nah.length) return "";
  let d = stellen ?? rundeAuf(frage) ?? (rundeAuf(frage) === null ? null : rundeAuf(umfeld)); if (d === null) return ""; if (!nahe(n, wert, tol) && !nahe(wert, auch, tol)) d = undefined;
  const soll = w => d ?? glatt(w) ?? k, passt = w => { const m = soll(w); return gleich(n, w) || gleich(n, runde(w, Math.max(k, m))) || k > m && gleich(runde(n, m), runde(w, m)); };
  if (nah.some(passt) || d === undefined && nah.every(w => glatt(w) === undefined) && k > 2) return "";
  const w = nah.sort((a, b) => String(b).length - String(a).length)[0], m = soll(w), x = runde(w, m), glattD = d !== undefined && glatt(w) <= m;
  if (gleich(x, n) || Math.abs(n - w) <= Math.abs(x - w) || glattD && k > m) return "";
  const rund = /π|3[.,]14|circle|sphere|cone|cylinder/i.test(ok + frage + umfeld); if (rund && !gleich(runde(w * 1.00026, m), runde(w * .99974, m))) return "";
  if (rund) for (const p of [3.14, 3.142, 3.1416]) for (const h of [1, .5, 1 / 3, -1, -.5, -1 / 3]) if (gleich(runde(w * (p / Math.PI) ** h, Math.max(k, m)), n) || gleich(runde(w * (p / Math.PI) ** h, m), n)) return "";
  const drin = (ok.replace(/(\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g, "$1").replace(/−/g, "-").match(/-?\d+(?:,\d+)?/g) || []).map(z => +z.replace(",", ".")).filter(z => nahe(z, w, Math.max(tol, .006)));
  if (drin.some(z => gleich(z, n)) || drin.length && !drin.some(z => gleich(z, x) || gleich(z, w))) return "";
  const t = alsText ? alsText(x) : (glatt(x) === undefined || d === undefined ? String(x) : x.toFixed(m)).replace("-", "−"), verlangt = d !== undefined;
  return `More precisely, it is ${t}.` + (!verlangt || stellen !== undefined && glattD || /%/.test(t) ? "" : k < m ? ` Round to ${m === 2 && /\bauf Cent\b/i.test(frage) ? "the nearest cent." : ["", "one decimal place", "two decimal places", "three decimal places", "four decimal places"][m] + "."}` : " Only round at the end.");
}, nochRunden];
})();
function aufgabe(ziel, { frage, einheit = "m", wert, auch = wert, tol = .05, ok, fehler = [], sonst, hilfen = [], dann, offen = false, stellen, alsText, tolAuch = Math.min(.006, tol), enger }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe">${ziel._notiz || ""}<p>${frage}</p><form class="eingabe"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Your answer${einheit ? " in " + einheit : ""}"><span>${einheit}</span>
    <button class="haupt">${symbol("check")}Check</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, feld = box.querySelector("input"), aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe");
  let versuche = 0, stufe = 0, zu = false;
  const umfeld = () => [...(ziel.closest(".seite")?.children || [])].filter(e => !e.contains(ziel) && !e.hidden).map(e => e.textContent).join(" . ");
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); };
  const hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  h.onclick = () => { stufe = Math.min(stufe + 1, hilfen.length); zeig(hilfeText(), "hinweis"); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; };
  box.querySelector("form")._aufgabe = true;
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    const roh = glattZahl(aufDeutsch(feld.value)), n = lies(roh), falsche = einheitSatz(roh, einheit, { frage, nurZahl: true });
    if (falsche && !(nahe(n, auch, tolAuch) && !nahe(n, wert, Math.max(tol, .006)))) { zeig(`<p>${falsche}</p>`, "hinweis runden"); return feld.select(); }
    if (isNaN(n) && zweideutig(roh)) { zeig(`<p>${zweideutig(roh)}</p>`, "hinweis runden"); return feld.select(); }
    if (isNaN(n)) return zeig(`<p>Please type a number, for example ${beispielZahl([wert, auch], fehler)}.</p>`, "hinweis");
    const eng = enger?.(n), kommazahl = einheit === "%" && nahe(100 * auch, wert, .011) && nahe(n, auch, tolAuch) && !nahe(n, wert, tol);
    if (kommazahl && /%|percent/i.test(roh)) { zeig(`<p>${roh.replace(/[^\d,.]/g, "").replace(",", ".")} is the decimal. We want percent: multiply by 100.</p>`, "hinweis runden"); return feld.select(); }
    if (nahe(n, wert, eng ?? tol) || nahe(n, auch, eng ?? tolAuch)) {
      zu = true; feld.readOnly = true; box.classList.add("geloest");
      box.querySelector(".haupt").hidden = true; h.hidden = true;
      zeig(`<p><strong>Correct.</strong> ${ok}</p>`, "ok"); if (!offen) geloest(ziel, aus);
      let satz = ""; try { satz = genauerSatz(roh, n, { frage, ok, wert, auch, tol, tolAuch, stellen, alsText, umfeld: umfeld() }) || nochRunden(roh, n, { frage, ok, hilfen, wert, auch, stellen, alsText }, true); } catch { }
      if (kommazahl) satz = `${roh.includes("/") ? "That is the fraction" : n + " is the decimal"}. In percent that is ${+(+wert).toFixed(2)}%.`;
      const html = satz && `<div class="genauer">${satz}</div>`;
      if (html) { aus.insertAdjacentHTML("beforeend", html); ziel._notiz = html.replace(">", ">About the step before: "); } dann && dann(versuche, stufe); delete ziel._notiz;
      if (html && aus.isConnected && !aus.querySelector(".genauer") && /\bok\b/.test(aus.className)) aus.insertAdjacentHTML("beforeend", html);
      return;
    }
    const f = naechsterFehler(fehler, n, tol, eng), satz = eng !== undefined ? "" : nochRunden(roh, n, { frage, ok, hilfen, wert, auch, stellen, umfeld: umfeld() });
    const falle = f && (nahe(n, f.wert, 1e-6) || nahe(n, rund(f.wert, (roh.match(/[.,](\d+)/)?.[1] || "").length), 1e-6));
    const rundung = !satz || !f ? satz : /zu grob/.test(satz) ? !falle ? satz : /intermediate/i.test(f.text) ? "Almost. Keep all the decimals and only round at the end." : /round|decimal/i.test(f.text) ? f.text : "" : nahe(n, f.wert, 1e-6) && !/^Almost\b/.test(f.text) ? "" : satz;
    if (rundung) { zeig(`<p>${rundung}</p>${hilfeText()}`, "hinweis runden"); return feld.select(); }
    if (!f && /^%/.test(einheit) && wert && n && nahe(100 * n, wert, .011)) { zeig(`<p>That is right as a decimal. We want percent: multiply by 100.</p>${hilfeText()}`, "hinweis runden"); return feld.select(); }
    versuche++;
    let t = `<p>${f ? f.text : typeof sonst === "function" ? sonst(n) : sonst}</p>`;
    if ((versuche >= 2 || stufe) && hilfen.length) {
      stufe = Math.min(stufe + 1, hilfen.length);
      t += `<p><strong>${aufgabe.durchgang || "Let’s go through it together:"}</strong></p>` + hilfeText();
      if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step";
    }
    zeig(t, "hinweis"); feld.select();
  };
}
function auswahl(ziel, { frage, antworten, dann }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${rueck}</p>`;
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; geloest(ziel, aus); dann && dann(); }
      inSicht(aus);
    };
    box.querySelector(".auswahl").append(b);
  });
}
const bildchen = innen => `<svg viewBox="0 0 120 70" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">${innen}</svg>`;
function woerterAntippen(woerter) {
document.querySelectorAll("button.wort").forEach(b => {
  b.setAttribute("aria-expanded", "false");
  b.onclick = () => {
    const block = b.closest("p"), da = block.nextElementSibling;
    if (da && da.classList.contains("erklaerung")) { da.remove(); b.setAttribute("aria-expanded", "false"); return; }
    const d = document.createElement("div"), [t, bild] = woerter[b.dataset.wort];
    d.className = "erklaerung"; d.setAttribute("role", "status"); d.innerHTML = bild + `<span>${t}</span>`; block.after(d); b.setAttribute("aria-expanded", "true");
  };
});
}
const einmal = f => Object.assign(f, { einmal: true });
const wuerfel = a => a[Math.floor(Math.random() * a.length)];
const rund = (n, st = 2) => Math.round(n * 10 ** st + 1e-7) / 10 ** st;
const L = s => `|<span class="ol">${s}</span>|`;
const bruch = (o, u) => `<span class="bruch"><i>${o}</i><i>${u}</i></span>`;
const heftSchritte = schritte => `<ol class="heft">${schritte.map(([s, z]) => [s.replace(/(\d) ([×÷=+−]) (?=\d)/g, "$1\u00a0$2\u00a0"), z]).map(([s, z]) => `<li><span>${s}</span><b>${z}</b></li>`).join("")}</ol>`;
const zeileHeft = (a, b = "") => `<p>${a}${b && ` <span class="neben">${b}</span>`}</p>`;
addEventListener("click", e => {
  const b = e.target.closest?.(".auswahl > button"), aus = b?.closest(".aufgabe")?.querySelector(".antwort");
  if (b?.isConnected && aus?.classList.contains("ok") && b.closest(".auswahl").querySelector(".daneben") && !b.closest(".auswahl").querySelector(".urteil.gut-so")) return b.insertAdjacentHTML("beforeend", ' <b class="urteil gut-so">✓ correct</b>');
  if (!b?.isConnected || !aus?.classList.contains("hinweis") || b.hasAttribute("aria-pressed") || b.querySelector(".urteil")) return;
  if (/^Your guess:/.test(aus.textContent.trim())) return;
  const umweg = /^(That works|That’s true|That is allowed)|That works too/.test(aus.textContent.trim());
  b.classList.add("daneben"); b.insertAdjacentHTML("beforeend", ` <b class="urteil">✗ ${umweg ? "not the best" : "wrong"}</b>`);
});
function richtigstellen(erste, richtig = {}) {
  const l = [...$("zeilen").children], b = l[erste].querySelector("button"), y = b.getBoundingClientRect().top;
  l.forEach((li, i) => {
    const r = richtig[i + 1], k = li.querySelector("button"); if (i !== erste && r === undefined) return;
    if (r === 0) return k.insertAdjacentHTML("beforeend", ' <b class="urteil">✗ follows from the earlier mistake</b>');
    const s = document.createElement("s"); s.append(...k.childNodes);
    k.innerHTML = `<b class="urteil">✗ ${i === erste ? "wrong" : "also wrong"}:</b> `; k.append(s); k.classList.add(i === erste ? "falsch" : "auch-falsch");
    if (r) li.insertAdjacentHTML("beforeend", `<p class="berichtigt"><b>✓ Correct:</b> ${r}</p>`);
  });
  scrollBy({ top: b.getBoundingClientRect().top - y, behavior: "instant" });
}
function erwisch(zeilen, { tipp, ok, richtig, form }) {
  let daneben = 0;
  zeilen.forEach(([t, r], i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.textContent = `${i + 1}. ${t}`; if (form) b.innerHTML = form(b.textContent);
    b.onclick = () => {
      const m = $("zeilen-text");
      if (m.classList.contains("ok")) return;
      if (r) { daneben++; m.className = "antwort hinweis"; m.textContent = r + (daneben >= 2 ? " Hint: " + tipp : ""); inSicht(m); return; }
      richtigstellen(i, richtig); m.className = "antwort ok";
      m.innerHTML = `<p><strong>You caught it!</strong> ${ok}</p>`;
      geloest($("zeilen"), m);
      requestAnimationFrame(() => {
        const bild = li.closest(".seite").querySelector(".rahmen"), oben = bild && getComputedStyle(bild).position === "sticky" ? bild.offsetHeight + 12 : 0; li.style.scrollMarginTop = oben + "px";
        const passt = m.getBoundingClientRect().bottom - li.getBoundingClientRect().top < innerHeight - oben; if (passt) inSicht(m); else li.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
      });
    };
    li.append(b); $("zeilen").append(li);
  });
}
{ let teil = null, bild = null, fest = false;
  const halt = e => { if (teil && e.cancelable) e.preventDefault(); teil = null; };
  addEventListener("pointerdown", e => { teil = null; bild = e.pointerType === "touch" && !e.target.closest?.("button, a") && e.target.closest?.("svg"); if (!bild) return;
    fest = false; for (let n = e.target; n && n !== bild.parentNode; n = n.parentNode) if (getComputedStyle(n).touchAction === "none") fest = true;
    const z = e.target, weg = e.composedPath().slice(0, e.composedPath().indexOf(bild) + 1), b = bild;
    z.addEventListener("touchstart", halt, { passive: false, once: true });
    pruef = () => { const greift = weg.some(n => n !== z && n.isConnected && n.hasPointerCapture?.(e.pointerId)); teil = e.defaultPrevented || (greift && fest) ? b : null; }; }, true);
  let pruef = () => {}; addEventListener("pointerdown", () => { pruef(); pruef = () => {}; });
  addEventListener("touchstart", halt, { passive: false });
}
async function denkFalsch(svg, alt, kasten, irrtum, { x = kasten.x + kasten.b / 2, y = kasten.y + kasten.h - 8, ms = 2600 } = {}) {
  const g = denkBlase(svg, kasten, irrtum), w = el("text", { x, y: y + 13, "text-anchor": "middle" });
  g.append(el("rect", { x: x - 92, y: y - 27, width: 184, height: 54, rx: 10, fill: "#b3261e", stroke: "#fff", "stroke-width": 4 })); w.textContent = "✗ wrong"; w.style.cssText = "font-size:38px;font-weight:700;fill:#fff;stroke:none"; g.append(w);
  await denkBlende(g, 0, 1); await warte(ms); if (alt()) return; await denkBlende(g, 1, 0); g.remove();
}
