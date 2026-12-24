"use strict";
/* Lektion Wachstum. Zwei Bilder ziehen sich durch: die Tabelle mit Pfeilen von Zahl zu Zahl und der Graph im Koordinatensystem.
   Farben: Anfangswert a orange, Wachstumsfaktor q blau, lineares Wachstum grün, das Gesuchte lila. Jede Bewegung zeichnet das ganze Bild zur Zeit t, siehe bewegung.js. */
const OR = "var(--klein)", BL = "var(--gross)", LI = "var(--z)", GR = "var(--gut)", TX = "var(--text)";
const Z = (n, st = 4) => zahl(n, st).replace(/^(\d{2,3})(\d{3})(?=,|$)/, "$1\u00a0$2");
const hoch = n => String(n).replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
const zeigt = (e, u) => (e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)), e);
const leeren = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
/* „q^x“ in der Zeichnung hochstellen */
function stellung(e) {
  const t = e.textContent; if (!t.includes("^")) return e; e.replaceChildren();
  t.split(/(\^\w)/).forEach(s => { if (!s) return; if (s[0] !== "^") return e.append(el("tspan", {}, s)); e.append(el("tspan", { dy: -13, "font-size": "68%" }, s[1])); e.append(el("tspan", { dy: 13 }, "\u200b")); });
  return e;
}
const wort = (p, t, kl, anker) => stellung(schrift(p, t, kl, anker));
/* Bild ohne Bewegung nimmt Wiederholknopf und Festhalten wieder weg. Mit Bewegung läuft es einmal ab. */
function steht(svg, zeichne) { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); zeichne(1e9); }

/* ---------- Tabellen mit Pfeilen ----------
   Jede Tabelle: titel, kopf [oben, unten], xs, ys, mal: Text an den Pfeilen von Feld zu Feld ("" = Platz frei lassen), lin: grün statt blau,
   lang: Text am langen Pfeil vom ersten zum letzten Feld, rueck: Text am Pfeil zurück. neu: Ab diesem Feld erscheint eins nach dem anderen, je ms Millisekunden, ab = Start. */
function tabellen(svg, tabs, t = 1e9) {
  const hoehe = T => (T.titel ? 48 : 0) + (T.mal ? (T.titel ? 76 : 92) : 10) + 128 + (T.lang || T.rueck ? 88 : 12), add = leeren(svg, tabs.reduce((s, T) => s + hoehe(T) + 14, -6)); let y = 0;
  const bogen = (a, b, yy, tief, f, u) => zeigt(add(el("path", { d: `M${a} ${yy}Q${(a + b) / 2} ${yy - tief} ${b} ${yy}m-15 -11l15 11l-17 7`, fill: "none", stroke: f, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" })), u);
  for (const T of tabs) {
    const { titel, kopf, xs, ys, mal, lin, lang, rueck, neu = 99, ms = 700, ab = 400 } = T, f = lin ? GR : BL, kl = lin ? "t-gut" : "t-gross";
    const L = Math.max(...kopf.map(k => k.length)) * 19 + (xs.length > 6 ? 16 : 46), w = (712 - L) / xs.length, X = i => L + (i + .5) * w, da = i => i < neu ? 1 : (t - ab - (i - neu) * ms) / 250; let y0 = y;
    if (titel) { add(schrift([104, y0 + 26], titel, kl, "start")).dataset.name = 1; y0 += 48; }
    if (mal) { if (!titel) y0 += 16; mal.forEach((m, j) => { if (!m) return; bogen(X(j) + 12, X(j + 1) - 12, y0 + 68, 34, f, da(j + 1)); zeigt(add(wort([(X(j) + X(j + 1)) / 2, y0 + 22], m, m.includes("?") ? "t-z" : kl)), da(j + 1)).style.fontSize = m.includes("%") && w < 125 ? "27px" : ""; }); y0 += 76; } else y0 += 10;
    [xs, ys].forEach((r, k) => {
      const yy = y0 + k * 64; add(el("rect", { x: 8, y: yy, width: 704, height: 64, fill: k ? "none" : "var(--tipp)", stroke: "var(--leise)", "stroke-width": 3 })); add(schrift([20, yy + 34], kopf[k], "", "start"));
      r.forEach((v, i) => { add(linie([L + i * w, yy], [L + i * w, yy + 64], { stroke: "var(--leise)", "stroke-width": 3 })); if (v !== "") { const s = typeof v === "number" ? Z(v) : v, e = add(wort([X(i), yy + 34], s, k ? s.includes("?") ? "t-z" : i ? "" : "t-klein" : "")); if (k) zeigt(e, da(i)); } });
    });
    if (lang || rueck) { const a = X(rueck ? xs.length - 1 : 0), b = X(rueck ? 0 : xs.length - 1), yy = y0 + 136, s = lang || rueck;
      add(el("path", { d: `M${a} ${yy}V${yy + 18}H${b}V${yy + 4}m-10 11l10 -11l10 11`, fill: "none", stroke: BL, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" })); add(wort([(a + b) / 2, yy + 52], s, s.includes("?") ? "t-z" : "t-gross")).dataset.name = 2; }
    y += hoehe(T) + 14;
  }
  svg.setAttribute("aria-label", tabs.map(T => `Tabelle${T.titel ? " " + T.titel : ""}. ` + T.xs.map((x, i) => `${T.kopf[0]} ${x}: ${String(T.ys[i] === "" ? "leer" : T.ys[i]).replace("?", "gesucht")}.`).join(" ") + (T.mal?.some(Boolean) ? ` Von Feld zu Feld: ${T.mal.find(Boolean).replace("?", "gesucht")}.` : "") + (T.lang ? ` Vom ersten zum letzten Feld: ${T.lang}.` : "") + (T.rueck ? ` Vom letzten zum ersten Feld: ${T.rueck}.` : "")).join(" "));
}
const tabSteht = (id, ...T) => steht($(id), t => tabellen($(id), T, t));
const tabLaeuft = (id, ...T) => bewegung($(id), Math.max(...T.map(x => (x.ab ?? 400) + (x.xs.length - (x.neu ?? 99)) * (x.ms ?? 700))) + 300, t => tabellen($(id), T, t));
const voll = (n, x) => Array(n).fill(x), bis = n => Array.from({ length: n + 1 }, (_, i) => i), folge = (a, q, n) => bis(n).map(i => rund(a * q ** i, 6));

/* ---------- Koordinatensystem ----------
   xm, ym: Ende der Achsen, dy: Wert je Kästchen, ly: Abstand der Zahlen links, zy: Höhe eines Kästchens. xn, yn: was die Achsen zeigen.
   kurven: [{ f, farbe, strich, bis, name: [Text, x, dx, dy] }], punkte: [[x, y, Farbe, Text, dx, dy, Anker]], linieBei: [y, Text]. */
function koord(svg, { xm, ym, dy, ly = dy, zy = 40, xn, yn, kurven = [], punkte: ps = [], linieBei, skizze = false, nach, sag }) {
  const X0 = skizze ? 40 : 34 + String(ym).length * 19, T = 76, zx = (720 - X0 - 50) / xm, Y0 = T + ym / dy * zy, P = (a, b) => [X0 + a * zx, Y0 - b / dy * zy], add = leeren(svg, Y0 + (skizze ? 54 : 90)), a = { stroke: TX, "stroke-width": 4 }, gi = { stroke: "var(--linie)", "stroke-width": 2 };
  if (!skizze) { for (let i = 0; i <= xm; i++) add(linie(P(i, 0), P(i, ym), gi)); for (let j = 0; j <= ym; j += dy) add(linie(P(0, j), P(xm, j), gi)); }
  add(linie(P(0, 0), [P(xm, 0)[0] + 28, Y0], a)); add(linie(P(0, 0), [X0, T - 26], a)); add(el("path", { d: `M${P(xm, 0)[0] + 40} ${Y0}l-18 -10v20zM${X0} ${T - 38}l-10 18h20z`, fill: TX }));
  if (linieBei) add(linie(P(0, linieBei[0]), P(xm, linieBei[0]), { stroke: LI, "stroke-width": 4, "stroke-dasharray": "12 10" }));
  for (const k of kurven) {
    const q = [], e = Math.min(k.bis ?? xm + .2, xm + .2); for (let i = 0; i <= 120; i++) { const x = e * i / 120, y = k.f(x); if (y > ym + dy * .4 || y < 0) break; q.push(P(x, y)); }
    if (q.length > 1) add(el("polyline", { points: punkte(q), fill: "none", stroke: k.farbe || BL, "stroke-width": k.strich ? 8 : 6, "stroke-linecap": "round", "stroke-linejoin": "round", ...(k.strich ? { "stroke-dasharray": "2 15" } : {}) }));
  }
  if (!skizze) { for (let i = 0; i <= xm; i++) add(schrift([P(i, 0)[0], Y0 + 28], i)); for (let j = ly; j <= ym; j += ly) add(schrift([X0 - 14, P(0, j)[1] + 2], Z(j), "", "end")); }
  add(schrift([X0 + 22, 24], yn, "", "start")); add(schrift([712, Y0 + (skizze ? 32 : 68)], xn, "", "end"));
  for (const k of kurven) if (k.name) { const [n, x, dx, dyy, anker = "middle"] = k.name, p = P(x, k.f(x)), e = add(schrift([p[0] + dx, p[1] + dyy], n, "", anker)); e.style.fill = k.farbe || BL; }
  for (const [x, y, f = BL, s, dx = -18, dyy = -22, anker = "end"] of ps) { add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 10, fill: f })); if (s) { const e = add(wort([P(x, y)[0] + dx, P(x, y)[1] + dyy], s, "", anker)); e.style.fill = f; } }
  if (linieBei) add(schrift([X0 + 14, P(0, linieBei[0])[1] - 24], linieBei[1], "t-z", "start"));
  nach?.(add, P); svg.setAttribute("aria-label", sag);
}
const kSteht = (id, o) => steht($(id), () => koord($(id), o)), kLaeuft = (id, ms, o, links) => bewegung($(id), ms, t => koord($(id), o(t)), links);

/* ---------- Bausteine nur für diese Lektion ---------- */
const vorab = (ziel, n) => { ziel.querySelector("input").value = zahl(n, 6); ziel.querySelector("form").requestSubmit(); };
/* Mehrere kleine Fragen nacheinander auf einer Seite, wie in zinseszins.js. Wer in Schritt 1 schon das Endergebnis (auch) tippt, liegt nicht falsch. */
function reihe(ziel, schritte, wie = "Schritt") {
  let i = 0;
  const los = () => {
    const s = schritte[i], letzte = i === schritte.length - 1; s.vor?.();
    const frage = (s.text ? `<span class="story">${s.text}</span>` : "") + (schritte.length > 1 ? `${wie} ${i + 1} von ${schritte.length}: ` : "") + s.frage;
    const geschafft = () => {
      const v = "wert" in s ? lies(ziel.querySelector("input").value) : NaN;
      if (!letzte && s.auch != null && !nahe(v, s.wert, s.tol ?? .004) && nahe(v, s.auch, .006)) { i += s.sprung ?? 1; los(); return vorab(ziel, v); }
      s.nach?.(ziel); if (letzte) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = s.weiter || `${wie} ${i + 2}`;
      b.onclick = () => { i++; los(); ziel.querySelector("input, .auswahl button")?.focus({ preventScroll: true }); ziel.closest(".seite").querySelector(".rahmen").scrollIntoView({ block: "nearest" }); };
      ziel.querySelector(".antwort").append(b);
    };
    if ("wert" in s) return aufgabe(ziel, { einheit: "", tol: .004, ...s, frage, offen: !letzte, dann: geschafft });
    ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort");
    s.antworten.forEach(([t, stimmt, r]) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = t;
      b.onclick = () => {
        if (box.classList.contains("geloest")) return;
        aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${r}</p>`;
        if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; geschafft(); if (letzte) geloest(ziel, aus); } inSicht(aus);
      };
      box.querySelector(".auswahl").append(b);
    });
  };
  los();
}
/* Irrwege ohne doppelte Werte und ohne die richtige Lösung */
const sieb = (alle, soll, tol = .004) => alle.filter(([w], i) => Number.isFinite(w) && Math.abs(w - soll) > tol + .003 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) <= tol)).map(([wert, text]) => ({ wert, text, tol }));

/* ---------- Die Küche: Regal mit 18 Plätzen, danach stapeln sich die Gläser um den Professor ---------- */
const GLAS = '<rect x="-12" y="-24" width="24" height="24" rx="4" fill="#ecdcb4" stroke="#7a6a48" stroke-width="2"/><path d="M-12-17q6-4 12 0t12 0v-7h-24z" fill="#fff" opacity=".7"/><rect x="-11" y="-29" width="22" height="6" rx="2" fill="#b5562f" stroke="#7a3518" stroke-width="1.5"/>';
const PLATZ = i => i < 18 ? [48 + (i % 6) * 30, 168 + Math.floor(i / 6) * 66] : [395 + ((i - 18) % 8) * 28 + (Math.floor((i - 18) / 8) % 2) * 3, 372 - Math.floor((i - 18) / 8) * 29];
function kueche(svg, { sag = "", tafel = true } = {}) {
  svg.classList.add("kueche"); svg.setAttribute("viewBox", "0 -60 720 460"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", sag); svg.replaceChildren();
  const g = html => { const e = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); e.innerHTML = html; svg.append(e); return e; }, T = (x, y, s, mehr = "", anker = "start") => `<text x="${x}" y="${y}" text-anchor="${anker}" dominant-baseline="middle" style="font-size:31px;font-weight:700;${mehr}">${s}</text>`;
  g('<rect y="-60" width="720" height="432" fill="#e6f0ea"/><rect y="372" width="720" height="28" fill="#c9a877"/><path d="M0 372H720" stroke="#8a6a3e" stroke-width="4"/>');
  g('<path d="M26 106V372M220 106V372" stroke="#8a5a2e" stroke-width="8"/><path d="M26 106H220M26 172H220M26 238H220M26 304H220" stroke="#a87340" stroke-width="8"/>');
  g(`<rect x="250" y="-44" width="120" height="104" rx="6" fill="#fff" stroke="#24221f" stroke-width="3"/><path d="M250-38a6 6 0 0 1 6-6h108a6 6 0 0 1 6 6v32H250z" fill="#d6402b"/>${T(310, -23, "Tag", "fill:#fff;stroke:none;font-size:27px", "middle")}<text class="tag" x="310" y="30" text-anchor="middle" dominant-baseline="middle" style="font-size:46px;font-weight:800">0</text>`);
  if (tafel) g(`<rect x="400" y="-46" width="306" height="156" rx="6" fill="#2d4a3e" stroke="#8a6a3e" stroke-width="7"/>${[["Tag 0: 3 Gläser", "#fff"], ["Tag 1: 6 Gläser", "#fff"], ["Tag 7: ? Gläser", "#ffd34d"]].map(([s, f], i) => T(424, -14 + i * 47, s, `fill:${f};stroke:none`).replace("<text", '<text class="zeile"')).join("")}`);
  const p = g(`<g transform="scale(1.2)">${profBild("steht")}</g>`), stapel = g(""); p.style.transform = ort(495, 372);
  const alle = [];
  const setz = (n, u = 1, von = n) => { while (alle.length < n) { const e = el("g"); e.innerHTML = GLAS; stapel.append(e); alle.push(e); } alle.forEach((e, i) => { const [x, y] = PLATZ(i), k = n - von, los = i < von ? 1 : Math.min(Math.max((u * 1.5 - (i - von) / Math.max(k, 1)) * 2, 0), 1); e.style.display = i < n && los ? "" : "none"; e.style.transform = ort(x, y - 46 * (1 - los) ** 2); }); };
  return { g, p, setz, notiert: n => svg.querySelectorAll(".zeile").forEach((e, i) => { e.style.display = i < n ? "" : "none"; }), tag: n => { svg.querySelector(".tag").textContent = n; } };
}
const WINKT = ["steht", { arm: [112, 168, 1.35], gesicht: "erschrocken" }], STECKT = "„Im Rezept steht: jeden Tag füttern.“", FEST = "Eine Küche am Tag 4. Das Regal ist voll mit Gläsern. Daneben stapeln sich Gläser, nur der Kopf und eine Hand vom Professor schauen heraus. Auf der Tafel steht: Tag 0: 3 Gläser, Tag 1: 6 Gläser, Tag 7: gesucht.";
/* Denkblase: 3 Gläser, 6 Gläser, dann „?“. Am Schluss: Wie viele am Tag 7? */
const denkKalender = (g, x, y, wort, n) => { g.append(el("rect", { x: x - 52, y: y - 62, width: 104, height: 124, rx: 6, fill: "#fff", stroke: "#24221f", "stroke-width": 4 }), el("path", { d: `M${x - 50} ${y - 56}a4 4 0 0 1 4 -4h92a4 4 0 0 1 4 4v36h-100z`, fill: "#d6402b" })); denkText(g, x, y - 39, wort, 32, "#fff"); denkText(g, x, y + 24, n, 62); };
const denkGlas = (g, x, y, s) => { const e = el("g", { transform: `translate(${x} ${y + 14 * s}) scale(${s})`, "stroke-linejoin": "round" }); e.innerHTML = GLAS; g.append(e); };
const wieWeiter = g => { denkText(g, 256, -56, "3", 74); denkGlas(g, 303, -56, 2); denkPfeil(g, [341, -56], [373, -56]); denkText(g, 412, -56, "6", 74); denkGlas(g, 459, -56, 2); denkPfeil(g, [497, -56], [529, -56]); denkText(g, 590, -56, "?", 110, DENKFRAGE); };
const immerDrei = g => denkText(g, 451, -56, "+3   +3   +3", 78, "#b84a00"); // sein Denkfehler: jeden Tag gleich viel dazu
const amTagSieben = g => { denkKalender(g, 318, -56, "Tag", "7"); denkPfeil(g, [396, -56], [450, -56]); denkText(g, 510, -56, "?", 120, DENKFRAGE); denkGlas(g, 592, -56, 2.7); };
async function szeneTeig(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true; ziel.innerHTML = "<svg></svg>";
  const svg = ziel.firstChild, letzt = "„Im Rezept steht: jeden Tag füttern.“", z = kueche(svg, { tafel: false, sag: "Eine Küche mit einem Regal. Am Tag 0 stehen 3 Gläser Sauerteig darin, am Tag 1 sind es 6. In der Denkblase von Professor Daumen sind 3 Gläser, dann 6 Gläser, dann ein Fragezeichen. Dann denkt er: jeden Tag 3 dazu. Am Tag 2 sind es 12 Gläser, am Tag 3 sind es 24. Am Tag 4 ist das Regal voll, und die Gläser stapeln sich um den Professor, nur sein Kopf und eine Hand schauen heraus. In der Denkblase stehen jetzt der Tag 7 und ein Glas mit Fragezeichen." });
  denkRaum(svg, 200, "#e6f0ea"); svg.querySelector(".tag").parentNode.setAttribute("transform", "translate(-187 0)"); // Der Kalender rückt über das Regal, sonst liegt die Blase darauf
  const frage = () => denkBlase(svg, { x: 200, y: -192, b: 506, h: 272, kopf: [556, 196] }, amTagSieben);
  if (ruhig) { z.tag(4); z.setz(48); profHaltung(z.p, WINKT); frage(); sag(letzt); return fertig(); }
  const zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, u * ms); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  const neu = async (d, ms) => { z.tag(d); await zeit(ms, u => z.setz(3 * 2 ** d, u, 3 * 2 ** (d - 1))); };
  z.setz(3); profHaltung(z.p, ["steht", { arm: [40, 150] }]); await warte(700); if (alt()) return;
  await neu(1, 500); if (alt()) return; await warte(150); if (alt()) return;
  await denkAblauf(svg, alt, { x: 200, y: -192, b: 506, h: 272, kopf: [502, 196] }, wieWeiter, immerDrei); if (alt()) return;
  profHaltung(z.p, "steht"); sag("„Das Regal reicht bis Tag 5.“");
  for (const [d, ms] of [[2, 700], [3, 900], [4, 1100]]) { if (d === 4) { blase.hidden = true; profGesicht(z.p, "erschrocken"); } await neu(d, ms); if (alt()) return; await warte(d === 4 ? 150 : 350); if (alt()) return; }
  profHaltung(z.p, WINKT); sag(letzt); await warte(450); if (alt()) return;
  await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}

/* ---------- 1 Der Teig ---------- */
beimZeigen["teig-1"] = einmal(filmBuehne($("teig-1"), szeneTeig));
{ const z = kueche($("b1"), { sag: FEST }); z.tag(4); z.setz(48); profHaltung(z.p, WINKT); }
let tipp = "";
{ const ziel = $("a-tipp"); ziel.innerHTML = `<div class="aufgabe"><p>Was vermutest du: Wie viele Gläser sind es am Tag 7?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const aus = ziel.querySelector(".antwort");
  ["24 Gläser", "ungefähr 100 Gläser", "fast 400 Gläser"].forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t[0].toUpperCase() + t.slice(1);
    b.onclick = () => { const neu = !tipp; tipp = t; ziel.querySelectorAll(".auswahl button").forEach(x => { x.style.borderColor = x === b ? "var(--akzent)" : ""; });
      aus.className = "antwort hinweis" + (neu ? "" : " mit-pfeil"); const p = aus.querySelector("p") || aus.appendChild(document.createElement("p")); p.innerHTML = `Du vermutest: <strong>${t}</strong>. Ob das stimmt, rechnest du am Ende selbst aus.`; if (neu) geloest(ziel, aus); inSicht(aus); };
    ziel.querySelector(".auswahl").append(b); }); }

const GED = m => ({ titel: "Gedacht", lin: true, kopf: ["Tag", "Gläser"], xs: bis(4), ys: [3, 6, "", "", "?"], mal: voll(4, "+ 3"), ...m }), WIR = m => ({ titel: "Wirklich", kopf: ["Tag", "Gläser"], xs: bis(4), ys: [3, 6, "", "", "?"], mal: voll(4, "· 2"), ...m });
const G5 = folge(3, 2, 4), L5 = [3, 6, 9, 12, 15];
reihe($("a-zwei"), [
  { frage: "Wie viele Gläser wären es am Tag 4, wenn jeden Tag 3 dazukommen?", einheit: "Gläser", wert: 15, vor: () => tabSteht("b2", GED()), nach: () => tabLaeuft("b2", GED({ ys: L5, mal: voll(4, "+ 3"), neu: 1 })), ok: "3 + 3 + 3 + 3 + 3 = 15. Diese 15 Gläser hätten gut ins Regal gepasst.",
    fehler: [{ wert: 12, text: "4-mal 3 Gläser kommen dazu, das stimmt. Die 3 Gläser vom Anfang gehören auch dazu." }, { wert: 48, text: "So viele sind es wirklich. Hier geht es um das, was der Professor dachte: jeden Tag 3 dazu." }, { wert: 18, text: "18 wären es am Tag 5." }], sonst: "Fang bei 3 an und zähl für jeden der 4 Tage 3 dazu.", hilfen: ["Tag 0: 3 Gläser. Tag 1: 6 Gläser.", "Tag 2: 9 Gläser. Tag 3: 12 Gläser.", "Tag 4: 12 + 3 = 15 Gläser."] },
  { text: "In Wirklichkeit wird der Teig jeden Tag doppelt so viel.", frage: "Wie viele Gläser sind es wirklich am Tag 4?", einheit: "Gläser", wert: 48, vor: () => tabSteht("b2", WIR()), nach: () => tabLaeuft("b2", WIR({ ys: G5, mal: voll(4, "· 2"), neu: 1 })), ok: "3, 6, 12, 24, 48. Jeden Tag geht es mal 2.",
    fehler: [{ wert: 24, text: "Das ist erst Tag 3. Es geht noch einmal mal 2." }, { wert: 15, text: "So wäre es, wenn jeden Tag 3 dazukommen. Der Teig wird aber jeden Tag doppelt so viel." }, { wert: 12, text: "Das ist erst Tag 2." }, { wert: 96, text: "Das ist schon Tag 5." }], sonst: "Verdopple jeden Tag die Zahl vom Tag davor.", hilfen: ["Tag 1: 3 · 2 = 6. Tag 2: 6 · 2 = 12.", "Tag 3: 12 · 2 = 24.", "Tag 4: 24 · 2 = 48."] },
  { frage: "Warum kommen wirklich jeden Tag mehr Gläser dazu als am Tag davor?", vor: () => tabSteht("b2", WIR({ ys: G5, mal: ["+ 3", "+ 6", "+ 12", "+ 24"] })), nach: () => tabLaeuft("b2", GED({ ys: L5, mal: voll(4, "+ 3"), neu: 1 }), WIR({ ys: G5, mal: voll(4, "· 2"), neu: 1 })), antworten: [
    ["Weil auch der neue Teig wieder mehr wird.", true, "Am Tag 1 wachsen nicht nur die 3 alten Gläser, sondern alle 6. Am Tag 2 wachsen alle 12."], ["Weil der Professor jeden Tag etwas mehr als das Doppelte daraus macht.", false, "Es ist jeden Tag genau das Doppelte. Aber das Doppelte wovon?"], ["Weil jeden Tag 3 Gläser mehr dazukommen als am Tag davor.", false, "Schau auf die Pfeile: + 3, + 6, + 12, + 24. Der Unterschied ist nicht immer 3."]] }]);

{ const T = [GED({ titel: "Lineares Wachstum", ys: L5, mal: voll(4, "+ 3") }), WIR({ titel: "Exponentielles Wachstum", ys: G5, mal: voll(4, "· 2") })], s = $("b3"); steht(s, () => tabellen(s, T));
  beimZeigen.arten = einmal(() => { bewegung(s, 3400, t => { tabellen(s, T); if (t > 3300) return; const n = s.querySelectorAll("[data-name]"); nameFliegt(n[0], t, 200, [260, 150]); nameFliegt(n[1], t, 1700, [260, 400]); }); s.closest(".rahmen").classList.remove("klebt"); }); }

const XY = m => ({ kopf: ["x", "y"], xs: bis(3), mal: voll(3, "?"), ...m });
reihe($("a-welche"), [
  { frage: "Welche Art von Wachstum zeigt die Tabelle?", vor: () => tabSteht("b4", XY({ ys: [2, 6, 18, 54] })), nach: () => tabLaeuft("b4", XY({ ys: [2, 6, 18, 54], mal: voll(3, "· 3"), neu: 1 })), antworten: [["linear", false, "Zieh Nachbarn ab: 6 − 2 = 4, aber 18 − 6 = 12. Es kommt nicht immer gleich viel dazu."], ["exponentiell", true, "6 : 2 = 3, 18 : 6 = 3, 54 : 18 = 3. Es geht jedes Mal mal 3."]] },
  { frage: "Welche Art von Wachstum zeigt diese Tabelle?", vor: () => tabSteht("b4", XY({ ys: [7, 14, 21, 28] })), nach: () => tabLaeuft("b4", XY({ lin: true, ys: [7, 14, 21, 28], mal: voll(3, "+ 7"), neu: 1 })), antworten: [["linear", true, "14 − 7 = 7, 21 − 14 = 7, 28 − 21 = 7. Es kommt jedes Mal 7 dazu."], ["exponentiell", false, "Nur vom ersten zum zweiten Wert ist es das Doppelte. 21 ist nicht das Doppelte von 14."]] },
  { text: "Hier kennst du nur zwei Werte.", frage: "Welche Art von Wachstum ist das?", vor: () => tabSteht("b4", XY({ ys: [5, 10, "", ""] })), nach: () => tabLaeuft("b4", XY({ titel: "So geht es linear weiter", lin: true, ys: [5, 10, 15, 20], mal: voll(3, "+ 5"), neu: 2 }), XY({ titel: "So geht es exponentiell weiter", ys: [5, 10, 20, 40], mal: voll(3, "· 2"), neu: 2 })), antworten: [
    ["Linear, denn es kommen 5 dazu.", false, "Das kann sein. Es kann aber auch mal 2 gegangen sein."], ["Exponentiell, denn es ist doppelt so viel.", false, "Das kann sein. Es können aber auch 5 dazugekommen sein."], ["Das weiß man bei zwei Werten noch nicht.", true, "Es kann + 5 oder · 2 gewesen sein. Erst der dritte Wert zeigt es. Genau das ist dem Professor passiert: Er hat nur 3 und 6 angeschaut."]] }], "Frage");

const VA = x => 40 + 20 * x, VB = x => 10 * 2 ** x;
const VG = m => ({ xm: 4, ym: 160, dy: 20, zy: 44, xn: "Stunden", yn: "Aufrufe", kurven: [{ f: VA, farbe: GR, strich: true, name: ["A", 2, 0, -36] }, { f: VB, name: ["B", 2, 30, 26] }], punkte: bis(4).flatMap(x => [[x, VA(x), GR], [x, VB(x), BL]]), sag: "Koordinatensystem. Rechts die Stunden von 0 bis 4, nach oben die Aufrufe bis 160. Video A ist eine Gerade durch 40, 60, 80, 100 und 120. Video B ist eine Kurve durch 10, 20, 40, 80 und 160.", ...m });
reihe($("a-ueberholen"), [
  { frage: "Bei welcher vollen Stunde hat Video B zum ersten Mal mehr Aufrufe als Video A?", einheit: "Stunden", wert: 4, vor: () => kSteht("b5", VG()), nach: () => kLaeuft("b5", 2600, t => { const x = 4.2 * weich(t, 300, 2000); return VG({ kurven: VG().kurven.map(k => ({ ...k, bis: x })), punkte: VG().punkte.filter(p => p[0] <= x + .01) }); }, 54), ok: "Nach 3 Stunden: A hat 100, B hat 80. Nach 4 Stunden: A hat 120, B hat 160.",
    fehler: [{ wert: 3, text: "Schau genau über die 3: A hat 100 Aufrufe, B erst 80." }, { wert: 160, text: "160 Aufrufe hat B dann. Gefragt sind die Stunden." }, { wert: 0, text: "Am Anfang hat A mehr: 40 gegen 10." }], sonst: n => n > 3 && n < 4 ? "Dort kreuzen sich die beiden Graphen ungefähr. Gefragt ist die erste volle Stunde danach." : "Such im Bild die erste Stunde, bei der der Punkt von B über dem Punkt von A liegt.", hilfen: ["Lies für jede Stunde beide Punkte ab.", "Nach 3 Stunden: A 100, B 80. A liegt noch vorn.", "Nach 4 Stunden: A 120, B 160. Jetzt liegt B vorn. Also 4."] },
  { text: "Beide Videos bekommen weiter so Aufrufe wie bisher.", frage: "Kann Video A später wieder an B vorbeiziehen?", vor: () => kSteht("b5", VG()), nach: () => kLaeuft("b5", 3600, t => { const x = 7.1 * weich(t, 300, 3000); return VG({ xm: 7, ym: 1280, dy: 160, ly: 320, zy: 44, kurven: [{ f: VA, farbe: GR, strich: true, bis: x, ...(x > 6 ? { name: ["A", 6, 0, -32] } : {}) }, { f: VB, bis: x, ...(x > 6 ? { name: ["B", 5, -34, -20] } : {}) }], punkte: bis(7).filter(i => i <= x + .01).flatMap(i => [[i, VA(i), GR], [i, VB(i), BL]]), sag: "Dieselben Videos bis Stunde 7. A hat dann 180 Aufrufe, B hat 1280." }); }, 54), antworten: [
    ["Ja, A holt wieder auf.", false, "A bekommt jede Stunde 20 dazu. Wie viele bekommt B in der fünften Stunde dazu?"], ["Nein, der Abstand wird immer größer.", true, "A bekommt jede Stunde 20 dazu. B bekommt in der fünften Stunde 160 dazu, dann 320, dann 640. Nach 7 Stunden hat A 180 und B 1280 Aufrufe. Beim Malnehmen mit einer Zahl größer als 1 ist das immer so: Am Anfang kann das lineare Wachstum vorn liegen, irgendwann überholt das exponentielle."]] }]);

/* ---------- 2 Die Formel ---------- */
const KU = m => ({ kopf: ["Tag", "Gläser"], xs: bis(4), ys: [3, "", "", "", "?"], mal: voll(4, "· 2"), ...m });
reihe($("a-kurz"), [
  { text: "Bis zum Tag 4 rechnest du 3 · 2 · 2 · 2 · 2.", frage: "Wie schreibt man diese Rechnung kurz?", vor: () => tabSteht("f1", KU({ lang: "· ?" })), nach: () => tabLaeuft("f1", KU({ ys: G5, lang: "· 2⁴", neu: 1 })), antworten: [["3 · 2 · 4", false, "Das wäre 24. Die 2 steht aber 4-mal da, mit Malzeichen dazwischen."], ["6⁴", false, "6⁴ = 6 · 6 · 6 · 6. Dann stünde auch die 3 viermal da. Sie steht aber nur einmal da."], ["3 · 2⁴", true, "Die 3 steht einmal da, die 2 steht 4-mal da. So kommst du in einem Schritt vom Tag 0 zum Tag 4: 3 · 2⁴ = 3 · 16 = 48."]] },
  { frage: "Wie viele Gläser sind es am Tag 5? Rechne in einem Schritt vom Tag 0.", einheit: "Gläser", wert: 96, vor: () => tabSteht("f1", KU({ xs: bis(5), ys: [3, "", "", "", "", "?"], mal: voll(5, "· 2"), lang: "· 2⁵" })), nach: () => tabLaeuft("f1", KU({ xs: bis(5), ys: folge(3, 2, 5), mal: voll(5, "· 2"), lang: "· 2⁵", neu: 1, ms: 500 })), ok: "3 · 2⁵ = 3 · 32 = 96. Erst hoch rechnen, dann mal 3.",
    fehler: [{ wert: 30, text: "2⁵ heißt nicht 2 · 5. Die 2 steht 5-mal da: 2 · 2 · 2 · 2 · 2." }, { wert: 7776, text: "Du hast 3 · 2 = 6 zuerst gerechnet. Die 5 gehört nur zur 2. Rechne zuerst 2⁵." }, { wert: 48, text: "Das ist erst Tag 4." }, { wert: 32, text: "2⁵ = 32 stimmt. Am Anfang waren es aber schon 3 Gläser." }, { wert: 192, text: "Das ist schon Tag 6." }], sonst: "Rechne zuerst 2⁵ aus, dann mal 3.", hilfen: ["2⁵ = 2 · 2 · 2 · 2 · 2.", "2⁵ = 32.", "3 · 32 = 96."] }]);

/* Pfeile von Punkt zu Punkt: jedes Mal mal q */
const malPfeile = n => (add, P) => { for (let i = 0; i < n; i++) { const a = P(i, 3 * 2 ** i), b = P(i + 1, 6 * 2 ** i), h = b[1] - (i < 2 ? 84 : 54), c = [a[0] + (b[0] - a[0]) * (i < 2 ? .5 : .3), h], z = [b[0] - 5, b[1] - 15], w = Math.atan2(z[1] - c[1], z[0] - c[0]) * 180 / Math.PI;
  add(el("path", { d: `M${a[0] + 2} ${a[1] - 15}Q${c[0]} ${c[1]} ${z[0]} ${z[1]}`, fill: "none", stroke: BL, "stroke-width": 3.5, "stroke-linecap": "round" })); add(el("path", { d: "M-17 -9L0 0L-17 9", fill: "none", stroke: BL, "stroke-width": 3.5, "stroke-linecap": "round", transform: `translate(${z[0]} ${z[1]}) rotate(${w})` }));
  add(schrift(i < 2 ? [a[0] + (b[0] - a[0]) * .5, (a[1] + b[1]) / 2 - (i ? 88 : 78)] : [a[0] - (i === 2 ? 2 : 14), (a[1] + b[1]) / 2 - (i === 2 ? 46 : 20)], "· 2", "t-gross")); } };
const FG = m => ({ xm: 4, ym: 48, dy: 3, ly: 12, zy: 23, xn: "x (Tage)", yn: "y (Gläser)", kurven: [{ f: x => 3 * 2 ** x, name: ["y = 3 · 2^x", 1.1, 0, -232] }], punkte: [[0, 3, OR, "a = 3", 20, -28, "start"], [1, 6], [2, 12], [3, 24], [4, 48]], nach: malPfeile(4), sag: "Graph von y gleich 3 mal 2 hoch x. Er beginnt auf der y-Achse bei 3 und geht durch 6, 12, 24 und 48.", ...m });
kSteht("f2", FG()); stellung([...$("f2").querySelectorAll("text")].find(e => e.textContent.includes("^")));
beimZeigen.formel = einmal(() => { bewegung($("f2"), 3300, t => { const x = 4.2 * weich(t, 1300, 1800); koord($("f2"), FG({ kurven: [{ ...FG().kurven[0], bis: x, name: x > 4.1 ? FG().kurven[0].name : undefined }], punkte: FG().punkte.filter(p => p[0] <= x + .01), nach: malPfeile(Math.min(4, Math.floor(x + .01))) })); const e = [...$("f2").querySelectorAll("text")]; e.filter(q => q.textContent.includes("^")).forEach(stellung); const a = e.find(q => q.textContent === "a = 3"); nameFliegt(a, t, 200, [400, 200], [$("f2").querySelector("circle")]); }, 40); $("f2").closest(".rahmen").classList.remove("klebt"); });

tabSteht("f3", { kopf: ["Stunde", "Zahl"], xs: bis(4), ys: [160, "", "", "", "?"], mal: voll(4, "+ 50 %") });
$("heft-1").innerHTML = heftSchritte([
  ["Schreib auf, was du weißt.", "a = 160, x = 4"], ["100 % sind schon da, 50 % kommen dazu. Schreib das als Kommazahl. Das ist q.", "150 % = 1,5<br>q = 1,5"], ["Schreib die Formel hin.", "y = a · q<sup>x</sup>"], ["Setz die Zahlen ein.", "y = 160 · 1,5⁴"], ["Tipp alles auf einmal in den Taschenrechner. Die Taste für „hoch“ heißt x<sup>y</sup>, y<sup>x</sup>, x<sup>■</sup> oder ^.", `<span class="tasten">${["160", "×", "1,5", "x<sup>y</sup>", "4", "="].map((t, i) => `<kbd${i === 3 ? ' class="hochtaste"' : ""}>${t}</kbd>`).join("")}</span>y = 810`], ["Schreib eine Antwort. Es wird mehr, das passt.", "Es sind 810 Bakterien."]]);

const AP = m => ({ kopf: ["Woche", "Nutzer"], xs: bis(3), ys: [2000, "", "", "?"], mal: voll(3, "+ 10 %"), ...m });
reihe($("a-app"), [
  { frage: "Welche Rechnung passt?", weiter: "Schritt 2: ausrechnen", vor: () => tabSteht("f4", AP()), nach: () => tabSteht("f4", AP({ mal: voll(3, "· 1,1"), lang: "· 1,1³" })), antworten: [["2000 · 0,1³", false, "Mal 0,1 heißt: Es bleiben nur 10 % übrig. Es kommen aber 10 % dazu."], ["2000 + 3 · 200", false, "200 kommen nur in der ersten Woche dazu. Danach sind es 10 % von mehr Nutzern."], ["2000 · 1,1³", true, "100 % + 10 % = 110 % = 1,1. Das geht 3 Wochen lang."], ["2000 · 1,1 · 3", false, "Mal 3 wäre 3-mal so viel. Es geht aber dreimal hintereinander mal 1,1."]] },
  { frage: "Wie viele Nutzer sind es nach 3 Wochen?", einheit: "Nutzer", wert: 2662, vor: () => tabSteht("f4", AP({ mal: voll(3, "· 1,1"), lang: "· 1,1³" })), nach: () => tabLaeuft("f4", AP({ ys: folge(2000, 1.1, 3), mal: voll(3, "· 1,1"), lang: "· 1,1³", neu: 1 })), ok: "2000 · 1,1³ = 2662.", fehler: sieb([[2600, "Du hast jede Woche 200 dazugezählt. In der zweiten Woche sind es aber 10 % von 2200."], [6600, "1,1³ heißt nicht 1,1 · 3."], [2, "Mal 0,1 wäre viel zu wenig. Es kommen 10 % dazu, also mal 1,1."], [2420, "Das sind erst 2 Wochen."], [662, "So viele sind dazugekommen. Gefragt sind alle."], [2928.2, "Das sind schon 4 Wochen."]], 2662), sonst: "Tipp 2000 × 1,1 in den Taschenrechner, dann die Taste für „hoch“ (^ oder xʸ), dann 3 und =.", hilfen: ["Rechne 2000 · 1,1³.", "1,1³ = 1,1 · 1,1 · 1,1 = 1,331.", "2000 · 1,331 = 2662."] }]);

/* ---------- 3 Es wird weniger ---------- */
/* Flummi: hoehen in cm, die letzte darf "?" sein. t: Er springt die Bahn entlang. */
function ball(svg, hoehen, t = 1e9) {
  const add = leeren(svg, 346), Y0 = 316, S = 2.4, B = [0, 50, 320, 520, 700], H = hoehen.filter(h => h !== "?"), weg = [], mitte = i => i ? (B[i] + B[i + 1]) / 2 : 50;
  for (let i = 0; i <= 40; i++) weg.push([50, Y0 - 100 * S * (1 - (i / 40) ** 2), 0]);
  H.slice(1).forEach((h, k) => { for (let i = 1; i <= 80; i++) { const u = i / 80; weg.push([B[k + 1] + (B[k + 2] - B[k + 1]) * u, Y0 - h * S * 4 * u * (1 - u), k + 1]); } });
  add(linie([4, Y0 + 3], [716, Y0 + 3], { stroke: TX, "stroke-width": 5 }));
  const n = Math.max(1, Math.round((weg.length - 1) * Math.min(Math.max((t - 300) / (900 * H.length), 0), 1))), q = t < 1e8 ? weg.slice(0, n + 1) : H.length > 1 ? weg : weg.slice(0, 1);
  if (q.length > 1) add(el("polyline", { points: punkte(q), fill: "none", stroke: "var(--leise)", "stroke-width": 4, "stroke-dasharray": "3 10", "stroke-linecap": "round" }));
  hoehen.forEach((h, i) => { const x = mitte(i), y = h === "?" ? Y0 : Y0 - h * S, da = t >= 1e8 || i === 0 || q.length > 40 + i * 80 - 40;
    if (h === "?") { const hs = hoehen[i - 1] * .65 * S, q = []; for (let k = 0; k <= 40; k++) { const u = k / 40; q.push([B[i] + (B[i + 1] - B[i]) * u, Y0 - hs * 4 * u * (1 - u)]); } // Höhe absichtlich falsch: Sie soll nichts verraten
      add(el("polyline", { points: punkte(q), fill: "none", stroke: LI, "stroke-width": 4, "stroke-dasharray": "10 10" })); add(schrift([712, 26], "Skizze, nicht maßstäblich", "", "end")); return add(schrift([x, Y0 - hs - 24], "? cm", "t-z")); } if (!da) return;
    add(linie([x, Y0], [x, y], { stroke: i ? TX : OR, "stroke-width": 4 })); add(i ? schrift([x, y - 24], `${Z(h)} cm`) : schrift([x - 40, y - 38], "100 cm", "t-klein", "start")); });
  const e = q[q.length - 1]; add(el("circle", { cx: e[0], cy: Math.min(e[1], Y0 - 13), r: 15, fill: "#d6402b", stroke: "#7a1f14", "stroke-width": 3 }));
  svg.setAttribute("aria-label", `Ein Flummi fällt aus 100 cm Höhe und springt. ${hoehen.slice(1).map((h, i) => `Nach Aufprall ${i + 1}: ${h === "?" ? "gesucht" : Z(h) + " cm"}.`).join(" ")}`);
}
const bs = h => steht($("w1"), t => ball($("w1"), h, t)), bl = h => bewegung($("w1"), 300 + 900 * h.length, t => ball($("w1"), h, t), 70);
reihe($("a-ball"), [
  { frage: "Wie hoch springt der Flummi nach dem ersten Aufprall?", einheit: "cm", wert: 80, vor: () => bs([100, "?"]), nach: () => bl([100, 80]), ok: "20 % von 100 cm sind 20 cm. 100 cm − 20 cm = 80 cm.", fehler: [{ wert: 20, text: "20 cm fehlen. Wie hoch springt er also noch?" }, { wert: 120, text: "Er springt weniger hoch als davor, nicht höher." }], sonst: "Wie viel sind 20 % von 100 cm? Zieh das ab.", hilfen: ["20 % von 100 cm sind 20 cm.", "Um so viel springt er weniger hoch.", "100 − 20 = 80."] },
  { text: "Erst 100 cm, dann 80 cm. Auch bei einer Abnahme kommst du mit Malnehmen von einer Höhe zur nächsten.", frage: "Mit welcher Zahl nimmst du mal, wenn es 20 % weniger werden?", wert: .8, tol: .0004, vor: () => bs([100, 80]), ok: `Von 100 % bleiben 100 % − 20 % = 80 % übrig, also mal 0,8. Für p % weniger gilt: <span style="white-space:nowrap">q = 1 − ${bruch("p", "100")}.</span> Hier ist p = 20, also q = 1 − 0,2 = 0,8.`,
    fehler: [{ wert: .2, text: "Mal 0,2 sind 20 % von der Höhe: 100 cm · 0,2 = 20 cm. So viel fällt weg. Du brauchst, was übrig bleibt." }, { wert: 1.2, text: "Mal 1,2 heißt 20 % mehr. Er springt aber weniger hoch." }, { wert: 80, text: "80 % ist richtig. Schreib das noch als Kommazahl." }, { wert: 20, text: "20 % fallen weg. Wie viel Prozent bleiben übrig? Schreib das als Kommazahl." }, { wert: -.2, text: "0,2 fällt weg, das stimmt. Vorher waren es 100 %, also 1. Was bleibt übrig?" }, { wert: 1.25, text: "Mal 1,25 bringt dich von 80 zurück zu 100. Gesucht ist der Weg von 100 zu 80." }], sonst: "Wie viel Prozent bleiben übrig, wenn 20 % wegfallen? Schreib das als Kommazahl.", hilfen: ["Vorher sind es 100 %. 20 % fallen weg.", "100 % − 20 % = 80 %.", "80 % = 80 : 100 = 0,8."] },
  { text: "Nach jedem Aufprall geht es mal 0,8.", frage: "Wie hoch springt der Flummi nach dem zweiten Aufprall?", einheit: "cm", wert: 64, vor: () => bs([100, 80, "?"]), nach: () => bl([100, 80, 64, 51.2]), ok: "80 cm · 0,8 = 64 cm. In einem Schritt: 100 cm · 0,8² = 64 cm. Nach dem dritten Aufprall sind es 100 cm · 0,8³ = 51,2 cm.", fehler: [{ wert: 60, text: "Es fallen nicht noch einmal 20 cm weg, sondern 20 % von 80 cm." }, { wert: 16, text: "16 cm fallen weg. Gefragt ist, wie hoch er noch springt." }, { wert: 51.2, text: "Das ist schon der dritte Aufprall." }], sonst: "Nimm die 80 cm noch einmal mal 0,8.", hilfen: ["Nach dem ersten Aufprall waren es 80 cm.", "Jetzt noch einmal mal 0,8: 80 · 0,8.", "80 · 0,8 = 64."] }]);

const AG = m => ({ xm: 6, ym: 80, dy: 10, ly: 20, zy: 40, xn: "x", yn: "y", kurven: [{ f: x => 80 * .5 ** x, bis: 3 }], punkte: [[0, 80, OR], [1, 40], [2, 20], [3, 10]], sag: "Graph von y gleich 80 mal 0,5 hoch x. Er fällt von 80 auf 40, 20 und 10. Bei x gleich 4 ist der Wert gesucht.", ...m });
const AF = (add, P) => add(schrift([P(4, 0)[0], P(0, 0)[1] + 66], "y = ?", "t-z"));
reihe($("a-achse"), [
  { frage: "Bei x = 3 ist y = 10. Wie groß ist y bei x = 4?", wert: 5, vor: () => kSteht("w2", AG({ nach: AF })), nach: () => kSteht("w2", AG({ kurven: [{ f: x => 80 * .5 ** x, bis: 4 }], punkte: [...AG().punkte, [4, 5, BL, "5", 0, -34, "middle"]] })), ok: "10 · 0,5 = 5. Mal 0,5 heißt: Es bleibt die Hälfte.", fehler: [{ wert: 0, text: "Es geht nicht jedes Mal 10 herunter. Es bleibt jedes Mal die Hälfte." }, { wert: 9.5, text: "Du hast 0,5 abgezogen. Es geht aber mal 0,5." }, { wert: 20, text: "Das ist y bei x = 2. Es wird weniger." }], sonst: "Von x = 3 zu x = 4 geht es noch einmal mal 0,5.", hilfen: ["Bei x = 3 ist y = 10.", "Mal 0,5 heißt: Es bleibt die Hälfte.", "10 · 0,5 = 5."] },
  { text: "80, 40, 20, 10, 5, … In jedem Schritt bleibt die Hälfte.", frage: "Wird y irgendwann genau 0, wenn du immer weiterrechnest?", vor: () => kSteht("w2", AG({ kurven: [{ f: x => 80 * .5 ** x, bis: 4 }], punkte: [...AG().punkte, [4, 5]] })), nach: () => kLaeuft("w2", 2600, t => { const x = 6.2 * weich(t, 300, 2200); return AG({ kurven: [{ f: v => 80 * .5 ** v, bis: x }], punkte: bis(6).filter(i => i <= x + .01).map(i => [i, 80 * .5 ** i, i ? BL : OR]), sag: "Der Graph kommt der x-Achse immer näher, erreicht sie aber nicht." }); }, 70), antworten: [
    ["Ja, bei x = 5.", false, "Bei x = 5 ist y die Hälfte von 5, also 2,5."], ["Ja, aber erst viel später.", false, "Nimm irgendeine Zahl größer als 0. Kann ihre Hälfte 0 sein?"], ["Nein, nie.", true, "Die Hälfte von etwas ist nie 0. Der Graph kommt der x-Achse immer näher, erreicht sie aber nicht. Das gilt für jedes q zwischen 0 und 1. Im Bild sieht es bald so aus, als läge er darauf, weil der Abstand so klein ist."]] }]);

const KF0 = m => ({ kopf: ["Stunden", "mg"], xs: ["0", "15"], ys: [80, "?"], ...m }), KF = m => ({ kopf: ["Stunden", "mg"], xs: [0, 5, 10, 15], ys: [80, "", "", "?"], mal: voll(3, "· 0,5"), ...m });
reihe($("a-koffein"), [
  { frage: "Wie oft halbiert sich das Koffein in 15 Stunden?", einheit: "-mal", wert: 3, auch: 10, sprung: 2, vor: () => tabSteht("w3", KF0({ mal: ["Wie oft · 0,5?"] })), nach: () => tabLaeuft("w3", KF({ neu: 1 })), ok: "15 : 5 = 3. Ein Schritt dauert hier 5 Stunden. Darum ist x = 3 und nicht 15: x zählt die Schritte.",
    fehler: [{ wert: 15, text: "15 sind die Stunden. Für eine Halbierung braucht der Körper aber 5 Stunden." }, { wert: 5, text: "5 Stunden dauert eine Halbierung. Wie oft passen sie in 15 Stunden?" }, { wert: 75, text: "Teile, statt malzunehmen: Wie oft passen 5 Stunden in 15 Stunden?" }, { wert: 40, text: "40 mg sind es nach der ersten Halbierung. Gefragt ist: Wie oft halbiert es sich?" }], sonst: "Wie oft passen 5 Stunden in 15 Stunden?", hilfen: ["Eine Halbierung dauert 5 Stunden.", "Wie oft passt das in 15 Stunden? Teile: 15 : 5.", "15 : 5 = 3."] },
  { frage: "Welche Rechnung passt?", weiter: "Schritt 3", vor: () => tabSteht("w3", KF()), antworten: [["80 · 0,5¹⁵", false, "Das wären 15 Halbierungen. In 15 Stunden sind es aber nur 3."], ["80 · 0,5³", true, "Anfangswert 80, Faktor 0,5, 3 Schritte."], ["80 : 3", false, "Es wird nicht in 3 Teile geteilt, sondern 3-mal halbiert."]] },
  { frage: "Wie viel Milligramm Koffein sind nach 15 Stunden noch da?", einheit: "mg", wert: 10, vor: () => tabSteht("w3", KF({ lang: "· 0,5³" })), nach: () => tabLaeuft("w3", KF({ ys: [80, 40, 20, 10], lang: "· 0,5³", neu: 1 })), ok: "80 · 0,5³ = 80 · 0,125 = 10. In Wirklichkeit ist das nur ungefähr so, denn nicht jeder Körper baut Koffein gleich schnell ab. Wer um 16 Uhr Kaffee trinkt, hat also um 21 Uhr noch ungefähr die Hälfte im Körper.",
    fehler: [{ wert: 20, text: "Das sind erst 10 Stunden." }, { wert: 40, text: "Das sind erst 5 Stunden." }, { wert: 0, text: "Es bleibt immer die Hälfte von dem, was noch da ist. Das wird nicht 0." }, { wert: 120, text: "0,5³ heißt nicht 0,5 · 3. Halbiere dreimal nacheinander." }, { wert: 5, text: "Das sind schon 20 Stunden." }], sonst: "Halbiere 80 dreimal nacheinander.", hilfen: ["Nach 5 Stunden: 80 · 0,5 = 40.", "Nach 10 Stunden: 40 · 0,5 = 20.", "Nach 15 Stunden: 20 · 0,5 = 10."] }]);

/* ---------- 4 Rückwärts ---------- */
const BLT = m => ({ kopf: ["Woche", "Läuse"], xs: bis(3), ys: ["?", "", "", 240], mal: voll(3, "· 2"), ...m });
reihe($("a-anfang"), [
  { text: "Vom Anfang bis zur Woche 3 geht es 3-mal hintereinander mal 2.", frage: "Mit welcher Zahl musst du den Anfang malnehmen, damit du gleich bei Woche 3 bist?", wert: 8, auch: 30, vor: () => tabSteht("r1", BLT({ ys: ["", "", "", 240], lang: "· ?" })), nach: () => tabSteht("r1", BLT({ ys: ["", "", "", 240], lang: "· 8" })), ok: "2³ = 2 · 2 · 2 = 8.", fehler: [{ wert: 6, text: "2³ heißt nicht 2 · 3. Rechne 2 · 2 · 2." }, { wert: 2, text: "Mal 2 ist nur eine Woche. Es sind 3 Wochen." }, { wert: 9, text: "9 ist 3 · 3. Hier brauchst du 2 · 2 · 2." }], sonst: "Rechne 2 · 2 · 2.", hilfen: ["3 Wochen lang geht es mal 2.", "2 · 2 = 4.", "4 · 2 = 8."] },
  { text: "Vom Anfang bis zur Woche 3 geht es mal 8. Dann sind es 240 Blattläuse.", frage: "Wie viele waren es am Anfang?", einheit: "Blattläuse", wert: 30, vor: () => tabSteht("r1", BLT({ rueck: "zurück: ?", mal: null }), ), nach: () => tabLaeuft("r1", BLT({ ys: [30, 60, 120, 240], rueck: ": 8", neu: 0 })), ok: "Zurück geht es mit geteilt: 240 : 8 = 30. Probe: 30, 60, 120, 240. In der Formel: a · 2³ = 240, also a = 240 : 2³ = 30.", fehler: [{ wert: 80, text: "Du hast durch 3 geteilt. Es wurde aber 3-mal verdoppelt, zusammen mal 8." }, { wert: 40, text: "Du hast durch 6 geteilt. 2³ ist aber 8." }, { wert: 1920, text: "Du hast malgenommen. Am Anfang waren es aber weniger." }, { wert: 120, text: "Das ist nur eine Woche zurück." }, { wert: 60, text: "Das sind nur zwei Wochen zurück." }], sonst: "Du gehst zurück. Was ist das Gegenteil von mal 8?", hilfen: ["Vom Anfang zum Ende ging es mal 8.", "Zurück geht es mit geteilt durch 8.", "240 : 8 = 30."] }]);

const ZW = (kopf, ys, m) => ({ kopf, xs: bis(2), ys, mal: voll(2, "· q"), ...m });
tabSteht("r2", ZW(["Stunde", "Zahl"], [40, "", 90]));
$("heft-2").innerHTML = heftSchritte([
  ["Schreib auf, was du weißt.", "a = 40, x = 2, y = 90"], ["Setz in die Formel ein. Gesucht ist q.", "y = a · q<sup>x</sup><br>90 = 40 · q² <span class='um'>| : 40</span>"], ["q² soll allein stehen. Teile beide Seiten der Gleichung durch 40.", "q² = 90 : 40 = 2,25"], ["Welche Zahl gibt mal sich selbst 2,25? Das ist die Wurzel. Eine Minuszahl (negative Zahl) passt hier nicht.", "q = √2,25 = 1,5"], ["Mach die Probe.", "40 · 1,5 = 60<br>60 · 1,5 = 90"], ["Schreib eine Antwort. 1,5 sind 150 %, also 50 % mehr.", "q = 1,5, das sind<br>jede Stunde 50 % mehr."]]);

const K1 = ["Monat", "Abos"], K2 = ["Jahr", "Hefte"];
reihe($("a-faktor"), [
  { text: "Ein Kanal hat 50 Abonnenten. Nach 2 Monaten sind es 98. In beiden Monaten ging es mal dieselbe Zahl q. Mit q² nimmst du für beide Monate zusammen mal.", frage: "Wie groß ist q²?", wert: 1.96, auch: 1.4, tol: .0004, vor: () => tabSteht("r3", ZW(K1, [50, "", 98], { lang: "· q² = ?" })), nach: () => tabSteht("r3", ZW(K1, [50, "", 98], { lang: "· 1,96" })), ok: "98 : 50 = 1,96.", fehler: [{ wert: 48, text: "48 sind dazugekommen. Gefragt ist die Zahl zum Malnehmen: 50 · ? = 98." }, { wert: rund(50 / 98, 4), tol: .006, text: "Du hast 50 : 98 gerechnet. Vom Anfang zum Ende ist es 98 : 50." }, { wert: .96, text: "0,96 kommen dazu. Die 1 für das, was schon da war, fehlt noch." }], sonst: "50 mal welche Zahl ergibt 98? Teile.", hilfen: ["50 · q² = 98.", "Teile beide Seiten der Gleichung durch 50: q² = 98 : 50.", "98 : 50 = 1,96."] },
  { text: "In beiden Monaten zusammen ging es mal 1,96. Also ist q · q = 1,96.", frage: "Wie groß ist q?", wert: 1.4, tol: .0004, vor: () => tabSteht("r3", ZW(K1, [50, "", 98], { mal: voll(2, "· ?") })), nach: () => tabLaeuft("r3", ZW(K1, [50, 70, 98], { mal: voll(2, "· 1,4"), neu: 1 })), ok: "√1,96 = 1,4. Probe: 50 · 1,4 = 70 und 70 · 1,4 = 98. Das sind jeden Monat 40 % mehr.", fehler: [{ wert: .98, text: "Du hast halbiert. Gesucht ist die Zahl, die mal sich selbst 1,96 ergibt." }, { wert: 1.48, text: "Du hast die 96 % halbiert. Probe: 1,48 · 1,48 = 2,1904. Das ist zu viel. Zieh die Wurzel." }, { wert: 40, text: "40 % mehr, das stimmt. Wie groß ist q als Kommazahl?" }], sonst: n => n > 0 && n < 10 ? `Mach die Probe: ${Z(n)} · ${Z(n)} = ${Z(n * n)}. Es sollen 1,96 sein.` : "Welche Zahl gibt mal sich selbst 1,96?", hilfen: ["Gesucht ist die Zahl, die mal sich selbst 1,96 ergibt. Zieh die Wurzel.", "Denk an 14 · 14 = 196.", "q = √1,96 = 1,4."] },
  { text: "Eine Schülerzeitung hat in einem Jahr 200 Hefte verkauft. 2 Jahre später sind es nur noch 128. In beiden Jahren ging es mal dieselbe Zahl q.", frage: "Wie groß ist q?", wert: .8, tol: .0004, vor: () => tabSteht("r3", ZW(K2, [200, "", 128], { mal: voll(2, "· ?") })), nach: () => tabLaeuft("r3", ZW(K2, [200, 160, 128], { mal: voll(2, "· 0,8"), neu: 1 })), ok: "128 : 200 = 0,64 und √0,64 = 0,8. Probe: 200 · 0,8 = 160 und 160 · 0,8 = 128. Es bleiben jedes Jahr 80 %, das sind 20 % weniger.", fehler: [{ wert: .64, text: "Das ist q². Damit nimmst du für beide Jahre zusammen mal. Zieh noch die Wurzel." }, { wert: .32, text: "Du hast 0,64 halbiert. Zieh die Wurzel." }, { wert: 1.25, text: "Du hast 200 durch 128 geteilt. Es wird aber weniger, q ist kleiner als 1." }, { wert: .2, text: "20 % fallen weg, das stimmt. q ist das, was übrig bleibt." }, { wert: .82, text: "Du hast die 36 % halbiert. Probe: 0,82 · 0,82 = 0,6724, nicht 0,64. Zieh die Wurzel." }, { wert: .08, text: "Schau auf das Komma: 0,08 · 0,08 = 0,0064." }], sonst: n => n > 0 && n < 10 ? `Mach die Probe: 200 · ${Z(n)} · ${Z(n)} = ${Z(200 * n * n, 2)}. Es sollen 128 sein.` : "Teile zuerst 128 durch 200. Dann zieh die Wurzel.", hilfen: ["Beide Jahre zusammen: q² = 128 : 200 = 0,64.", "Zieh die Wurzel. Denk an 8 · 8 = 64.", "q = √0,64 = 0,8."] }], "Frage");

{ const f = x => 300 * 1.2 ** x, da = new Set([0, 1]), G = (pk, m) => ({ xm: 6, ym: 900, dy: 100, ly: 300, zy: 38, xn: "Jahre", yn: "m²", linieBei: [600, "600 m²"], punkte: pk, sag: "Koordinatensystem mit Jahren von 0 bis 6 und der Fläche in Quadratmetern bis 900. Am Anfang sind es 300. Eine gestrichelte Linie liegt bei 600.", ...m });
  const bild = k => kSteht("r4", G([...da].map(x => [x, f(x), x ? BL : OR, x && x === k ? Z(f(x), 0) : "", 0, x === 3 ? 34 : -34, "middle"])));
  reihe($("a-zeit"), [
    { frage: "Welche Formel passt? y ist die Fläche in m².", vor: () => kSteht("r4", G([[0, 300, OR]])), antworten: [["y = 300 · 0,2ˣ", false, "Mal 0,2 heißt: Es bleiben nur 20 % übrig. Es kommen aber 20 % dazu."], ["y = 300 + 60 · x", false, "60 m² kommen nur im ersten Jahr dazu. Danach sind es 20 % von einer größeren Fläche."], ["y = 300 · 1,2ˣ", true, "Der Anfangswert ist 300. Jedes Jahr sind es 120 % vom Jahr davor, also mal 1,2."]] },
    { text: "Setz in y = 300 · 1,2ˣ für x eine Zahl ein und rechne. Zum Beispiel x = 1: 300 · 1,2 = 360. Nach 1 Jahr sind es 360 m², das ist noch zu wenig. Probier größere Zahlen.", vor: () => bild(1), frage: "Bei welchem vollen Jahr sind es zum ersten Mal mehr als 600 m²?", einheit: "Jahre", wert: 4, tol: .001, ok: "Nach 3 Jahren: 300 · 1,2³ = 518,4 m². Nach 4 Jahren: 300 · 1,2⁴ = 622,08 m². Also 4 Jahre. Dann ist es zum ersten Mal mehr als doppelt so viel wie am Anfang.",
    sonst: n => { if (!Number.isInteger(n) || n < 0) return "Gefragt sind volle Jahre, zum Beispiel 2."; if (n > 50) return "So lange dauert es nicht. Fang mit einer kleinen Zahl an, zum Beispiel 2."; if (n <= 6) da.add(n); bild(n); return `x = ${n}: 300 · 1,2${hoch(n)} ${Math.abs(f(n) - rund(f(n))) < 1e-9 ? "=" : "≈"} ${Z(f(n), 2)} m². ` + (n < 4 ? "Das ist noch nicht mehr als 600 m². Probier eine größere Zahl." : "Das ist mehr als 600 m². War es ein Jahr früher auch schon so? Probier eine kleinere Zahl."); },
    hilfen: ["Rechne 300 · 1,2, dann 300 · 1,2² und so weiter, bis es mehr als 600 sind.", "Nach 3 Jahren: 300 · 1,2³ = 518,4. Das ist noch nicht mehr als 600.", "Nach 4 Jahren: 300 · 1,2⁴ = 622,08. Das ist zum ersten Mal mehr als 600. Also 4 Jahre."],
    nach: () => kLaeuft("r4", 2600, t => { const x = 6.2 * weich(t, 300, 2200); return G(bis(6).filter(i => i <= x + .01).map(i => [i, f(i), i ? BL : OR, i === 4 && x > 6 ? "622" : i === 3 && x > 6 ? "518" : "", i === 4 ? -10 : 14, i === 4 ? -34 : 32, i === 4 ? "end" : "start"]), { kurven: [{ f, bis: x }] }); }, 55) }]); }

/* ---------- 5 Im Alltag ---------- */
const BK0 = m => ({ kopf: ["Zeit", "Zahl"], xs: ["Anfang", "nach 2 Stunden"], ys: [50, "?"], ...m }), BK = m => ({ kopf: ["min", "Zahl"], xs: bis(6).map(i => i * 20), ys: [50, "", "", "", "", "", "?"], mal: voll(6, "· 2"), ms: 450, ...m });
reihe($("a-bakterien"), [
  { frage: "Wie oft verdoppelt sich die Zahl in 2 Stunden?", einheit: "-mal", wert: 6, auch: 3200, vor: () => tabSteht("k1", BK0({ mal: ["Wie oft · 2?"] })), nach: () => tabLaeuft("k1", BK({ neu: 1 })), ok: "2 Stunden sind 120 Minuten. 120 : 20 = 6. Also ist x = 6.", fehler: [{ wert: 2, text: "2 sind die Stunden. Eine Verdopplung dauert aber nur 20 Minuten." }, { wert: 3, text: "3-mal ist es in einer Stunde. Es sind 2 Stunden." }, { wert: 120, text: "120 sind die Minuten. Wie oft passen 20 Minuten hinein?" }, { wert: 40, text: "Teile, statt malzunehmen: Wie oft passen 20 Minuten in 2 Stunden?" }, { wert: 10, text: "Achte auf die Einheit: 2 Stunden sind 120 Minuten." }, { wert: 100, text: "100 Bakterien sind es nach der ersten Verdopplung. Gefragt ist: Wie oft verdoppelt es sich?" }], sonst: "Wie viele Minuten sind 2 Stunden? Wie oft passen 20 Minuten hinein?", hilfen: ["2 Stunden sind 120 Minuten.", "Eine Verdopplung dauert 20 Minuten: 120 : 20.", "120 : 20 = 6."] },
  { frage: "Wie viele Bakterien sind es nach 2 Stunden?", einheit: "Bakterien", wert: 3200, vor: () => tabSteht("k1", BK({ lang: "· 2⁶" })), nach: () => tabLaeuft("k1", BK({ ys: folge(50, 2, 6), lang: "· 2⁶", neu: 1 })), ok: "50 · 2⁶ = 50 · 64 = 3200.", fehler: [{ wert: 600, text: "2⁶ heißt nicht 2 · 6. Verdopple 6-mal nacheinander." }, { wert: 200, text: "Das wären nur 2 Verdopplungen. In 2 Stunden sind es 6." }, { wert: 1600, text: "Das sind erst 5 Verdopplungen." }, { wert: 64, text: "2⁶ = 64 stimmt. Am Anfang waren es aber schon 50." }, { wert: 6400, text: "Das sind schon 7 Verdopplungen." }], sonst: "Rechne 50 mal 2 hoch 6.", hilfen: ["Es sind 6 Schritte: 50 · 2⁶.", "2⁶ = 2 · 2 · 2 · 2 · 2 · 2 = 64.", "50 · 64 = 3200."] },
  { text: "Rechnest du mit der Formel 2 Tage weiter, wären alle Bakterien zusammen schwerer als die Erde.", frage: "Warum passiert das nicht?", vor: () => steht($("k1"), () => grenze(1e9, false)), nach: () => bewegung($("k1"), 3400, t => grenze(t, true), 88), antworten: [["Weil die Formel bei großen Zahlen anders gerechnet wird.", false, "Gerechnet wird immer gleich. Überleg, was die Bakterien zum Leben brauchen."], ["Weil Nahrung und Platz nicht reichen.", true, "Dann verdoppelt sich die Zahl nicht mehr alle 20 Minuten. Die Formel passt nur, solange q gleich bleibt. Nichts wächst ewig so weiter: Bakterien nicht, und der Teig auch nicht, denn irgendwann ist kein Mehl mehr da."], ["Weil Bakterien nach 2 Stunden linear wachsen.", false, "Auch jedes Mal gleich viel dazu ginge nicht ewig so weiter. Was fehlt den Bakterien irgendwann?"]] }]);
function grenze(t, echt) {
  const f = x => .35 * 2 ** x, g = x => 6 / (1 + (6 / .35 - 1) * .5 ** x), x = 8 * weich(t, 300, 2600);
  koord($("k1"), { xm: 8, ym: 8, dy: 1, zy: 40, skizze: true, xn: "Zeit", yn: "Zahl der Bakterien", kurven: [{ f, name: ["Formel", 3.6, -26, -10, "end"] }, ...(echt ? [{ f: g, farbe: GR, strich: true, bis: x, ...(t > 2900 ? { name: ["wirklich", 6.2, 0, 44] } : {}) }] : [])], sag: "Skizze ohne Zahlen. Die Kurve zur Formel wird immer steiler." + (echt ? " Die wirkliche Zahl der Bakterien wächst am Anfang ähnlich, dann immer langsamer und bleibt schließlich fast gleich." : "") });
}

const KZ = m => ({ xm: 5, ym: 20, dy: 2, ly: 4, zy: 32, xn: "Stunden", yn: "Höhe der Kerze in cm", kurven: [{ f: x => 20 - 4 * x, farbe: BL }], punkte: bis(5).map(x => [x, 20 - 4 * x, x ? BL : OR]), sag: "Graph: eine Gerade nach unten durch 20, 16, 12, 8, 4 und 0.", ...m });
const MD = m => ({ xm: 5, ym: 64, dy: 4, ly: 16, zy: 22, xn: "Stunden", yn: "Medikament in mg", kurven: [{ f: x => 64 * .75 ** x }], punkte: [[0, 64, OR], [1, 48], [2, 36], [3, 27]], sag: "Graph: eine Kurve nach unten durch 64 bei 0, 48 bei 1, 36 bei 2 und 27 bei 3. Sie wird immer flacher.", ...m });
const mitText = o => ({ ...o, punkte: o.punkte.map(([x, y, f]) => [x, y, f, x ? Z(y) : "", 16, -22, "start"]) });
reihe($("a-lesen"), [
  { text: "Eine Kerze ist 20 cm hoch und brennt ab.", frage: "Welche Art von Abnahme zeigt der Graph?", vor: () => kSteht("k2", KZ()), nach: () => kSteht("k2", mitText(KZ())), antworten: [["linear", true, "20, 16, 12, 8, 4, 0: Jede Stunde werden es 4 cm weniger. Der Graph ist eine Gerade. Er erreicht die x-Achse, denn nach 5 Stunden ist die Kerze weg."], ["exponentiell", false, "Lies die Höhen ab: 20, 16, 12. Kommst du mit Abziehen oder mit Malnehmen immer gleich weiter?"]] },
  { text: "Jemand hat ein Medikament genommen. Der Körper baut es ab. Lies die ersten drei Punkte ab. Ein Kästchen nach oben sind 4 mg.", frage: "Welche Art von Abnahme zeigt der Graph?", vor: () => kSteht("k2", MD()), nach: () => kSteht("k2", mitText(MD())), antworten: [["linear", false, "In der ersten Stunde werden es 16 mg weniger, in der zweiten nur 12 mg. Das ist nicht gleich viel."], ["exponentiell", true, "Die Punkte sind 64, 48, 36, 27. Teile: 48 : 64 und 36 : 48 ergeben dasselbe. Wie viel, rechnest du jetzt aus."]] },
  { text: "Am Anfang sind es 64 mg Medikament, nach 1 Stunde 48 mg.", frage: "Wie groß ist der Wachstumsfaktor q? Schreib ihn als Kommazahl.", wert: .75, tol: .0004, vor: () => kSteht("k2", mitText(MD())), nach: () => kLaeuft("k2", 2600, t => mitText(MD({ kurven: [{ f: x => 64 * .75 ** x, bis: 5.2 * weich(t, 300, 2000) }] })), 82), ok: "48 : 64 = 0,75. Der Anfangswert ist a = 64. Also heißt die Formel y = 64 · 0,75<sup>x</sup>. Jede Stunde bleiben 75 %, das sind 25 % weniger.", fehler: [{ wert: 1.3333, tol: .006, text: "Du hast 64 : 48 gerechnet. Teile den späteren Wert durch den früheren. q muss hier kleiner als 1 sein." }, { wert: .25, text: "25 % fallen weg, das stimmt. q ist das, was übrig bleibt." }, { wert: 16, text: "16 mg sind weniger geworden. Gesucht ist die Zahl zum Malnehmen: 64 · ? = 48." }, { wert: 75, text: "75 % ist richtig. Schreib das noch als Kommazahl." }], sonst: "64 mal welche Zahl ergibt 48? Teile.", hilfen: ["64 · q = 48.", "Teile beide Seiten der Gleichung durch 64: q = 48 : 64.", "48 : 64 = 0,75."] }], "Frage");

/* ---------- 6 Üben ---------- */
/* [Satz mit # für die Zahl, Schritt, Schritte, Dinge, Satz ohne Zahl, größte und größter Prozentsatz, damit es glaubhaft bleibt] */
const MEHR = [["In einer Schale sind # Bakterien.", "Stunde", "Stunden", "Bakterien", "In einer Schale vermehren sich Bakterien.", 4000, 60], ["Ein Kanal hat # Abonnenten.", "Monat", "Monaten", "Abonnenten", "Ein Kanal bekommt immer mehr Abonnenten.", 4000, 60], ["Ein Video hat # Aufrufe.", "Tag", "Tagen", "Aufrufe", "Ein Video bekommt immer mehr Aufrufe.", 4000, 60], ["Eine Pflanze bedeckt # m² vom Ufer.", "Jahr", "Jahren", "m²", "Eine Pflanze breitet sich am Ufer aus.", 1000, 25]];
const WENIGER = [["Im Körper sind # mg von einem Medikament.", "Stunde", "Stunden", "mg", "Der Körper baut ein Medikament ab.", 1000, 50], ["Ein Livestream hat # Zuschauer.", "Minute", "Minuten", "Zuschauer", "Ein Livestream verliert Zuschauer.", 4000, 50], ["Ein altes Handyspiel hat # Spieler.", "Monat", "Monaten", "Spieler", "Ein altes Handyspiel verliert Spieler.", 4000, 50]];
const Gr = s => s[0].toUpperCase() + s.slice(1), ZEIT = { Stunde: ["jede", "jeder", "in der"], Minute: ["jede", "jeder", "in der"], Tag: ["jeden", "jedem", "am"], Monat: ["jeden", "jedem", "im"], Jahr: ["jedes", "jedem", "im"] }, jedes = z => `${ZEIT[z][0]} ${z}`, inJedem = z => `${ZEIT[z][1]} ${z}`, davor = z => `${ZEIT[z][2]} ${z} davor`;
const AW = [40, 60, 80, 120, 160, 200, 240, 250, 300, 320, 400, 480, 500, 600, 640, 800, 1000, 1200, 1500, 2000, 3000, 4000], SCHON = ["160 1.5", "2000 1.1", "300 1.2", "200 0.8", "40 1.5", "80 0.5", "240 2"];
const ALLE = AW.flatMap(a => [1.1, 1.2, 1.25, 1.4, 1.5, 1.6, .9, .8, .75, .7, .6, .5].flatMap(q => [2, 3, 4].map(n => ({ a, q, n })))).filter(({ a, q, n }) => !SCHON.includes(`${a} ${q}`) && a * q ** n >= 5 && folge(a, q, n).every(v => Number.isInteger(v)));
const PLAN = ["vor", "rueck", "zeit", "satz", "weniger"]; let richtig = 0, nr = 0, fig = null;
function ueben() {
  const alt = fig, art = PLAN[nr] || wuerfel(["vor", "weniger", "weniger", "rueck", "zeit", "satz"]), gefuehrt = nr < 2 || art === "zeit"; let a, q, n, d = 1, ab;
  do { ({ a, q, n } = wuerfel(ALLE)); ab = art === "vor" ? false : art === "weniger" ? true : nr < 2 ? false : Math.random() < .5; if (art === "zeit") { q = ab ? .5 : 2; d = ab ? wuerfel([3, 4, 6, 8]) : wuerfel([2, 3, 4]); n = wuerfel([2, 3, 4]); } }
  while ((ab ? q >= 1 : q <= 1) || (art === "satz" && n !== 2) || (nr < 2 && n > 3) || (alt && alt.a === a) || (art === "zeit" && (!Number.isInteger(a * q ** n) || a > 1000 || n === d)) || ((art === "vor" || art === "rueck") && q === .5));
  nr++;
  const [satz, z1, zn, was, ohne] = art === "zeit" ? (ab ? WENIGER[0] : MEHR[0]) : wuerfel((ab ? WENIGER : MEHR).filter(k => a <= k[5] && Math.round(Math.abs(q - 1) * 100) <= k[6])), E = rund(a * q ** n, 6), p = Math.round(Math.abs(q - 1) * 100), Q = Z(q), qn = Q + hoch(n), rw = art === "rueck", T = n * d, L = art === "satz" ? q : rw ? a : E, S1 = art === "zeit" ? n : q;
  fig = { a, q: S1, l: L, erst: gefuehrt };
  const Nn = art === "zeit" ? `${T} Stunden` : `${n} ${zn}`, regel = `${Gr(jedes(z1))} werden es ${p} % ${ab ? "weniger" : "mehr"} als ${davor(z1)}.`;
  const text = art === "zeit" ? `${satz.replace("#", Z(a))} Alle ${d} Stunden ${ab ? "halbiert sich die Menge" : "verdoppelt sich die Zahl"}.` : rw ? `${ohne} ${regel} Nach ${Nn} sind es ${Z(E)} ${was}.` : art === "satz" ? `${satz.replace("#", Z(a))} Nach ${Nn} sind es ${Z(E)} ${was}. In ${inJedem(z1)} geht es mal dieselbe Zahl q.` : `${satz.replace("#", Z(a))} ${regel}`;
  const frage = art === "satz" ? "Wie groß ist der Wachstumsfaktor q? Schreib ihn als Kommazahl." : rw ? `Wie viele ${was} waren es am Anfang?` : `Wie viele ${was} sind es nach ${Nn}?`;
  $("ueb-gegeben").textContent = text; $("ueb-neu").classList.remove("haupt");
  const kopf = [z1 === "Stunde" && art === "zeit" ? "Stunden" : z1, was.length > 6 ? "Zahl" : was], xs = bis(n).map(i => i * d), werte = folge(a, q, n), leer = bis(n).map(i => i === 0 ? (rw ? "?" : a) : i === n ? (art === "satz" || rw ? E : "?") : "");
  const bild = s => s === "eins" ? tabSteht("u1", art === "zeit" ? { kopf, xs: ["0", String(T)], ys: [a, ""], mal: [`Wie oft · ${Q}?`] } : { kopf, xs, ys: rw ? ["", ...voll(n - 1, ""), E] : [a, ...voll(n, "")], mal: voll(n, "· ?") })
    : s === "alles" ? tabLaeuft("u1", { kopf, xs, ys: werte, mal: voll(n, `· ${Q}`), neu: rw ? 0 : 1, ...(rw ? { rueck: `: ${qn}` } : {}) }) : tabSteht("u1", { kopf, xs, ys: leer, mal: voll(n, art === "satz" ? "· ?" : s === "zwei" ? `· ${Q}` : `${ab ? "−" : "+"} ${p} %`) });
  const G2 = rund(q * q, 6), loesung = art === "satz" ? `q² = ${Z(E)} : ${Z(a)} = ${Z(G2)}, also q = √${Z(G2)} = ${Q}.` : rw ? `${Z(E)} : ${qn} = ${Z(a)}.` : `${Z(a)} · ${qn} = ${Z(E)}.`;
  const hq = [`Am Anfang vom Schritt sind es 100 %. ${p} % ${ab ? "fallen weg" : "kommen dazu"}.`, `100 % ${ab ? "−" : "+"} ${p} % = ${ab ? 100 - p : 100 + p} %.`, `${ab ? 100 - p : 100 + p} % = ${ab ? 100 - p : 100 + p} : 100 = ${Q}.`];
  const hilfen = art === "satz" ? [`Beide Schritte zusammen: q² = ${Z(E)} : ${Z(a)} = ${Z(G2)}.`, `Welche Zahl gibt mal sich selbst ${Z(G2)}? Zieh die Wurzel.`, `q = √${Z(G2)} = ${Q}.`] : [...(gefuehrt ? [] : [`${hq[1].slice(0, -1)}, also q = ${Q}.`]), rw ? `Vom Anfang zum Ende ging es mal ${qn}. Zurück teilst du durch ${qn}.` : `Es sind ${n} Schritte. Rechne ${Z(a)} · ${qn}.`, loesung];
  const qk = ab ? 1 - q : 1 + (q - 1) * 10, fq = sieb([[p / 100, ab ? `Mal ${Z(p / 100)} gibt den Teil, der wegfällt. Du brauchst den Teil, der übrig bleibt.` : `Mal ${Z(p / 100)} gibt nur, was dazukommt. Was schon da ist, gehört auch dazu.`], [2 - q, ab ? `Mal ${Z(2 - q)} heißt ${p} % mehr. Es werden aber weniger.` : `Mal ${Z(2 - q)} heißt ${p} % weniger. Es werden aber mehr.`], [q * 100, `${Z(q * 100)} % ist richtig. Schreib das noch als Kommazahl.`], [p, `Das ist die Prozentzahl. Wie viel Prozent sind es danach? Schreib das als Kommazahl.`], [qk, `Schau auf das Komma: ${ab ? 100 - p : 100 + p} : 100 = ?`]], q, .0004);
  const fx = sieb([[T, `${T} sind die Stunden. Ein Schritt dauert aber ${d} Stunden.`], [d, `${d} Stunden dauert ein Schritt. Wie oft passen sie in ${T} Stunden?`], [T * d, `Teile, statt malzunehmen: Wie oft passen ${d} Stunden in ${T} Stunden?`]], n);
  const fehler = art === "satz" ? sieb([[G2, "Das ist q². Damit nimmst du für beide Schritte zusammen mal. Zieh noch die Wurzel."], [G2 / 2, "Du hast halbiert. Zieh die Wurzel."], [1 + (G2 - 1) / 2, "Du hast die Prozent halbiert. Mach die Probe: Nimm deine Zahl mal sich selbst."], [1 / q, "Du hast den Anfang durch das Ende geteilt. Es geht andersherum: Ende durch Anfang."], [p / 100, `${p} % ${ab ? "fallen weg" : "kommen dazu"}, das stimmt. q ist, was danach da ist.`], [q * 100, "Die Prozentzahl stimmt. Schreib q als Kommazahl."]], q, .0004)
    : rw ? sieb([[E * (2 - q) ** n, `Du hast ${p} % vom Ende ${ab ? "dazugezählt" : "abgezogen"}. Die ${p} % galten aber für den Wert davor. Teile durch ${qn}.`], [E * q ** n, "Du hast vorwärts gerechnet. Gesucht ist der Anfang."], [E / q, "Das ist nur ein Schritt zurück."], [E / (q * n), `${qn} heißt nicht ${Q} · ${n}.`], [E, "So viel ist es am Ende. Gesucht ist der Anfang."]].map(([w, t]) => [rund(w), t]), a, .05)
    : sieb([[a * (p / 100) ** n, ab ? `Du hast mit ${Z(p / 100)} gerechnet. Das ist der Teil, der wegfällt. Es bleiben ${100 - p} %, also mal ${Q}.` : `Du hast mit ${Z(p / 100)} gerechnet. Es kommen aber ${p} % dazu, also mal ${Q}.`], [a * (1 + (q - 1) * n), art === "zeit" ? "Es wird nicht jedes Mal gleich viel. Rechne jeden Schritt vom neuen Wert aus." : `Du hast jedes Mal gleich viel ${ab ? "abgezogen" : "dazugezählt"}. Die ${p} % gelten aber immer für den neuen Wert.`], [a * q * n, `${qn} heißt nicht ${Q} · ${n}.`], [a * q, "Das ist erst ein Schritt."], [a * q ** (n - 1), `Es fehlt noch ein Schritt. Es sind ${n}.`], [a * q ** (n + 1), `Das ist ein Schritt zu viel. Es sind ${n}.`], [Math.abs(E - a), `So viel ist ${ab ? "weggefallen" : "dazugekommen"}. Gefragt ist, wie viel es dann ist.`], [a * q ** T, `Du hast ${T} Schritte gerechnet. Ein Schritt dauert aber ${d} Stunden.`]].map(([w, t]) => [rund(w), t]), E, .05);
  const lang = () => aufgabe($("a-ueben"), { frage: (gefuehrt ? "Schritt 2 von 2: " : "") + frage, einheit: art === "satz" ? "" : was, offen: true, wert: L, tol: art === "satz" ? .0004 : .05, hilfen, fehler, ok: loesung + (art === "satz" ? ` Das sind ${p} % ${ab ? "weniger" : "mehr"} in ${inJedem(z1)}.` : ""),
    sonst: v => art === "satz" ? (v > 0 && v < 10 ? `Mach die Probe: ${Z(a)} · ${Z(v)} · ${Z(v)} = ${Z(a * v * v, 2)}. Es sollen ${Z(E)} sein.` : "Teile zuerst das Ende durch den Anfang. Dann zieh die Wurzel.") : rw ? (ab === v > E ? `Mach die Probe: Rechne von ${Z(v, 2)} aus ${n} Schritte vorwärts. Kommt ${Z(E)} heraus?` : `Es wird ${ab ? "weniger" : "mehr"}. Am Anfang war es also ${ab ? "mehr" : "weniger"} als ${Z(E)}.`) : `Rechne ${Z(a)} mal q, und das ${n}-mal nacheinander.`,
    dann: (versuch, stufe) => {
      bild("alles");
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
  if (!gefuehrt) { bild("ziel"); return lang(); }
  bild("eins"); const zt = art === "zeit";
  aufgabe($("a-ueben"), { offen: true, auch: L, frage: "Schritt 1 von 2: " + (zt ? `Wie oft ${ab ? "halbiert" : "verdoppelt"} es sich in ${T} Stunden?` : "Wie groß ist der Wachstumsfaktor q? Schreib ihn als Kommazahl."), einheit: zt ? "-mal" : "", wert: S1, tol: .0004, ok: "", hilfen: zt ? [`Ein Schritt dauert ${d} Stunden.`, `Wie oft passt das in ${T} Stunden? Teile: ${T} : ${d}.`, `${T} : ${d} = ${n}.`] : hq, fehler: zt ? fx : fq, sonst: zt ? `Wie oft passen ${d} Stunden in ${T} Stunden?` : "Wie viel Prozent sind es nach einem Schritt? Schreib das als Kommazahl.",
    dann: () => { const w = lies($("a-ueben").querySelector("input").value), schon = !nahe(w, S1, .0004); fig.erst = false; bild("zwei"); $("ueb-gegeben").innerHTML = `${text} <strong class="gut">${zt ? `${T} : ${d} = ${n}, also x = ${n}.` : `Der Wachstumsfaktor ist q = ${Q}.`}</strong>`; lang(); if (schon) return vorab($("a-ueben"), w); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.erst ? fig.q : fig.l; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
const TG = m => ({ kopf: ["Tag", "Gläser"], xs: bis(7), ys: [3, "", "", "", "", "", "", "?"], ...m });
tabSteht("e1", { kopf: ["Tag", "Gläser"], xs: [0, 7], ys: [3, "279\u00a0936?"] });
erwisch([["Am Anfang sind es 3 Gläser. Jeden Tag geht es mal 2. Also a = 3 und q = 2.", "Diese Zeile stimmt. Doppelt so viel heißt mal 2."], ["Von Tag 0 bis Tag 7 geht es 7-mal mal 2. Ich rechne 3 · 2⁷.", "Diese Zeile stimmt. Die 3 vom Anfang, dann 7-mal mal 2."], ["3 · 2 = 6, also rechne ich 6⁷.", null], ["6⁷ = 279\u00a0936 Gläser", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Hoch kommt vor mal. Ich rechne zuerst 2⁷ und dann mal 3.", 4: "" }, tipp: "Wie oft steht die 3 in der Rechnung, und wie oft die 2?", ok: "Die 7 gehört nur zur 2. Die 3 steht einmal da, die 2 steht 7-mal da. Darum zuerst hoch rechnen, dann mal 3." });
tabSteht("e2", TG());
aufgabe($("a-teig"), { frage: "Wie viele Gläser sind es am Tag 7?", einheit: "Gläser", wert: 384, tol: .004, ok: "3 · 2⁷ = 3 · 128 = 384 Gläser. Das Regal hat 18 Plätze.", fehler: [{ wert: 24, text: "So wäre es, wenn jeden Tag 3 dazukommen. Der Teig wird aber jeden Tag doppelt so viel." }, { wert: 42, text: "2⁷ heißt nicht 2 · 7. Die 2 steht 7-mal da." }, { wert: 279936, text: "Das ist sein Ergebnis. Rechne zuerst 2⁷, dann mal 3." }, { wert: 128, text: "2⁷ = 128 stimmt. Am Anfang waren es aber schon 3 Gläser." }, { wert: 192, text: "Das ist erst Tag 6." }, { wert: 768, text: "Das ist schon Tag 8." }], sonst: "Von Tag 0 bis Tag 7 geht es 7-mal mal 2.", hilfen: ["a = 3, q = 2, x = 7. Rechne 3 · 2⁷.", "2⁷ = 2 · 2 · 2 · 2 · 2 · 2 · 2 = 128.", "3 · 128 = 384."],
  dann: () => { $("a-teig").querySelector(".antwort p").insertAdjacentHTML("beforeend", !tipp ? "" : tipp.includes("400") ? " So hast du es am Anfang vermutet." : ` Vermutet hattest du ${tipp}.`); tabLaeuft("e2", TG({ ys: folge(3, 2, 7), lang: "· 2⁷", neu: 1, ms: 450 })); } });

/* Schluss: Der Nachbar bringt zwei Gläser zurück */
{ const s = $("szene-ende").appendChild(el("svg")), z = kueche(s, { tafel: false, sag: "Die Küche ist leer, das Regal auch. In der offenen Tür steht der Nachbar und hält dem Professor zwei Gläser Teig hin." }); z.tag(8); z.p.style.transform = ort(390, 372);
  const n = z.g(`<rect x="520" y="92" width="176" height="280" fill="#bfe0f3" stroke="#8a5a2e" stroke-width="10"/><rect x="526" y="330" width="164" height="42" fill="#9ccb7f"/><path d="M608 296V366M632 296V366" stroke="#3a4a5a" stroke-width="16"/><path d="M604 368h-14M628 368h-14" stroke="#24221f" stroke-width="12"/><path d="M596 222Q620 210 644 222L648 304H592Z" fill="#2f7f6d"/><path d="M600 232L560 262M604 250L566 276" stroke="#256757" stroke-width="13"/><circle cx="620" cy="186" r="24" fill="#c98f66"/><path d="M596 184q2-30 26-30t24 34q-8-16-22-18t-28 14z" fill="#2b211a"/><circle cx="609" cy="186" r="3" fill="#222"/><path d="M602 197q6 5 12 1" stroke="#222" stroke-width="2.5" fill="none"/>`);
  for (const [x, y] of [[548, 268], [574, 268]]) { const e = el("g", { transform: `translate(${x} ${y})` }); e.innerHTML = GLAS; n.append(e); }
  $("blase-ende").textContent = "„Endlich alle Gläser verschenkt. Oh.“"; $("blase-ende").hidden = false; }

/* Rechnungen, „12 %“ und „60 mg“ brechen nicht mitten in der Zeile um */
const fest = wo => { wo.querySelectorAll?.('input[aria-label="Deine Antwort in -mal"]').forEach(e => e.setAttribute("aria-label", "Deine Antwort")); const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/(\d|%|\ba|q|m²|cm|[⁰-⁹²³]) ([+−·:=≈]) (?=[\dq?√])/g, "$1\u00a0$2\u00a0").replace(/([\d?…]) (?=%|m²|mg|cm|Gl(ä|a)s)/g, "$1\u00a0").replace(/-mal/g, "\u2011mal").replace(/\b([qnpaxy]) = (?=[\d(√])/g, "$1\u00a0=\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-ball", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen", satz: "„279 936 Gläser. So viele Deckel habe ich nicht.“" });
starten();
