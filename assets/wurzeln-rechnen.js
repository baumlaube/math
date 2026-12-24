"use strict";
/* Lektion Mit Wurzeln rechnen. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js. Bausteine wie in ungleichungen.js.
   Farben: Orange = Seite oder Stange, Blau = Fläche, Lila = gesucht. In den Texten steht √(9 + 16), am Bildschirm wird daraus ein Wurzelzeichen mit Dach. */
const GR = "var(--gross)", KL = "var(--klein)", ZZ = "var(--z)", LEISE = "var(--leise)", TX = "var(--text)", RAND = "#3b2c21", STANGE = "#d9721e";
const reihe = n => Array.from({ length: n }, (_, i) => i), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), kleinst = (v, a, b) => Math.min(Math.max(v, a), b);
const neuBild = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const WURZEL = /√(\([^()]*\)|\d+(?:,\d+)?|[a-z]|\?)/;
const breite = (() => { const c = document.createElement("canvas").getContext("2d"); return (s, px) => { c.font = `600 ${px}px system-ui, sans-serif`; return c.measureText(s).width; }; })();
const FARBE = { "t-klein": KL, "t-gross": GR, "t-z": ZZ, "t-leer": LEISE };
/* Schrift im Bild. √50 wird als Wurzelzeichen mit Dach gezeichnet. */
function text(add, x, y, t, px = 36, kl = "", anker = "middle") {
  let rest = String(t), m; if (!WURZEL.test(rest)) return add(gr(schrift([x, y], rest, kl, anker), px));
  const teile = [], g = el("g"), e = gr(schrift([x, y], "", kl, "start"), px), z = px * .56, r = px * .07; let b = 0;
  while ((m = rest.match(WURZEL))) { teile.push([rest.slice(0, m.index)], [m[1].replace(/[()]/g, ""), 1]); rest = rest.slice(m.index + m[0].length); } teile.push([rest]);
  for (const s of teile) { s[2] = b; b += breite(s[0], px) + (s[1] ? z + 2 * r : 0); } const x0 = x - (anker === "middle" ? b / 2 : anker === "end" ? b : 0); g.append(e);
  for (const [s, w, o] of teile) { if (!s) continue; e.append(el("tspan", { x: x0 + o + (w ? z + r : 0), style: "white-space:pre" }, s)); if (w) { const X = x0 + o, o2 = y - px * .55, u = y + px * .37; g.append(el("path", { d: `M${X + z * .08} ${y + px * .02}L${X + z * .26} ${y - px * .05}L${X + z * .52} ${u}L${X + z * .94} ${o2}H${X + z + 2 * r + breite(s, px)}`, fill: "none", stroke: FARBE[kl] || TX, "stroke-width": px * .075, "stroke-linejoin": "round", "stroke-linecap": "round" })); } }
  return add(g);
}
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 7);
const still = svg => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); };
const name = (svg, t) => svg.setAttribute("aria-label", t);
/* Rechnungen nur vor dem Gleichheitszeichen umbrechen, Wurzeln mit Dach zeichnen */
const FEST = "\u00a0", festMachen = t => t.replace(/ ([+−·:=≈≠]) (?=[\d√?(xab…])/g, " $1" + FEST).replace(/([\dxab)?²]) (?=[+−·:][ \u00a0])/g, "$1" + FEST).replace(/(\d) (?=m²|m\b|Stangen)/g, "$1" + FEST);
function festIn(e) {
  if (e.nodeType === 1) { if (!e.closest("svg") && !e.matches("script,.wz")) [...e.childNodes].forEach(festIn); return; }
  if (e.nodeType !== 3 || !e.parentNode || e.parentNode.closest?.("svg,.wz")) return;
  const t = festMachen(e.data); if (!WURZEL.test(t)) { if (t !== e.data) e.data = t; return; }
  const teil = document.createDocumentFragment(); // jedes Stück bis zum nächsten Leerzeichen bleibt in einer Zeile
  for (const s of t.split(/([ \n]+)/)) {
    if (!WURZEL.test(s)) { teil.append(s); continue; } const w = document.createElement("span"); w.className = "wz"; let rest = s, m;
    while ((m = rest.match(WURZEL))) { const kl = z => m[1][0] === "(" ? `<span class="nur-vorlesen">${z}</span>` : ""; w.append(rest.slice(0, m.index));
      w.insertAdjacentHTML("beforeend", `<span class="wurzel"><svg class="haken" viewBox="0 0 56 100" preserveAspectRatio="none" aria-hidden="true"><path d="M4 60L14 53L29 96L54 4"/></svg><span class="nur-vorlesen">√</span>${kl("(")}<span class="dach">${m[1].replace(/[()]/g, "")}</span>${kl(")")}</span>`); rest = rest.slice(m.index + m[0].length); }
    w.append(rest); teil.append(w);
  }
  e.replaceWith(teil);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));

/* ---------- Fragen nacheinander ----------
   Arten: wert (Zahl), antworten (Auswahl), bau (eigener Baustein: bau(ziel, schritt), ruft schritt.fertig(aus, stufe)).
   zeig(i): Bild vor Schritt i, zeig(n): nach dem letzten. ende: Wer gleich das Endergebnis eintippt, ist fertig. */
function folge(ziel, schritte, { zeig = () => {}, ende = null, offen = false, nummer = true, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false, daneben = 0;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + (n > 1 && nummer ? `<span class="nr">Schritt ${i + 1} von ${n}</span>` : "") + s.frage;
    const ok = () => s.antworten ? s.antworten.find(a => a[1])[2] : s.ok;
    const fertig = (aus, stufe = 0, frueh = false) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt || frueh) { if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten, daneben); }
      los(i + 1, ok()); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, fertig });
    if (s.bau) return s.bau(ziel, { ...s, frage, fertig });
    const fertigWert = !letzt && ende !== null && ende !== s.wert ? ende : null;
    aufgabe(ziel, { einheit: "", tol: .0004, ...s, auch: fertigWert ?? s.auch ?? s.wert, fehler: (s.fehler || []).filter(([w]) => !nahe(w, s.wert, 1e-6) && !nahe(w, s.auch ?? s.wert, 1e-6) && (fertigWert === null || !nahe(w, fertigWert, 1e-6))).map(([wert, text]) => ({ wert, text })), frage, offen: true, dann: (v, h) => { daneben += v;
      const aus = ziel.querySelector(".antwort"), frueh = fertigWert !== null && nahe(lies(ziel.querySelector("input").value), fertigWert, .006); if (frueh) aus.innerHTML = `<p><strong>Richtig, das ist schon das Endergebnis.</strong> ${schritte[n - 1].ok}</p>`; fertig(aus, h, frueh); } });
  };
  los(0);
}
function huelle(ziel, frage, innen) { ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p>${innen}<div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort"); return { box, aus, sag: (gut, t) => { aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Richtig.</strong> " : ""}${t}</p>`; inSicht(aus); } }; }
function wahl(ziel, { frage, antworten, fertig }) {
  const { box, aus, sag } = huelle(ziel, frage, '<div class="auswahl"></div>');
  antworten.forEach(([t, stimmt, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; sag(stimmt, rueck); if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; fertig(aus); } }; });
}
/* Knopf „Hilf mir“, der Schritt für Schritt bis zur Lösung führt */
function hilfeKnopf(h, aus, hilfen) { let stufe = 0; h.onclick = () => { stufe = Math.min(stufe + 1, hilfen.length); aus.className = "antwort hinweis"; aus.innerHTML = hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join(""); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; inSicht(aus); }; return () => stufe; }
const HILFE = `<button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button>`, PRUEFEN = `<button type="button" class="haupt">${symbol("check")}Prüfen</button>`;
/* Karten nacheinander zuordnen. arten: [[Schlüssel, Knopf]], karten: [{ t, art, ok, sonst }], beiKarte(i): Bild vor Karte i */
function sortiere(ziel, { frage, arten, karten, lang = false, beiKarte = () => {}, tipp, ok, fertig }) {
  const los = (i, vorher = "") => {
    const nr = `<span class="nr">Karte ${i + 1} von ${karten.length}</span>`, rein = frage.replace(/^<span class="schon">.*?<\/span>/, ""), kopf = i ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>${nr}` + rein.replace(/<span class="nr">.*?<\/span>/, "") : frage.slice(0, frage.length - rein.length) + rein.replace(/(<span class="nr">.*?<\/span>)?/, "$1" + nr);
    beiKarte(i); const k = karten[i], { box, aus, sag } = huelle(ziel, kopf, `<span class="karte${lang ? " lang" : ""}">${k.t}</span><div class="arten"></div><div class="fuss-knoepfe">${HILFE}</div>`), knopf = arten.find(a => a[0] === k.art)[1]; hilfeKnopf(box.querySelector(".hilfe"), aus, [tipp, `${k.ok} Tipp auf „${knopf}“.`]);
    arten.forEach(([a, t]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".arten").append(b);
      b.onclick = () => { if (box.classList.contains("geloest")) return; if (a !== k.art) return sag(false, typeof k.sonst === "string" ? k.sonst : k.sonst[a]); box.classList.add("geloest"); if (i < karten.length - 1) { los(i + 1, k.ok); return inSicht(ziel); } box.querySelector(".fuss-knoepfe").hidden = true; b.style.borderColor = "var(--gut)"; beiKarte(karten.length); sag(true, k.ok + " " + ok); fertig(aus); }; });
  };
  los(0);
}

/* Karten, jede mit eigenen Antwortknöpfen. karten: [{ t, wahl: [..], w: richtige, ok, sonst: { antwort: Text } }] */
function karten(ziel, { frage, karten: K, beiKarte = () => {}, tipp, fertig }) {
  const kern = frage.replace(/<span class="nr">.*?<\/span>/, "");
  const los = (i, vorher = "") => {
    beiKarte(i); const k = K[i], { box, aus, sag } = huelle(ziel, (i ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + `<span class="nr">Karte ${i + 1} von ${K.length}</span>` + kern, `<span class="karte">${k.t}</span><div class="arten"></div><div class="fuss-knoepfe">${HILFE}</div>`);
    hilfeKnopf(box.querySelector(".hilfe"), aus, [tipp(k), `${k.ok} Tipp auf ${k.w}.`]);
    k.wahl.forEach(v => { const b = document.createElement("button"); b.type = "button"; b.textContent = v; box.querySelector(".arten").append(b);
      b.onclick = () => { if (box.classList.contains("geloest")) return; if (v !== k.w) return sag(false, k.sonst[v]); box.classList.add("geloest"); if (i < K.length - 1) { los(i + 1, k.ok); return inSicht(ziel); } box.querySelector(".fuss-knoepfe").hidden = true; b.style.borderColor = "var(--gut)"; beiKarte(K.length); sag(true, k.ok); fertig(aus); }; });
  };
  los(0);
}
const zeitlauf = alt => (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
/* ---------- Eintippen: 5√2 ---------- */
function liesWurzel(t) {
  t = t.toLowerCase().split("=").pop().replace(/wurzel|sqrt/g, "√").replace(/[\s()]/g, "").replace(/m$/, "");
  let m = t.match(/^(\d+)?[·*x×.]?√(\d+)$/); if (m) return { a: +(m[1] ?? 1), b: +m[2] };
  m = t.match(/^√(\d+)[·*x×](\d+)$/); if (m) return { a: +m[2], b: +m[1] };
  if (/^\d+$/.test(t)) return { a: +t, b: 1 };
  return /^\d+[.,]\d+$/.test(t) ? "komma" : null;
}
/* 2√5 + 3√5: Wert der ganzen Rechnung oder null */
function alsSumme(t) { const l = t.split("=").pop().replace(/\s/g, "").replace(/[−–]/g, "-").match(/[+-]?[^+-]+/g) || []; let s = 0; for (const x of l) { const w = liesWurzel(x.replace(/^[+-]/, "")); if (!w || w === "komma") return null; s += (x[0] === "-" ? -1 : 1) * w.a * Math.sqrt(w.b); } return l.length > 1 ? s : null; }
const alsWurzel = ({ a, b }) => b === 1 ? `${a}` : `${a === 1 ? "" : a}√${b}`;
/* s.loes: { a, b }. s.fehler: [[a, b, Text]]. Ist der Wert richtig, aber nicht ganz vereinfacht, sagt die Seite das. */
function wurzelFrage(ziel, s) {
  const { box, aus, sag } = huelle(ziel, s.frage, `<form class="eingabe"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Deine Antwort, zum Beispiel 7√6"><button type="button" class="taste" aria-label="Wurzelzeichen einfügen">√</button>${PRUEFEN.replace('type="button" ', "")}${HILFE}</form>`), feld = box.querySelector("input"), h = box.querySelector(".hilfe"), stufe = hilfeKnopf(h, aus, s.hilfen), L = s.loes, wert = L.a * L.a * L.b; let daneben = 0;
  box.querySelector(".taste").onclick = () => { if (feld.readOnly) return; const p = feld.selectionStart ?? feld.value.length; feld.setRangeText("√", p, feld.selectionEnd ?? p, "end"); feld.focus({ preventScroll: true }); };
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (box.classList.contains("geloest")) return; const n = liesWurzel(feld.value);
    if (n === null && nahe(alsSumme(feld.value) ?? -1, Math.sqrt(wert), 1e-6)) return sag(false, "Das ist richtig gerechnet. Fass jetzt noch zu einer einzigen Wurzel mit einer Zahl davor zusammen.");
    if (n === null) return sag(false, "Tipp deine Antwort so ein: erst die Zahl vor der Wurzel, dann √, dann die Zahl unter der Wurzel. Zum Beispiel 7√6.");
    if (n === "komma") return sag(false, "Eine Kommazahl ist nur gerundet. Schreib das Ergebnis genau, mit einer Wurzel.");
    if (n.a === L.a && n.b === L.b) { box.classList.add("geloest"); feld.readOnly = true; box.querySelectorAll("button").forEach(b => { b.hidden = true; }); sag(true, s.ok); return s.fertig(aus, stufe()); }
    const f = (s.fehler || []).find(x => x[0] === n.a && x[1] === n.b), v = n.a * n.a * n.b, gleich = v === wert;
    let t = f ? f[2] : gleich ? `Gut, ${alsWurzel(n)} ist genauso groß wie das gesuchte Ergebnis. Es geht aber noch einfacher: In ${n.b} steckt noch eine Quadratzahl. Zieh daraus die Wurzel.` : `Mach die Probe: ${n.b === 1 ? `${n.a} = √${v}` : n.a === 1 ? `Bei dir steht √${v}` : `${n.a}√${n.b} = √(${n.a * n.a} · ${n.b}) = √${v}`}. Herauskommen soll √${wert}.`;
    sag(false, t); if (gleich) return feld.select(); if (++daneben >= 2 && !h.hidden) { const alt = aus.innerHTML; h.click(); aus.innerHTML = alt + "<p><strong>Wir gehen es zusammen durch:</strong></p>" + aus.innerHTML; } feld.select();
  };
}

/* ---------- Bausteine für die Bilder ---------- */
/* Stangen, alle gleich lang. da: so viele liegen schon, die letzte darf noch unterwegs sein */
function stangen(add, x, y, n, len, { farbe = KL, w = 14, da = n, t = "", px = 32, dy = 34 } = {}) {
  reihe(n).forEach(i => { const u = kleinst(da - i, 0, 1); if (!u) return; add(kasten(x + i * len + 2, y - w / 2 + (1 - u) * 46, len - 4, w, { rx: 5, fill: farbe, opacity: u })); if (t && u === 1) text(add, x + (i + .5) * len, y + dy, t, px, farbe === GR ? "t-gross" : "t-klein"); });
}
/* Quadrat mit n mal n kleinen Quadraten. voll: so viele sind schon gefüllt */
function quad(add, x, y, g, { n = 1, voll = 0, fl = "", px = 40, u = 1, w = 4 } = {}) {
  add(kasten(x, y, g, g, { fill: GR, "fill-opacity": .13, stroke: GR, "stroke-width": w })); const k = g / n;
  reihe(Math.min(Math.floor(voll), n * n)).forEach(i => add(kasten(x + i % n * k, y + g - (Math.floor(i / n) + 1) * k, k, k, { fill: GR, "fill-opacity": .25 })));
  for (let i = 1; i < n; i++) { add(linie([x + i * k, y], [x + i * k, y + g], { stroke: GR, "stroke-width": 2.5, opacity: u })); add(linie([x, y + i * k], [x + g, y + i * k], { stroke: GR, "stroke-width": 2.5, opacity: u })); }
  if (fl) text(add, x + g / 2, y + g / 2, fl, px, /\?/.test(fl) ? "t-z" : "t-gross");
}
/* Name über dem kleinen Quadrat mit 2 m², dessen Mitte bei x liegt */
const kleinesTuch = (add, x) => ["kleines", "Tuch", "2 m²"].forEach((t, i) => text(add, x, 174 + i * 40, t, i < 2 ? 32 : 34, i < 2 ? "" : "t-gross"));
/* Maßlinie waagrecht, Text darunter */
function mass(add, x1, x2, y, t, px = 36) {
  const f = /\?/.test(t) ? ZZ : KL, s = { stroke: f, "stroke-width": 4 }; add(linie([x1, y], [x2, y], s)); for (const x of [x1, x2]) add(linie([x, y - 9], [x, y + 9], s));
  return text(add, (x1 + x2) / 2, y + 38, t, px, f === ZZ ? "t-z" : "t-klein");
}
/* Zwei Quadrate stehen nebeneinander auf einer Linie. a, b: { A, n, text } n = so viele Stangen liegen an der unteren Seite */
function zweiQuad(svg, a, b, { px = 50, unten = "", t = 9e3, zusatz = null, eine = false } = {}) {
  const sa = Math.sqrt(a.A) * px, sb = Math.sqrt(b.A) * px, y = 16 + Math.max(sa, sb), lueck = 0, x = (720 - sa - sb - lueck) / 2, add = neuBild(svg, y + (unten ? 134 : 82));
  [[a, x, sa], [b, x + sa + lueck, sb]].forEach(([q, X, s]) => { quad(add, X, y - s, s, { n: q.netz || 1, fl: `${q.A} m²`, px: s < 130 ? 32 : 40 }); if (q.n) stangen(add, X, y + 14, q.n, s / q.n, { da: q.neu ? weich(t, 300, 1500) * q.n : q.n }); else if (!eine) add(kasten(X + 2, y + 7, s - 4, 14, { rx: 5, fill: "none", stroke: ZZ, "stroke-width": 3 })); text(add, X + s / 2, y + 54, q.text, 34, /\?/.test(q.text) ? "t-z" : "t-klein"); });
  if (unten) text(add, 360, y + 106, unten, 38, /\?/.test(unten) ? "t-z" : ""); if (eine) add(kasten(x, y + 7, sa + sb, 14, { rx: 5, fill: "none", stroke: ZZ, "stroke-width": 3 })); zusatz?.(add, x, y);
  name(svg, `Zwei Quadrate stehen nebeneinander, ${a.A} m² und ${b.A} m² groß. Untere Seiten: ${a.text} und ${b.text}. ${unten}`);
}
/* Rechnungen untereinander: [Text, Farbe, Schriftgröße] */
function zeilen(svg, l, extra = 0) { const add = neuBild(svg, 34 + l.length * 70 + extra); l.forEach(([t, kl = "", px = 46], i) => text(add, 360, 52 + i * 70, t, px, kl || (/\?/.test(t) ? "t-z" : ""))); name(svg, l.map(z => z[0]).join("; ")); return add; }

/* ---------- Bis zum Nachbarn (Film) ----------
   Drehbuch: entwurf/drehbuecher/wurzeln-rechnen.md. Gezeichnet in Bögen von 390 Punkten Breite.
   Leinwand √50 m, kleines Tuch und jede Stange √2 m, also immer 5 zu 1. Nah ist eine Stange 118 Punkte lang.
   Im Film nie zu sehen: 5, √50, 5√2 und einzelne Stangen unter der ganzen Leinwand. */
const garten = (() => {
  const RAND = "#3b2c21", LILA = "#8a1660", D = "#24221f";
  const gruppe = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, flaeche = (d, fill, a = {}) => el("path", { d, fill, ...a }), zug = (d, st = RAND, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const kasten = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), schrift2 = (x, y, t, gr = 16, f = D) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
{ const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`; Object.assign(PROFFIGUR.GESICHT, { augenhoch: a(-9.8) + a(3.8) + `<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>` + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7), selig: `<path d="M-13.6-116h7.6a3.8 4.4 0 0 1-7.6 0zM-.2-116h7.8a3.9 4.4 0 0 1-7.8 0z" fill="#fff"/><path d="M-11.8-116h3.6a1.8 2 0 0 1-3.6 0zM1.6-116h3.6a1.8 2 0 0 1-3.6 0z" fill="#1d1a19"/>` + s("M-14-116H-5.6M-.6-116H8", R, 2.2) + br("M-13.6-122.4q3-2.6 6-1.2M.6-123.4q4-2.6 7.2 0") + s("M-8-99.6Q-2.6-94.6 3.6-100.6", R, 1.8) }); }
function professor({ x, y, gr = 160, haltung = "steht", gesicht, greift, greift2, spiegel = false, dreh = 0, um = [0, 0], mehr = {} }) {
  const m = gr / 160, o = { ...(typeof haltung === "string" ? PROFFIGUR.HALTUNG[haltung] : haltung), ...mehr }; if (gesicht) o.gesicht = gesicht;
  const arm = (ziel, sx) => { const r = dreh * Math.PI / 180, px = (ziel[0] - x) / m * (spiegel ? -1 : 1) - um[0], py = (ziel[1] - y) / m - um[1], qx = px * Math.cos(r) + py * Math.sin(r) + um[0], qy = -px * Math.sin(r) + py * Math.cos(r) + um[1], dx = qx - sx, dy = qy + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; return [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; };
  if (greift) o.arm = arm(greift, -10); if (greift2) o.arm2 = arm(greift2, 12);
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m}) rotate(${dreh} ${um[0]} ${um[1]})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
}
const HEMD = ["#2f9c57", "#e8730c", "#3f8fd2", "#b04a9c", "#d6402b", "#2a9a9a"], HAAR = ["#6d431a", "#2b211b", "#c98a2c", "#8b3a1c"];
function mensch({ x, y, gr = 100, nr = 0, helfer = false, ballon: f = null, br = 9, zeigt = false, schnur = 1.2, spiegel = false, mund = "froh", haelt = false, arm }) {
  const m = gr / (helfer ? 112 : 102), k = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: RAND, "stroke-width": Math.max(1.6, .55 / m) }), hoch = f != null;
  k.append(zug("M-7 0V-34M7 0V-34", helfer ? "#37312e" : "#2f4870", 9), flaeche("M-14-36Q-14-68 0-70Q14-68 14-36Z", helfer ? "#f3f1ec" : HEMD[nr % 6]));
  if (helfer) k.append(flaeche("M-14-36Q-14-66-5-69L-3-36ZM14-36Q14-66 5-69L3-36Z", "#ff7a1a"));
  k.append(zug(`M-11-60L${arm || "-" + (hoch ? "25-90" : haelt ? "2-46L34-54" : "24-42")}M11-60L${zeigt ? "36-84" : haelt ? "36-62" : "24-42"}`, "#f2c6a0", 7), el("circle", { cy: -84, r: 15, fill: "#f2c6a0" }));
  k.append(helfer ? flaeche("M-15-88Q-14-108 0-108Q14-108 15-88H24Q25-83 18-83H-15Z", "#d6402b") : flaeche("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", HAAR[(nr * 7 + 1) % 4]));
  for (const p of [-5, 5]) k.append(el("circle", { cx: p + (zeigt ? 2 : 0), cy: -82, r: 1.7, fill: "#1d1a19", stroke: "none" })); k.append(zug({ froh: "M-5-75.5Q0-72 5-75.5", ernst: "M-4-75H5", traurig: "M-5-74Q0-77.5 5-74", offen: "M-1-75.5a2.4 2.6 0 1 0 3 0z" }[mund], RAND, 1.6));
  return k;
}
/* Zeichen für „ein Mensch“, egal wer */
const figurzeichen = (x, y, gr, farbe = "#24221f") => { const m = gr / 100; return gruppe({ transform: `translate(${x} ${y}) scale(${m})`, fill: farbe }, el("circle", { cy: -84, r: 15 }), flaeche("M-20-62Q-20-66-14-66H14Q20-66 20-62V-32H12V0H2V-28H-2V0H-12V-32H-20Z", farbe)); };
const pfeil = (d, ende, winkel, farbe = LILA, w = 4) => gruppe({}, zug(d, farbe, w), flaeche("M0 0L-11-7.5V7.5Z", farbe, { transform: `translate(${ende}) rotate(${winkel}) translate(6 0) scale(${w / 4})`, stroke: farbe, "stroke-width": 1, "stroke-linejoin": "round" }));
const tafel = (x, y, b, h, beine = 0) => gruppe({}, ...(beine ? [zug(`M${x + b * .14} ${y + h}V${y + h + beine}M${x + b * .86} ${y + h}V${y + h + beine}`, "#7a4b2a", 7)] : []), el("rect", { x, y, width: b, height: h, rx: 5, fill: "#2c5446", stroke: "#8a5a32", "stroke-width": 6 }));
const striche = (farbe, w, ...d) => gruppe({}, ...d.map(p => zug(p, farbe, w)));
const anzeige = (x, y, z, gr = 1) => gruppe({}, kasten(x - 34 * gr, y - 19 * gr, 68 * gr, 38 * gr, "#15171c", { rx: 5, stroke: "#8f8f8f", "stroke-width": 2.5 }), schrift2(x, y + 1, String(z).replace("-", "−"), 28 * gr, "#ffb03a"));
const wolkchen = (x, y, m = 1) => flaeche("M-30 10q-14-10 4-18q12-18 28-6q16-12 28 4q18 2 12 20z", "#fff", { transform: `translate(${x} ${y}) scale(${m})`, opacity: .9 });
function kind({ blick = [0, 0], spiegel = false, ...o }) {
  const m = (o.gr || 100) / 102, g = gruppe({ transform: `translate(${o.x} ${o.y}) scale(${spiegel ? -m : m} ${m})` });
  for (const p of [-5.6, 5.6]) g.append(el("circle", { cx: p + (o.zeigt ? 1 : 0), cy: -83, r: 4.3, fill: "#fff", stroke: RAND, "stroke-width": 1 }), el("circle", { cx: p + (o.zeigt ? 1 : 0) + blick[0] * 2.4, cy: -83 + blick[1] * 2.4, r: 2, fill: "#1d1a19" }));
  g.append(...[-7, 7].map(p => zug(`M${p}-2H${p - 6}`, "#37312e", 7)));
  return gruppe({}, mensch({ ...o, spiegel }), g);
}
/* ---- Hund, Blick nach links, x, y = Boden, m = 1: rund 90 breit, 70 hoch. blick: Pupille ---- */
function hund({ x, y, m = 1, spiegel = false, blick = [-.4, .2], mund = "froh", lid = 0 }) {
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linejoin": "round", "stroke-linecap": "round" }), F = "#d9a35c", D = "#8a5a2c", st = { stroke: RAND, "stroke-width": 2.2 };
  g.append(zug("M38-38Q58-44 54-62", RAND, 9), zug("M38-38Q58-44 54-62", F, 5.5)); const B = [-22, 24, -10, 36];
  B.forEach((p, i) => { g.append(flaeche(`M${p - 5}-30H${p + 5}V0H${p - 9}Q${p - 9}-6 ${p - 5}-7Z`, i < 2 ? "#c48e49" : F, st)); });
  g.append(flaeche("M-30-46Q-28-54-10-52L30-50Q46-48 44-34Q42-22 28-24L-18-22Q-32-24-30-46Z", F, st), flaeche("M8-51Q22-52 32-50Q30-38 18-38Q8-40 8-51Z", D, { opacity: .8 }));
  g.append(flaeche("M-20-44Q-14-62-20-74Q-30-86-46-80Q-54-76-56-66L-68-60Q-74-54-66-49Q-52-44-40-44Z", F, st), flaeche("M-26-80Q-10-84-10-66Q-10-50-18-48Q-27-54-26-80Z", D, st), el("ellipse", { cx: -69, cy: -59, rx: 5, ry: 4.4, fill: "#1d1a19" }), zug(mund === "froh" ? "M-64-52Q-54-46-46-52" : "M-64-51H-50", RAND, 2));
  for (const p of [-51, -38]) g.append(el("circle", { cx: p, cy: -68, r: 5.6, fill: "#fff", stroke: RAND, "stroke-width": 1.4 }), el("circle", { cx: p + blick[0] * 3, cy: -68 + blick[1] * 3, r: 2.4, fill: "#1d1a19" }), ...(lid ? [flaeche(`M${p - 5.8}-68A5.8 5.8 0 0 1 ${p + 5.8}-68Z`, F, { stroke: RAND, "stroke-width": 1.4 })] : [])); return g;
}
/* Gesicht „gutenmorgen“: ganz stiller Mund, nur die Augen gehen nach oben zum Nachbarn */
Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779", a = x => `<ellipse cx="${x}" cy="-116" rx="6.6" ry="8" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="${x - 3.6}" cy="-119" r="2.4" fill="#1d1a19"/>`;
  return { gutenmorgen: a(-10.4) + a(4.8) + s("M-17.6-126.6q4.6-3.8 9.4-1.8M.6-128q5.4-3.4 10.4 1", G, 2.8) + s("M-8.4-97.8H3.4M-9.6-99.4l1.4 1.8M4.6-99.6L3.2-97.8", R, 2) }; })());
/* ---- Leinwand: x, y = Ecke links oben, s = Seite in Punkten. glatt: 0 flattert unten, 1 gerade. bis: Höhe vom Boden für die Pfosten ---- */
const STABTON = "#e8730c";
function leinwand({ x, y, s, glatt = 0, bis, text, tg = 30, w = 5, welle = 1, rand = RAND, dick }) {
  const u = y + s, h = (1 - glatt) * s * .04 * welle, n = 6, k = s / n, g = el("g", {});
  if (bis) g.append(zug(`M${x - w / 2} ${bis}V${y - w}H${x + s + w / 2}V${bis}`, dick ? rand : "#7a5a3a", w));
  g.append(flaeche(`M${x} ${y}H${x + s}V${u}` + Array.from({ length: n }, (_, i) => `q${-k / 2} ${i % 2 ? h * 2 : -h * 2} ${-k} 0`).join("") + "Z", "#fffdf6", { stroke: rand, "stroke-width": dick || Math.min(2.4, s * .03) }));
  if (h > .8) for (let i = 1; i < n; i++) g.append(zug(`M${x + i * k} ${u - 4}L${x + i * k + (i % 2 ? 4 : -4)} ${u - s * .24}`, "#cfc9bd", 2)); if (text) g.append(schrift2(x + s / 2, y + s * .45, text, tg)); return g;
}
/* Stangen hintereinander: x = linkes Ende, y = Mitte, l = Länge von einer, n = Anzahl, w = Dicke */
const stangen = (x, y, l, n, w = 9) => gruppe({}, ...Array.from({ length: n }, (_, i) => gruppe({}, kasten(x + i * l, y - w / 2, l, w, STABTON, { rx: w * .3, stroke: "#8a4512", "stroke-width": 1.6 }), ...(i ? [kasten(x + i * l - w * .5, y - w * .72, w, w * 1.44, "#8a4512", { rx: 2 })] : []))));
/* Bündel aus n Stangen, schräg im Arm */
const buendel = (x, y, l, n, dreh = -20) => gruppe({ transform: `translate(${x} ${y}) rotate(${dreh})` }, ...Array.from({ length: n }, (_, i) => { const r = Math.floor(i / 5), c = i % 5; return kasten(-l / 2 + ((i * 7) % 5) * 2.4, -16 + r * 6.4 + c * .6, l, 6, STABTON, { rx: 2, stroke: "#8a4512", "stroke-width": 1.3 }); }), kasten(-6, -18, 12, 36, "#7a4b2a", { rx: 2 }));
/* Professor bückt sich nach vorn. beuge in Grad. Die Beine stehen gerade, der Kopf schaut geradeaus */
const gebueckt = ({ beuge = 70, nick = 0, schritt = 0, ...p }) => professor({ ...p, dreh: -beuge, um: [0, -46], mehr: { bein1: [beuge + 12 - 26 * schritt, beuge - 10 - 12 * schritt, beuge], bein2: [beuge - 12 + 26 * schritt, beuge - 2 + 12 * schritt, beuge], hals: `rotate(${beuge - 14 - nick} 0 -92)`, ...(p.mehr || {}) } });
const hecke = (x, y, b, h) => { let d = `M${x} ${y}V${y - h}`; const n = Math.max(2, Math.round(b / 22)), k = b / n; for (let i = 0; i < n; i++) d += `q${k / 2} ${-20} ${k} 0`; return gruppe({}, flaeche(d + `V${y}Z`, "#3d8b4c", { stroke: "#235c30", "stroke-width": 2.5 }), ...Array.from({ length: Math.round(b * h / 420) }, (_, i) => zug(`M${x + 8 + (i * 37) % (b - 16)} ${y - 8 - (i * 53) % (h - 12)}q5-6 10 0`, "#2c6e3a", 2))); };
/* Nachbar mit Schnurrbart und Morgenmantel */
function nachbar({ x, y, gr, blick = [0, 0], spiegel = false, tasse = false, ...o }) {
  const m = gr / 102; return gruppe({}, kind({ x, y, gr, nr: 3, blick, spiegel, mund: "ernst", ...o }), gruppe({ transform: `translate(${x} ${y}) scale(${m})` }, flaeche("M-14-40L-17-15H17L14-40Z", HEMD[3], { stroke: RAND, "stroke-width": 1.6 }), zug("M0-68V-15M-14-42H14", "#7a2c6b", 2), flaeche("M-9-74Q-6-79 0-77Q6-79 9-74Q4-73 0-75Q-4-73-9-74Z", "#4a3020"), ...(tasse ? [tassenbild(-26, -42, .5)] : [])));
}
const tassenbild = (x, y, m = 1) => gruppe({ transform: `translate(${x} ${y}) scale(${m})` }, zug("M12-16q12 0 10 8q-2 6-12 4", RAND, 7.5), zug("M12-16q12 0 10 8q-2 6-12 4", "#fff", 4), flaeche("M-13-22H13L10 0H-10Z", "#fff", { stroke: RAND, "stroke-width": 2 }), el("ellipse", { cx: 0, cy: -22, rx: 13, ry: 3.6, fill: "#5b3517", stroke: RAND, "stroke-width": 1.6 }), zug("M-4-30q-4-5 0-10M5-30q-4-5 0-10", "#9a9a9a", 2));
const brotbild = (x, y, m = 1) => gruppe({ transform: `translate(${x} ${y}) scale(${m})` }, el("ellipse", { cx: 0, cy: -1, rx: 28, ry: 5, fill: "#fff", stroke: RAND, "stroke-width": 1.8 }), flaeche("M-20-3Q-26-18-12-20H12Q26-18 20-3Z", "#c98a3e", { stroke: "#7a4b1a", "stroke-width": 2 }), zug("M-9-17l5 8M1-17l5 8", "#7a4b1a", 2));
  function denkblase({ x, y, b, h, kopf, op = 1 }, ...t) { const g = gruppe({ opacity: op }); gedankenblase(e => g.append(gruppe({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...t); return g; }
  const mix = (a, b, u) => a + (b - a) * u, blass = (op, ...t) => gruppe({ opacity: op }, ...t), schub = (x, ...t) => gruppe({ transform: `translate(${x.toFixed(1)} 0)` }, ...t);
  const boden = (y, himmel = "#dff1fb", gras = "#a5d089") => gruppe({}, kasten(0, 0, 390, 300, himmel), kasten(0, y, 390, 300 - y, gras)), wiese = (y = 238) => gruppe({}, boden(y), wolkchen(300, 34, .7));
  function buehne(svg) { svg.setAttribute("viewBox", "0 0 720 552"); const g = gruppe({ transform: `scale(${720 / 390})` }); svg.replaceChildren(g); return e => (g.append(e), e); }
  const ST = 118, SY = 208, welle = t => .75 + .35 * Math.sin(t / 170);
  /* Er steckt Stange an Stange. J: seine Hand im Bild, takt: Zeit je Stange, n: so viele kommen dazu, ab: so viele stecken schon */
  function stecken(svg, t, { takt, n, J: [J0, J1], ab, gesicht = "konzentriert", hinten = () => [], vorn = () => [] }) {
    const add = buehne(svg), k = Math.min(Math.floor(t / takt), n - 1), q = Math.min(t / takt - k, 1), rein = weich(q, 0, .4), geht = weich(q, .45, .55), welt = (k + geht) * ST, J = mix(J0, J1, (k + geht) / n), cam = J - welt, vor = ab < 3 ? ab : 4; add(wiese());
    add(schub(cam, ...hinten(t), stangen(-vor * ST, SY, ST, vor + k))); if (rein > 0) add(blass(Math.min(1, rein * 3), stangen(cam + k * ST + 46 * (1 - rein), SY, ST, 1)));
    add(gebueckt({ x: J - 28, y: 250, gr: 150, spiegel: true, gesicht, greift: [J + 4 + 20 * (1 - rein) * (q < .4), SY], schritt: q > .45 && q < 1 ? Math.sin((q - .45) / .55 * 2 * Math.PI) : 0 })); add(schub(cam, ...vorn(t))); if (ab >= 3) add(anzeige(346, 28, ab + k + (rein > .9), 1.1));
  }
  const tisch = () => gruppe({}, zug("M222 226V246M318 226V246", "#5b3517", 6), kasten(212, 219, 116, 8, "#a56c39", { rx: 2, stroke: "#5b3517", "stroke-width": 2 }));
  return {
    frage(svg, t) { // Beim kleinen Tuch hält eine Stange die untere Seite glatt. Wie viele braucht die Leinwand?
      const add = buehne(svg), op = weich(t, 1350, 250), hell = t > 250 && t < 1350 ? Math.sin((t - 250) / 1100 * Math.PI) ** .6 : 0; add(boden(218)); add(leinwand({ x: 206, y: 24, s: 170, bis: 226, text: "50 m²", tg: 32, welle: welle(t) })); add(leinwand({ x: 22, y: 180, s: 34, glatt: 1, bis: 226, w: 4 }));
      if (hell) add(blass(hell, kasten(14, 205, 50, 20, "#ffe45c", { rx: 9 }), striche("#e0a800", 3.5, "M10 204l-6-6", "M68 204l6-6", "M10 228l-6 6", "M68 228l6 6", "M39 231v8"))); add(stangen(22, 215, 34, 1, 6 + 2 * hell)); add(schrift2(40, 160, "2 m²", 19));
      add(professor({ x: 138, y: 246, gr: 128, spiegel: true, gesicht: "augenhoch" })); if (op) add(denkblase({ x: 6, y: 6, b: 176, h: 100, kopf: [132, 132], op }, leinwand({ x: 104, y: 18, s: 54, w: 3 }), stangen(28, 80, 10.8, 1, 5), pfeil("M46 80H78", [84, 80], 0, D, 4), zug("M104 82H158", LILA, 4, { "stroke-dasharray": "2 7" }), schrift2(131, 97, "?", 25, LILA)));
    },
    teilen(svg, t) { // Er teilt die Flächen
      const add = buehne(svg), op = weich(t, 700, 250), a = weich(t, 1000, 350); add(wiese(228)); add(tafel(14, 20, 200, 92, 122)); add(schrift2(82, 67, "50 : 2 =", 33, "#fff")); add(blass(op, schrift2(171, 67, "25", 33, "#fff"))); add(professor({ x: 292, y: 246, gr: 180, gesicht: a ? "stolz" : "freundlich", ...(a > .3 ? { greift: [270, 168], greift2: [318, 168] } : {}) })); if (a > .3) add(gruppe({ transform: `translate(0 ${(1 - a) * 60})` }, buendel(296, 162, 144, 25, -14)));
    },
    leinwandlang: (svg, t) => stecken(svg, t, { takt: 1000, n: 2, J: [170, 236], ab: 1, hinten: t => [leinwand({ x: -ST, y: -390, s: 590, bis: 246, w: 9, welle: welle(t) })] }),
    durchHecke: (svg, t) => stecken(svg, t, { takt: 800, n: 2, J: [118, 268], ab: 10, hinten: () => [hecke(56, 244, 132, 150)], vorn: t => [hecke(92, 246, 82, 92), ...(t > 350 && t < 1350 ? [0, 1, 2, 3, 4].map(i => { const u = ((t - 350) / 600 + i * .21) % 1; return el("ellipse", { cx: 110 + i * 14 + (i - 2) * 26 * u, cy: 128 - 60 * u + 70 * u * u, rx: 6, ry: 3, fill: "#2c6e3a", transform: `rotate(${i * 50 + 200 * u} ${110 + i * 14 + (i - 2) * 26 * u} ${128 - 60 * u + 70 * u * u})` }); }) : [])] }),
    unterHund: (svg, t) => stecken(svg, t, { takt: 600, n: 3, J: [70, 290], ab: 18, hinten: () => [hecke(-150, 240, 84, 140)], vorn: t => [hund({ x: 196, y: 246, m: 1.62, blick: [mix(-.9, .9, weich(t, 700, 700)), .6], mund: "ernst" })] }),
    klick(svg, t) { // Zwischen Kaffee und Brot hindurch
      const add = buehne(svg), g = weich(t, 0, 550), J = mix(96, 186, g), rein = weich(t, 600, 550), da = t > 1130, w = da && t < 1500 ? Math.sin(t / 22) * 3 * (1 - (t - 1130) / 370) : 0; add(wiese()); add(kasten(0, 232, 390, 70, "#cbbfae", { stroke: "#8c8577", "stroke-width": 2 })); add(nachbar({ x: 352, y: 246, gr: 138, blick: [-1, .8] })); add(tisch()); add(gruppe({ transform: `rotate(${w} 238 219)` }, tassenbild(238, 219, 1.05))); add(stangen(-150, SY, ST, 3)); if (t > 600) add(stangen(204 - ST * (1 - rein), SY, ST, 1)); add(brotbild(288, 226, 1.05));
      add(gebueckt({ x: J - 80, y: 250, gr: 150, spiegel: true, gesicht: da ? "selig" : "konzentriert", greift: [J - (t > 600 && !da ? 24 * (1 - rein) : 0), SY], schritt: t < 550 ? Math.sin(t / 550 * 2 * Math.PI) : 0 })); if (da && t < 1650) add(striche("#e0a800", 4, "M198 191l-5-12", "M206 188v-13", "M215 191l7-11")); add(anzeige(46, 28, da ? 25 : 24, 1.1));
    },
    gutenMorgen(svg, t) { // Die Tasse steht auf der Stange. Der Nachbar nimmt sie und trinkt
      const add = buehne(svg), h = weich(t, 550, 600) * (1 - weich(t, 2250, 450)), schluck = h === 1 ? 14 + 5 * Math.sin((t - 1150) / 130) : 14 * h, nick = 9 * (weich(t, 1650, 160) - weich(t, 1810, 160) + weich(t, 1990, 140) - weich(t, 2130, 140)), hand = [mix(-24, -4, h), mix(-39, -65, h)], m = 262 / 102;
      add(wiese(246)); add(stangen(-60, 210, 210, 1, 15)); add(nachbar({ x: 318, y: 296, gr: 262, blick: [-1, .35], arm: "-11-60" })); add(stangen(150, 210, 210, 1, 15)); add(kasten(142.5, 199, 15, 22, "#8a4512", { rx: 2 }));
      add(gruppe({ transform: `translate(318 296) scale(${m})` }, zug(`M-11-60L${mix(-28, -27, h)} ${mix(-54, -51, h)}L${hand[0]} ${hand[1]}`, "#f2c6a0", 7), gruppe({ transform: `rotate(${schluck} ${hand[0]} ${hand[1]})` }, tassenbild(hand[0], hand[1] + 2.4, .62)), h < 1 ? "" : zug(`M${hand[0] - 7} ${hand[1] - 3}h3`, "#f2c6a0", 4)));
      add(gebueckt({ x: 40, y: 300, gr: 250, beuge: 62, nick: -nick, spiegel: true, gesicht: "gutenmorgen", greift: [150, 208] }));
    },
    schluss(svg, t = 9e3) { // Von weit weg, maßstäblich: 10,4 Punkte je Meter. Tuch und Stange schwarz auf hell
      const M = 10.4, G = 192, L = Math.sqrt(50) * M, weg = weich(t, 0, 750), op = weich(t, 800, 250), z = mix(4, 1, weg), add0 = buehne(svg); add0(boden(178, "#eef7fc", "#dcebcf")); const welt = add0(gruppe({ transform: `translate(${mix(195, 362, weg) - 362 * z} ${G * (1 - z)}) scale(${z})` })), add = e => (welt.append(e), e);
      add(kasten(-10, 178, 500, 130, "#dcebcf")); add(blass(.55, wolkchen(200, 40, 1), kasten(286, 100, 94, 78, "#f0d9a8", { stroke: "#8a6a3e", "stroke-width": 2.5 }), flaeche("M276 102L333 58L390 102Z", "#d98a78", { stroke: "#6e2b1c", "stroke-width": 2.5 }), kasten(322, 134, 22, 44, "#a5805f"), hecke(168, G - 4, 22, 24)));
      add(leinwand({ x: 14, y: G - 5 - L, s: L, bis: G - 2, w: 4, rand: D, dick: 3.5 })); add(nachbar({ x: 374, y: G - 3, gr: 21 })); add(professor({ x: 350, y: G - 3, gr: 21, spiegel: true })); add(kasten(12, G - 5, 25 * Math.SQRT2 * M + 2, 10, D, { rx: 2 })); add(kasten(14, G - 2, 25 * Math.SQRT2 * M - 2, 4, STABTON, { rx: 1 }));
      if (op) add(blass(op, zug(`M14 ${G + 17}H${14 + L}`, LILA, 4, { "stroke-dasharray": "2 7" }), zug(`M14 ${G + 11}v12M${14 + L} ${G + 11}v12`, LILA, 4), schrift2(14 + L / 2, G + 37, "?", 34, LILA)));
    }
  };
})();
const KINOTEXT = "Professor Daumen steht vor einer großen quadratischen Leinwand mit 50 Quadratmetern, ihre untere Kante flattert. Ein kleines Tuch mit 2 Quadratmetern hängt glatt an einer Stange. Er rechnet 50 geteilt durch 2 und steckt 25 Stangen hintereinander, durch die Hecke, unter dem Hund des Nachbarn hindurch bis auf dessen Terrasse. Der Nachbar trinkt in Ruhe seinen Kaffee. Die Frage ist noch offen.";
async function szeneKino(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf; blase.hidden = true;
  ziel.innerHTML = `<svg role="img" aria-label="${KINOTEXT}"></svg>`; const svg = ziel.firstChild;
  if (ruhig) { garten.schluss(svg); return fertig(); }
  const lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const v = Math.min(Math.max(t - t0, 0), ms); f(v); v < ms && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  for (const [ms, bild] of [[3500, "frage"], [2100, "teilen"], [2000, "leinwandlang"], [1600, "durchHecke"], [1800, "unterHund"], [1800, "klick"], [2700, "gutenMorgen"], [1600, "schluss"]]) { await lauf(ms, t => garten[bild](svg, t)); if (alt()) return; }
  fertig();
}

/* ---------- Tuch mit Pfosten für die letzte Aufgabe ---------- */
const GRUND = 430;
const gruppe = (add, html, attr = {}) => { const g = add(el("g", attr)); g.innerHTML = html; return g; };
const figur3 = (add, x, y, s, wie, rechts) => gruppe(add, profBild(wie), { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${rechts ? -s : s} ${s})`, "stroke-linecap": "round", "stroke-linejoin": "round" });
const holz = { stroke: "#7a5a3a", "stroke-width": 11 };
/* Tuch mit Pfosten. glatt: 0 = die untere Kante flattert, 1 = sie ist gerade */
function tuch(add, x, oben, s, { glatt = 0, pfosten = true, fall = 0 } = {}) {
  if (pfosten) { for (const X of [x - 9, x + s + 9]) add(linie([X, oben - 8], [X, GRUND], holz)); add(linie([x - 9, oben - 8], [x + s + 9, oben - 8], holz)); }
  if (fall >= 1) return; const o = oben + 290 * fall, u = Math.min(o + s, 460), h = (1 - glatt) * 13, n = 6, k = s / n;
  add(el("path", { d: `M${x} ${o}H${x + s}V${u}` + reihe(n).map(i => `q${-k / 2} ${i % 2 ? h * 2 : -h * 2} ${-k} 0`).join("") + "Z", fill: "#fffdf6", stroke: RAND, "stroke-width": 3 }));
  if (h > 1) for (let i = 1; i < n; i++) add(linie([x + i * k, u - 6], [x + i * k + (i % 2 ? 6 : -6), u - 70 * (1 - fall)], { stroke: "#cfc9bd", "stroke-width": 3 }));
}

/* ---------- 1 Die Leinwand ---------- */
const S1 = $("b-leinwand-1"), G1 = 330, X1 = 212, Y1 = 350, K1 = G1 / 5;
function anlegenBild(k, offen, t = 9e3) {
  const add = neuBild(S1, 470); S1.classList.toggle("offen", offen); quad(add, 60, Y1 - K1, K1, {}); kleinesTuch(add, 60 + K1 / 2); text(add, X1 + G1 / 2, 90, "Leinwand", 34); stangen(add, 60, Y1 + 14, 1, K1); text(add, 60 + K1 / 2, Y1 + 50, "1 Stange", 32, "t-klein");
  quad(add, X1, Y1 - G1, G1, { fl: "50 m²", px: 46 }); stangen(add, X1, Y1 + 14, k, K1); const x = X1 + k * K1;
  if (offen) { const g = add(el("g", { class: "griff" })); g.append(kasten(x - 40, Y1 - 6, 80, 120, { fill: "transparent" }), linie([x, Y1 + 2], [x, Y1 + 50], { stroke: ZZ, "stroke-width": 6 }), el("circle", { cx: x, cy: Y1 + 74, r: 25, fill: ZZ }), el("path", { d: `M${x - 5} ${Y1 + 65}l-9 9l9 9M${x + 5} ${Y1 + 65}l9 9l-9 9`, fill: "none", stroke: "var(--papier)", "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round" })); }
  else { const e = text(add, X1 + G1 / 2, Y1 + 54, "5 Stangen", 38, "t-klein"); nameFliegt(e, t, 300, [X1 + G1 / 2, Y1 - 60], [...S1.querySelectorAll("line")]); }
  name(S1, `Links ein kleines Quadrat mit 2 m², darunter 1 Stange. Rechts ein großes Quadrat mit 50 m². An seiner unteren Seite ${k === 1 ? "liegt 1 Stange" : `liegen ${k} Stangen`}.`);
}
/* Griff im Bild ziehen oder Knöpfe drücken. lage(x): Wert zur Stelle x im Bild */
function ziehen(ziel, s) {
  let v = s.start, zieht = false; const svg = s.svg, { box, aus, sag } = huelle(ziel, s.frage, `<div class="stufen"><button type="button" data-d="-1">${s.knoepfe[0]}</button><button type="button" data-d="1">${s.knoepfe[1]}</button></div><div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen), zu = () => box.classList.contains("geloest");
  const stell = n => { n = kleinst(n, ...s.grenzen); if (n !== v) { v = n; s.bild(v, true); } };
  box.querySelectorAll("[data-d]").forEach(b => { b.onclick = () => zu() || stell(v + +b.dataset.d); });
  svg.onpointerdown = e => { if (zu() || !e.target.closest(".griff")) return; e.preventDefault(); zieht = true; svg.setPointerCapture(e.pointerId); };
  svg.onpointermove = e => { if (!zieht) return; const r = svg.getBoundingClientRect(); stell(Math.round(s.lage((e.clientX - r.left) * 720 / r.width))); }; svg.onpointerup = svg.onpointercancel = () => { zieht = false; };
  box.querySelector(".haupt").onclick = () => { if (zu()) return; const t = s.sagt(v); if (t) return sag(false, t); box.classList.add("geloest"); box.querySelectorAll(".stufen,.fuss-knoepfe").forEach(e => { e.hidden = true; }); svg.onpointerdown = svg.onpointermove = null; sag(true, s.ok); s.fertig(aus, stufe()); };
  s.bild(v, true);
}
folge($("a-leinwand-1"), [{ frage: "Leg Stangen an die untere Seite der Leinwand, bis sie genau passen. Zieh dazu am lila Griff oder nimm die Knöpfe.", bau: ziehen, svg: S1, start: 1, grenzen: [1, 7], knoepfe: ["− 1 Stange", "+ 1 Stange"], lage: x => (x - X1) / K1, bild: anlegenBild,
  sagt: k => k < 5 ? "Rechts fehlt noch ein Stück. Die Leinwand ist breiter." : k > 5 ? "Die Stangen stehen rechts über. Das sind zu viele." : "", ok: "5 Stangen passen genau. Der Professor hatte 25. Was er mit 50 : 2 = 25 wirklich ausgerechnet hat, siehst du auf der nächsten Seite.", hilfen: ["Schau auf die rechte untere Ecke der Leinwand. Dort muss die letzte Stange enden.", "Es sind 5 Stangen."] }], { zeig: i => i && spiel(S1, 1900, t => anlegenBild(5, false, t)) });

beimZeigen["leinwand-1"] = einmal(filmBuehne($("leinwand-1"), szeneFilm("wurzeln-rechnen-1", KINOTEXT)));

const S2 = $("b-leinwand-2");
function fuellen(i, t = 9e3) {
  const add = neuBild(S2, 440), voll = i ? Math.floor(kleinst((t - 300) / 90, 0, 25)) : 0; quad(add, 60, 350 - 66, 66, { voll: 1 }); kleinesTuch(add, 93);
  quad(add, 212, 20, 330, { n: i ? 5 : 1, voll, fl: i ? "" : "50 m²", px: 46 }); if (!i) text(add, 377, 90, "Leinwand", 34); if (i > 1) stangen(add, 212, 364, 5, 66);
  text(add, 377, 402, i > 1 ? "5 in jeder Reihe" : voll === 25 ? "25 Tücher" : i ? "" : "50 : 2 = 25", 38, i > 1 ? "t-klein" : ""); name(S2, i ? "Das große Quadrat ist mit 25 kleinen Quadraten gefüllt, 5 Reihen mit je 5." : "Ein kleines Quadrat mit 2 m² und ein großes mit 50 m².");
}
folge($("a-leinwand-2"), [
  { frage: "50 : 2 = 25. Was zählt diese 25?", antworten: [["Wie viele kleine Tücher die Leinwand ganz bedecken", true, "50 m² und 2 m² sind Flächen. Also zählt die 25, wie viele kleine Tücher in die ganze Leinwand passen."], ["Wie viele Stangen an die untere Seite passen", false, "Beim Anlegen passten viel weniger. Der Professor hat 50 m² durch 2 m² geteilt. Das sind Flächen, keine Längen."], ["Wie viele Meter die untere Seite lang ist", false, "Dann wäre die Leinwand 25 · 25 = 625 m² groß. Sie hat aber nur 50 m²."]] },
  { frage: "25 kleine Tücher bilden das große Quadrat. Wie viele liegen in jeder Reihe?", einheit: "Tücher", wert: 5, ok: "√25 = 5, denn 5 · 5 = 25. In der untersten Reihe liegen 5 Tücher, und jedes ist so breit wie eine Stange. Darum passen genau 5 Stangen. Die Fläche ist 25-mal so groß, die Seite aber nur 5-mal so lang.", fehler: [[25, "25 sind es im ganzen Quadrat. Gefragt ist nur eine Reihe."], [6.25, "Du hast durch 4 geteilt. Gesucht ist die Zahl, die mal sich selbst 25 ergibt."], [12.5, "Du hast halbiert. Gesucht ist die Zahl, die mal sich selbst 25 ergibt."]], sonst: "Es gibt gleich viele Reihen wie Tücher in einer Reihe. Zusammen sind es 25.", hilfen: ["Gesucht ist die Zahl, die mal sich selbst 25 ergibt.", "5 · 5 = 25."] }],
  { zeig: i => i === 1 ? spiel(S2, 2700, t => fuellen(1, t)) : i ? (still(S2), fuellen(2)) : fuellen(0) });

const S3 = $("b-leinwand-3");
function wurzelBild(i, t = 9e3) {
  const add = neuBild(S3, 446), x = 230; quad(add, 70, 284, 66, {}); kleinesTuch(add, 103); text(add, x + 165, 90, "Leinwand", 34); mass(add, 70, 136, 370, i ? "√2 m" : "? m");
  quad(add, x, 20, 330, { fl: "50 m²", px: 46 }); if (i > 1) stangen(add, x, 362, 5, 66, { da: 5 * weich(t, 300, 1500) }); else if (i) mass(add, x, x + 330, 370, "√50 m"); if (i > 1) text(add, x + 165, 412, "√50 = 5 · √2", 40, "t-klein");
  name(S3, `Kleines Quadrat mit 2 m², Seite ${i ? "Wurzel 2 Meter" : "gesucht"}. Großes Quadrat mit 50 m², Seite Wurzel 50 Meter.`);
}
folge($("a-leinwand-3"), [
  { frage: "Das kleine Tuch ist ein Quadrat mit 2 m². Wie lang ist eine Seite ganz genau?", antworten: [["1 m", false, "1 · 1 = 1. Das Tuch wäre nur 1 m² groß."], ["√2 m", true, "√2 ist die positive Zahl, die mal sich selbst 2 ergibt. So lang ist auch jede Stange."], ["0,5 m", false, "0,5 · 0,5 = 0,25. Durch 4 teilt man, wenn man den Weg außen herum kennt. Hier kennst du die Fläche."], ["4 m", false, "4 · 4 = 16. So groß ist das Tuch nicht."]] },
  { frage: "Eine Seite der Leinwand ist √50 m lang. Genau 5 Stangen passen daran, jede √2 m lang. Welche Gleichung sagt das?", antworten: [["√50 = 5 + √2", false, "Das wäre eine Stange und dazu 5 m. Es sind aber 5 Stangen."], ["√50 = 25 · √2", false, "Das wären 25 Stangen. An die Seite passen aber nur 5."], ["√50 = 5 · √2", true, "5 Stangen, jede √2 m lang. Den Malpunkt lässt man meist weg und schreibt 5√2, so wie 5x statt 5 · x."]] },
  { frage: "Prüf es nach: Tipp 5 · √2 in den Taschenrechner. Runde auf zwei Stellen nach dem Komma.", wert: 7.07, tol: .002, ok: "Auch √50 ≈ 7,07. 5√2 und √50 sind dieselbe Zahl, nur anders geschrieben.", fehler: [[3.16, "Das ist √10. Tipp zuerst 5, dann mal, dann √2."], [6.41, "Du hast 5 + √2 gerechnet. Es heißt 5 mal √2."], [35.36, "Du hast mit 25 gerechnet. Es sind 5 Stangen."], [7.1, "Fast. Gib zwei Stellen nach dem Komma an."], [7, "Fast. Gib zwei Stellen nach dem Komma an."]], sonst: "Tipp der Reihe nach: 5, mal, √, 2. Dann runde.", hilfen: ["√2 = 1,41421…", "5 · 1,41421… = 7,07106…", "Gerundet: 7,07."] }],
  { zeig: i => i === 2 ? spiel(S3, 2100, t => wurzelBild(2, t)) : i < 2 ? (still(S3), wurzelBild(i)) : 0 });

/* ---------- 2 Mal und geteilt ---------- */
const S4 = $("b-mal-1"), malBild = i => zeilen(S4, [[`√4 · √9 = ${i ? 6 : "?"}`], [`√(4 · 9) = ${i > 1 ? 6 : i ? "?" : "…"}`, i ? "" : "t-leer"]]);
folge($("a-mal-1"), [
  { frage: "Weg 1: Zieh zuerst beide Wurzeln. Nimm dann die Ergebnisse mal. Wie viel ist √4 · √9?", wert: 6, ok: "√4 = 2 und √9 = 3. Und 2 · 3 = 6.", fehler: [[36, "Du hast 4 · 9 gerechnet. Zieh zuerst aus jeder Zahl die Wurzel."], [5, "Du hast 2 + 3 gerechnet. Zwischen den Wurzeln steht aber ein Malpunkt."], [9, "Du hast halbiert: 2 · 4,5. √9 ist aber 3, denn 3 · 3 = 9."], [13, "Du hast 4 + 9 gerechnet. Zieh zuerst die Wurzeln."]], sonst: "Wie viel ist √4? Wie viel ist √9? Nimm beides mal.", hilfen: ["√4 = 2, denn 2 · 2 = 4.", "√9 = 3, denn 3 · 3 = 9.", "2 · 3 = 6."] },
  { frage: "Weg 2: Nimm zuerst die Zahlen unter den Wurzeln mal. Zieh dann nur eine Wurzel. Wie viel ist √(4 · 9)?", wert: 6, ok: "4 · 9 = 36 und √36 = 6. Beide Wege ergeben 6. Warum das kein Zufall ist, siehst du auf der nächsten Seite.", fehler: [[36, "36 steht unter der Wurzel. Zieh jetzt noch die Wurzel."], [18, "Du hast 36 halbiert. Gesucht ist die Zahl, die mal sich selbst 36 ergibt."], [3.61, "Du hast 4 + 9 gerechnet. Unter der Wurzel steht 4 · 9."]], sonst: "Rechne zuerst 4 · 9. Zieh dann die Wurzel.", hilfen: ["4 · 9 = 36.", "√36 = 6."] }], { zeig: malBild });

const S5 = $("b-mal-2");
/* Vier Karten: √3 √5 √3 √5. Die mittleren tauschen, dann wird aus jedem Paar eine Zahl. */
function kartenBild(i, t = 9e3) {
  if (i > 2) return zeilen(S5, [["√2 · √18"], ["= √(2 · 18)"], ["= √36 = 6"]]); if (i === 2) { zeilen(S5, [["√3 · √5 = √15", "t-gross", 54], [`√2 · √18 = ?`]]); return; }
  const add = neuBild(S5, i ? 270 : 190), u = i ? weich(t, 400, 900) : 0, p = [70, 226, 398, 554], karte = (x, y, s, f) => { add(kasten(x, y, 96, 84, { rx: 12, fill: f, "fill-opacity": .16, stroke: f, "stroke-width": 4 })); text(add, x + 48, y + 43, s, 44, f === KL ? "t-klein" : "t-gross"); };
  karte(p[0], 50, "√3", KL); karte(p[1] + (p[2] - p[1]) * u, 50 - 44 * Math.sin(Math.PI * u), "√5", GR); karte(p[2] + (p[1] - p[2]) * u, 50 + 44 * Math.sin(Math.PI * u), "√3", KL); karte(p[3], 50, "√5", GR);
  [196, 360, 524].forEach(x => text(add, x, 92, "·", 50)); if (!i) { text(add, 196, 162, "einmal", 32); text(add, 524, 162, "und noch einmal", 32); }
  if (i && t > 1500) { const v = weich(t, 1500, 400); [[196, "3", "t-klein", 70, 322], [524, "?", "t-z", 398, 650]].forEach(([x, s, k, a, b]) => { add(el("path", { d: `M${a} 146v14H${b}v-14M${x} 160v14`, fill: "none", stroke: LEISE, "stroke-width": 4, opacity: v })); text(add, x, 212, s, 50, k).setAttribute("opacity", v); }); text(add, 360, 212, "·", 50); }
  name(S5, i ? "Vier Karten, sortiert: Wurzel 3 mal Wurzel 3, mal Wurzel 5 mal Wurzel 5." : "Vier Karten: Wurzel 3 mal Wurzel 5, mal Wurzel 3 mal Wurzel 5.");
}
folge($("a-mal-2"), [
  { frage: "Beim Malnehmen darfst du die Reihenfolge tauschen. Wir legen die beiden √3 zusammen. Wie viel ist √3 · √3?", wert: 3, ok: "√3 · √3 = 3. Genau so ist die Wurzel gemacht.", fehler: [[9, "3 · 3 wäre 9. Hier steht aber √3 · √3. √3 ist die Zahl, die mal sich selbst 3 ergibt."], [6, "Du hast 3 + 3 gerechnet. √3 ist die Zahl, die mal sich selbst 3 ergibt."], [1.73, "Das ist √3 allein. Nimm es noch mal sich selbst."]], sonst: "√3 ist die Zahl, die mal sich selbst 3 ergibt.", hilfen: ["√3 ist die positive Zahl, die mal sich selbst 3 ergibt.", "Also √3 · √3 = 3."] },
  { frage: "Genauso ist √5 · √5 = 5. Wie viel ergeben alle vier Karten zusammen?", wert: 15, ok: "3 · 5 = 15. √3 · √5 ergibt also mal sich selbst 15. Genau diese Zahl heißt √15. Darum ist √3 · √5 = √15.", fehler: [[8, "Du hast 3 + 5 gerechnet. Zwischen den Karten steht aber mal."], [225, "Du hast 15 noch einmal mal sich selbst genommen. Alle vier Karten sind schon dabei."], [3.87, "Das ist √15, also nur zwei Karten. Gefragt sind alle vier."]], sonst: "Links ergeben die Karten 3, rechts 5. Dazwischen steht mal.", hilfen: ["Links: √3 · √3 = 3. Rechts: √5 · √5 = 5.", "3 · 5 = 15."] },
  { frage: "Jetzt mit der Regel: Wie viel ist √2 · √18?", wert: 6, ok: "√2 · √18 = √(2 · 18) = √36 = 6. Einzeln gehen beide Wurzeln nicht auf, zusammen schon.", fehler: [[36, "36 steht noch unter der Wurzel. Wie viel ist √36?"], [18, "Du hast 36 halbiert. Welche Zahl mal sich selbst ergibt 36?"], [4.47, "Du hast 2 + 18 gerechnet. Zwischen den Wurzeln steht mal."], [20, "Du hast 2 + 18 gerechnet. Nimm die Zahlen mal und zieh dann die Wurzel."]], sonst: "Nimm die Zahlen unter den Wurzeln mal. Zieh dann die Wurzel.", hilfen: ["√2 · √18 = √(2 · 18).", "2 · 18 = 36.", "√36 = 6."] }],
  { zeig: i => { $("regel-mal").hidden = i < 2; if (i === 1) spiel(S5, 2200, t => kartenBild(1, t)); else { still(S5); kartenBild(i); } } });

const S6 = $("b-geteilt"), geteiltBild = i => i > 1 ? zeilen(S6, [[`√50 : √2 = ${i > 2 ? "√25 = 5" : "?"}`]]) : zeilen(S6, [[`√36 : √4 = ${i ? 3 : "?"}`], [`√(36 : 4) = ${i ? "?" : "…"}`, i ? "" : "t-leer"]]);
folge($("a-geteilt"), [
  { frage: "Weg 1: Zieh zuerst beide Wurzeln, teile dann. Wie viel ist √36 : √4?", wert: 3, ok: "√36 = 6 und √4 = 2. Und 6 : 2 = 3.", fehler: [[9, "Du hast 36 : 4 gerechnet. Zieh zuerst aus jeder Zahl die Wurzel."], [12, "Du hast 6 · 2 gerechnet. Hier wird geteilt."], [4, "Du hast 6 − 2 gerechnet. Hier wird geteilt."]], sonst: "Wie viel ist √36? Wie viel ist √4? Teile dann.", hilfen: ["√36 = 6 und √4 = 2.", "6 : 2 = 3."] },
  { frage: "Weg 2: Teile zuerst unter der Wurzel. Wie viel ist √(36 : 4)?", wert: 3, ok: "36 : 4 = 9 und √9 = 3. Wieder ergeben beide Wege dasselbe. Teilen ist ja nur Malnehmen rückwärts: √9 · √4 = √36, also √36 : √4 = √9.", fehler: [[9, "9 steht unter der Wurzel. Zieh jetzt noch die Wurzel."], [4.5, "Du hast 9 halbiert. Welche Zahl mal sich selbst ergibt 9?"]], sonst: "Rechne zuerst 36 : 4. Zieh dann die Wurzel.", hilfen: ["36 : 4 = 9.", "√9 = 3."] },
  { frage: "Zurück zur Leinwand: Ihre Seite ist √50 m lang, eine Stange √2 m. Wie oft passt die Stange an die Seite? Rechne √50 : √2.", einheit: "mal", wert: 5, ok: "√50 : √2 = √(50 : 2) = √25 = 5. Der Professor hatte 50 : 2 = 25 gerechnet. Ihm fehlte nur noch die Wurzel.", fehler: [[25, "So weit kam der Professor auch. 25 steht aber noch unter der Wurzel."], [12.5, "Du hast 25 halbiert. Welche Zahl mal sich selbst ergibt 25?"], [6.93, "Das ist √48. Teile 50 durch 2, nicht minus."]], sonst: "Teile unter der Wurzel. Zieh dann die Wurzel.", hilfen: ["√50 : √2 = √(50 : 2).", "50 : 2 = 25.", "√25 = 5."] }],
  { zeig: i => { $("regel-geteilt").hidden = i < 2; geteiltBild(i); } });

/* ---------- 3 Vereinfachen ---------- */
/* Quadrat, das in n mal n gleiche Quadrate zerfällt. klein: Fläche von einem, unten: Text an der Seite */
function netz(svg, { A, n = 1, klein = "", unten = "", rechts = [], t = 9e3, g = 280, x = rechts.length ? 40 : 220, st = 0, px = null, da = null }) {
  const add = neuBild(svg, g + 102), u = weich(t, 300, 600), k = g / n; quad(add, x, 14, g, { n, u, fl: n === 1 ? A : "", px: 44 });
  if (n > 1 && klein) { text(add, x + k / 2, 14 + g - k / 2, klein, px ?? Math.min(44, k / 2.6), /\?/.test(klein) ? "t-z" : "t-gross"); }
  if (st) stangen(add, x, 28 + g, n, k, { da: da ?? n * weich(t, 800, 1000) }); else add(kasten(x, 21 + g, g, 14, { rx: 5, fill: KL })); text(add, x + g / 2, g + 72, unten, 38, /\?/.test(unten) ? "t-z" : "t-klein");
  rechts.forEach(([s, kl = "", p = 38], i) => text(add, 520, 56 + i * 58, s, p, kl || (/\?/.test(s) ? "t-z" : ""))); name(svg, `Ein Quadrat mit ${A}${n > 1 ? `, geteilt in ${n * n} gleiche Quadrate${klein ? " mit je " + klein : ""}` : ""}. Seite: ${unten}. ${rechts.map(r => r[0]).join(", ")}`); return add;
}
const S7 = $("b-ziehen-1");
folge($("a-ziehen-1"), [
  { frage: "Das Quadrat ist in 4 gleiche kleine Quadrate geteilt. Wie groß ist eins davon?", einheit: "m²", wert: 3, ok: "12 : 4 = 3. Eine Seite vom kleinen Quadrat ist also √3 m lang.", fehler: [[6, "Du hast durch 2 geteilt. Es sind aber 4 kleine Quadrate."], [48, "Du hast mal 4 genommen. Die kleinen Quadrate sind Teile vom großen."], [4, "4 ist die Zahl der Quadrate. Gefragt ist, wie groß eins davon ist."]], sonst: "Verteile 12 m² auf 4 gleiche Quadrate.", hilfen: ["Alle 4 zusammen sind 12 m² groß.", "12 : 4 = 3."] },
  { frage: "Jede kleine Seite ist √3 m lang. Wie viele kleine Seiten sind zusammen so lang wie die große? √12 = ? · √3", wert: 2, ok: "√12 = 2 · √3, kurz 2√3. In Zahlen: √12 = √(4 · 3) = √4 · √3 = 2√3. Du hast die Wurzel „teilweise gezogen“: Die 4 ist draußen als 2, die 3 bleibt unter der Wurzel.", fehler: [[4, "4 kleine Quadrate sind es in der ganzen Fläche. Wie viele liegen an der unteren Seite?"], [3, "3 m² ist die Fläche von einem kleinen Quadrat. Zähl die kleinen Seiten unten."], [6, "Zähl die kleinen Seiten an der unteren Kante."]], sonst: "Zähl unten: Wie viele kleine Quadrate stehen nebeneinander?", hilfen: ["Unten stehen kleine Quadrate nebeneinander. Zähl sie.", "Es sind 2. Und √4 = 2."] }],
  { zeig: i => i > 1 ? spiel(S7, 2000, t => netz(S7, { A: "12 m²", n: 2, klein: "3 m²", st: 1, unten: "√12 = 2 · √3", t: t + 700 })) : netz(S7, { A: "12 m²", n: 2, klein: i ? "3 m²" : "? m²", unten: i ? "√12 = ? · √3" : "√12 m", rechts: [["Fläche"], ["zusammen:"], ["12 m²", "t-gross", 44]] }) });

{ const add = netz($("b-heft-1"), { A: "75 m²", n: 5, unten: "√75 = 5 · √3", st: 1, rechts: [["jedes Kästchen", "", 34], ["3 m²", "t-gross", 40], ["zusammen", "", 34], ["75 m²", "t-gross", 40]] }); reihe(25).forEach(i => text(add, 40 + (i % 5 + .5) * 56, 14 + (Math.floor(i / 5) + .5) * 56, "3", 30, "t-gross")); }
$("heft-1-text").innerHTML = heftSchritte([["Such eine Quadratzahl, durch die du 75 ohne Rest teilen kannst. 4, 9 und 16 gehen nicht. 25 geht: 75 : 25 = 3.", "75 = 25 · 3"], ["Schreib das unter die Wurzel.", "√75 = √(25 · 3)"], ["Mach zwei Wurzeln daraus.", "= √25 · √3"], ["Zieh die Wurzel aus 25. Die 3 bleibt unter der Wurzel.", "= 5 · √3"], ["Lass den Malpunkt weg. 5√3 heißt 5 · √3.", "= 5√3"]]);

const S8 = $("b-groesste"), NX = n => 60 + (n - 1) * 86;
function teilBild(n, offen, t = 9e3) {
  const A = 72 / (n * n), ganz = Number.isInteger(A), g = 270, x = 40, add = neuBild(S8, offen ? 490 : 420); S8.classList.toggle("offen", offen); quad(add, x, 14, g, { n, fl: n === 1 ? "72" : "", px: 44, voll: 0 });
  text(add, 516, 40, "Anzahl kleine Quadrate:", 30); text(add, 516, 88, `${n} · ${n} = ${n * n}`, 38); text(add, 516, 156, "Fläche von einem:", 30); text(add, 516, 204, `72 : ${n * n} ${Number.isInteger(A * 1000) ? "=" : "≈"} ${zahl(A)}`, 38, ganz ? "t-gross" : ""); text(add, 516, 256, ganz ? "ganze Zahl" : "keine ganze Zahl", 32, ganz ? "t-gross" : "t-leer");
  if (offen) { text(add, 360, 462, "so viele liegen in jeder Reihe", 32); add(linie([NX(1), 356], [NX(8), 356], { stroke: LEISE, "stroke-width": 6 })); reihe(8).forEach(i => { add(linie([NX(i + 1), 346], [NX(i + 1), 366], { stroke: LEISE, "stroke-width": 5 })); text(add, NX(i + 1), 414, i + 1, 34); }); const X = NX(n), h = add(el("g", { class: "griff" })); h.append(kasten(X - 44, 310, 88, 92, { fill: "transparent" }), el("circle", { cx: X, cy: 356, r: 26, fill: ZZ }), el("path", { d: `M${X - 5} 347l-9 9l9 9M${X + 5} 347l9 9l-9 9`, fill: "none", stroke: "var(--papier)", "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round" })); }
  else { stangen(add, x, 300, n, g / n, { da: n * weich(t, 300, 1300) }); text(add, 360, 372, offen === null ? "√72 = 6 · √2" : "√72 = ? · √2", 46, offen === null ? "t-klein" : "t-z"); }
  name(S8, `Ein Quadrat mit der Fläche 72, geteilt in ${n * n} gleiche Quadrate. Jedes hat ${ganz ? "" : "etwa "}${zahl(A)}.`);
}
folge($("a-groesste"), [
  { frage: "Zieh am lila Griff. Teile das große Quadrat in möglichst viele kleine Quadrate. Die Fläche von einem kleinen Quadrat muss dabei eine ganze Zahl sein.", bau: ziehen, svg: S8, start: 1, grenzen: [1, 8], knoepfe: ["weniger teilen", "mehr teilen"], lage: x => (x - 60) / 86 + 1, bild: teilBild,
    sagt: n => n === 6 ? "" : n === 1 ? "Noch ist nichts geteilt. Zieh den Griff nach rechts." : 72 % (n * n) ? `72 : ${n * n} ergibt keine ganze Zahl. Such weiter.` : `72 : ${n * n} = ${72 / n / n} ist eine ganze Zahl. Es geht aber mit noch mehr kleinen Quadraten. Such weiter.`, ok: "72 : 36 = 2. 36 ist die größte Quadratzahl, durch die du 72 ohne Rest teilen kannst.", hilfen: ["Probier der Reihe nach alle Stellen durch. Achte darauf, wann rechts „ganze Zahl“ steht.", "Das geht bei 1, 2, 3 und 6. Bei 6 sind es die meisten kleinen Quadrate: 6 · 6 = 36."] },
  { frage: "72 = 36 · 2. Welche Zahl gehört vor die Wurzel? √72 = ? · √2", wert: 6, ok: "√72 = √36 · √2 = 6√2.", fehler: [[36, "36 steht unter der Wurzel. Draußen steht die Wurzel daraus: √36."], [18, "Du hast 36 halbiert. Welche Zahl mal sich selbst ergibt 36?"], [2, "Die 2 bleibt unter der Wurzel. Was wird aus √36?"]], sonst: "√72 = √36 · √2. Wie viel ist √36?", hilfen: ["√72 = √36 · √2.", "√36 = 6."] }],
  { zeig: i => i === 1 ? teilBild(6, false) : i && spiel(S8, 1800, t => teilBild(6, null, t)) });

const S9 = $("b-zwei"), zweiBild = i => zeilen(S9, [["√108 = 2 · √27"], ...(i ? [[`√27 = ${i > 1 ? 3 : "?"} · √3`]] : []), ...(i > 1 ? [[`√108 = ${i > 2 ? "2 · 3 · √3 = 6√3" : "2 · 3 · √3 = ?√3"}`]] : [])]);
folge($("a-zwei"), [
  { frage: "In 27 steckt noch eine Quadratzahl. Durch welche Quadratzahl, die größer als 1 ist, kannst du 27 ohne Rest teilen?", wert: 9, ok: "27 = 9 · 3, und 9 ist eine Quadratzahl.", fehler: [[3, "27 kannst du ohne Rest durch 3 teilen. 3 ist aber keine Quadratzahl."], [27, "27 selbst ist keine Quadratzahl."], [4, "27 : 4 geht nicht auf."], [1, "Durch 1 geht immer. Damit wird die Zahl unter der Wurzel nicht kleiner."], [25, "27 : 25 geht nicht auf. Gesucht ist nicht die nächste Quadratzahl, sondern eine, durch die du ohne Rest teilen kannst."]], sonst: "Probier die Quadratzahlen der Reihe nach: 4, 9, 16, 25.", hilfen: ["Quadratzahlen bis 27: 4, 9, 16, 25.", "27 : 9 = 3 geht auf. Bei 4, 16 und 25 geht es nicht auf."] },
  { frage: "27 = 9 · 3. Welche Zahl gehört vor die Wurzel? √27 = ? · √3", wert: 3, ok: "√27 = √9 · √3 = 3√3.", fehler: [[9, "Aus 9 wird draußen √9."]], sonst: "Wie viel ist √9?", hilfen: ["√27 = √9 · √3.", "√9 = 3."] },
  { frage: "Setz ein: √108 = 2 · √27 = 2 · 3 · √3. Welche Zahl steht am Ende vor √3?", wert: 6, ok: "√108 = 6√3. In einem Schritt ginge es mit 36: 108 = 36 · 3 und √36 = 6. Beide Wege sind richtig.", fehler: [[5, "Du hast 2 + 3 gerechnet. Dazwischen steht aber mal."], [18, "Du hast auch die 3 unter der Wurzel malgenommen. Die bleibt dort."], [3, "Vergiss die 2 nicht, die schon draußen steht."], [36, "36 gehört unter die Wurzel. Vor der Wurzel steht 2 · 3."]], sonst: "Nimm die beiden Zahlen vor der Wurzel mal.", hilfen: ["Vor der Wurzel steht 2 · 3.", "2 · 3 = 6."] }], { zeig: zweiBild });

const S10 = $("b-du"), DU = [[45, 3, 5], [32, 4, 2], [200, 10, 2]];
const duBild = i => { const [A, n, b] = DU[Math.min(i, 2)]; if (i < 3) netz(S10, { A: `${A}`, unten: `√${A}`, g: 230, x: 245 }); else spiel(S10, 1900, t => netz(S10, { A: `${A}`, n, st: 1, unten: `√${A} = ${n} · √${b}`, g: 230, x: 245, t })); };
folge($("a-du"), [
  { frage: "Vereinfache √45.", bau: wurzelFrage, loes: { a: 3, b: 5 }, ok: "45 = 9 · 5, also √45 = √9 · √5 = 3√5.", fehler: [[9, 5, "45 = 9 · 5 stimmt. Aber aus der 9 wird draußen √9, also 3."], [5, 3, "Die Quadratzahl ist 9. Sie kommt als 3 nach draußen, die 5 bleibt unter der Wurzel."], [5, 9, "Draußen steht die Wurzel aus der Quadratzahl. 45 = 9 · 5: Welche der beiden ist die Quadratzahl?"]], hilfen: ["Quadratzahlen: 4, 9, 16, 25, 36. Durch welche kannst du 45 ohne Rest teilen?", "45 = 9 · 5.", "√45 = √9 · √5 = 3√5."] },
  { frage: "Vereinfache √32 so weit wie möglich.", bau: wurzelFrage, loes: { a: 4, b: 2 }, ok: "32 = 16 · 2, also √32 = √16 · √2 = 4√2.", fehler: [[2, 8, "2√8 stimmt, ist aber noch nicht fertig: 8 = 4 · 2. Zieh auch aus der 4 die Wurzel."], [16, 2, "32 = 16 · 2 stimmt. Aber aus der 16 wird draußen √16, also 4."], [2, 4, "Bei 4 kannst du die Wurzel ganz ziehen. Und 2√4 = 4, das ist √16, nicht √32."], [4, 8, "32 = 4 · 8. Aus der 4 wird draußen √4, also 2. Und in der 8 steckt noch eine 4."]], hilfen: ["Such die größte Quadratzahl, durch die du 32 ohne Rest teilen kannst.", "32 = 16 · 2.", "√32 = √16 · √2 = 4√2."] },
  { frage: "Vereinfache √200 so weit wie möglich.", bau: wurzelFrage, loes: { a: 10, b: 2 }, ok: "200 = 100 · 2, also √200 = √100 · √2 = 10√2.", fehler: [[100, 2, "200 = 100 · 2 stimmt. Aber aus der 100 wird draußen √100, also 10."], [2, 50, "2√50 stimmt, ist aber noch nicht fertig: 50 = 25 · 2."], [5, 8, "5√8 stimmt, ist aber noch nicht fertig: 8 = 4 · 2."]], hilfen: ["Auch 100 ist eine Quadratzahl.", "200 = 100 · 2.", "√200 = √100 · √2 = 10√2."] }], { zeig: duBild });

const S11 = $("b-lesen"), LES = [["2√5", 20], ["3√2", 18], ["5√3", 75]];
/* Oben das Beispiel, darunter die Karte, um die es gerade geht */
const lesenBild = i => { const [t, n] = LES[Math.min(i, 2)], add = zeilen(S11, [["2√3 = √4 · √3", "", 42], ["= √(4 · 3) = √12", "", 42]], 90); text(add, 360, 216, `${t} = ${i > 2 ? "√" + n : "√?"}`, 48, i > 2 ? "t-klein" : "t-z"); add(linie([60, 168], [660, 168], { stroke: LEISE, "stroke-width": 2, opacity: .5 })); name(S11, `Beispiel: 2√3 = √4 · √3 = √12. Darunter: ${t} = ${i > 2 ? "√" + n : "√?"}`); };
karten($("a-lesen"), { frage: "Welche Wurzel ist genauso groß?", beiKarte: lesenBild, tipp: k => k.tipp, fertig: aus => geloest($("a-lesen"), aus), karten: [
  { t: "2√5", w: "√20", wahl: ["√10", "√20", "√50"], ok: "2 = √4, also 2√5 = √4 · √5 = √20.", tipp: "Mach es wie im Beispiel. Schreib die Zahl vor der Wurzel auch als Wurzel: 2 = √4.", sonst: { "√10": "√10 wäre √2 · √5. Vor der Wurzel steht aber 2, und das ist √4.", "√50": "√50 = √25 · √2 = 5√2. Hier steht die 2 draußen und die 5 unter der Wurzel." } },
  { t: "3√2", w: "√18", wahl: ["√6", "√12", "√18"], ok: "3 = √9, also 3√2 = √9 · √2 = √18.", tipp: "Schreib die Zahl vor der Wurzel auch als Wurzel: 3 = √9.", sonst: { "√6": "√6 wäre √3 · √2. Vor der Wurzel steht aber 3, und das ist √9.", "√12": "√12 = 2√3. Hier steht die 3 draußen und die 2 unter der Wurzel." } },
  { t: "5√3", w: "√75", wahl: ["√15", "√45", "√75"], ok: "5 = √25, also 5√3 = √25 · √3 = √75. Merke: 5√3 heißt 5 mal √3. Willst du die 5 unter die Wurzel holen, wird sie zu 25.", tipp: "Schreib die Zahl vor der Wurzel auch als Wurzel: 5 = √25.", sonst: { "√15": "√15 wäre √5 · √3. Vor der Wurzel steht aber 5, und das ist √25.", "√45": "√45 = 3√5. Hier steht die 5 draußen und die 3 unter der Wurzel." } }] });

/* ---------- 4 Zusammenfassen ---------- */
/* Helle Schrägstriche auf den Stangen der zweiten Sorte, damit man die Sorten auch ohne Farbe unterscheidet */
function schraffur(add, x, y, n, len, w) { reihe(n).forEach(i => { for (let a = x + i * len + 10; a + 10 < x + (i + 1) * len - 4; a += 14) add(linie([a, y + w / 2 - 3], [a + 10, y - w / 2 + 3], { stroke: "var(--papier)", "stroke-width": 4 })); }); }
/* Glieder: [Anzahl, Zahl unter der Wurzel (0 = ganze Zahl), +1 oder −1]. Stangen gleicher Sorte haben dieselbe Farbe und Länge. */
function stangenTerm(svg, oben, glieder, { len = 64, t = 9e3, zu = 0, einzeln = false } = {}) {
  const add = neuBild(svg, 210), n = glieder.reduce((s, g) => s + g[0], 0), L = b => b ? Math.sqrt(b) / Math.SQRT2 * len : len / Math.SQRT2, breit = glieder.reduce((s, g) => s + g[0] * L(g[1]), 0) + (glieder.length - 1) * 40; let x = 360 - breit / 2 + (zu ? 20 * weich(t, 300, 900) : 0);
  text(add, 360, 42, oben, 48, /\?/.test(oben) ? "t-z" : ""); glieder.forEach(([k, b], i) => { const f = b === 2 || !b && glieder[0][1] === 7 ? KL : GR, farbe = b ? f : LEISE; stangen(add, x, 116, k, L(b), { farbe, w: 24 }); if (einzeln) { if (b !== glieder[0][1]) schraffur(add, x, 116, k, L(b), 24); reihe(k).forEach(j => text(add, x + (j + .5) * L(b), 160, b ? "√" + b : "1", 28, !b ? "" : farbe === KL ? "t-klein" : "t-gross")); } else if (L(b) * k > 30) text(add, x + k * L(b) / 2, 168, b ? `${k === 1 ? "" : k}√${b}` : String(k), 38, farbe === KL ? "t-klein" : farbe === GR ? "t-gross" : ""); x += k * L(b); if (i < glieder.length - 1) { const u = zu ? weich(t, 300, 900) : 0; if (u < .5) text(add, x + 20 - 20 * u, 116, "+", 40); x += 40 * (1 - u); } });
  name(svg, `${oben}. Stangen: ${glieder.map(([k, b]) => b ? `${k} mal Wurzel ${b}` : k).join(" und ")}.`);
}
const S12 = $("b-gleich");
function gleichBild(i, t = 9e3) {
  if (i === 0) return stangenTerm(S12, "3√2 + 5√2 = ?√2", [[3, 2], [5, 2]]); if (i > 1) return zeilen(S12, [["3√2 + 5√2 = 8√2"], ["7√3 − √3 = 6√3"], [`√5 + √5 = ${i > 2 ? "2√5" : "?"}`]]);
  const add = neuBild(S12, 210); text(add, 360, 42, "7√3 − √3 = ?√3", 48, "t-z"); stangen(add, 80, 116, 7, 80, { farbe: GR, w: 20 }); add(kasten(80 + 6 * 80 + 2, 106, 76, 20, { rx: 5, fill: "var(--papier)", stroke: ZZ, "stroke-width": 4, "stroke-dasharray": "8 6" })); text(add, 600, 168, "weg", 34, "t-z"); text(add, 320, 168, "jede √3", 34, "t-gross"); name(S12, "7 Stangen, jede Wurzel 3 lang. Die letzte wird weggenommen.");
}
folge($("a-gleich"), [
  { frage: "3 Stangen und 5 Stangen, alle √2 m lang, liegen hintereinander. Welche Zahl gehört vor die Wurzel? 3√2 + 5√2 = ? · √2", wert: 8, ok: "3√2 + 5√2 = 8√2. Das geht wie 3x + 5x = 8x. Die Zahl unter der Wurzel bleibt gleich, denn die Stangen werden nicht länger.", fehler: [[15, "Du hast 3 · 5 gerechnet. Die Stangen kommen dazu, also plus."], [16, "Du hast auch die 2 unter der Wurzel verdoppelt. Die Stangen bleiben aber gleich lang. Zähl nur, wie viele es sind."]], sonst: "Wie viele Stangen liegen hintereinander?", hilfen: ["Zähl die Stangen: erst 3, dann noch 5.", "3 + 5 = 8, also 8√2."] },
  { frage: "Beim Minus geht es genauso. 7√3 − √3 = ? · √3", wert: 6, ok: "√3 ist eine Stange, also 1√3. 7 − 1 = 6.", fehler: [[7, "√3 steht für eine Stange, nicht für keine. Wie viele bleiben, wenn du eine wegnimmst?"], [8, "Du hast eine Stange dazugelegt. Hier wird eine weggenommen."], [4, "Du hast 7 − 3 gerechnet. Weg kommt aber eine Stange, nicht drei."]], sonst: "7 Stangen, eine kommt weg.", hilfen: ["√3 allein heißt 1 · √3.", "7 − 1 = 6."] },
  { frage: "Wie viel ist √5 + √5?", antworten: [["√10", false, "√5 ≈ 2,24. Zweimal davon sind rund 4,47. √10 ist aber nur rund 3,16."], ["5", false, "5 wäre √5 mal √5. Hier steht aber plus."], ["2√5", true, "Zwei gleiche Stangen, jede √5 lang. Wie x + x = 2x."]] }],
  { zeig: i => { still(S12); gleichBild(i); } });

const S13 = $("b-sorten"), SORT = [["3√2 + 5√3", [[3, 2], [5, 3]], 66], ["4√5 + √5", [[4, 5], [1, 5]], 64], ["√2 + √3", [[1, 2], [1, 3]], 150], ["6√3 − 2√3", null, 64], ["2√7 + 3", [[2, 7], [3, 0]], 90]];
function sortenBild(i) {
  const [t, g, len] = SORT[Math.min(i, 4)]; if (g) return stangenTerm(S13, t, g, { len, einzeln: true });
  const add = neuBild(S13, 210); text(add, 360, 42, t, 48); stangen(add, 105, 116, 6, 85, { farbe: GR, w: 20 }); add(kasten(105 + 4 * 85 + 2, 106, 166, 20, { rx: 5, fill: "var(--papier)", stroke: ZZ, "stroke-width": 4, "stroke-dasharray": "8 6" })); text(add, 530, 168, "2 weg", 34, "t-z"); text(add, 275, 168, "jede √3", 34, "t-gross"); name(S13, "6 Stangen, jede Wurzel 3 lang. 2 davon kommen weg.");
}
sortiere($("a-sorten"), { frage: "Lässt sich das zu einer Zahl mal einer Wurzel zusammenfassen? So wie 3x + 5x = 8x.", arten: [["j", "geht"], ["n", "geht nicht"]], beiKarte: sortenBild, tipp: "Schau, ob unter beiden Wurzeln dieselbe Zahl steht.", ok: "Fertig sortiert: Nur gleiche Wurzeln lassen sich zusammenzählen, so wie 2x + 3y stehen bleibt.", fertig: aus => geloest($("a-sorten"), aus), karten: [
  { t: "3√2 + 5√3", art: "n", ok: "Die Stangen sind verschieden lang. 3√2 + 5√3 bleibt stehen, so wie 3x + 5y.", sonst: "8 Stangen sind es zwar. Aber 3 sind √2 lang und 5 sind √3 lang. Es gibt keine gemeinsame Sorte." },
  { t: "4√5 + √5", art: "j", ok: "4√5 + 1√5 = 5√5.", sonst: "Unter beiden Wurzeln steht 5. √5 ist 1√5." },
  { t: "√2 + √3", art: "n", ok: "√2 + √3 bleibt so stehen. √5 wäre falsch: √2 + √3 ≈ 1,41 + 1,73 = 3,14, aber √5 ≈ 2,24.", sonst: "Meinst du √5? √2 + √3 ≈ 1,41 + 1,73 = 3,14. √5 ist aber nur rund 2,24." },
  { t: "6√3 − 2√3", art: "j", ok: "6√3 − 2√3 = 4√3.", sonst: "Unter beiden Wurzeln steht 3. 6 Stangen, 2 kommen weg." },
  { t: "2√7 + 3", art: "n", ok: "Die 3 ist eine Zahl ohne Wurzel. 2√7 + 3 bleibt stehen, so wie 2x + 3.", sonst: "Hinter der 3 steht keine √7. Das ist wie 2x + 3, das bleibt auch stehen." }] });

const S14 = $("b-erst-1"), erstBild = (i, t = 9e3) => zweiQuad(S14, { A: 50, n: i ? 5 : 0, text: i ? "√50 = 5√2" : "√50 = ?√2", neu: i === 1 }, { A: 8, n: i > 1 ? 2 : 0, text: i > 1 ? "√8 = 2√2" : i ? "√8 = ?√2" : "√8", neu: i === 2 }, { px: 50, t, unten: i > 2 ? "√50 + √8 = 7√2" : i > 1 ? "√50 + √8 = ?√2" : "" });
folge($("a-erst-1"), [
  { frage: "Vereinfache zuerst √50. Welche Zahl gehört vor die Wurzel? √50 = ? · √2", wert: 5, ok: "50 = 25 · 2, also √50 = 5√2.", fehler: [[25, "Aus der 25 wird draußen √25, also 5."]], sonst: "50 = 25 · 2. Wie viel ist √25?", hilfen: ["50 = 25 · 2.", "√25 = 5."] },
  { frage: "Vereinfache jetzt √8. √8 = ? · √2", wert: 2, ok: "8 = 4 · 2, also √8 = 2√2.", fehler: [[4, "Aus der 4 wird draußen √4, also 2."]], sonst: "8 = 4 · 2. Wie viel ist √4?", hilfen: ["8 = 4 · 2.", "√4 = 2."] },
  { frage: "Jetzt sind beide Wurzeln gleich. √50 + √8 = 5√2 + 2√2 = ? · √2", wert: 7, ok: "5√2 + 2√2 = 7√2. Mit √58 hätte es nicht gestimmt: 7√2 ≈ 9,90, aber √58 ≈ 7,62.", fehler: [[10, "Du hast 5 · 2 gerechnet. Zwischen den Wurzeln steht plus."], [58, "Die Zahlen unter den Wurzeln darfst du nicht zusammenzählen."], [14, "Vor der Wurzel steht nur 5 + 2. Die 2 unter der Wurzel bleibt dort."]], sonst: "5 Stangen und 2 Stangen, alle gleich lang.", hilfen: ["Zähl die Stangen unten im Bild.", "5 + 2 = 7."] }],
  { zeig: i => i === 1 || i === 2 ? spiel(S14, 1900, t => erstBild(i, t)) : (still(S14), erstBild(i)) });

const S15 = $("b-erst-2"), erst2 = i => zeilen(S15, [[`√20 + √45 = ${i ? "5√5" : "?"}`], ...(i ? [[`√75 − √27 = ${i > 1 ? "2√3" : "?"}`]] : [])]);
folge($("a-erst-2"), [
  { frage: "Wie viel ist √20 + √45? Schreib das Ergebnis als Zahl mal Wurzel. Unter der Wurzel soll die Zahl so klein wie möglich sein.", bau: wurzelFrage, loes: { a: 5, b: 5 }, ok: "√20 = √4 · √5 = 2√5 und √45 = √9 · √5 = 3√5. Zusammen 5√5.", fehler: [[1, 65, "Du hast 20 + 45 unter eine Wurzel geschrieben. Das geht bei plus nicht. Vereinfache zuerst jede Wurzel für sich."], [5, 10, "Vor der Wurzel stimmt es. Unter der Wurzel bleibt aber die 5: Die Stangen werden nicht länger."], [6, 5, "Du hast 2 · 3 gerechnet. Zwischen den Wurzeln steht plus."], [13, 5, "Aus der 4 und der 9 werden draußen √4 und √9."], [2, 5, "Das ist nur √20. Es fehlt noch √45."], [3, 5, "Das ist nur √45. Es fehlt noch √20."]], hilfen: ["20 = 4 · 5, also √20 = 2√5.", "45 = 9 · 5, also √45 = 3√5.", "2√5 + 3√5 = 5√5."] },
  { frage: "Wie viel ist √75 − √27? Schreib das Ergebnis wieder als Zahl mal Wurzel, unter der Wurzel so klein wie möglich.", bau: wurzelFrage, loes: { a: 2, b: 3 }, ok: "√75 = √25 · √3 = 5√3 und √27 = √9 · √3 = 3√3. Es bleibt 2√3.", fehler: [[1, 48, "Du hast 75 − 27 unter eine Wurzel geschrieben. Das geht bei minus nicht."], [4, 3, "Das ist √48. Du hast unter der Wurzel abgezogen. Vereinfache zuerst jede Wurzel für sich."], [8, 3, "Du hast zusammengezählt. Hier steht minus."], [2, 1, "Die √3 fällt nicht weg. 5 Stangen weniger 3 Stangen sind 2 Stangen, jede √3 lang."], [16, 3, "Aus 25 und 9 werden draußen √25 und √9."]], hilfen: ["75 = 25 · 3, also √75 = 5√3.", "27 = 9 · 3, also √27 = 3√3.", "5√3 − 3√3 = 2√3."] }], { zeig: erst2 });

/* ---------- 5 Vorsicht ---------- */
const S16 = $("b-summe");
function summeBild(i, t = 9e3) {
  const p = 46; if (i > 1) { // Quadrat mit der Seite 3 + 4: zwei Rechtecke zu viel
    const add = neuBild(S16, 440), x = 40, y = 24, g = 7 * p, u = i > 2 ? 1 : weich(t, 900, 700), k = i > 2 ? "t-z" : "t-z"; add(kasten(x, y, g, g, { fill: "none", stroke: ZZ, "stroke-width": 4 }));
    quad(add, x, y + 4 * p, 3 * p, { fl: "9" }); quad(add, x + 3 * p, y + 4 * p - 4 * p * u, 4 * p, { fl: "16" }); if (u === 1) for (const [X, Y, B, H] of [[x, y, 3 * p, 4 * p], [x + 3 * p, y + 4 * p, 4 * p, 3 * p]]) { add(kasten(X, Y, B, H, { fill: ZZ, "fill-opacity": .12, stroke: ZZ, "stroke-width": 3 })); text(add, X + B / 2, Y + H / 2, i > 2 ? "12" : "?", 40, k); }
    mass(add, x, x + 3 * p, y + g + 18, "3"); mass(add, x + 3 * p, x + g, y + g + 18, "4"); text(add, 546, 90, "ganzes Quadrat", 32); text(add, 546, 136, "7 · 7 = 49", 40); text(add, 546, 220, "die blauen", 32, "t-gross"); text(add, 546, 266, "9 + 16 = 25", 40, "t-gross"); return name(S16, "Ein Quadrat mit der Seite 3 plus 4. Darin liegen die Quadrate mit 9 und 16. Zwei Rechtecke bleiben übrig.");
  }
  const add = neuBild(S16, 368), y = 246, q = (x, s, fl, un) => { quad(add, x, y - s * p, s * p, { fl, px: 38 }); mass(add, x, x + s * p, y + 18, un, 34); };
  q(20, 3, "9", "√9"); q(20 + 3 * p, 4, "16", "√16"); q(430, 5, i ? "9 + 16" : "25", i ? "√(9 + 16) = ?" : "√25"); if (!i) text(add, 20 + 3.5 * p, 340, "zusammen ?", 36, "t-z"); else text(add, 20 + 3.5 * p, 340, "zusammen 7", 36, "t-klein"); name(S16, "Links stehen die Quadrate mit 9 und 16 nebeneinander, rechts ein Quadrat mit 25.");
}
folge($("a-summe"), [
  { frage: "Links stehen zwei Quadrate nebeneinander. Wie lang sind ihre beiden unteren Seiten zusammen? √9 + √16 = ?", wert: 7, ok: "√9 + √16 = 3 + 4 = 7.", fehler: [[5, "Du hast √25 gerechnet. Zieh erst jede Wurzel für sich, zähl dann zusammen."], [25, "Das sind die Flächen zusammen. Gefragt sind die Seiten."], [12, "Du hast 3 · 4 gerechnet. Hier steht plus."], [12.5, "Du hast halbiert. √9 ist 3, denn 3 · 3 = 9."]], sonst: "Wie viel ist √9? Wie viel ist √16? Zähl beides zusammen.", hilfen: ["√9 = 3 und √16 = 4.", "3 + 4 = 7."] },
  { frage: "Das rechte Quadrat hat so viel Fläche wie die beiden linken zusammen. Wie lang ist seine Seite? √(9 + 16) = ?", wert: 5, ok: "9 + 16 = 25 und √25 = 5. Das ist weniger als 7.", fehler: [[7, "7 sind die beiden Seiten links zusammen. Rechne hier zuerst 9 + 16 und zieh dann die Wurzel."], [25, "25 ist die Fläche. Zieh noch die Wurzel."], [12.5, "Du hast 25 halbiert. Welche Zahl mal sich selbst ergibt 25?"]], sonst: "Rechne zuerst 9 + 16. Zieh dann die Wurzel.", hilfen: ["9 + 16 = 25.", "√25 = 5."] },
  { frage: "Warum ist 7 zu viel? Ein Quadrat mit der Seite 3 + 4 enthält die 9 und die 16, aber auch zwei lila Rechtecke. Wie groß sind beide Rechtecke zusammen?", wert: 24, ok: "49 − 25 = 24. Jedes Rechteck ist 3 · 4 = 12 groß. Mit der Seite 7 hast du also 24 zu viel. Darum darfst du eine Wurzel nicht auf plus verteilen. Bei minus geht es auch nicht: √25 − √9 = 2, aber √(25 − 9) = 4.", fehler: [[12, "12 ist ein Rechteck. Es sind zwei."], [49, "49 ist das ganze Quadrat. Zieh die beiden blauen ab."], [14, "Ein Rechteck ist 3 breit und 4 hoch. Die Fläche ist 3 · 4."], [25, "25 sind die beiden blauen Quadrate zusammen. Gefragt sind die lila Rechtecke."]], sonst: "Das ganze Quadrat hat 49. Zieh die blauen Quadrate ab.", hilfen: ["Ein Rechteck: 3 · 4 = 12.", "Zwei Rechtecke: 12 + 12 = 24."] }],
  { zeig: i => { $("regel-summe").hidden = i < 3; if (i === 2) spiel(S16, 1900, t => summeBild(2, t)); else { still(S16); summeBild(i); } } });

const S17 = $("b-quadrat");
function quadratBild(i, t = 9e3) {
  const add = neuBild(S17, 380), g = 270, x = 225, y = 14; quad(add, x, y, g, { n: i === 1 || i === 2 ? 3 : 1, fl: i ? "" : "?", px: 60, u: i ? weich(t, 300, 500) : 1 }); if (i === 1) reihe(9).forEach(k => text(add, x + (k % 3 + .5) * 90, y + (Math.floor(k / 3) + .5) * 90, "2", 40, "t-gross"));
  if (i > 1) { if (i === 2) return quadratBild(3); text(add, x + g / 2, y + g / 2, "x²", 60, "t-gross"); } if (i === 1) stangen(add, x, y + g + 14, 3, 90, { t: "√2", dy: 40, px: 36 }); else mass(add, x, x + g, y + g + 20, i ? (i > 3 ? "√(x²) = x" : "√(x²) = ?") : "√7", 40);
  name(S17, i === 1 ? "Ein Quadrat, dessen Seite aus drei Stücken zu Wurzel 2 besteht. Darin liegen 9 kleine Quadrate mit der Fläche 2." : i ? "Ein Quadrat mit der Fläche x². Die Seite ist gesucht." : "Ein Quadrat mit der Seite Wurzel 7. Die Fläche ist gesucht.");
}
folge($("a-quadrat"), [
  { frage: "Das Quadrat hat die Seite √7. Wie groß ist seine Fläche? (√7)² = ?", wert: 7, ok: "(√7)² heißt √7 · √7, und das ist 7. Hoch 2 macht die Wurzel wieder rückgängig.", fehler: [[49, "49 wäre 7². Die Seite ist aber nur √7, also rund 2,65."], [14, "Hoch 2 heißt mal sich selbst, nicht mal 2."], [2.65, "Das ist √7, also die Seite. Gefragt ist die Fläche."]], sonst: "Hoch 2 heißt: √7 · √7.", hilfen: ["(√7)² = √7 · √7.", "√7 ist die Zahl, die mal sich selbst 7 ergibt. Also 7."] },
  { frage: "Jetzt ist die Seite 3√2 lang. Wie groß ist die Fläche? (3√2)² = ?", wert: 18, ok: "3² · (√2)² = 9 · 2 = 18. Beides wird quadriert: die 3 und die √2.", fehler: [[6, "Du hast 3 · 2 gerechnet. Auch die 3 wird mal sich selbst genommen. Zähl die kleinen Quadrate."], [36, "Du hast (3 · 2)² gerechnet. Unter der Wurzel steht die 2, und √2 · √2 ist nur 2."], [12, "Zähl die kleinen Quadrate: 3 Reihen mit je 3."], [9, "9 kleine Quadrate, ja. Jedes hat aber die Fläche 2."]], sonst: "Wie viele kleine Quadrate sind es? Jedes hat die Fläche 2.", hilfen: ["3 Reihen mit je 3 kleinen Quadraten: 9 Stück.", "Jedes hat die Fläche √2 · √2 = 2.", "9 · 2 = 18."] },
  { frage: "Und andersherum: Ein Quadrat hat die Fläche x². x ist hier eine Zahl ab 0. Wie lang ist die Seite, also √(x²)?", antworten: [["x", true, "x · x = x², also √(x²) = x. Zum Beispiel √(5²) = √25 = 5. Das gilt so nur, wenn x nicht negativ ist, also x ≥ 0."], ["x²", false, "x² ist die Fläche. Gefragt ist die Seite."], ["2x", false, "Probier es mit x = 5: √25 ist 5, nicht 10."]] }],
  { zeig: i => { $("regel-quadrat").hidden = i < 1; still(S17); quadratBild([0, 1, 3, 4][i]); } });

/* ---------- 6 Wurzel im Nenner ---------- */
/* Brüche als Zeile: [oben, unten] ist ein Bruch, ein Text steht daneben */
function bruchZeile(svg, teile, px = 50) {
  const add = neuBild(svg, 190), br = s => Math.max(...[].concat(s).map(z => z.replace(/[()]/g, "").length)) * px * .58 + (Array.isArray(s) ? 26 : 8), b = teile.reduce((s, z) => s + br(z), 0) + (teile.length - 1) * 16; let x = 360 - b / 2;
  teile.forEach(z => { const w = br(z), m = x + w / 2; if (Array.isArray(z)) { z.forEach((s, i) => text(add, m, i ? 137 : 54, s, px, /\?/.test(s) ? "t-z" : "")); add(linie([x + 4, 94], [x + w - 4, 94], { stroke: TX, "stroke-width": 4 })); } else text(add, m, 96, z, px, /\?/.test(z) ? "t-z" : ""); x += w + 16; }); name(svg, teile.map(z => Array.isArray(z) ? `${z[0]} durch ${z[1]}` : z).join(" "));
}
const S18 = $("b-nenner-1");
folge($("a-nenner-1"), [
  { frage: "Im Nenner soll eine ganze Zahl stehen. Womit musst du √2 malnehmen, damit 2 herauskommt?", antworten: [["mit 2", false, "√2 · 2 = 2√2. Da steckt immer noch eine Wurzel drin."], ["mit √4", false, "√4 = 2, also √2 · √4 = 2√2. Da steckt immer noch eine Wurzel drin."], ["mit √2", true, "√2 · √2 = 2. Damit der Bruch gleich groß bleibt, nehmen wir auch oben mal √2."]] },
  { frage: "Oben steht jetzt 1 · √2 = √2. Welche Zahl steht unten? √2 · √2 = ?", wert: 2, ok: `${bruch("1", "√2")} = ${bruch("√2", "2")}. Beide Brüche sind gleich groß, aber der zweite hat keine Wurzel im Nenner.`, fehler: [[4, "√2 · √2 = √4, und √4 ist 2."], [2.83, "Das ist √2 + √2. Zwischen den Wurzeln steht mal."]], sonst: "√2 ist die Zahl, die mal sich selbst 2 ergibt.", hilfen: ["√2 ist die positive Zahl, die mal sich selbst 2 ergibt.", "√2 · √2 = 2."] },
  { frage: "√2 ≈ 1,414. Rechne ohne Taschenrechner: Wie viel ist √2 : 2 ungefähr? Nimm 1,414.", wert: .707, auch: .71, tol: .0011, ok: "1,414 : 2 = 0,707. Das geht im Kopf. 1 : 1,414 wäre viel mühsamer, ergibt aber dasselbe.", fehler: [[2.828, "Du hast mal 2 genommen. Hier wird geteilt."], [7.07, "Das Komma sitzt falsch. 1,414 : 2 ist weniger als 1."]], sonst: "Halbiere 1,414.", hilfen: ["Die Hälfte von 1,4 ist 0,7.", "Die Hälfte von 0,014 ist 0,007. Zusammen 0,707."] }],
  { zeig: i => { $("regel-nenner").hidden = i < 2; bruchZeile(S18, [[["1", "√2"], "=", ["?", "2"]], [["1", "√2"], "=", ["1 · √2", "√2 · √2"], "=", ["√2", "?"]], [["1", "√2"], "=", ["√2", "2"], "≈", "?"], [["1", "√2"], "=", ["√2", "2"], "≈", "0,707"]][i]); } });
const S19 = $("b-nenner-2");
folge($("a-nenner-2"), [
  { frage: `Im Nenner von ${bruch("6", "√3")} soll eine ganze Zahl stehen. Womit nimmst du oben und unten mal?`, antworten: [["mit √3", true, "√3 · √3 ist eine ganze Zahl. Oben steht dann 6 · √3 = 6√3."], ["mit 3", false, "√3 · 3 = 3√3. Da steckt immer noch eine Wurzel drin."], ["mit √6", false, "√3 · √6 = √18. Da steckt immer noch eine Wurzel drin."]] },
  { frage: "Welche Zahl steht jetzt unten? √3 · √3 = ?", wert: 3, ok: "√3 · √3 = 3.", fehler: [[9, "√3 · √3 = √9, und √9 ist 3."], [6, "Du hast 3 + 3 gerechnet. √3 · √3 ist 3."]], sonst: "Unten steht √3 · √3.", hilfen: ["Unten steht √3 · √3.", "Das ist 3."] },
  { frage: `Kürze jetzt: ${bruch("6√3", "3")} = ? · √3`, wert: 2, ok: `6 : 3 = 2, also ${bruch("6", "√3")} = 2√3.`, fehler: [[3, "Teile die 6 durch die 3."], [6, "Unten steht noch die 3. Teile oben und unten durch 3."]], sonst: "Teile die 6 vor der Wurzel durch die 3 im Nenner.", hilfen: ["Teile oben und unten durch 3.", "6 : 3 = 2."] },
  { frage: `Jetzt allein: Mach den Nenner von ${bruch("10", "√5")} zu einer ganzen Zahl und kürze so weit wie möglich. Die Taste √ fügt das Wurzelzeichen ein.`, bau: wurzelFrage, loes: { a: 2, b: 5 }, ok: `${bruch("10 · √5", "√5 · √5")} = ${bruch("10√5", "5")} = 2√5.`, fehler: [[10, 5, "10√5 steht oben. Unten steht noch 5. Kürze."], [2, 1, "√5 ist nicht 5. Nimm oben und unten mal √5."], [50, 5, "Oben steht nur 10√5. Teile es durch 5."]], hilfen: ["Nimm oben und unten mal √5.", "Oben 10√5, unten √5 · √5 = 5.", "10 : 5 = 2, also 2√5."] }],
  { zeig: i => bruchZeile(S19, [[["6", "√3"], "=", "?"], [["6", "√3"], "=", ["6√3", "?"]], [["6", "√3"], "=", ["6√3", "3"], "=", "?√3"], [["10", "√5"], "=", "?"], [["10", "√5"], "=", ["10√5", "5"], "=", "2√5"]][i]) });

/* ---------- 7 Im Alltag ---------- */
const S20 = $("b-alltag");
function beete(i) {
  const p = 52, sa = Math.sqrt(12) * p, sb = Math.sqrt(27) * p, x = 60, X = x + sa + 110, y = 20 + sb, add = neuBild(S20, y + (i > 1 ? 146 : 96));
  [[x, sa, 12, i ? "2√3 m" : "√12 m = ?√3 m"], [X, sb, 27, i > 1 ? "3√3 m" : i ? "√27 m = ?√3 m" : "√27 m"]].forEach(([a, s, A, t]) => { add(kasten(a, y - s, s, s, { fill: "#79b356", "fill-opacity": .45 })); reihe(4).forEach(k => reihe(Math.round(s / 20) + 1).forEach(j => { const d = j * s / Math.round(s / 20), [cx, cy] = [[a + d, y - s], [a + d, y], [a, y - s + d], [a + s, y - s + d]][k]; add(el("circle", { cx, cy, r: 5.5, fill: j % 2 ? KL : "#f2b705" })); })); text(add, a + s / 2, y - s / 2, A + " m²", 42); mass(add, a, a + s, y + 28, t, 34); });
  if (i > 1) text(add, 360, y + 120, i > 2 ? (i > 3 ? "20√3 m ≈ 34,6 m" : "20√3 m ≈ ? m") : "beide Ketten: ?√3 m", 38, i > 3 ? "" : "t-z"); name(S20, "Zwei quadratische Beete, 12 m² und 27 m² groß. Um jedes läuft eine Lichterkette einmal ganz herum.");
}
folge($("a-alltag"), [
  { frage: "Wie lang ist eine Seite vom kleinen Beet? √12 = ? · √3", wert: 2, ok: "Eine Seite vom kleinen Beet ist √12 = 2√3 m lang.", fehler: [[4, "12 = 4 · 3 stimmt. Aus der 4 wird draußen √4."]], sonst: "12 = 4 · 3. Wie viel ist √4?", hilfen: ["12 = 4 · 3.", "√4 = 2."] },
  { frage: "Und wie lang ist eine Seite vom großen Beet? √27 = ? · √3", wert: 3, ok: "Eine Seite vom großen Beet ist √27 = 3√3 m lang.", fehler: [[9, "27 = 9 · 3 stimmt. Aus der 9 wird draußen √9."]], sonst: "27 = 9 · 3. Wie viel ist √9?", hilfen: ["27 = 9 · 3.", "√9 = 3."] },
  { frage: "Wie lang sind beide Ketten zusammen? Schreib es genau: ? · √3 m", wert: 20, ok: "Kleines Beet: 4 · 2√3 = 8√3. Großes Beet: 4 · 3√3 = 12√3. Zusammen 20√3 m.", fehler: [[5, "Das ist je eine Seite. Die Kette geht aber um alle 4 Seiten."], [10, "Das sind je zwei Seiten. Ein Quadrat hat 4."], [6, "Du hast 2 · 3 gerechnet. Zähl die Längen zusammen und denk an alle 4 Seiten."], [24, "Du hast 2 · 3 · 4 gerechnet. Rechne jedes Beet für sich und zähl dann zusammen."], [8, "Das ist nur das kleine Beet."], [12, "Das ist nur das große Beet."]], sonst: "Jedes Beet hat 4 Seiten. Rechne jedes Beet für sich.", hilfen: ["Kleines Beet: 4 · 2√3 = 8√3.", "Großes Beet: 4 · 3√3 = 12√3.", "8 + 12 = 20."] },
  { frage: "Wie viel Meter sind 20√3? Nimm den Taschenrechner und runde auf eine Stelle nach dem Komma.", einheit: "m", wert: 34.6, tol: .001, ok: "20 · √3 = 34,64… ≈ 34,6. Mit √(12 + 27) = √39 kämen nur rund 25 m heraus. Die Kette wäre zu kurz.", fehler: [[25, "Du hast 4 · √39 gerechnet. Die Wurzel darfst du nicht auf eine Summe ziehen."], [7.7, "Das ist √60. Rechne 20 mal √3."], [34.64, "Fast. Gib nur eine Stelle nach dem Komma an."], [34.7, "Fast. 34,64: Die zweite Stelle ist eine 4, also abrunden."], [35, "Fast. Gib eine Stelle nach dem Komma an."]], sonst: "Tipp der Reihe nach: 20, mal, √, 3.", hilfen: ["√3 = 1,732…", "20 · 1,732… = 34,64…", "Gerundet: 34,6."] }], { zeig: beete });

/* ---------- 8 Üben ---------- */
const SU = $("b-ueben"), Q = [4, 9, 16, 25, 36, 49, 64, 81, 100], FREI = [2, 3, 5, 6, 7, 10, 11, 13], GESEHEN = [12, 45, 50, 72, 75, 108, 32, 200, 8, 18, 27, 20], w1 = (a, b) => `${a === 1 ? "" : a}√${b}`;
const MALP = [[2, 8], [3, 12], [2, 32], [5, 20], [3, 27], [2, 50], [6, 24], [8, 18], [3, 48], [7, 28], [4, 25], [5, 45], [12, 27]], TEILP = [[45, 5], [48, 3], [98, 2], [28, 7], [80, 5], [72, 2], [108, 3], [175, 7], [90, 10], [150, 6], [63, 7], [128, 2]];
const wert2 = n => rund(Math.sqrt(n));
/* Jede Aufgabe: was (Auftrag), oben (Zeile im Bild mit ?), unten (Zeile mit Lösung), schritte */
const ARTEN = {
  einf() { let k, b, n; do { k = zw(2, 9); b = wuerfel(FREI); n = k * k * b; } while (n > 350 || GESEHEN.includes(n)); const kl = Q.filter(q => q < k * k && n % q === 0), g = kl[kl.length - 1];
    return { was: `Vereinfache √${n} so weit wie möglich.`, oben: `√${n} = ?`, unten: `√${n} = ${k} · √${b}`, netz: [n, k, b], schritte: [
      { frage: `Durch welche größte Quadratzahl kannst du ${n} ohne Rest teilen?`, wert: k * k, ok: `${n} = ${k * k} · ${b}.`, fehler: [...(g ? [[g, `Durch ${g} kannst du ohne Rest teilen. Es gibt aber noch eine größere: ${n} : ${g} = ${n / g}, darin steckt noch eine Quadratzahl.`]] : []), [b, `Durch ${b} kannst du ${n} ohne Rest teilen. Gesucht ist aber eine Quadratzahl.`], [k, `${k} ist schon die Wurzel. Gefragt ist die Quadratzahl dazu.`]], sonst: x => Q.includes(x) ? `${n} : ${zahl(x)} geht nicht auf.` : `Quadratzahlen sind 4, 9, 16, 25, 36, 49, 64, 81 und 100. Durch welche kannst du ${n} ohne Rest teilen?`, hilfen: [`Probier die Quadratzahlen der Reihe nach: 4, 9, 16, 25, 36, 49, 64, 81.`, `${n} : ${k * k} = ${b}. Es ist also ${k * k}.`] },
      { frage: `${n} = ${k * k} · ${b}. Welche Zahl gehört vor die Wurzel? √${n} = ? · √${b}`, wert: k, ok: `√${n} = √${k * k} · √${b} = ${w1(k, b)}.`, fehler: [[k * k, `${k * k} steht unter der Wurzel. Draußen steht √${k * k}.`], [k * k / 2, `Du hast ${k * k} halbiert. Welche Zahl mal sich selbst ergibt ${k * k}?`]], sonst: `Wie viel ist √${k * k}?`, hilfen: [`√${n} = √${k * k} · √${b}.`, `√${k * k} = ${k}.`] }] }; },
  mal() { let [a, b] = wuerfel(MALP); if (Math.random() < .5) [a, b] = [b, a]; const l = Math.sqrt(a * b); return { was: "Rechne aus.", oben: `√${a} · √${b} = ?`, unten: `√${a} · √${b} = √${a * b} = ${l}`, schritte: [{ frage: `Wie viel ist √${a} · √${b}?`, wert: l, ok: `√${a} · √${b} = √${a * b} = ${l}.`, fehler: [[a * b, `${a * b} steht noch unter der Wurzel. Zieh sie.`], [wert2(a + b), "Du hast unter der Wurzel zusammengezählt. Zwischen den Wurzeln steht mal."], [a + b, "Zwischen den Wurzeln steht mal, nicht plus. Und die Wurzel fehlt noch."], [a * b / 2, `Du hast ${a * b} halbiert. Welche Zahl mal sich selbst ergibt ${a * b}?`]], sonst: "Nimm die Zahlen unter den Wurzeln mal. Zieh dann die Wurzel.", hilfen: [`√${a} · √${b} = √(${a} · ${b}).`, `${a} · ${b} = ${a * b}.`, `√${a * b} = ${l}.`] }] }; },
  rueck() { let k, b; do { k = zw(2, 9); b = wuerfel([2, 3, 5, 6, 7, 10]); } while (k * k * b > 300 || ["2,3", "2,5", "3,2", "5,3"].includes(`${k},${b}`)); const n = k * k * b; return { was: "Rückwärts: Hol die Zahl vor der Wurzel wieder unter die Wurzel.", oben: `${k}√${b} = √?`, unten: `${k}√${b} = √${n}`, schritte: [{ frage: `${k}√${b} ist eine einzige Wurzel. Welche Zahl steht dann unter der Wurzel?`, wert: n, ok: `${k} = √${k * k}, also ${k}√${b} = √(${k * k} · ${b}) = √${n}.`, fehler: [[k * b, `√${k * b} wäre √${k} · √${b}. Vor der Wurzel steht aber ${k}, und das ist √${k * k}.`], [k * k, `Aus ${k} wird √${k * k}. Nimm noch mal ${b}.`], [k * k + b, `Zwischen ${k} und √${b} steht mal, nicht plus.`], [k * b * b, `Nicht die ${b}, sondern die ${k} wird mal sich selbst genommen.`], [k * k * b * b, `Nur die ${k} wird mal sich selbst genommen. Die ${b} steht schon unter der Wurzel.`]], sonst: `Schreib ${k} als Wurzel: Welche Zahl hat die Wurzel ${k}?`, hilfen: [`${k} = √${k * k}, denn ${k} · ${k} = ${k * k}.`, `${k}√${b} = √(${k * k} · ${b}).`, `${k * k} · ${b} = ${n}.`] }] }; },
  geteilt() { const [a, b] = wuerfel(TEILP), l = Math.sqrt(a / b); return { was: "Rechne aus.", oben: `√${a} : √${b} = ?`, unten: `√${a} : √${b} = √${a / b} = ${l}`, schritte: [{ frage: `Wie viel ist √${a} : √${b}?`, wert: l, ok: `√${a} : √${b} = √(${a} : ${b}) = √${a / b} = ${l}.`, fehler: [[a / b, `${a / b} steht noch unter der Wurzel. Zieh sie.`], [a / b / 2, `Du hast ${a / b} halbiert. Welche Zahl mal sich selbst ergibt ${a / b}?`], [wert2(a - b), "Du hast unter der Wurzel abgezogen. Hier wird geteilt."]], sonst: "Teile die Zahlen unter der Wurzel. Zieh dann die Wurzel.", hilfen: [`√${a} : √${b} = √(${a} : ${b}).`, `${a} : ${b} = ${a / b}.`, `√${a / b} = ${l}.`] }] }; },
  gleich() { const b = wuerfel(FREI), minus = Math.random() < .5; let p, q; do { p = zw(2, 12); q = zw(1, 9); } while (p === q || (minus && p < q) || (p === 3 && q === 5)); const l = minus ? p - q : p + q, z = minus ? "−" : "+"; return { was: "Fass zusammen.", oben: `${p}√${b} ${z} ${w1(q, b)} = ?√${b}`, unten: `${p}√${b} ${z} ${w1(q, b)} = ${l} · √${b}`, schritte: [{ frage: `Welche Zahl gehört vor die Wurzel? ${p}√${b} ${z} ${w1(q, b)} = ? · √${b}`, wert: l, ok: `${p} ${z} ${q} = ${l}. Unter der Wurzel bleibt ${b}.`, fehler: [[minus ? p + q : p - q, `Achte auf das Zeichen: Hier steht ${minus ? "minus" : "plus"}.`], [p * q, `Du hast malgenommen. Zwischen den Wurzeln steht ${minus ? "minus" : "plus"}.`], ...(q === 1 ? [[p, `√${b} ist 1√${b}, nicht nichts.`]] : [])], sonst: `Denk an ${p}x ${z} ${q === 1 ? "" : q}x.`, hilfen: [`Beide Wurzeln sind gleich. Rechne wie ${p}x ${z} ${q === 1 ? "" : q}x.`, ...(q === 1 ? [`√${b} ist 1√${b}.`] : []), `${p} ${z} ${q} = ${l}.`] }] }; },
  erst() { const b = wuerfel([2, 3, 5, 6, 7]); let p, q; const weg = [[5, 2, 2], [2, 3, 5], [5, 3, 3], [5, 3, 2], [2, 3, 3]]; do { p = zw(2, 7); q = zw(2, 7); } while (p === q || Math.max(p, q) ** 2 * b > 250 || p * q === p + q || weg.some(([x, y, c]) => c === b && (x === p && y === q || x === q && y === p))); const minus = p > q && Math.random() < .4, z = minus ? "−" : "+", A = p * p * b, B = q * q * b, l = minus ? p - q : p + q;
    return { was: `Fass √${A} ${z} √${B} zusammen. Vereinfache zuerst beide Wurzeln.`, oben: `√${A} ${z} √${B} = ?`, unten: `√${A} ${z} √${B} = ${l} · √${b}`, schritte: [[A, p], [B, q]].map(([n, k]) => ({ frage: `Welche Zahl gehört vor die Wurzel? √${n} = ? · √${b}`, wert: k, ok: `√${n} = √${k * k} · √${b} = ${k}√${b}.`, fehler: [[k * k, `${n} = ${k * k} · ${b} stimmt. Aus ${k * k} wird draußen √${k * k}.`]], sonst: `${n} : ${b} ist eine Quadratzahl. Zieh daraus die Wurzel.`, hilfen: [`${n} = ${k * k} · ${b}.`, `√${k * k} = ${k}.`] })).concat({ frage: `${p}√${b} ${z} ${q}√${b} = ? · √${b}`, wert: l, ok: `√${A} ${z} √${B} = ${p}√${b} ${z} ${q}√${b} = ${w1(l, b)}.`, fehler: [[p * q, `Zwischen den Wurzeln steht ${minus ? "minus" : "plus"}, nicht mal.`], [minus ? p + q : p - q, `Hier steht ${minus ? "minus" : "plus"}.`]], sonst: `Rechne wie ${p}x ${z} ${q}x.`, hilfen: [`Beide Wurzeln sind gleich. Rechne ${p} ${z} ${q}.`, `${p} ${z} ${q} = ${l}.`] }) }; },
  plus() { const [a, b, c] = wuerfel([[6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), A = a * a, B = b * b, unter = Math.random() < .5; return unter ? { was: "Achte darauf, was unter der Wurzel steht.", oben: `√(${A} + ${B}) = ?`, unten: `√(${A} + ${B}) = √${A + B} = ${c}`, schritte: [{ frage: `Wie viel ist √(${A} + ${B})?`, wert: c, ok: `Beides steht unter einer Wurzel. Zuerst ${A} + ${B} = ${A + B}, dann √${A + B} = ${c}.`, fehler: [[a + b, `Du hast √${A} + √${B} gerechnet. Beides steht aber unter einer Wurzel. Zähl zuerst zusammen.`], [A + B, "Zieh jetzt noch die Wurzel."], [(A + B) / 2, "Du hast halbiert. Gesucht ist die Wurzel."]], sonst: "Zähl zuerst unter der Wurzel zusammen.", hilfen: [`${A} + ${B} = ${A + B}.`, `√${A + B} = ${c}, denn ${c} · ${c} = ${A + B}.`] }] }
    : { was: "Achte darauf, was unter der Wurzel steht.", oben: `√${A} + √${B} = ?`, unten: `√${A} + √${B} = ${a} + ${b} = ${a + b}`, schritte: [{ frage: `Wie viel ist √${A} + √${B}?`, wert: a + b, ok: `Zwei einzelne Wurzeln: √${A} = ${a} und √${B} = ${b}, zusammen ${a + b}.`, fehler: [[c, `Du hast √(${A} + ${B}) gerechnet. Hier sind es zwei einzelne Wurzeln.`], [A + B, "Zieh zuerst jede Wurzel für sich."], [a * b, "Zwischen den Wurzeln steht plus."]], sonst: "Zieh zuerst jede Wurzel für sich. Zähl dann zusammen.", hilfen: [`√${A} = ${a} und √${B} = ${b}.`, `${a} + ${b} = ${a + b}.`] }] }; },
  quad() { let k, b; do { k = zw(2, 6); b = wuerfel([2, 3, 5, 6, 7]); } while (k === 3 && b === 2); const l = k * k * b; return { was: "Rechne aus.", oben: `(${k}√${b})² = ?`, unten: `(${k}√${b})² = ${k * k} · ${b} = ${l}`, schritte: [{ frage: `Wie viel ist (${k}√${b})²?`, wert: l, ok: `${k}² · (√${b})² = ${k * k} · ${b} = ${l}.`, fehler: [[k * b, `Auch die ${k} wird mal sich selbst genommen.`], [k * k * b * b, `√${b} · √${b} ist ${b}, nicht ${b * b}.`], [2 * k * b, "Hoch 2 heißt mal sich selbst, nicht mal 2."], [k * k, `Es fehlt noch √${b} · √${b}.`]], sonst: `(${k}√${b})² heißt ${k}√${b} · ${k}√${b}.`, hilfen: [`${k} · ${k} = ${k * k}.`, `√${b} · √${b} = ${b}.`, `${k * k} · ${b} = ${l}.`] }] }; },
  nenner() { let b, k; do { b = wuerfel([2, 3, 5, 6, 7]); k = zw(2, 6); } while (["3,2", "5,2"].includes(`${b},${k}`)); const z = b * k; return { was: `Mach den Nenner ganz: ${z} durch √${b}. Kürze dann.`, bruch: [String(z), "√" + b], lb: `${k}√${b}`, schritte: [{ frage: `Nimm oben und unten mal √${b}. Welche Zahl steht dann unten?`, wert: b, ok: `√${b} · √${b} = ${b}. Oben steht ${z}√${b}.`, fehler: [[b * b, `√${b} · √${b} = √${b * b}, und das ist ${b}.`], [2 * b, `√${b} · √${b} ist ${b}, nicht ${b} + ${b}.`]], sonst: `Unten steht √${b} · √${b}.`, hilfen: [`Unten steht √${b} · √${b}.`, `Das ist ${b}.`] }, { frage: `Kürze: ${bruch(`${z}√${b}`, b)} = ? · √${b}`, wert: k, ok: `${z} : ${b} = ${k}, also ${k}√${b}.`, fehler: [[z, `Unten steht noch ${b}. Teile.`]], sonst: `Teile ${z} durch ${b}.`, hilfen: [`Teile oben und unten durch ${b}.`, `${z} : ${b} = ${k}.`] }] }; }
};
const PLAN = ["einf", "mal", "rueck", "erst", "geteilt", "plus", "gleich", "quad", "nenner"];
let richtig = 0, nr = 0, akt = null, soll = 0;
const zufall = s => s.fehler.some(([w]) => Math.abs(w - s.wert) < 1e-6); // ein Denkfehler ergibt zufällig die richtige Zahl: neu auslosen
function uebBild(a, i) {
  const fertig = i >= a.schritte.length; if (a.bruch) return bruchZeile(SU, fertig ? [a.bruch, "=", a.lb] : [a.bruch, "=", "?"]);
  if (a.netz && fertig) { const [n, k, b] = a.netz; return netz(SU, { A: `${n}`, n: k, st: 1, unten: a.unten, g: 230, x: 245 }); } zeilen(SU, [[fertig ? a.unten : a.oben]]);
}
function ueben() {
  let a; do a = ARTEN[PLAN[nr] || wuerfel(PLAN)](); while (akt && (a.oben || a.was) === (akt.oben || akt.was) || a.schritte.some(zufall)); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; still(SU); const alt = $("a-ueben"); alt.replaceWith(alt.cloneNode(false));
  folge($("a-ueben"), a.schritte, { offen: true, zeig: i => { uebBild(a, i); if (i < a.schritte.length) soll = a.schritte[i].wert; }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 9 Erwisch ihn: zwei Leinwände, eine Stange ---------- */
zweiQuad($("b-erwisch-1"), { A: 50, text: "√50 m" }, { A: 18, text: "√18 m" }, { px: 50, unten: "eine lange Stange: ? m", eine: true });
erwisch([["Große Leinwand: √50 = √25 · √2 = 5√2", "Diese Zeile stimmt. 50 = 25 · 2 und √25 = 5."], ["Kleine Leinwand: √18 = √9 · √2 = 3√2", "Diese Zeile stimmt. 18 = 9 · 2 und √9 = 3."], ["Beide zusammen: √50 + √18 = √68", null], ["√68 ≈ 8,25. Die Stange muss also 8,25 m lang sein.", "8,25 m ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Beide zusammen: √50 + √18 = 5√2 + 3√2", 4: "√50 + √18 ≈ 7,07 + 4,24 = 11,31. Die Stange muss rund 11,31 m lang sein." }, tipp: "Wo zählt er Zahlen unter der Wurzel zusammen?", ok: "Er hat 50 + 18 unter eine Wurzel geschrieben. Bei plus geht das nicht. √50 ≈ 7,07 und √18 ≈ 4,24, das sind zusammen rund 11,31 und nicht 8,25." });

const SE = $("b-ende"), EP = 40, EA = Math.sqrt(50) * EP, EB = Math.sqrt(18) * EP, EK = Math.sqrt(2) * EP, EX = 238, EY = 372;
/* Schatten: dieselbe Figur, alle Farben dunkel */
const schatten = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${-s} ${s})" stroke-linecap="round" stroke-linejoin="round" opacity=".62">${profBild("steht").replace(/#[0-9a-f]{3,8}\b/gi, "#2b2a33")}</g>`;
function schluss(t, { frage = "" } = {}) {
  SE.setAttribute("viewBox", "0 0 720 490"); SE.replaceChildren(); SE.classList.add("hell"); const add = e => (SE.append(e), e), da = frage ? 0 : kleinst((t - 300) / 230, 0, 8), glatt = weich(t, 2200, 400) * (frage ? 0 : 1), licht = frage ? 0 : weich(t, 2900, 400), geht = weich(t, 4000, 1300);
  add(kasten(0, 0, 720, 490, { fill: licht ? "#93a7c4" : "#cfe3f2" })); add(kasten(0, 416, 720, 74, { fill: licht ? "#5f8f52" : "#8cc36c" }));
  tuch(add, EX, EY - EA, EA, { glatt }); tuch(add, EX + EA, EY - EB, EB, { glatt }); if (da) reihe(8).forEach(i => { const u = kleinst(da - i, 0, 1); if (u) add(kasten(EX + i * EK + 1, EY - 2 + (1 - u) * 60, EK - 2, 12, { rx: 4, fill: STANGE, stroke: "#8a4512", "stroke-width": 1.5, opacity: u })); });
  if (licht) { add(el("polygon", { points: `92,392 ${EX},${EY - EA} ${EX},${EY}`, fill: "#fff3b0", opacity: .38 * licht })); gruppe(add, `<clipPath id="nur-tuch"><path d="M${EX} ${EY - EA}h${EA}v${EA - EB}h${EB}v${EB}H${EX}z"/></clipPath><g clip-path="url(#nur-tuch)" opacity="${licht}"><rect x="${EX}" y="${EY - EA}" width="${EA + EB}" height="${EA}" fill="#cdeafc"/><circle cx="${EX + 60}" cy="${EY - EA + 54}" r="26" fill="#ffd23f"/><path d="M${EX + EA + 85} ${EY - 146}l46 78h-92zM${EX + EA + 85} ${EY - 100}l58 74h-116z" fill="#2f7d46"/><rect x="${EX}" y="${EY - 26}" width="${EA + EB}" height="26" fill="#8cc36c"/>${geht > .05 ? schatten(EX - 60 + 190 * geht, EY + 190, 2.75) : ""}</g>`); }
  gruppe(add, `<g transform="translate(0 40)"><rect x="40" y="334" width="54" height="36" rx="5" fill="#4a4f58" stroke="${RAND}" stroke-width="3"/><circle cx="96" cy="352" r="8" fill="${licht ? "#fff3b0" : "#8a8f98"}" stroke="${RAND}" stroke-width="3"/><circle cx="54" cy="324" r="13" fill="#6b6f78" stroke="${RAND}" stroke-width="3"/><circle cx="82" cy="324" r="13" fill="#6b6f78" stroke="${RAND}" stroke-width="3"/><path d="M52 370L42 420M82 370L92 420" stroke="${RAND}" stroke-width="6"/></g>`);
  figur3(add, 60 + 112 * geht + (geht ? 0 : 72), 462, .68, geht >= 1 ? "stolz" : geht > 0 ? ["steht", { schritt: geht * 3 * Math.PI }] : "steht", true);
  if (!licht) { text(add, EX + EA / 2, EY - EA / 2, "50 m²", 42); text(add, EX + EA + EB / 2, EY - EB / 2, "18 m²", 36); } 
  if (frage || da >= 8) { add(kasten(EX - 6, 440, EA + EB + 12, 46, { rx: 8, fill: "#fffdf6", stroke: RAND, "stroke-width": 3 })); text(add, EX + (EA + EB) / 2, 463, frage || "8 Stangen = 8√2 m ≈ 11,3 m", 34, frage ? "t-z" : ""); }
  $("blase-ende").hidden = !profAn || t < 5400; name(SE, frage ? "Zwei quadratische Leinwände hängen nebeneinander, 50 m² und 18 m² groß. Ihre unteren Kanten flattern. Gesucht ist, wie viele kurze Stangen so lang sind wie die eine lange." : "8 Stangen stecken unten in beiden Leinwänden, sie hängen glatt. Der Film läuft. Professor Daumen steht vor dem Projektor, sein Schatten ist riesig auf der Leinwand zu sehen.");
}
folge($("a-ende"), [
  { frage: "Untere Seite der großen Leinwand: 5√2 m. Untere Seite der kleinen Leinwand: 3√2 m. Eine kurze Stange ist √2 m lang. Wie viele kurze Stangen sind zusammen so lang wie die eine lange?", einheit: "Stangen", wert: 8, ok: "5√2 + 3√2 = 8√2. Das sind 8 kurze Stangen.", fehler: [[34, "Du hast 68 : 2 gerechnet, also mit den Flächen. Zähl die Stangen: 5 und 3."], [15, "Du hast 5 · 3 gerechnet. Die Stangen kommen hintereinander, also plus."], [5, "Das reicht nur für die große Leinwand."], [2, "Du hast abgezogen. Die Leinwände hängen nebeneinander."]], sonst: "Wie viele Stangen für die große, wie viele für die kleine Leinwand?", hilfen: ["Große Leinwand: 5 Stangen. Kleine Leinwand: 3 Stangen.", "5 + 3 = 8."] },
  { frage: "Die lange Stange ist also 8√2 m lang. Wie viele Meter sind das? Nimm den Taschenrechner und runde auf eine Stelle nach dem Komma.", einheit: "m", wert: 11.3, tol: .001, ok: "8 · √2 = 11,31… ≈ 11,3. Mit seinen 8,25 m wäre die Stange rund 3 m zu kurz gewesen.", fehler: [[4, "Du hast √(8 · 2) gerechnet. Es heißt aber 8 mal √2."], [11.31, "Fast. Gib nur eine Stelle nach dem Komma an."], [8.2, "Das ist √68, also der Fehler vom Professor."], [8.25, "Das ist √68, also der Fehler vom Professor."], [11.4, "Fast. 11,31: Die zweite Stelle ist eine 1, also abrunden."], [11, "Fast. Gib eine Stelle nach dem Komma an."]], sonst: "Tipp der Reihe nach: 8, mal, √, 2.", hilfen: ["√2 = 1,414…", "8 · 1,414… = 11,31…", "Gerundet: 11,3."] }],
  { zeig: i => { if (i < 2) return schluss(0, { frage: i ? "8√2 m ≈ ? m" : "? kurze Stangen" }); $("schluss").hidden = false; $("ende-titel").textContent = "Geschafft. Beide Leinwände hängen glatt."; $("ende-text").hidden = true; $("blase-ende").textContent = "Professor Daumen: „Die Leinwand ist glatt. Nur ich stehe im Bild.“"; spiel(SE, 5900, schluss); } });

/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-sorten", { gesicht: "verlegen", satz: "„Ich habe ein Tischbein aus √2 und eins aus √3. Darum rollt mir alles weg.“" });
nachAntwort("a-nenner-1", { gesicht: "erschrocken", seite: "links", satz: "„1 : 1,41421… Ich teile seit Dienstag. Es hört nicht auf.“" });
nachAntwort("a-alltag", { gesicht: "stolz", satz: "„Ich habe 34,6 m Kette verlegt. Jetzt stehe ich im Beet und komme nicht mehr heraus.“" });
starten();
