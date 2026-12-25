"use strict";
/* Lektion Parabeln schneiden: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Durchgehend: Parabel und Flugbahn blau, Gerade, Hang und Dach grün, zweite Parabel orange, gemeinsame Punkte lila. */
const OR = "var(--klein)", LI = "var(--z)", BL = "var(--gross)", GR = "var(--gut)", TX = "var(--text)", LE = "var(--leise)";
/* Wiederholknopf rechts oben: Links stehen die Zahlen der y-Achse */
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 93);
const leeren = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const nw = t => `<span class="nowrap">${t}</span>`, mi = n => zahl(n), klam = n => n < 0 ? `(${mi(n)})` : mi(n);
/* Gleichungen schreiben: pm(−4) = „ − 4“, glied(−6) = „ − 6x“, term(1, −2, −3) = „x² − 2x − 3“, lin(2, −3) = „2x − 3“ */
const pm = n => n > 0 ? ` + ${zahl(n)}` : n < 0 ? ` − ${zahl(-n)}` : "";
const glied = b => b ? `${b > 0 ? " + " : " − "}${Math.abs(b) === 1 ? "" : zahl(Math.abs(b))}x` : "";
const vorne = (a, x) => `${a === 1 ? "" : a === -1 ? "−" : zahl(a)}${x}`;
const term = (a, b, c) => vorne(a, "x²") + glied(b) + pm(c), lin = (m, t) => vorne(m, "x") + pm(t);
const pkt = (n, x, y) => `${n}(${mi(x)}|${mi(y)})`;
/* Einsetzen zeigen: „2² − 3 · 2 + 1“ */
const mal = (k, x, t = "") => `${k < 0 ? "−" : "+"} ${Math.abs(k) === 1 ? "" : zahl(Math.abs(k)) + " · "}${klam(x)}${t}`;
const setzLin = (m, t, x) => `${m === 1 ? mi(x) : m === -1 ? `−${klam(x)}` : `${mi(m)} · ${klam(x)}`}${pm(t)}`;
const setzPar = (a, b, c, x) => `${a === 1 ? "" : a === -1 ? "−" : mi(a) + " · "}${klam(x)}²${b ? " " + mal(b, x) : ""}${pm(c)}`;
/* Rechnungen in Sätzen nicht an unschönen Stellen umbrechen */
const fest = t => String(t).replace(/([xy])-Achse/g, "$1-\u2060Achse").replace(/(^|[^\w²])([xyDabct]) = (?=[−\d])/g, "$1$2\u00a0=\u00a0").replace(/ = 0(?!,)/g, "\u00a0=\u00a00").replace(/\(([^()<>]{1,14})\)/g, m => m.replace(/ /g, "\u00a0")).replace(/ · /g, "\u00a0·\u00a0").replace(/ ([=+−:]) (?=[\d(x−y])/g, " $1\u00a0").replace(/(\d) (?=(?:m|cm|s)\b)/g, "$1\u00a0");
const ZWEI = ["x₁ =", "x₂ ="], GERUEST = "x² + ? · x + ? = 0", X12 = "x₁ = ?\u2003x₂ = ?";

/* ---------- Eingabe: ein Feld oder mehrere getrennte, jedes für sich geprüft ----------
   felder: [{ vor, wert, einheit, name, fehler: [{ wert, text }], sonst }]. Ein richtiges Feld bleibt stehen, die anderen darf man noch einmal versuchen.
   menge: Die Felder sind Lösungen derselben Gleichung, die Reihenfolge ist egal. ziel.loesung(): Wert im ersten offenen Feld, zum Durchrechnen. */
function felder(ziel, { frage, felder: vorgabe, nach = "", zeilen = false, menge = false, klein = false, ok, hilfen, dann, offen = false }) {
  const fs = vorgabe.map(f => ({ ...f })); ziel.hidden = false;
  const ein = (f, i) => `<input type="text" inputmode="decimal" autocomplete="off" data-i="${i}" aria-label="${f.name || f.vor || "Deine Antwort"}${f.einheit ? " in " + f.einheit : ""}">`;
  ziel.innerHTML = `<div class="aufgabe"><p>${fest(frage)}${menge ? " Die Reihenfolge ist egal." : ""}</p><form class="eingabe"><span class="paar${zeilen ? " zeilen" : ""}${klein ? " klein" : ""}">${fs.map((f, i) => zeilen ? `<label><span>${f.vor}</span><span class="nowrap">${ein(f, i)} ${f.einheit || ""}</span></label>` : nw(`${f.vor || ""} ${ein(f, i)}${f.einheit ? ` ${f.einheit}` : ""}${i === fs.length - 1 ? nach : ""}`)).join("")}</span>
    <button type="button" class="minus" aria-label="Minus einfügen oder wegnehmen">−</button><button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), da = fs.map(() => false), feld = i => box.querySelector(`input[data-i="${i}"]`);
  let versuche = 0, stufe = 0, zu = false, zuletzt = 0;
  ziel.loesung = () => zu ? null : fs[da.indexOf(false)].wert;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = fest(html); inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  box.querySelectorAll("input").forEach(e => { e.onfocus = () => { zuletzt = +e.dataset.i; }; });
  const m = box.querySelector(".minus"); m.onpointerdown = e => e.preventDefault(); // das Feld behält den Cursor, die Tastatur bleibt offen
  m.onclick = () => { if (zu) return; const f = feld(zuletzt) || box.querySelector("input"); f.value = /^\s*[−–-]/.test(f.value) ? f.value.replace(/^\s*[−–-]\s*/, "") : "−" + f.value; f.focus({ preventScroll: true }); f.setSelectionRange(f.value.length, f.value.length); };
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (fs.length === 2 && !da[0] && !da[1] && !feld(1).value.trim()) { const t = feld(0).value.replace(/[a-zA-Z()\s]*\(|\)/g, "").split(/\s*(?:[|;]|und)\s*/); if (t.length === 2 && t[1]) { feld(0).value = t[0]; feld(1).value = t[1]; } }
    const voll = fs.map((f, i) => i).filter(i => !da[i] && feld(i).value.trim());
    if (!voll.length || voll.some(i => isNaN(lies(feld(i).value)))) return zeig(`<p>Tipp bitte ${fs.length > 1 && !da.some(Boolean) ? "in jedes Feld eine Zahl" : "eine Zahl"} ein, keine Wörter.</p>`, "hinweis");
    const passt = (n, i) => nahe(n, fs[i].wert, .006), zahlIn = i => lies(feld(i).value);
    if (menge && fs.length === 2 && !da[0] && !da[1] && voll.some(i => passt(zahlIn(i), 1 - i) && !(voll.includes(1 - i) && passt(zahlIn(1 - i), 1 - i)))) [fs[0].wert, fs[1].wert] = [fs[1].wert, fs[0].wert]; // andere Reihenfolge
    let falsch = null, gut = [];
    for (const i of voll) { const n = zahlIn(i); if (passt(n, i)) { da[i] = true; gut.push(i); const b = document.createElement("b"); b.className = "fest"; b.textContent = klein ? klam(fs[i].wert) : mi(fs[i].wert); feld(i).replaceWith(b); } else falsch ??= [i, n]; }
    if (da.every(Boolean)) {
      zu = true; box.classList.add("geloest"); m.hidden = h.hidden = box.querySelector(".haupt").hidden = true;
      zeig(`<p><strong>Richtig.</strong> ${ok}</p>`, "ok"); if (!offen) geloest(ziel, aus); dann && dann(versuche, stufe); return;
    }
    const lob = gut.length ? `<strong>${mi(fs[gut[0]].wert)} stimmt.</strong> ` : "";
    if (!falsch) { const i = da.indexOf(false); zeig(`<p>${lob}${menge ? "Es gibt noch eine zweite Zahl. Rechne auch mit dem anderen Zeichen von ±." : "Jetzt fehlt noch das andere Feld."}</p>`, "hinweis"); feld(i).focus({ preventScroll: true }); return; }
    versuche++; const [i, n] = falsch, doppelt = menge && da[1 - i] && passt(n, 1 - i), f = naechsterFehler(fs[i].fehler || [], n, .02);
    let t = `<p>${lob}${doppelt ? `${mi(n)} hast du schon. Es fehlt die andere Zahl.` : f ? f.text : typeof fs[i].sonst === "function" ? fs[i].sonst(n) : fs[i].sonst}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + hilfeText(); }
    zeig(t, "hinweis"); feld(i).focus({ preventScroll: true }); feld(i).select();
  };
}
/* Auswahl wie in kurs.js, dazu Hilfe und offen (danach kommt noch ein Schritt) */
function wahl(ziel, { frage, antworten, hilfen = [], dann, offen = false }) {
  ziel.hidden = false; ziel.loesung = () => null;
  ziel.innerHTML = `<div class="aufgabe"><p>${fest(frage)}</p><div class="auswahl"></div>${hilfen.length ? `<button type="button" class="hilfe wahl-hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button>` : ""}<div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"); let n = 0;
  if (h) h.onclick = () => { n++; aus.className = "antwort hinweis"; aus.innerHTML = fest(hilfen.slice(0, n).map(t => `<p>${t}</p>`).join("")); if (n === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; inSicht(aus); };
  for (const [t, stimmt, rueck] of antworten) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = fest(t); if (stimmt) b._gut = true;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = fest(`<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`); inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (h) h.hidden = true; if (!offen) geloest(ziel, aus); dann && dann(); }
    };
    box.querySelector(".auswahl").append(b);
  }
}
/* Mehrere Schritte an derselben Stelle. Nach jedem richtigen Schritt steht die Rückmeldung über der nächsten Frage.
   bild(text): schreibt in die Karte, was der Schritt gerade fragt (s.bild) */
function kette(ziel, schritte, bild) {
  const los = (i, schon) => {
    const s = schritte[i]; if (s.bild) bild?.(s.bild); const letzter = i + 1 === schritte.length, o = { ...s, offen: !letzter, frage: `${schon ? `<span class="schon"><strong>Richtig.</strong> ${schon}</span>` : ""}Schritt ${i + 1} von ${schritte.length}: ${s.frage}`,
      dann: (...a) => { s.dann?.(...a); if (letzter) return; los(i + 1, s.ok || s.antworten.find(q => q[1])[2]); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel.firstChild); } };
    s.antworten ? wahl(ziel, o) : felder(ziel, o);
  };
  los(0);
}
const einFeld = ({ wert, fehler, sonst, einheit, vor, ...o }) => ({ ...o, felder: [{ wert, fehler, sonst, einheit, vor }] });
const punktFeld = ({ n, x, y, fx = [], fy = [], sx, sy, ...o }) => ({ ...o, nach: ")", felder: [{ vor: n + "(", wert: x, fehler: fx, sonst: sx, name: n + ", erste Zahl" }, { vor: "|", wert: y, fehler: fy, sonst: sy, name: n + ", zweite Zahl" }] });
/* Ein erkannter Irrweg gilt nur, wenn er nicht zufällig richtig ist oder dieselbe Zahl hat wie ein früherer */
const sauber = (alle, ...l) => alle.filter((f, i) => Number.isFinite(f.wert) && !l.some(s => Math.abs(f.wert - s) < .03) && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));

/* ---------- Bausteine für die Rechenschritte ax² + bx + c = 0 ---------- */
const diskr = (a, b, c) => b * b - 4 * a * c, wurzeln = (a, b, c) => { const w = Math.sqrt(diskr(a, b, c)); return [(-b + w) / 2 / a, (-b - w) / 2 / a]; };
const dText = (a, b, c) => nw(`${klam(b)}² − 4 · ${klam(a)} · ${klam(c)}`), abc = (a, b, c) => `Lies ab: ${nw(`a = ${mi(a)}`)}, ${nw(`b = ${mi(b)}`)}, ${nw(`c = ${mi(c)}`)}.`;
const dRest = (a, b, c) => nw(`${mi(b * b)}${pm(-4 * a * c)} = ${mi(diskr(a, b, c))}`);
/* Schritt „D ausrechnen“ */
function dSchritt(a, b, c, o = {}) {
  const d = diskr(a, b, c), p = 4 * a * c;
  return { bild: "D = ?", frage: "Wie groß ist D, die Zahl unter der Wurzel?", vor: "D =", wert: d, ok: `D = ${dText(a, b, c)} = ${dRest(a, b, c)}.`,
    sonst: `Rechne b² − 4ac aus: ${dText(a, b, c)}.`, hilfen: [abc(a, b, c), `D = ${dText(a, b, c)}.`, `${dRest(a, b, c)}.`], ...o,
    fehler: sauber([...(o.fehler || []), ...(d >= 0 ? wurzeln(a, b, c).map(x => ({ wert: x, text: `x = ${mi(x)} ist schon eine Lösung. Hier geht es zuerst um D.` })) : []), { wert: b * b + p, text: c * a < 0 ? `Achte auf die Vorzeichen: − 4 · ${klam(a)} · ${klam(c)} ergibt plus.` : `4ac wird abgezogen: ${b * b} − ${p}.` }, { wert: -b * b - p, text: `${klam(b)}² ist ${mi(b * b)}, also positiv. Am Taschenrechner brauchst du die Klammer.` }, { wert: b * b - a * c, text: "Du hast die 4 vergessen. In der Formel steht 4ac." }, { wert: 2 * b - p, text: `b² heißt ${klam(b)} · ${klam(b)}, nicht mal 2.` }, { wert: Math.sqrt(d), text: `${mi(Math.sqrt(d))} ist schon die Wurzel. Gefragt ist zuerst die Zahl unter der Wurzel.` }], d) };
}
const xHilfen = (a, b, c) => { const w = Math.sqrt(diskr(a, b, c)), n = 2 * a, [p, q] = wurzeln(a, b, c); return [`${abc(a, b, c)} Unter der Wurzel steht ${dRest(a, b, c)}.`, `√${w * w} = ${w}. Einsetzen: ${nw(`x₁,₂ = ${bruch(`${mi(-b)} ± ${w}`, mi(n))}`)}`, `Mit plus: ${nw(`(${mi(-b)} + ${w}) : ${klam(n)} = ${mi(p)}`)}. Mit minus: ${nw(`(${mi(-b)} − ${w}) : ${klam(n)} = ${mi(q)}`)}.`]; };
/* Schritt „beide Lösungen“, Reihenfolge egal */
function xSchritt(a, b, c, o = {}) {
  const w = Math.sqrt(diskr(a, b, c)), n = 2 * a, [p, q] = wurzeln(a, b, c);
  const fehler = sauber([...(o.fehler || []), ...[1, -1].map(s => ({ wert: (b + s * w) / n, text: `Achte auf −b: b ist ${mi(b)}, also ist −b = ${mi(-b)}.` })), ...[1, -1].map(s => ({ wert: -b + s * w, text: `Teile am Ende noch durch 2a, also durch ${mi(n)}.` })), ...[1, -1].map(s => ({ wert: -b + s * w / n, text: `Der Bruchstrich gilt für alles, was oben steht. Rechne zuerst oben fertig, dann teile durch ${mi(n)}.` })), ...[1, -1].map(s => ({ wert: (-b + s * w * w) / n, text: `Zieh zuerst die Wurzel: √${w * w} = ${w}.` }))], p, q);
  const sonst = v => `Probe mit ${mi(v)}: ${nw(term(a, b, c))} ergibt dann ${mi(rund(a * v * v + b * v + c))}, es muss aber 0 sein.`;
  return { bild: X12, frage: `Löse ${nw(term(a, b, c) + " = 0.")} Gib beide Lösungen an.`, menge: true, ok: `${nw(`(${mi(-b)} + ${w}) : ${klam(n)} = ${mi(p)}`)} und ${nw(`(${mi(-b)} − ${w}) : ${klam(n)} = ${mi(q)}`)}.`, hilfen: xHilfen(a, b, c), ...o, felder: ZWEI.map((vor, i) => ({ vor, name: `Lösung ${i + 1}`, wert: [p, q][i], fehler, sonst })) };
}
/* Schritt „y mit der Geraden ausrechnen“ für alle xs. par: [a, b, c] der Parabel für die Probe */
function ySchritt(m, t, xs, namen, o = {}) {
  const f = x => m * x + t;
  return { bild: xs.map((x, i) => `${namen[i]}(${mi(x)}| ? )`).join("\u2003"), zeilen: true, frage: "Zu jedem Punkt gehört auch ein y. Rechne es mit der Geradengleichung aus.", ok: `${xs.map((x, i) => nw(`${setzLin(m, t, x)} = ${mi(f(x))}`)).join(" und ")}. Die Punkte sind ${xs.map((x, i) => nw(pkt(namen[i], x, f(x)))).join(" und ")}.`,
    hilfen: [`Die Gerade ist ${nw(`y = ${lin(m, t)}`)}. Setz für x die Zahl ein.`, ...xs.map(x => `${nw(`x = ${mi(x)}:`)} ${nw(`y = ${setzLin(m, t, x)} = ${mi(f(x))}`)}`)], ...o,
    felder: xs.map(x => ({ vor: `Bei x = ${mi(x)} ist y =`, name: `y bei x = ${mi(x)}`, wert: f(x), sonst: `Setz ${mi(x)} für x in ${nw(`y = ${lin(m, t)}`)} ein.`, fehler: sauber([{ wert: m * x - t, text: `Hinten steht ${pm(t).trim()}. Achte auf das Vorzeichen.` }, { wert: -m * x + t, text: `Achte auf das Vorzeichen: ${mi(m)} · ${klam(x)} = ${mi(m * x)}.` }, { wert: m * x, text: `Es fehlt noch ${pm(t).trim()}.` }, { wert: x, text: "Das ist x. Setz es in die Geradengleichung ein, dann bekommst du y." }], f(x)) })) };
}

/* ---------- Koordinatensystem wie bei den Parabeln ----------
   x, y: [von, bis]. ux, uy: Pixel je Einheit (ohne uy sind beide Achsen gleich). sx, sy: jede wievielte Zahl steht dran.
   kurven: [{ a, b, c, farbe, strich, bis }] (a = 0: Gerade), bis: so weit ist sie schon gezeichnet. nach(add, P) zeichnet darüber. */
function koord(svg, o) {
  const [x0, x1] = o.x, [y0, y1] = o.y, li = x0 < 0 ? 30 : 76, re = 66, un = y0 < 0 ? 26 : 58, ux = Math.min((720 - li - re) / (x1 - x0), o.ux || 58), uy = o.uy || ux;
  const X0 = li + (720 - li - re - ux * (x1 - x0)) / 2 - x0 * ux, Y0 = 58 + y1 * uy, P = (a, b) => [X0 + a * ux, Y0 - b * uy], add = leeren(svg, 58 + (y1 - y0) * uy + un), gi = { stroke: "var(--linie)", "stroke-width": 2 }, sx = o.sx || 1, sy = o.sy || 1;
  for (let i = x0; i <= x1; i++) add(linie(P(i, y0), P(i, y1), gi));
  for (let j = Math.ceil(y0 / sy) * sy; j <= y1; j += sy) add(linie(P(x0, j), P(x1, j), gi));
  const a = { stroke: TX, "stroke-width": 4 }, xe = P(x1, 0)[0], ye = P(0, y1)[1];
  add(linie(P(x0, 0), [xe + 24, Y0], a)); add(linie(P(0, y0), [X0, ye - 20], a)); add(el("path", { d: `M${xe + 36} ${Y0}l-18 -10v20zM${X0} ${ye - 32}l-10 18h20z`, fill: TX }));
  add(schrift([xe + 44, Y0 + 32], "x")); add(schrift([X0 + 20, 24], "y", "", "start"));
  const g0 = y0 - .3 * sy, g1 = y1 + .3 * sy, N = 480;
  for (const k of o.kurven || []) {
    const { a: w = 0, b = 0, c = 0 } = k, q = [[]], ende = Math.min(x1 + .3, k.bis ?? 99);
    for (let i = 0; i <= N; i++) { const x = x0 - .3 + (x1 - x0 + .6) * i / N, y = w * x * x + b * x + c; if (x < (k.von ?? -99)) continue; if (x > ende) break; if (y < g0 || y > g1) { if (q.at(-1).length) q.push([]); } else q.at(-1).push(P(x, y)); }
    for (const s of q) if (s.length > 1) add(el("polyline", { points: punkte(s), fill: "none", stroke: k.farbe || (w ? BL : GR), "stroke-width": k.breite || 7, "stroke-linecap": "round", "stroke-linejoin": "round", ...(k.strich ? { "stroke-dasharray": "2 16" } : {}) }));
  }
  const zahlAn = (p, t, anker) => add(schrift(p, t, "", anker)).style.strokeWidth = "10px"; // erst nach den Kurven, mit breitem hellem Rand: So bleibt jede Zahl lesbar
  for (let i = x0; i <= x1; i++) if (i && i % sx === 0) { const [vx, vy] = o.versatz?.[i] || [0, 0]; zahlAn([P(i, 0)[0] + vx, Y0 + 28 + vy], mi(i)); } // versatz: Zahl neben eine Kurve rücken
  for (let j = Math.ceil(y0 / sy) * sy; j <= y1; j += sy) if (j && !(uy * sy < (sy > 1 ? 58 : 48) && j === -sy)) zahlAn([X0 + (o.rechts ? 14 : -14), P(0, j)[1] + (j === -sy && uy * sy < 80 ? 9 : 2)], mi(j), o.rechts ? "start" : "end");
  if (x0 === 0) zahlAn([X0 - 14, Y0 + 30], "0", "end");
  o.nach?.(add, P); return { add, P };
}
const Pa = (a, b, c, o = {}) => ({ a, b, c, ...o }), Ge = (m, t, o = {}) => ({ a: 0, b: m, c: t, ...o });
/* Gemeinsamer Punkt: Kreis, Name fliegt aus der Bildmitte an seinen Platz, der Kreis blinkt. p: [x, y, Text, dx, dy] */
function markiere(add, svg, P, [x, y, t, dx = 22, dy = 26], zeit = 1e6, ab = 0) {
  if (zeit < ab) return; const q = P(x, y), v = svg.viewBox.baseVal, c = add(el("circle", { cx: q[0], cy: q[1], r: 11, fill: LI })); if (!t) return;
  const s = add(schrift([q[0] + dx, q[1] + dy], t, "t-z", dx < 0 ? "end" : dx ? "start" : "middle")); s.style.strokeWidth = "9px"; if (dx === "auto") freierPlatz(svg, s, q); nameFliegt(s, zeit, ab, [v.width / 2, v.height / 2], [c]);
}
/* Sucht für einen Namen die Stelle neben dem Punkt, an der er weder Zahlen noch Kurven verdeckt */
function freierPlatz(svg, s, [x, y]) {
  const v = svg.viewBox.baseVal, andere = [...svg.querySelectorAll("text")].filter(e => e !== s).map(e => e.getBBox()), linien = [...svg.querySelectorAll("polyline")].flatMap(e => [...e.points]), mitte = [...svg.querySelectorAll("circle")].map(e => [+e.getAttribute("cx"), +e.getAttribute("cy")]); let best = null;
  for (const [dx, dy, a] of [[22, 26, "start"], [-22, 26, "end"], [22, -24, "start"], [-22, -24, "end"], [26, 0, "start"], [-26, 0, "end"], [0, 42, "middle"], [0, -40, "middle"], [44, 40, "start"], [-44, 40, "end"], [44, -40, "start"], [-44, -40, "end"]]) {
    s.setAttribute("x", x + dx); s.setAttribute("y", y + dy); s.setAttribute("text-anchor", a); const b = s.getBBox(), drin = (px, py, r) => px > b.x - r && px < b.x + b.width + r && py > b.y + 6 - r && py < b.y + b.height - 6 + r;
    const wert = 1000 * andere.filter(q => b.x < q.x + q.width + 4 && q.x < b.x + b.width + 4 && b.y + 4 < q.y + q.height - 4 && q.y + 4 < b.y + b.height - 4).length + 1000 * mitte.filter(m => drin(...m, 8)).length + (b.x < 4 || b.y < 0 || b.x + b.width > v.width - 4 || b.y + b.height > v.height ? 1000 : 0) + linien.filter(q => drin(q.x, q.y, 2)).length;
    if (!best || wert < best[0]) best = [wert, dx, dy, a];
  }
  s.setAttribute("x", x + best[1]); s.setAttribute("y", y + best[2]); s.setAttribute("text-anchor", best[3]);
}
/* Nach der Rechnung: Die Kurven wachsen, dann erscheinen die Punkte einer nach dem anderen */
const zeigen = (svg, o, ps, nach) => spiel(svg, 2300 + ps.length * 1100, t => { const u = weich(t, 200, 1400), [x0, x1] = o.x; koord(svg, { ...o, kurven: o.kurven.map(k => ({ ...k, bis: x0 - .3 + (x1 - x0 + .7) * u })), nach: (add, P) => { nach?.(add, P, t); ps.forEach((p, i) => markiere(add, svg, P, p, t, 1700 + i * 1100)); } }); });
/* Karte mit großen Zeilen, [Text, Farbklasse] */
function karte(svg, zeilen) { const add = leeren(svg, 40 + zeilen.length * 74); add(rechteck(20, 10, 680, 20 + zeilen.length * 74, { rx: 16, fill: "var(--papier)", stroke: LE, "stroke-width": 4 })); zeilen.forEach(([t, k = ""], i) => add(gross(schrift([360, 58 + i * 74], t, k), Math.min(48, 1130 / t.length)))); }
const frageKarte = (svg, zeilen) => b => karte(svg, [...zeilen, [b, "t-z"]]);
const zweiKarten = (a, g, f = "t-gut") => [[a, "t-gross"], [g, f]];

/* ---------- Der Hang: 1 m = 49 Einheiten, Ballmaschine bei x = 0, Ball y = −0,1x² + 1,2x, Hang y = 0,4x − 2 ab x = 5 ----------
   spur: bis zu diesem x ist die Bahn gezeichnet, ball: [x, y], prof: x auf der Wiese, blick: 1 = nach links, dreh: Grad um die Körpermitte, netz: "hoch", "boden", "kopf", "ab" */
const MH = 49, HX = x => 36 + x * MH, HY = y => 366 - y * MH, flug = x => -.1 * x * x + 1.2 * x, wiese = x => Math.max(0, .4 * x - 2), SP = .6;
const imBild = (p, t, farbe = "#24221f", px, anker = "middle") => { const e = schrift(p, t, "", anker); e.style.fill = farbe; e.style.stroke = "#fff"; if (px) e.style.fontSize = px + "px"; return e; };
const FUSSBALL = '<circle r="11" fill="#fff" stroke="#24221f" stroke-width="3"/><path d="M0-6l6 4-2 7h-8l-2-7z" fill="#24221f"/>';
const MASCHEN = '<path d="M-24 0Q-22 44 0 48Q22 44 24 0Z" fill="#ffffffb0" stroke="#4a5260" stroke-width="3"/><path d="M-12 2Q-10 34 0 47M12 2Q10 34 0 47M0 2V47M-23 14H23M-20 29H20" stroke="#4a5260" stroke-width="2" fill="none"/><ellipse rx="25" ry="8" fill="none" stroke="#b8860b" stroke-width="6"/>';
const NETZ = { hoch: `<path d="M-52 -99L-74 -146" stroke="#8a5a2c" stroke-width="6"/><g transform="translate(-86 -168) rotate(-26)">${MASCHEN}</g>`, boden: `<path d="M-48 -92L-86 -34" stroke="#8a5a2c" stroke-width="6"/><g transform="translate(-96 -18) rotate(62)">${MASCHEN}</g>`, kopf: `<g transform="translate(0 -92) rotate(180) scale(1.25)">${MASCHEN}</g>`, ab: "" };
function hang(svg, { spur = 0, punktiert = false, ball = null, prof = null, blick = 1, dreh = 0, kipp = 0, netz = "hoch", band = 0, innen = false, marken = [0, 12], nach } = {}) {
  svg.classList.add("hell"); const add = leeren(svg, 460), rasen = "#8cc36c";
  add(rechteck(0, 0, 720, 460, { fill: "#cdeafc" })); add(rechteck(0, HY(0), 720, 100, { fill: rasen })); add(el("path", { d: `M${HX(5)} ${HY(0)}L720 ${HY(wiese((720 - 36) / MH))}V460H${HX(5)}Z`, fill: rasen }));
  add(linie([0, HY(0)], [HX(5), HY(0)], { stroke: "#3f7a2c", "stroke-width": 6 })); add(linie([HX(5), HY(0)], [720, HY(wiese((720 - 36) / MH))], { stroke: "#1d6b34", "stroke-width": 7 }));
  if (innen) add(linie([HX(5) + 12, HY(0)], [720, HY(0)], { stroke: "#24221f", "stroke-width": 3, "stroke-dasharray": "4 12" }));
  if (spur > 0) { const q = [], bis = Math.min(spur, 10); for (let i = 0; i <= 60; i++) { const x = bis * i / 60; q.push([HX(x), HY(flug(x))]); } add(el("polyline", { points: punkte(q), fill: "none", stroke: "#1259a8", "stroke-width": 6, "stroke-linecap": "round" })); }
  if (punktiert) { const q = [], ab = Math.min(spur, 10), n = Math.round((12 - ab) * 5); for (let i = 1; i <= n; i++) { const x = ab + (12 - ab) * i / n; /* so flöge der Ball ohne Hang */ q.push([HX(x), HY(flug(x))]); } add(el("polyline", { points: punkte(q), fill: "none", stroke: "#1259a8", "stroke-width": 6, "stroke-linecap": "round", "stroke-dasharray": "2 14" })); }
  // Ballmaschine: Kasten mit Rohr, das Rohr endet bei x = 0
  add(linie([HX(-.42), HY(.12)], [HX(-.02), HY(.12) - 14], { stroke: "#3d4a63", "stroke-width": 22, "stroke-linecap": "butt" })); add(rechteck(HX(0) - 34, HY(0) - 22, 24, 22, { rx: 5, fill: "#d6402b", stroke: "#24221f", "stroke-width": 3 }));
  const w = { stroke: "#24221f", "stroke-width": 4 }; add(linie([HX(0), 406], [HX(13.6), 406], w)); for (const x of marken) { add(linie([HX(x), 395], [HX(x), 417], w)); add(imBild([HX(x), 438], x ? `${x} m` : "0", undefined, 31)); }
  if (band > 0) add(linie([HX(0), 406], [HX(band), 406], { stroke: "#f5b800", "stroke-width": 9 }));
  if (prof !== null && profAn) { const p = add(el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${HX(prof)} ${HY(wiese(prof)) + 3 - 42 * Math.min(1, Math.abs(dreh) / 60)}) rotate(${dreh || kipp}) translate(0 ${42 * Math.min(1, Math.abs(dreh) / 60)}) scale(${SP * blick} ${SP})` })); p.innerHTML = profBild(["steht", Math.abs(dreh) > 24 && dreh !== -90 ? { arm: [130, 160], arm2: [110, 150], bein1: [96, -40, -10], bein2: [74, -54, -20], gesicht: "erschrocken" } : netz === "kopf" ? { arm: [120, 160], arm2: [-60, -30], bein1: [30, -30], bein2: [-6, 10], gesicht: "verlegen" } : netz === "ab" ? {} : { arm: [107, 107], hand: "faust", gesicht: kipp < -8 || dreh ? "erschrocken" : "freundlich", ...(blick === -1 && kipp ? { schritt: prof * 7 } : {}) }]); const k = p.querySelector(".koerper"), g = el("g"); g.innerHTML = NETZ[netz]; k.append(g); if (netz !== "kopf") k.append(p.querySelector(".arm")); }
  if (ball) add(el("g", { transform: `translate(${HX(ball[0])} ${HY(ball[1]) - 11}) rotate(${ball[0] * 140})` })).innerHTML = FUSSBALL;
  nach?.(add);
}
const verlauf = (ms, f, alt = () => false) => new Promise(g => { if (ruhig) { f(1, 0); return g(); } const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, t); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const rollt = x => [x, wiese(x)], sanft = u => u * u * (3 - 2 * u);
/* ---------- 1 Der Hang ---------- */
const buchstabe = (add, x, y, n, dx = 0, dy = -34) => { const c = add(el("circle", { cx: HX(x), cy: HY(y), r: 11, fill: "#8a1660" })); add(imBild([HX(x) + dx, HY(y) + dy], n, "#8a1660", 46)); return c; };
const L1 = (o = {}, t = 1e6) => hang($("l1"), { spur: 10, innen: true, punktiert: true, ...o, nach: add => { o.vor?.(add); buchstabe(add, 10, 2, "A", -4, -40); buchstabe(add, 12, 2.8, "B"); blinkt(buchstabe(add, 12, 0, "C", 34, -28), t, 2300); } }); L1();
beimZeigen["hang-1"] = einmal(filmBuehne($("hang-1"), szeneFilm("parabeln-schneiden-1", "Links steht eine Ballmaschine, rechts steigt ein Hang an. Professor Daumen denkt sich den Boden flach und rechnet: Der Ball landet nach 12 Metern. Er misst 12 Meter ab und steht damit oben auf dem Hang. Der Ball kommt vor ihm auf dem Hang auf und rollt zurück. Der Professor läuft ihm nach, stolpert über ihn und kugelt den Hang hinunter. Er sitzt unten, das Netz fällt ihm auf den Kopf. Ein zweiter, gelber Ball fliegt über ihn hinweg auf dieselbe Stelle. Gefragt ist, wie weit diese Stelle von der Maschine entfernt ist.")));
auswahl($("a-film"), { frage: "Was hat der Professor mit y = 0 ausgerechnet: Punkt A, B oder C?", antworten: [
  ["A", false, "Bei A landet der Ball wirklich. A liegt aber höher als 0, denn dort steigt der Hang schon an."],
  ["B", false, "Bei B hat er gestanden. 12 m stimmen, aber B liegt auf dem Hang, also höher als 0."],
  ["C", true, "C liegt 12 m entfernt und auf Höhe 0, also mitten im Hang. Dort würde der Ball ohne Hang landen. Er trifft aber vorher auf die Wiese, bei A. Wo A genau liegt, rechnest du am Ende selbst aus."]],
  dann: () => { const f = $("hang-1").querySelector(".ecke"); f.className = "film-ecke"; $("film-noch").hidden = true; bewegung($("l1"), 3300, t => { const u = Math.min(1, Math.max(0, (t - 200) / 1900)), x = 12 * u; L1({ spur: Math.max(.01, x), ball: x <= 10 ? [x, flug(x)] : null, vor: add => { if (x > 10) { const g = add(el("g", { transform: `translate(${HX(x)} ${HY(flug(x))})`, opacity: .55 })); g.innerHTML = FUSSBALL; } } }, t); }, 7); } });

/* ---------- 2 Nullstellen ---------- */
const N1 = { x: [-3, 5], y: [-5, 5], rechts: true, versatz: { "-1": [30, -54], 3: [-22, -54] }, kurven: [Pa(1, -2, -3)] }; koord($("n1"), N1);
kette($("a-null1"), [
  { frage: "An welchen beiden Stellen x trifft die Parabel die x-Achse?", menge: true, felder: ZWEI.map((vor, i) => ({ vor, name: `Stelle ${i + 1}`, wert: [3, -1][i], fehler: [{ wert: -3, text: "Bei −3 trifft die Parabel die y-Achse. Die x-Achse ist die waagrechte Linie." }, { wert: 1, text: "Bei x = 1 ist die Parabel am tiefsten. Sie liegt dort aber unter der x-Achse. Lies links davon die Stelle mit Minus ab." }, { wert: -4, text: "−4 ist die Höhe vom tiefsten Punkt. Gesucht sind Stellen auf der x-Achse." }], sonst: "Such im Bild, wo die blaue Kurve die waagrechte Linie schneidet. Lies dort die Zahl ab." })),
    dann: () => zeigen($("n1"), N1, [[3, 0, ""], [-1, 0, ""]]), ok: "Die Parabel trifft die x-Achse bei −1 und bei 3.", hilfen: ["Die x-Achse ist die waagrechte Linie.", "Links trifft die Kurve sie bei −1, rechts bei 3."] },
  einFeld({ frage: "Wie groß ist y an diesen beiden Stellen?", vor: "y =", wert: 0, ok: `Auf der x-Achse ist y immer 0. Darum heißen die Stellen <strong>Nullstellen</strong>. Du kannst sie auch ausrechnen: Setz y = 0, also ${nw("x² − 2x − 3 = 0.")}`,
    fehler: [{ wert: -3, text: "−3 ist y bei x = 0. Gefragt ist y auf der x-Achse." }, { wert: 3, text: "3 ist die Stelle x. Wie hoch liegt der Punkt über der x-Achse?" }, { wert: -1, text: "−1 ist die Stelle x. Wie hoch liegt der Punkt über der x-Achse?" }], sonst: "y sagt, wie hoch ein Punkt über der x-Achse liegt. Diese Punkte liegen genau darauf.", hilfen: ["y ist die Höhe über der x-Achse.", "Die Punkte liegen genau auf der x-Achse, also ist die Höhe 0."] })]);

/* Drei Gleichungen, drei Wege */
const WEGE = ["Wurzel", "Ausklammern", "Formel"], GLN = [
  ["x² − 9 = 0", 0, "x = 3 und x = −3", `Es gibt nur x² und eine Zahl: ${nw("x² = 9,")} also ${nw("x = 3")} oder ${nw("x = −3.")}`, "Hier kommt kein x allein vor. Rechne auf beiden Seiten + 9. Was fehlt dann noch?"],
  ["x² + 4x = 0", 1, "x = 0 und x = −4", `Es fehlt die Zahl ohne x: ${nw("x · (x + 4) = 0,")} also ${nw("x = 0")} oder ${nw("x = −4.")}`, "Hier steckt in beiden Teilen ein x. Es kommt aber nicht nur als x² vor."],
  ["x² + 4x + 3 = 0", 2, "x = −1 und x = −3", `x², x und eine Zahl ohne x: Das ist ein Fall für die Formel. D = 16 − 12 = 4, also ${nw("x = −1")} oder ${nw("x = −3.")}`, "Hier gibt es x², x und eine Zahl ohne x. Ein gemeinsames x steckt nicht in allen Teilen."]];
function wegeBild(da, neu = -1, t = 1e6) { const add = leeren($("n2"), 420);
  GLN.forEach(([g, , l], i) => { const y = 12 + i * 136; if (i) add(linie([24, y - 4], [696, y - 4], { stroke: "var(--linie)", "stroke-width": 3 })); add(gross(schrift([360, y + 40], g, "t-gross"), 46)); const s = add(gross(schrift([360, y + 96], da[i] ? l : "Welcher Weg?", "t-z"), 38)); if (i === neu) nameFliegt(s, t, 100, [360, 210]); }); }
(() => {
  const da = [false, false, false], aus = $("t-wege"), h = $("wege-hilfe"); let n = 0; wegeBild(da); h.insertAdjacentHTML("afterbegin", symbol("lightbulb"));
  const HI = ["Kommt nur x² und eine Zahl vor? Dann reicht die Wurzel.", "Fehlt die Zahl ohne x? Dann steckt in beiden Teilen ein x. Das kannst du ausklammern.", "Kommt alles vor, x², x und eine Zahl? Dann nimm die Formel."];
  h.onclick = () => { n++; aus.className = "antwort hinweis"; aus.innerHTML = HI.slice(0, n).map(t => `<p>${t}</p>`).join(""); if (n === 3) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; inSicht(aus); };
  GLN.forEach(([g, w, , gut, tipp], i) => { const z = document.createElement("div"); z.innerHTML = `<b>${g}</b>`; $("wege").append(z);
    WEGE.forEach((t, k) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.setAttribute("aria-label", `${g}: ${t}`); if (k === w) b._gut = true; z.append(b);
      b.onclick = () => { if (da[i]) return; const ja = k === w; b.className = ja ? "ja" : "nein"; aus.className = "antwort " + (ja ? "ok" : "hinweis"); aus.innerHTML = fest(`<p>${ja ? "<strong>Richtig.</strong> " + gut : (k === 2 ? "Die Formel geht auch, aber es geht schneller. " : "") + tipp}</p>`);
        if (ja) { da[i] = true; const jetztDa = [...da]; spiel($("n2"), 1100, t => wegeBild(jetztDa, i, t)); if (da.every(Boolean)) { h.hidden = true; $("wege-kasten").classList.add("geloest"); geloest(aus, aus); } } inSicht(aus); }; }); });
})();

const N3 = { x: [-5, 3], y: [-5, 5], rechts: true, kurven: [Pa(1, 2, -3)] };
kette($("a-null3"), [einFeld(dSchritt(1, 2, -3, { frage: `Setz y = 0: ${nw("x² + 2x − 3 = 0.")} Wie groß ist D, die Zahl unter der Wurzel?` })),
  xSchritt(1, 2, -3, { dann: () => zeigen($("n3"), N3, [[1, 0, "1", 24, -30], [-3, 0, "−3", -24, -30]]), ok: `${nw("(−2 + 4) : 2 = 1")} und ${nw("(−2 − 4) : 2 = −3.")} An diesen beiden Stellen trifft die Parabel die x-Achse.` })], frageKarte($("n3"), [["y = x² + 2x − 3", "t-gross"]]));

/* ---------- 3 Parabel und Gerade ---------- */
const T1 = { x: [-4, 4], y: [-1, 6], kurven: [Pa(1, 0, 0), Ge(1, 2)] }, PQ = [[2, 4, "P", 26, 14], [-1, 1, "Q", -26, 10]];
koord($("t1"), { ...T1, nach: (add, P) => PQ.forEach(p => markiere(add, $("t1"), P, p)) });
kette($("a-treff1"), [
  punktFeld({ frage: "Wo liegt der Punkt P? Lies ihn im Bild ab.", n: "P", x: 2, y: 4, ok: "P(2|4): 2 nach rechts, 4 nach oben.", fx: [{ wert: 4, text: "Vorne steht x, also wie weit es nach rechts geht." }, { wert: -1, text: "Bei −1 liegt Q. Gefragt ist P, rechts oben." }], sx: "Geh von P senkrecht nach unten bis zur x-Achse.", fy: [{ wert: 2, text: "Hinten steht y, also wie weit es nach oben geht." }, { wert: 1, text: "Das ist die Höhe von Q. Gefragt ist P, rechts oben." }], sy: "Geh von P waagrecht bis zur y-Achse.",
    dann: () => spiel($("t1"), 2600, t => { const u = weich(t, 300, 900), v = weich(t, 1300, 900); koord($("t1"), { ...T1, nach: (add, P) => { const [x, y] = P(2, 4), s = { stroke: LI, "stroke-width": 5, "stroke-dasharray": "10 10" }; if (u) add(linie([x, y], [x, y + (P(0, 0)[1] - y) * u], s)); if (v) add(linie([x, y], [x + (P(0, 0)[0] - x) * v, y], s)); PQ.forEach(p => markiere(add, $("t1"), P, p)); } }); }), hilfen: ["Von P senkrecht nach unten: Du kommst bei x = 2 an.", "Von P waagrecht nach links: Du kommst bei y = 4 an."] }),
  { frage: `Setz x = 2 in beide Gleichungen ein. Welches y kommt heraus?`, zeilen: true, felder: [{ vor: `Parabel ${nw("y = x²:")}`, name: "y bei der Parabel", wert: 4, sonst: "Rechne 2 · 2." }, { vor: `Gerade ${nw("y = x + 2:")}`, name: "y bei der Geraden", wert: 4, fehler: [{ wert: 2, text: "Zur 2 kommt noch + 2 dazu." }], sonst: "Rechne 2 + 2." }],
    ok: `Zweimal 4. Im gemeinsamen Punkt haben Parabel und Gerade <strong>dasselbe x und dasselbe y</strong>. Bei Q ist es genauso: ${nw("(−1)² = 1")} und ${nw("−1 + 2 = 1.")}`, hilfen: ["Parabel: 2² = 2 · 2 = 4.", "Gerade: 2 + 2 = 4."] }]);

/* Die rechten Seiten der beiden Gleichungen wandern in eine Zeile */
function gleichBild(svg, links, rechts, t = -1, geordnet = "", fr = "? = ?", farbe = "t-gut") {
  const add = leeren(svg, 300), z = (x, y, s, k, px = 42, a = "start") => add(gross(schrift([x, y], s, k, a), px)), u = weich(t, 300, 1200), px = 40, w = s => s.length * 18.5, gesamt = w(links) + 46 + w(rechts), l0 = 360 - gesamt / 2;
  z(110, 48, "y = " + links, "t-gross", px); z(110, 112, "y = " + rechts, farbe, px); add(linie([40, 156], [680, 156], { stroke: "var(--linie)", "stroke-width": 4 }));
  if (t < 0) return void z(360, 220, fr, "t-z", 52, "middle");
  const a = misch([190, 48], [l0, 200], u), b = misch([190, 112], [l0 + w(links) + 46, 200], u); z(...a, links, "t-gross", px); z(...b, rechts, farbe, px); if (u === 1) z(l0 + w(links) + 18, 200, "=", "", px, "middle");
  if (geordnet) z(360, 262, geordnet, "t-z", 44, "middle").setAttribute("opacity", weich(t, 1700, 400));
}
const T2 = ["x² − 3x − 2", "x + 3"]; gleichBild($("t2"), ...T2);
kette($("a-treff2"), [
  { frage: "Welche Gleichung gilt an den gemeinsamen Punkten?", dann: () => spiel($("t2"), 1700, t => gleichBild($("t2"), ...T2, t)), hilfen: ["Im gemeinsamen Punkt haben beide dasselbe y.", "Bei der Parabel ist y = x² − 3x − 2, bei der Geraden ist y = x + 3. Beides muss gleich sein."], antworten: [
    ["x² − 3x − 2 = x + 3", true, "Links steht das y der Parabel, rechts das y der Geraden. Beide sind gleich groß. Das heißt <strong>gleichsetzen</strong>."],
    ["x² − 3x − 2 = 0", false, "Damit findest du, wo die Parabel die x-Achse trifft. Die Gerade kommt hier gar nicht vor."],
    ["x² − 3x − 2 + x + 3 = 0", false, "Hier sind beide y zusammengezählt. Im gemeinsamen Punkt sind sie aber gleich groß."]] },
  { frage: `${nw("x² − 3x − 2 = x + 3.")} Rechts soll 0 stehen. Was rechnest du auf beiden Seiten der Gleichung?`, hilfen: ["Rechts steht + x. Damit es verschwindet, rechnest du das Gegenteil.", "Das Gegenteil von + x ist − x, das Gegenteil von + 3 ist − 3."], antworten: [
    ["+ x und + 3", false, "Dann stünde rechts 2x + 6. Nimm das Gegenteil von dem, was rechts steht."], ["− x und + 3", false, "− x stimmt. Mit + 3 stünde rechts aber noch 6."], ["− x und − 3", true, `Rechts bleibt ${nw("x + 3 − x − 3 = 0.")}`]] },
  { frage: `Links kommt also − x − 3 dazu: ${nw("x² − 3x − 2 − x − 3 = 0.")} Fass zusammen. Schreib beide Zahlen mit Vorzeichen.`, klein: true, nach: " = 0", felder: [{ vor: "x² +", name: "Zahl vor x", wert: -4, fehler: [{ wert: -2, text: "So viel käme bei −3x + x heraus. Hier steht aber −3x − x." }, { wert: 4, text: "Es wird zweimal etwas abgezogen. Vor der 4 fehlt ein Minus." }, { wert: -3, text: "Zu −3x kommt noch − x dazu." }], sonst: "Rechne −3x − x. x heißt 1 · x." }, { vor: "· x +", name: "Zahl ohne x", wert: -5, fehler: [{ wert: 1, text: "Das wäre −2 + 3. Hier steht aber − 2 − 3." }, { wert: 5, text: "Es wird zweimal etwas abgezogen. Vor der 5 fehlt ein Minus." }, { wert: -2, text: "Zu − 2 kommt noch − 3 dazu." }], sonst: "Rechne −2 − 3." }],
    dann: () => spiel($("t2"), 2300, t => gleichBild($("t2"), ...T2, t, "x² − 4x − 5 = 0")), ok: `${nw("x² − 4x − 5 = 0.")} So eine Gleichung kannst du schon lösen. Wie es bis zu den Punkten weitergeht, zeigt die nächste Seite.`, hilfen: ["−3x − 1x = −4x.", "−2 − 3 = −5."] }]);

const H1 = { x: [-1, 6], y: [-1, 8], ux: 54, kurven: [Pa(1, -4, 6), Ge(1, 2)] };
koord($("h1"), { ...H1, nach: (add, P) => { markiere(add, $("h1"), P, [4, 6, "P", 24, 18]); markiere(add, $("h1"), P, [1, 3, "Q", 3, -46]); } });
const um = t => `<span class="um">| ${t}</span>`;
$("heft-1").innerHTML = heftSchritte([["Setz beide Gleichungen gleich, denn im Schnittpunkt ist y gleich.", `x² − 4x + 6 = x + 2${um("− x − 2")}`], ["Rechne auf beiden Seiten −\u00a0x und −\u00a02. Dann steht rechts 0.", "x² − 5x + 4 = 0"], ["Rechne zuerst die Zahl unter der Wurzel aus. a = 1, b = −5, c = 4.", "D = (−5)² − 4 · 1 · 4 = 9"], ["Setz in die Formel ein. √9 ist 3.", `x₁,₂ = ${bruch("5 ± √9", "2")} = ${bruch("5 ± 3", "2")}<br>x₁ = 8 : 2 = 4<br>x₂ = 2 : 2 = 1`], ["Noch nicht fertig: Zu jedem x gehört ein y. Nimm die Gerade, damit geht es leichter.", "y₁ = 4 + 2 = 6<br>y₂ = 1 + 2 = 3"], ["Schreib die Punkte auf.", '<span class="t2">P(4|6), Q(1|3)</span>'], ["Probe mit der Parabel: Es muss dasselbe y herauskommen.", "4² − 4 · 4 + 6 = 6<br>1² − 4 · 1 + 6 = 3"]]);

const S1 = { x: [-3, 6], y: [-5, 8], ux: 48, kurven: [Pa(1, -3, -2), Ge(1, 3)] };
kette($("a-selbst1"), [einFeld(dSchritt(1, -4, -5, { frage: `${nw("x² − 4x − 5 = 0.")} Wie groß ist D, die Zahl unter der Wurzel?` })), xSchritt(1, -4, -5),
  ySchritt(1, 3, [5, -1], ["P", "Q"], { frage: `Zu jedem Punkt gehört auch ein y. Rechne es mit der Geraden ${nw("y = x + 3")} aus.`, dann: () => zeigen($("s1"), S1, [[5, 8, "P(5|8)", "auto", 0], [-1, 2, "Q(−1|2)", "auto", 0]]) })], frageKarte($("s1"), [["y = x² − 3x − 2", "t-gross"], ["y = x + 3", "t-gut"], ["x² − 4x − 5 = 0"]]));

const S2 = { x: [-3, 6], y: [-6, 6], ux: 48, rechts: true, kurven: [Pa(-1, 4, 1), Ge(2, -2)] };
kette($("a-selbst2"), [
  { bild: "… = 0", frage: "Setz gleich und ordne. Welche Gleichung kommt heraus?", hilfen: [`Gleichsetzen: ${nw("−x² + 4x + 1 = 2x − 2.")}`, "Rechts müssen 2x und − 2 weg. Rechne auf beiden Seiten − 2x und + 2."], antworten: [
    ["−x² + 6x − 1 = 0", false, "Du hast 2x dazugezählt und 2 abgezogen. Rechts müssen 2x und − 2 aber verschwinden: Rechne − 2x und + 2."], ["−x² + 2x − 1 = 0", false, "2x stimmt. Rechts steht − 2. Damit es verschwindet, rechnest du + 2, auch links."], ["−x² + 2x + 3 = 0", true, "4x − 2x = 2x und 1 + 2 = 3."]] },
  { frage: "Mit einem Minus ganz vorne verrechnet man sich leicht. Nimm beide Seiten mal (−1). Dann steht vorne x². Welche Zahlen folgen? Schreib sie mit Vorzeichen.", klein: true, bild: GERUEST, nach: " = 0", felder: [{ vor: "x² +", name: "Zahl vor x", wert: -2, fehler: [{ wert: 2, text: "Mal (−1) dreht jedes Vorzeichen um, auch dieses." }], sonst: "Vor x steht 2. Rechne 2 · (−1)." }, { vor: "· x +", name: "Zahl ohne x", wert: -3, fehler: [{ wert: 3, text: "Mal (−1) dreht jedes Vorzeichen um, auch dieses." }], sonst: "Hinten steht 3. Rechne 3 · (−1)." }], ok: `${nw("x² − 2x − 3 = 0.")} Rechts bleibt 0, denn 0 · (−1) = 0.`, hilfen: ["Jedes Vorzeichen dreht sich um.", "Aus + 2x wird − 2x, aus + 3 wird − 3."] },
  xSchritt(1, -2, -3),
  ySchritt(2, -2, [3, -1], ["P", "Q"], { frage: `Rechne zu jedem x das y aus. Nimm die Gerade ${nw("y = 2x − 2.")}`, dann: () => zeigen($("s2"), S2, [[3, 4, "P(3|4)", 24, 16], [-1, -4, "Q", -26, -4]]) })], frageKarte($("s2"), [["y = −x² + 4x + 1", "t-gross"], ["y = 2x − 2", "t-gut"]]));

/* ---------- 4 Zwei, einer, keiner ---------- */
/* Parabel y = (x − 1)², Gerade y = 2x + t: D = 12 + 4t */
const V1 = (roh, o = {}) => { const t = rund(roh, 3), d = 12 + 4 * t, w = Math.sqrt(Math.max(0, d)) / 2; koord($("v1"), { x: [-3, 6], y: [-4, 8], ux: 50, kurven: [Pa(1, -2, 1), Ge(2, t, o.strich ? { strich: true } : {})], nach: (add, P) => { if (d >= 0) for (const x of d ? [2 - w, 2 + w] : [2]) { const q = P(x, 2 * x + t), c = add(el("circle", { cx: q[0], cy: q[1], r: 11, fill: LI })); if (q[1] < 20) c.remove(); else if (o.t) blinkt(c, o.t, 2900); } o.nach?.(add, P); } }); };
(() => {
  const r = $("schub"), aus = $("schub-text"); let zu = false;
  const mal = () => { const t = +r.value; V1(t); $("g-schieb").innerHTML = `Gerade: ${nw(`y = 2x${pm(t)}`)}`; r.setAttribute("aria-valuetext", `y = 2x${pm(t)}, ${t > -3 ? "zwei gemeinsame Punkte" : t < -3 ? "kein gemeinsamer Punkt" : "ein gemeinsamer Punkt"}`); return t > -3 ? "Zwei gemeinsame Punkte." : t < -3 ? "Kein gemeinsamer Punkt." : "Ein gemeinsamer Punkt. Lass los."; };
  r.oninput = () => { if (!zu) { aus.className = "meldung"; aus.textContent = mal(); } };
  r.onchange = () => { if (zu || +r.value !== -3) return; zu = true; r.disabled = true; mal(); aus.className = "antwort ok";
    aus.innerHTML = `<div><p><strong>Richtig,</strong> bei ${nw("y = 2x − 3.")} Die beiden Punkte rücken zusammen, bis nur einer übrig ist. Die Gerade schneidet die Parabel dann nicht mehr, sie berührt sie. So eine Gerade heißt <strong>Tangente</strong>. Das kommt vom lateinischen Wort für „berühren“.</p></div>`; geloest(aus, aus); inSicht(aus);
    spiel($("v1"), 4000, t => V1(-3 + (t < 1500 ? 3 * (1 - weich(t, 200, 1200)) : -3 * Math.sin(Math.PI * weich(t, 1600, 1200))), { t, nach: (add, P) => { if (t < 2800) return; const s = add(gross(schrift([P(3.1, 0)[0], P(0, 1.35)[1]], "Tangente", "t-gut", "start"), 36)); s.style.strokeWidth = "9px"; nameFliegt(s, t, 2800, [360, 100]); } })); };
  aus.textContent = mal();
})();

/* Beide Geraden mit Namen, damit man in den Schritten weiß, um welche es geht */
const V2 = { x: [-3, 6], y: [-6, 7], ux: 48, kurven: [Pa(1, -2, 1), Ge(2, -3), Ge(2, -5)] }, v2Namen = (add, P) => { for (const [x, y, t, a] of [[-1.5, -5.4, "Gerade 1", "end"], [4.6, 3.2, "Gerade 2", "start"]]) add(schrift(P(x, y), t, "t-gut", a)).style.strokeWidth = "9px"; };
koord($("v2"), { ...V2, nach: v2Namen });
kette($("a-anzahl"), [
  einFeld(dSchritt(1, -4, 4, { frage: `Gerade 1 führt auf ${nw("x² − 4x + 4 = 0.")} Wie groß ist D?`, ok: `D = 16 − 16 = 0. Ob du √0 dazuzählst oder abziehst, ist egal. Es gibt nur eine Lösung, ${nw("x = 4 : 2 = 2.")} Darum berührt Gerade 1 die Parabel in nur einem Punkt.`,
    dann: () => spiel($("v2"), 1900, t => koord($("v2"), { ...V2, nach: (add, P) => { v2Namen(add, P); markiere(add, $("v2"), P, [2, 1, ""]); blinkt($("v2").querySelector("circle"), t, 200); } })) })),
  einFeld(dSchritt(1, -4, 6, { frage: `Gerade 2 führt auf ${nw("x² − 4x + 6 = 0.")} Wie groß ist D?`, ok: "D = 16 − 24 = −8.", fehler: [{ wert: 8, text: "Rechne noch einmal: 16 − 24 ist kleiner als 0." }] })),
  { frage: "Bei Gerade 2 ist D = −8, und im Bild gibt es keinen gemeinsamen Punkt. Warum passt das zusammen?", hilfen: ["D steht in der Formel unter der Wurzel.", "Gibt es eine Zahl, die mit sich selbst malgenommen −8 ergibt?"], antworten: [["Der gemeinsame Punkt liegt bei x = −8.", false, "D ist kein x. D steht unter der Wurzel, x kommt erst danach heraus."], ["Beide Lösungen sind kleiner als 0.", false, "Dann gäbe es ja zwei Lösungen, also zwei gemeinsame Punkte."], ["Aus −8 kann man keine Wurzel ziehen.", true, "Ohne Wurzel gibt es kein x, also auch keinen gemeinsamen Punkt."]],
    dann: () => { zeigen($("v2"), V2, [[2, 1, ""]], v2Namen); const m = $("anzahl-merke"); m.hidden = false; $("a-anzahl").querySelector(".antwort").before(m); } }]);
const V3 = { x: [-1, 7], y: [-2, 8], ux: 52, kurven: [Pa(1, -4, 7), Ge(2, -2)] };
kette($("a-tangente"), [
  { frage: "Setz gleich und ordne auf „= 0“. Welche Zahlen fehlen? Schreib sie mit Vorzeichen.", klein: true, bild: GERUEST, nach: " = 0", felder: [{ vor: "x² +", name: "Zahl vor x", wert: -6, fehler: [{ wert: -2, text: "Rechts steht + 2x. Zieh es auf beiden Seiten ab: −4x − 2x." }, { wert: 6, text: "−4x − 2x ist kleiner als 0. Da fehlt ein Minus." }], sonst: "Rechne −4x − 2x." }, { vor: "· x +", name: "Zahl ohne x", wert: 9, fehler: [{ wert: 5, text: "Rechts steht − 2. Damit es verschwindet, rechnest du + 2, auch links." }], sonst: "Rechne 7 + 2." }], ok: nw("x² − 6x + 9 = 0."), hilfen: [`Gleichsetzen: ${nw("x² − 4x + 7 = 2x − 2.")}`, "Auf beiden Seiten − 2x: links bleibt −4x − 2x = −6x.", "Auf beiden Seiten + 2: links bleibt 7 + 2 = 9."] },
  einFeld(dSchritt(1, -6, 9, { ok: `D = 36 − 36 = 0. Es gibt genau einen gemeinsamen Punkt. Die Gerade ist also eine Tangente.` })),
  punktFeld({ bild: "B( ? | ? )", frage: "Wo berührt die Gerade die Parabel?", n: "B", x: 3, y: 4, ok: `${nw("x = 6 : 2 = 3")} und ${nw("y = 2 · 3 − 2 = 4.")} B heißt Berührpunkt.`, fx: [{ wert: -3, text: "b ist −6, also ist −b = 6." }, { wert: 6, text: "Teile noch durch 2a, also durch 2." }], sx: "D ist 0. In der Formel bleibt nur −b geteilt durch 2a.", fy: [{ wert: 0, text: "0 ist die Zahl unter der Wurzel. Für y setzt du x in die Gerade ein." }, { wert: 8, text: "In der Geraden steht − 2, nicht + 2." }, { wert: 6, text: "Es fehlt noch − 2." }], sy: "Setz dein x in y = 2x − 2 ein.", hilfen: ["In der Formel bleibt x = 6 : 2 = 3.", "In die Gerade einsetzen: y = 2 · 3 − 2 = 4."], dann: () => zeigen($("v3"), V3, [[3, 4, "B(3|4)", 26, 16]]) })], frageKarte($("v3"), [["y = x² − 4x + 7", "t-gross"], ["y = 2x − 2", "t-gut"]]));

/* ---------- 5 Zwei Parabeln ---------- */
const Q1 = { x: [-4, 5], y: [-3, 7], ux: 52, kurven: [Pa(1, -4, 5), Pa(1, 2, -1, { farbe: OR })] };
gleichBild($("q1"), "x² − 4x + 5", "x² + 2x − 1", -1, "", "? = ?", "t-klein");
kette($("a-para1"), [
  { frage: `Gleichgesetzt: ${nw("x² − 4x + 5 = x² + 2x − 1.")} Auf beiden Seiten steht x². Welche einfachere Gleichung bekommst du dadurch?`, dann: () => spiel($("q1"), 2300, t => gleichBild($("q1"), "x² − 4x + 5", "x² + 2x − 1", t, "−4x + 5 = 2x − 1", "", "t-klein")), hilfen: ["Rechne auf beiden Seiten − x².", "x² − x² = 0. Das gilt links und rechts.", "Alles andere bleibt stehen."], antworten: [
    ["−4x + 5 = 2x − 1", true, "x² fällt weg. Übrig ist eine Gleichung, in der nur noch x vorkommt."], ["2x² − 2x + 4 = 0", false, "Hier sind beide Seiten zusammengezählt. Zieh x² lieber auf beiden Seiten ab."], ["−4 + 5 = 2 − 1", false, "Nur x² fällt weg. −4x und 2x bleiben stehen."]] },
  einFeld({ frage: `Löse ${nw("−4x + 5 = 2x − 1.")} Wie groß ist x?`, vor: "x =", wert: 1, ok: `Auf beiden Seiten + 4x und + 1: ${nw("6 = 6x,")} also ${nw("x = 1.")}`, fehler: [{ wert: -1, text: "Setz zur Probe −1 ein: Links kommt 9 heraus, rechts −3." }, { wert: 6, text: "6x = 6. Teile noch durch 6." }, { wert: 2 / 3, text: "Rechts steht − 1. Damit es verschwindet, rechnest du + 1: 5 + 1 = 6." }], sonst: "Rechne auf beiden Seiten dasselbe, bis alle x auf der einen Seite stehen und alle Zahlen auf der anderen.", hilfen: ["Rechne auf beiden Seiten + 4x: 5 = 6x − 1.", "Rechne auf beiden Seiten + 1: 6 = 6x.", "Teile durch 6: x = 1."] }),
  einFeld({ frage: "Der Punkt braucht noch sein y. Setz x = 1 in eine der beiden Parabeln ein.", vor: "y =", wert: 2, ok: `${nw("1² − 4 · 1 + 5 = 2")} und ${nw("1² + 2 · 1 − 1 = 2.")} Beide Wege führen zu S(1|2). Hier gibt es nur einen gemeinsamen Punkt, und die Parabeln schneiden sich dort.`, fehler: [{ wert: 1, text: "1 ist x. Setz es ein und rechne y aus." }, { wert: 10, text: "In der ersten Parabel steht − 4x: 1 − 4 + 5." }, { wert: 0, text: "Setz x = 1 in eine der Parabelgleichungen ein, zum Beispiel in y = x² − 4x + 5." }], sonst: `Rechne ${nw("1² − 4 · 1 + 5.")}`, hilfen: ["1² = 1 und 4 · 1 = 4.", "1 − 4 + 5 = 2."], dann: () => zeigen($("q1"), Q1, [[1, 2, "S", 24, -4]]) })]);

const Q2 = { x: [-4, 5], y: [-4, 5], ux: 54, rechts: true, kurven: [Pa(1, 0, -3), Pa(-1, 2, 1, { farbe: OR })] };
kette($("a-para2"), [
  { bild: "… = 0", frage: "Setz gleich und ordne. Welche Gleichung kommt heraus?", hilfen: [`Gleichsetzen: ${nw("x² − 3 = −x² + 2x + 1.")}`, "Rechts müssen −x², 2x und 1 weg. Rechne auf beiden Seiten + x², − 2x und − 1."], antworten: [
    ["2x² − 2x − 4 = 0", true, "x² + x² = 2x² und −3 − 1 = −4. Diesmal fällt x² nicht weg, denn rechts steht −x²."], ["−2x − 4 = 0", false, "Rechts steht −x². Damit es verschwindet, rechnest du + x². Links werden es dann 2x²."], ["2x² + 2x − 2 = 0", false, "Rechts stehen + 2x und + 1. Zieh beides auf beiden Seiten ab."]] },
  xSchritt(2, -2, -4, { ok: `D = 4 + 32 = 36. ${nw("(2 + 6) : 4 = 2")} und ${nw("(2 − 6) : 4 = −1.")}`, fehler: [{ wert: 4, text: "Unten steht 2a. a ist 2, also teilst du durch 4." }, { wert: -2, text: "Unten steht 2a. a ist 2, also teilst du durch 4." }] }),
  { bild: "P(2| ? )\u2003Q(−1| ? )", frage: `Rechne zu jedem x das y aus. Nimm die einfachere Gleichung, ${nw("y = x² − 3.")}`, zeilen: true, felder: [{ vor: "Bei x = 2 ist y =", name: "y bei x = 2", wert: 1, fehler: [{ wert: 4, text: "2² = 4 stimmt. Es fehlt noch − 3." }, { wert: -1, text: "x² heißt mal sich selbst: 2 · 2 = 4, dann − 3." }], sonst: "Rechne 2² − 3." }, { vor: "Bei x = −1 ist y =", name: "y bei x = −1", wert: -2, fehler: [{ wert: -4, text: "(−1)² ist +1, denn minus mal minus ergibt plus." }, { wert: 1, text: "(−1)² = 1 stimmt. Es fehlt noch − 3." }, { wert: 2, text: "1 − 3 ist kleiner als 0." }], sonst: "Rechne (−1)² − 3." }], ok: `${nw("2² − 3 = 1")} und ${nw("(−1)² − 3 = −2.")} Die Schnittpunkte sind P(2|1) und Q(−1|−2).`, hilfen: ["2² − 3 = 4 − 3 = 1.", "(−1)² − 3 = 1 − 3 = −2."], dann: () => zeigen($("q2"), Q2, [[2, 1, "P(2|1)", 26, 6], [-1, -2, "Q(−1|−2)", -24, 8]]) }], frageKarte($("q2"), [["y = x² − 3", "t-gross"], ["y = −x² + 2x + 1", "t-klein"]]));

/* ---------- 6 Parabel gesucht: b und c aus zwei Punkten ---------- */
/* Linke Seite „3b + c“. qr: x² samt Vorzeichen. Gleichung aus dem Punkt (x|y) bei y = ax² + bx + c: xb + c = y − ax² */
const bc = k => `${vorne(k, "b")} + c`, ZEIGE = (svg, o, ps, k) => koord(svg, { ...o, kurven: k, nach: (add, P) => ps.forEach(p => markiere(add, svg, P, p)) });
function punktSchritt(a, n, x, y, o = {}) {
  const q = a * x * x, r = y - q, mit = `${mi(y)} = ${mi(q)}${glied(x).replace("x", "b")} + c`;
  return einFeld({ bild: `${bc(x)} = ?`, frage: `Setz ${nw(pkt(n, x, y))} in ${nw(`y = ${a < 0 ? "−" : ""}x² + bx + c`)} ein: x ist ${mi(x)}, y ist ${mi(y)}. Bring dann die Zahl ohne b und c auf die andere Seite. Welche Zahl fehlt?`, vor: `${bc(x)} =`, wert: r, ok: `${nw(mit)}, also ${nw(`${bc(x)} = ${mi(r)}`)}.`,
    sonst: `Setz zuerst ein: ${nw(mit)}. Bring dann ${mi(q)} auf die andere Seite.`,
    hilfen: [`Einsetzen: ${nw(`${mi(y)} = ${a < 0 ? "−" : ""}${klam(x)}² + b · ${klam(x)} + c`)}.`, `Ausrechnen: ${nw(mit)}.`, `Auf beiden Seiten ${nw(`${pm(-q).trim()}:`)} ${nw(`${mi(y)}${pm(-q)} = ${mi(r)}`)}.`], ...o,
    fehler: sauber([...(o.fehler || []), { wert: y + q, text: a < 0 ? `Vor x² steht ein Minus. ${nw(`−${klam(x)}² = ${mi(q)}`)}.` : `Rechts steht ${mi(q)}. Damit die ${mi(q)} verschwindet, rechnest du auf beiden Seiten ${nw(pm(-q).trim())}.` }, { wert: y, text: `Das ist nur das y. Aus x² wird ${mi(q)}, das muss noch auf die andere Seite.` }, { wert: -r, text: "Achte auf das Vorzeichen." }, { wert: y - a * 2 * x, text: `x² heißt ${klam(x)} · ${klam(x)}, nicht mal 2.` }, { wert: x - a * y * y, text: `Du hast x und y vertauscht. x ist die erste Zahl im Punkt, also ${mi(x)}.` }], r) });
}
/* Zweite Gleichung (k2) minus erste (k1): c fällt weg */
function bSchritt(k1, r1, k2, r2, o = {}) {
  const k = k2 - k1, d = r2 - r1, b = d / k, oben = nw(`${bc(k2)} = ${mi(r2)}`), unten = nw(`${bc(k1)} = ${mi(r1)}`);
  return einFeld({ bild: "b = ?", frage: `Zieh von ${oben} die Gleichung ${unten} ab. Dann fällt c weg. Wie groß ist b?`, vor: "b =", wert: b, ok: `${nw(`${vorne(k, "b")} = ${mi(d)}`)}${k === 1 ? "." : `, also ${nw(`b = ${mi(b)}`)}.`}`,
    sonst: `Links rechnest du ${nw(`${vorne(k2, "b")} − ${k1 < 0 ? `(${vorne(k1, "b")})` : vorne(k1, "b")}`)}, rechts ${nw(`${mi(r2)} − ${klam(r1)}`)}.`,
    hilfen: [`Links: ${nw(`${vorne(k2, "b")} − ${k1 < 0 ? `(${vorne(k1, "b")})` : vorne(k1, "b")} = ${vorne(k, "b")}`)} und ${nw("c − c = 0")}.`, `Rechts: ${nw(`${mi(r2)} − ${klam(r1)} = ${mi(d)}`)}.`, `${nw(`${vorne(k, "b")} = ${mi(d)}`)}${k === 1 ? "." : `, also ${nw(`b = ${mi(b)}`)}.`}`], ...o,
    fehler: sauber([{ wert: d, text: `${mi(d)} ist ${vorne(k, "b")}. Teile noch durch ${k}.` }, { wert: -b, text: "Achte auf das Vorzeichen." }, { wert: (r2 + r1) / k, text: `Rechts wird auch abgezogen: ${nw(`${mi(r2)} − ${klam(r1)}`)}.` }, { wert: k1 + k2 ? d / (k1 + k2) : NaN, text: `Links wird abgezogen: ${nw(`${vorne(k2, "b")} − ${k1 < 0 ? `(${vorne(k1, "b")})` : vorne(k1, "b")} = ${vorne(k, "b")}`)}.` }], b) });
}
function cSchritt(k, r, b, o = {}) {
  const c = r - k * b, ein = nw(`${mi(k * b)} + c = ${mi(r)}`);
  return einFeld({ bild: "c = ?", frage: `Setz ${nw(`b = ${mi(b)}`)} in ${nw(`${bc(k)} = ${mi(r)}`)} ein. Wie groß ist c?`, vor: "c =", wert: c, sonst: `Einsetzen: ${ein}. Was musst du zu ${mi(k * b)} dazuzählen, damit ${mi(r)} herauskommt?`,
    hilfen: [`Einsetzen: ${ein}.`, `Auf beiden Seiten ${nw(`${pm(-k * b).trim()}:`)} ${nw(`c = ${mi(r)}${pm(-k * b)} = ${mi(c)}`)}.`], ...o,
    fehler: sauber([{ wert: r + k * b, text: `Aus ${ein} wird c allein, wenn du auf beiden Seiten ${nw(pm(-k * b).trim())} rechnest.` }, { wert: -c, text: "Achte auf das Vorzeichen." }, { wert: r, text: `Das ist die ganze rechte Seite. Links steht aber ${nw(`${mi(k * b)} + c`)}.` }, { wert: b, text: "Das ist b. Gesucht ist jetzt c." }], c) });
}
function gleichBildZwei(svg, [a, b], unten = "") {
  const add = leeren(svg, unten ? 290 : 190), z = (y, s, k) => add(gross(schrift([590, y], s, k, "end"), 46)); z(62, a); z(132, b);
  if (unten) { add(schrift([110, 132], "−")).style.fontSize = "46px"; add(linie([90, 172], [610, 172], { stroke: TX, "stroke-width": 4 })); z(222, unten, "t-z"); }
}
const G1 = { x: [-2, 5], y: [-4, 5], ux: 54 }, gA = [1, -2, "A(1|−2)", 24, 20], gB = [3, 2, "B(3|2)", 24, 16], gP = [Pa(1, -2, -1)];
ZEIGE($("g1"), G1, [gA, gB], []);
kette($("a-finde1"), [
  { frage: `Fang mit ${nw("A(1|−2)")} an. Welche Gleichung bekommst du, wenn du A in ${nw("y = x² + bx + c")} einsetzt?`, hilfen: ["Im Punkt steht vorne x und hinten y.", "x ist 1, y ist −2. Setz 1 überall für x ein und −2 für y."], antworten: [
    ["1 = (−2)² + b · (−2) + c", false, "Hier sind x und y vertauscht. Vorne im Punkt steht x, also ist x = 1."], ["−2 = 1² + b · 1 + c", true, `Ausgerechnet: ${nw("−2 = 1 + b + c.")}`], ["−2 = b · 1 + c", false, "Hier fehlt x². Auch dort setzt du 1 ein."]] },
  einFeld({ frage: `${nw("−2 = 1 + b + c.")} Rechts soll nur b + c stehen. Rechne auf beiden Seiten − 1. Welche Zahl fehlt?`, vor: "b + c =", wert: -3, ok: `${nw("−2 − 1 = −3,")} also ${nw("b + c = −3.")} Mit nur einer Gleichung findest du b und c noch nicht. Darum brauchst du den zweiten Punkt.`, fehler: [{ wert: -1, text: "Das wäre −2 + 1. Du ziehst 1 aber ab." }, { wert: 3, text: "−2 − 1 ist kleiner als 0." }, { wert: -2, text: "Die 1 muss noch auf die andere Seite: −2 − 1." }], sonst: "Rechne −2 − 1.", hilfen: ["Links steht dann −2 − 1.", "−2 − 1 = −3."] }),
  punktSchritt(1, "B", 3, 2, { ok: `${nw("2 = 9 + 3b + c,")} also ${nw("3b + c = −7.")} Jetzt hast du zwei Gleichungen für b und c.` })], () => {});
gleichBildZwei($("g2"), ["3b + c = −7", "b + c = −3"]);
kette($("a-finde2"), [
  { frage: "Du willst c loswerden. Was machst du mit den beiden Gleichungen?", hilfen: ["In beiden Gleichungen steht + c.", "Was ist c − c?"], antworten: [["Zusammenzählen", false, "Dann stünde da 4b + 2c. c wäre noch da."], ["Die untere von der oberen abziehen", true, "c − c = 0, also fällt c weg."], ["Beide mal 2 nehmen", false, "Dann steht in beiden 2c. c wäre immer noch da."]] },
  bSchritt(1, -3, 3, -7, { frage: `Zieh ab: ${nw("3b + c = −7")} minus ${nw("b + c = −3.")} Wie groß ist b?`, dann: () => gleichBildZwei($("g2"), ["3b + c = −7", "b + c = −3"], "2b = −4") }),
  cSchritt(1, -3, -2, { ok: `${nw("−2 + c = −3,")} also ${nw("c = −1.")} Die Parabel heißt ${nw("y = x² − 2x − 1.")} Sie geht wirklich durch A und B.`, dann: () => zeigen($("g2"), { ...G1, kurven: gP }, [gA, gB]) })]);
const G3 = { x: [-5, 6], y: [-1, 9], ux: 46 };
ZEIGE($("g3"), G3, [[-1, 8, "A(−1|8)", -24, 4], [2, 2, "B(2|2)", 26, 24]], [Pa(1, -3, 4)]);
$("heft-2").innerHTML = heftSchritte([["Schreib die Gleichung auf. b und c fehlen noch.", "y = x² + bx + c"], ["Setz A ein: x = −1, y = 8.", `8 = (−1)² + b · (−1) + c<br>8 = 1 − b + c${um("− 1")}<br>−b + c = 7`], ["Setz B ein: x = 2, y = 2.", `2 = 2² + b · 2 + c<br>2 = 4 + 2b + c${um("− 4")}<br>2b + c = −2`], ["Schreib beide Gleichungen untereinander. Zieh die zweite Zeile von der ersten ab, dann fällt c weg. Links: 2b − (−b) = 3b. Rechts: −2 − 7 = −9.", `2b + c = −2<br>−b + c = 7<br>3b = −9${um(": 3")}<br>b = −3`], ["Setz b in eine der beiden Gleichungen ein.", `2 · (−3) + c = −2<br>−6 + c = −2${um("+ 6")}<br>c = 4`], ["Schreib die Parabel auf.", '<span class="t2">y = x² − 3x + 4</span>'], ["Probe mit A: Bei x = −1 muss 8 herauskommen.", "(−1)² − 3 · (−1) + 4 = 8"]]);
const G4 = { x: [-1, 7], y: [-5, 6], ux: 48, kurven: [Pa(-1, 6, -4)] };
kette($("a-finde3"), [punktSchritt(-1, "A", 1, 1), punktSchritt(-1, "B", 4, 4), bSchritt(1, 2, 4, 20),
  cSchritt(1, 2, 6, { ok: `${nw("6 + c = 2,")} also ${nw("c = −4.")} Die Parabel heißt ${nw("y = −x² + 6x − 4.")}`, dann: () => zeigen($("g4"), G4, [[1, 1, "A(1|1)", 24, 16], [4, 4, "B(4|4)", 26, 4]]) })], frageKarte($("g4"), [["y = −x² + bx + c", "t-gross"], ["A(1|1)\u2003B(4|4)"]]));

/* ---------- 7 Alltag ---------- */
/* Wasserstrahl y = −0,5x² + 2x + 1 gegen eine Hauswand bei x = 3. 1 m = 150 Einheiten */
const WX = x => 80 + x * 150, WY = y => 520 - y * 150, strahl = x => -.5 * x * x + 2 * x + 1, WA = "#2f86c4";
function wand(t = -1) {
  const svg = $("w1"); svg.classList.add("hell"); const add = leeren(svg, 604); add(rechteck(0, 0, 720, 604, { fill: "#cdeafc" })); add(rechteck(0, WY(0), 720, 90, { fill: "#8cc36c" }));
  add(rechteck(WX(3), 0, 200, WY(0), { fill: "#f0dfc0" })); add(linie([WX(3), 0], [WX(3), WY(0)], { stroke: "#8b7a55", "stroke-width": 6 })); add(rechteck(WX(3) + 48, 250, 90, 120, { fill: "#a8d3ee", stroke: "#8b7a55", "stroke-width": 6 })); add(linie([WX(3) + 93, 250], [WX(3) + 93, 370], { stroke: "#8b7a55", "stroke-width": 5 }));
  const q = []; for (let i = 0; i <= 60; i++) { const x = 3 * i / 60; q.push([WX(x), WY(strahl(x))]); } const s = { points: punkte(q), fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }; add(el("polyline", { ...s, stroke: WA, "stroke-width": 13 })); add(el("polyline", { ...s, stroke: "#bfe4fb", "stroke-width": 4, "stroke-dasharray": "22 16", "stroke-dashoffset": -Math.max(0, t) / 6 }));
  for (let i = 0; i < 7; i++) { const w = (100 + i * 27) * Math.PI / 180; add(el("circle", { cx: WX(3) + Math.cos(w) * (26 + i % 3 * 14), cy: WY(2.5) - Math.sin(w) * (26 + i % 2 * 16), r: 6, fill: WA })); }
  add(el("path", { d: `M0 ${WY(0) + 26}H${WX(0) - 30}Q${WX(0) - 12} ${WY(0) + 24} ${WX(0) - 14} ${WY(.5)}V${WY(.93)}`, fill: "none", stroke: "#2f7d46", "stroke-width": 13, "stroke-linecap": "round" })); add(linie([WX(0) + 2, WY(0) + 4], [WX(0) - 6, WY(.84)], { stroke: "#6b4a2c", "stroke-width": 11 })); add(linie([WX(-.1), WY(.8)], [WX(0) - 2, WY(1) + 3], { stroke: "#d6402b", "stroke-width": 22 }));
  const m = { stroke: "#24221f", "stroke-width": 4 }; add(linie([WX(0), 560], [WX(3), 560], m)); for (const x of [0, 3]) add(linie([WX(x), 548], [WX(x), 572], m)); add(imBild([WX(1.5), 582], "3 m", undefined, 36));
  const u = t < 0 ? 1 : weich(t, 300, 1200), h = { stroke: "#8a1660", "stroke-width": 6 }; add(linie([WX(3) - 40, WY(0)], [WX(3) - 40, WY(2.5 * u)], h)); if (u === 1) add(linie([WX(3) - 54, WY(2.5)], [WX(3) - 4, WY(2.5)], h)); add(imBild([WX(3) - 60, WY(1.1)], t > 1400 ? "2,5 m" : "?", "#8a1660", t > 1400 ? 44 : 64, "end"));
  blinkt(add(el("circle", { cx: WX(3), cy: WY(2.5), r: 12, fill: "#8a1660" })), t, 1600);
}
wand();
kette($("a-wand"), [
  { frage: "Was weißt du über den Punkt, an dem das Wasser die Wand trifft?", hilfen: ["x ist die Entfernung vom Schlauch, y ist die Höhe.", "Die Wand ist überall gleich weit vom Schlauch entfernt."], antworten: [
    ["Es ist x = 3.", true, "Jeder Punkt der Wand ist 3 m vom Schlauch entfernt. Du kennst x und suchst y. Da musst du nichts gleichsetzen."], ["Es ist y = 0.", false, "Auf Höhe 0 liegt der Boden. So weit nach unten kommt das Wasser vor der Wand nicht."], ["Es ist y = 3.", false, "3 m ist die Entfernung nach rechts. y ist die Höhe, und die suchst du."]] },
  einFeld({ frage: `In welcher Höhe trifft das Wasser die Wand? Setz x = 3 in ${nw("y = −0,5x² + 2x + 1")} ein.`, vor: "y =", einheit: "m", wert: 2.5, ok: "−0,5 · 9 + 2 · 3 + 1 = −4,5 + 6 + 1 = 2,5. Das Wasser trifft die Wand in 2,5 m Höhe.", fehler: [{ wert: 11.5, text: "Vor 0,5 steht ein Minus: −0,5 · 9 = −4,5." }, { wert: 9.25, text: "Rechne zuerst 3² = 9, dann mal −0,5." }, { wert: 4.75, text: "Rechne zuerst 3² = 9, dann mal −0,5." }, { wert: 1.5, text: "Es fehlt noch + 1. So hoch kommt das Wasser aus dem Schlauch." }, { wert: 4, text: "3² heißt 3 · 3 = 9, nicht 3 · 2." }], sonst: "Rechne Stück für Stück: zuerst 3², dann mal −0,5. Danach 2 · 3 und + 1.", hilfen: ["3² = 9 und −0,5 · 9 = −4,5.", "2 · 3 = 6.", "−4,5 + 6 + 1 = 2,5."], dann: () => spiel($("w1"), 2600, wand) })]);

/* Scheune: Ball y = −0,5x² + 3x + 2 aus 2 m Höhe, Dach y = −0,5x + 7 von x = 4 bis 8. 1 m = 70 Einheiten
   punkt: Treffer zeigen, linie: das Dach als Gerade nach links verlängert (0 bis 1) */
const DX = x => 76 + x * 70, DY = y => 510 - y * 70, wurf = x => -.5 * x * x + 3 * x + 2, dachH = x => 7 - .5 * x;
const KIND = '<path d="M-7-36L-10 0M7-36L11 0" stroke="#33405a" stroke-width="11"/><path d="M-13-84h26l3 50h-32z" fill="#d6402b"/><path d="M-10-80L-20-54" stroke="#d6402b" stroke-width="9"/><path d="M10-80L22-122" stroke="#d6402b" stroke-width="9"/><circle cx="23" cy="-128" r="6" fill="#f2c6a0"/><circle cy="-99" r="15" fill="#f2c6a0"/><path d="M-15-99q-2-19 15-19q17 0 15 15q-9-8-30 4z" fill="#5a3a22"/><circle cx="8" cy="-99" r="2.2"/>';
function scheune(svg, { ball = null, frage = true, verl = 0, falsch = 0, hoehe = 0, t = 0, ab = 1e9 } = {}) {
  svg.classList.add("hell"); const add = leeren(svg, 590); add(rechteck(0, 0, 720, 590, { fill: "#cdeafc" })); add(rechteck(0, DY(0), 720, 90, { fill: "#8cc36c" }));
  add(el("path", { d: `M${DX(4.3)} ${DY(0)}V${DY(dachH(4.3))}L${DX(7.7)} ${DY(dachH(7.7))}V${DY(0)}Z`, fill: "#b9764a", stroke: "#6b4a2c", "stroke-width": 4 })); for (let x = 4.7; x < 7.6; x += .45) add(linie([DX(x), DY(0)], [DX(x), DY(dachH(x)) + 8], { stroke: "#8f5836", "stroke-width": 3 })); add(rechteck(DX(5.3), DY(2.1), 98, 147, { fill: "#7d4b2c", stroke: "#4b2c18", "stroke-width": 4 })); add(linie([DX(5.3), DY(2.1)], [DX(6.7), DY(0)], { stroke: "#4b2c18", "stroke-width": 4 }));
  if (verl) add(linie([DX(4), DY(5)], [DX(4 - 3.7 * verl), DY(5 + 1.85 * verl)], { stroke: "#1d6b34", "stroke-width": 6, "stroke-dasharray": "3 15" }));
  add(linie([DX(4), DY(5)], [DX(8), DY(3)], { stroke: "#1d6b34", "stroke-width": 13 }));
  const q = []; for (let i = 0; i <= 60; i++) { const x = 5 * i / 60; q.push([DX(x), DY(wurf(x))]); } add(el("polyline", { points: punkte(q), fill: "none", stroke: "#1259a8", "stroke-width": 6, "stroke-linecap": "round" }));
  add(el("g", { transform: `translate(${DX(0) - 25} ${DY(0) + 2}) scale(1.06)`, "stroke-linecap": "round", "stroke-linejoin": "round" })).innerHTML = KIND;
  if (ball !== null) add(el("g", { transform: `translate(${DX(ball)} ${DY(wurf(ball))}) rotate(${ball * 120}) scale(1.2)` })).innerHTML = FUSSBALL;
  const w = { stroke: "#24221f", "stroke-width": 4 }; add(linie([DX(0), 542], [DX(8.6), 542], w)); for (const x of [0, 4, 8]) { add(linie([DX(x), 531], [DX(x), 553], w)); add(imBild([DX(x), 573], x ? `${x} m` : "0", undefined, 31)); }
  if (falsch) { const p = [DX(2), DY(6)]; add(linie([p[0] - 14, p[1] - 14], [p[0] + 14, p[1] + 14], { stroke: "#24221f", "stroke-width": 7, opacity: falsch })); add(linie([p[0] + 14, p[1] - 14], [p[0] - 14, p[1] + 14], { stroke: "#24221f", "stroke-width": 7, opacity: falsch })); add(imBild([p[0] - 14, p[1] - 44], "x = 2", undefined, 34, "end")).setAttribute("opacity", falsch); }
  const c = add(el("circle", { cx: DX(5), cy: DY(4.5), r: 12, fill: "#8a1660" })); blinkt(c, t, ab); add(imBild([DX(5) + 14, DY(4.5) - 38], frage === true ? "?" : frage, "#8a1660", frage === true ? 58 : 38, "start"));
  if (hoehe) { const s = { stroke: "#8a1660", "stroke-width": 6 }; add(linie([DX(5), DY(4.5) + 14], [DX(5), DY(4.5 - 4.5 * hoehe)], s)); if (hoehe === 1) add(imBild([DX(5) + 16, DY(2.6)], "4,5 m", "#8a1660", 40, "start")); }
}
scheune($("d1")); scheune($("d2"));
const kurzBall = (svg, o = {}) => spiel(svg, 1900, t => scheune(svg, { ball: 5 * Math.min(1, t / 1500), ...o }));
kette($("a-dach1"), [
  { frage: "Der Ball trifft das Dach. Welche Gleichung passt zu diesem Punkt?", dann: () => kurzBall($("d1")), hilfen: ["Im gemeinsamen Punkt haben Flugbahn und Dach dasselbe y.", "Setz also das y vom Ball und das y vom Dach gleich."], antworten: [
    ["−0,5x² + 3x + 2 = 0", false, "So findest du, wo der Ball auf Höhe 0 wäre, also am Boden. Das Dach liegt aber höher."], ["−0,5x + 7 = 0", false, "Hier kommt der Ball gar nicht vor."], ["−0,5x² + 3x + 2 = −0,5x + 7", true, "Ball und Dach haben dort dieselbe Höhe y."]] },
  { frage: `Ordne auf „= 0“. Vorne bleibt −0,5x² stehen. Welche Zahlen folgen? Schreib sie mit Vorzeichen.`, klein: true, nach: " = 0", felder: [{ vor: "−0,5x² +", name: "Zahl vor x", wert: 3.5, fehler: [{ wert: 2.5, text: "Rechts steht −0,5x. Damit es verschwindet, rechnest du + 0,5x, auch links." }], sonst: "Rechne 3x + 0,5x." }, { vor: "· x +", name: "Zahl ohne x", wert: -5, fehler: [{ wert: 9, text: "Rechts steht + 7. Damit es verschwindet, rechnest du − 7, auch links." }, { wert: 5, text: "2 − 7 ist kleiner als 0. Da fehlt ein Minus." }], sonst: "Rechne 2 − 7." }], ok: nw("−0,5x² + 3,5x − 5 = 0."), hilfen: ["Auf beiden Seiten + 0,5x: 3x + 0,5x = 3,5x.", "Auf beiden Seiten − 7: 2 − 7 = −5."] },
  { frage: `Ohne −0,5 vorne rechnet es sich leichter. Nimm darum beide Seiten mal (−2), denn ${nw("−0,5 · (−2) = 1.")} Dann steht vorne x². Welche Zahlen folgen? Schreib sie mit Vorzeichen.`, klein: true, bild: GERUEST, nach: " = 0", felder: [{ vor: "x² +", name: "Zahl vor x", wert: -7, fehler: [{ wert: 7, text: "Mal (−2) dreht das Vorzeichen um." }, { wert: -1.75, text: "Nimm mal 2, nicht geteilt durch 2." }], sonst: "Rechne 3,5 · (−2)." }, { vor: "· x +", name: "Zahl ohne x", wert: 10, fehler: [{ wert: -10, text: "Minus mal minus ergibt plus." }, { wert: 2.5, text: "Nimm mal 2, nicht geteilt durch 2." }], sonst: "Rechne −5 · (−2)." }], ok: `${nw("x² − 7x + 10 = 0.")} Auf der nächsten Seite löst du sie.`, hilfen: ["3,5 · (−2) = −7.", "−5 · (−2) = 10."] }]);
kette($("a-dach2"), [
  xSchritt(1, -7, 10),
  { frage: "Die Gleichung hat zwei Lösungen, 5 und 2. Bei welchem x trifft der Ball das Dach?", dann: () => spiel($("d2"), 3200, t => scheune($("d2"), { verl: weich(t, 300, 1200), falsch: weich(t, 1600, 400), frage: t > 2300 ? "x = 5" : true, t, ab: 2300 })), hilfen: ["Das Dach reicht von x = 4 bis x = 8.", "Liegt 2 dazwischen? Liegt 5 dazwischen?"], antworten: [
    ["bei x = 2", false, "Das Dach beginnt erst bei 4 m."], ["bei x = 5", true, "5 liegt zwischen 4 und 8, dort ist Dach. Bei x = 2 gibt es noch kein Dach. Dort trifft der Ball nur die Linie, wenn man das Dach in Gedanken nach links verlängert."], ["bei beiden", false, "Beide Zahlen lösen die Gleichung. Das Dach beginnt aber erst bei 4 m."]] },
  einFeld({ frage: "In welcher Höhe trifft der Ball das Dach?", vor: "y =", einheit: "m", wert: 4.5, ok: `Mit dem Dach: ${nw("−0,5 · 5 + 7 = 4,5.")} Probe mit dem Ball: ${nw("−0,5 · 25 + 3 · 5 + 2 = 4,5.")}`, fehler: [{ wert: 9.5, text: "Vor 0,5 steht ein Minus: −2,5 + 7." }, { wert: 6, text: "Das ist die Höhe bei x = 2. Der Ball trifft das Dach aber bei x = 5." }, { wert: 5, text: "5 ist x, die Entfernung. Setz sie in die Gleichung vom Dach ein." }, { wert: -2.5, text: "Es fehlt noch + 7." }], sonst: "Setz x = 5 in y = −0,5x + 7 ein.", hilfen: ["−0,5 · 5 = −2,5.", "−2,5 + 7 = 4,5."], dann: () => spiel($("d2"), 3200, t => { const x = 5 * Math.min(1, t / 1500); scheune($("d2"), { ball: x, frage: "", hoehe: weich(t, 1700, 900), t, ab: 1600 }); }) })]);

/* Rückwärts */
const R1 = { x: [-2, 6], y: [-4, 6], ux: 54 }, rP = Pa(1, -3, 1);
koord($("r1"), { ...R1, kurven: [rP], nach: (add, P) => { add(linie(P(4, 0), P(4, 5), { stroke: LI, "stroke-width": 5, "stroke-dasharray": "10 10" })); markiere(add, $("r1"), P, [4, 5, "P", -24, 0]); } });
kette($("a-rueck"), [
  einFeld({ frage: "P liegt bei x = 4. Lies im Bild ab: Wie groß ist y dort?", vor: "y =", wert: 5, ok: `Der Punkt ist P(4|5). Die Parabel bestätigt das: ${nw("4² − 3 · 4 + 1 = 5.")}`, fehler: [{ wert: 29, text: "Vor 3x steht ein Minus: 16 − 12 + 1." }, { wert: 4, text: "16 − 12 = 4 stimmt. Es fehlt noch + 1." }, { wert: -3, text: "4² heißt 4 · 4 = 16, nicht 4 · 2." }], sonst: "Geh von P waagrecht nach links bis zur y-Achse und lies dort die Zahl ab.", hilfen: ["Geh von P waagrecht nach links bis zur y-Achse.", "Du kommst bei 5 an."] }),
  einFeld({ frage: `Die Gerade ${nw("y = 2x + t")} geht auch durch P(4|5). Wie groß ist t?`, vor: "t =", wert: -3, ok: `${nw("5 = 2 · 4 + t,")} also ${nw("t = 5 − 8 = −3.")} Die Gerade ist ${nw("y = 2x − 3.")}`, fehler: [{ wert: 3, text: "Von 8 bis 5 geht es nach unten. t ist kleiner als 0." }, { wert: 13, text: "5 = 8 + t. Zieh 8 ab, statt sie dazuzuzählen." }, { wert: 5, text: "5 ist y bei x = 4. t ist y bei x = 0." }, { wert: -6, text: "Du hast x und y vertauscht. x ist 4, y ist 5." }], sonst: "Setz x = 4 und y = 5 in y = 2x + t ein.", hilfen: ["Setz ein: 5 = 2 · 4 + t.", "5 = 8 + t. Rechne auf beiden Seiten − 8.", "t = −3."] }),
  punktFeld({ frage: `Parabel und Gerade treffen sich noch in einem zweiten Punkt Q. Rechne ihn aus: ${nw("x² − 3x + 1 = 2x − 3.")}`, n: "Q", x: 1, y: -1, ok: `Geordnet: ${nw("x² − 5x + 4 = 0,")} also ${nw("x = 4")} oder ${nw("x = 1.")} 4 gehört zu P. Für Q gilt ${nw("y = 2 · 1 − 3 = −1.")}`, fx: [{ wert: 4, text: "4 gehört zu P. Q ist der andere Punkt." }, { wert: -1, text: "Achte auf −b: b ist −5, also ist −b = 5." }], sx: `Ordne zuerst: ${nw("x² − 5x + 4 = 0.")}`, fy: [{ wert: 1, text: "2 − 3 ist kleiner als 0." }, { wert: 5, text: "Das ist die Höhe von P. In der Geraden steht hinten − 3." }], sy: "Setz das x von Q in y = 2x − 3 ein.", hilfen: [`Ordnen: ${nw("x² − 5x + 4 = 0.")} D = 25 − 16 = 9.`, "(5 + 3) : 2 = 4 und (5 − 3) : 2 = 1. Q liegt bei x = 1.", "y = 2 · 1 − 3 = −1."],
    dann: () => zeigen($("r1"), { ...R1, kurven: [rP, Ge(2, -3)] }, [[4, 5, "P(4|5)", -24, -4], [1, -1, "Q(1|−1)", "auto", 0]]) })]);

/* ---------- 8 Üben ---------- */
const PLAN = ["null", "gerade", "finde", "rueck", "anzahl", "para", "hang", "gerade"], zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ohne0 = (a, b) => { let n; do n = zwischen(a, b); while (!n); return n; };
let richtig = 0, nr = 0, fig = null;
/* Ausschnitt so wählen, dass alle Punkte zu sehen sind. Bei großer Höhe wird die y-Achse gestaucht. */
function sicht(ps, kurven) {
  const xs = ps.map(p => p[0]), ys = ps.map(p => p[1]); for (const k of kurven) if (k.a) { const s = -k.b / 2 / k.a; xs.push(s); ys.push(k.a * s * s + k.b * s + k.c); }
  let x = [Math.floor(Math.min(-1, ...xs)) - 1, Math.ceil(Math.max(1, ...xs)) + 1], y = [Math.floor(Math.min(-1, ...ys)) - 1, Math.ceil(Math.max(1, ...ys)) + 1], h = y[1] - y[0]; const o = { x, kurven, ux: 58 };
  if (h > 11) { const s = h > 24 ? 5 : 2; y = [Math.floor(y[0] / s) * s, Math.ceil(y[1] / s) * s]; o.sy = s; o.uy = Math.min(46, 540 / (y[1] - y[0])); o.gestaucht = true; } o.y = y; o.rechts = xs.slice(0, ps.length).includes(-1) && !xs.slice(0, ps.length).includes(1); return o;
}
/* Gleichungen x² + bx + c = 0, die schon auf den Seiten davor stehen: beim Üben nicht noch einmal */
const SCHON = ["-2,-3", "4,3", "2,-3", "-1,-2", "-5,4", "-4,-5", "-4,4", "-4,6", "-6,9", "-7,10", "1,-6", "5,-6", "-8,-20"], schon = (b, c) => SCHON.includes(`${b},${c}`);
const zweiX = m => { let p, q; do { p = ohne0(-m, m); q = ohne0(-m, m); } while (p === q || p === -q || schon(-p - q, p * q)); return [Math.max(p, q), Math.min(p, q)]; };
function ueben() {
  const alt = fig?.art, art = PLAN[nr] || wuerfel([...new Set(PLAN)].filter(a => a !== alt)), svg = $("s7"), r = svg.closest(".rahmen"); nr++;
  $("ueb-neu").classList.remove("haupt"); laeufe.set(svg, (laeufe.get(svg) || 0) + 1); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); svg.classList.remove("hell");
  let schritte, geg, titel, kopf; const zeig = (o, ps) => { $("ueb-gegeben").innerHTML = geg + (o.gestaucht ? ` Im Bild ist die y-Achse gestaucht: Ein Kästchen ist 1 breit und ${o.sy} hoch.` : ""); zeigen(svg, o, ps); }, seitlich = (x, y, n) => [x, y, n, "auto", 0];
  if (art === "null") {
    const [p, q] = zweiX(4), b = -(p + q), c = p * q, f = term(1, b, c); kopf = [[`y = ${f}`, "t-gross"]]; titel = `Die Parabel y = ${f}. Gesucht sind ihre Nullstellen.`; geg = "Finde die Nullstellen dieser Parabel. Dort ist y = 0.";
    schritte = [einFeld(dSchritt(1, b, c, { frage: `${nw(f + " = 0.")} Wie groß ist ${nw("D = b² − 4ac?")}` })), xSchritt(1, b, c, { dann: () => zeig(sicht([[p, 0], [q, 0]], [Pa(1, b, c)]), [[p, 0, mi(p), 22, -30], [q, 0, mi(q), -22, -30]]) })];
  } else if (art === "gerade") {
    let p, q, m, t, b, c, B, C; do { [p, q] = zweiX(4); m = wuerfel([1, 2, -1, -2]); t = ohne0(-5, 5); B = -(p + q); C = p * q; b = B + m; c = C + t; } while (!b || !c || Math.abs(B) === 1 || Math.abs(m * p + t) > 9 || Math.abs(m * q + t) > 9);
    kopf = zweiKarten(`y = ${term(1, b, c)}`, `y = ${lin(m, t)}`); titel = `Parabel y = ${term(1, b, c)} und Gerade y = ${lin(m, t)}. Gesucht sind die Schnittpunkte.`; geg = "Finde die Schnittpunkte von Parabel und Gerade.";
    schritte = [{ frage: `Setz gleich und ordne auf „= 0“. Welche Zahlen fehlen? Schreib sie mit Vorzeichen.`, klein: true, bild: GERUEST, nach: " = 0", ok: nw(`${term(1, B, C)} = 0.`), felder: [
        { vor: "x² +", name: "Zahl vor x", wert: B, fehler: sauber([{ wert: b + m, text: `Rechts steht ${pm(m).trim() === "+ 1" ? "+ x" : glied(m).trim()}. Damit es verschwindet, rechnest du auf beiden Seiten das Gegenteil.` }, { wert: -B, text: "Achte auf das Vorzeichen." }, { wert: b, text: "Das ist nur die Zahl aus der Parabel. Zieh noch die Gerade auf beiden Seiten ab." }], B), sonst: `Rechne ${nw(`${vorne(b, "x")}${glied(-m)}.`)}` },
        { vor: "· x +", name: "Zahl ohne x", wert: C, fehler: sauber([{ wert: c + t, text: `Rechts steht ${pm(t).trim()}. Damit es verschwindet, rechnest du auf beiden Seiten das Gegenteil.` }, { wert: -C, text: "Achte auf das Vorzeichen." }, { wert: c, text: "Das ist nur die Zahl aus der Parabel. Zieh noch die Gerade auf beiden Seiten ab." }], C), sonst: `Rechne ${nw(`${mi(c)}${pm(-t)}.`)}` }], hilfen: [`Gleichsetzen: ${nw(`${term(1, b, c)} = ${lin(m, t)}`)}.`, `Auf beiden Seiten ${nw(`${glied(-m).trim()}:`)} ${nw(`${vorne(b, "x")}${glied(-m)} = ${vorne(B, "x")}`)}. Die Zahl vor x ist ${mi(B)}.`, `Auf beiden Seiten ${nw(`${pm(-t).trim()}:`)} ${nw(`${mi(c)}${pm(-t)} = ${mi(C)}`)}.`] },
      xSchritt(1, B, C), ySchritt(m, t, [p, q], ["P", "Q"], { frage: `Rechne zu jedem x das y aus. Nimm die Gerade ${nw(`y = ${lin(m, t)}.`)}`, dann: () => zeig(sicht([[p, m * p + t], [q, m * q + t]], [Pa(1, b, c), Ge(m, t)]), [seitlich(p, m * p + t, "P"), seitlich(q, m * q + t, "Q")]) })];
  } else if (art === "rueck") {
    let p, m, t, b, c, y, q; do { p = ohne0(-3, 4); q = ohne0(-3, 4); m = wuerfel([1, 2, 3, -1, -2]); t = ohne0(-6, 6); b = m - p - q; c = p * q + t; y = m * p + t; } while (p === q || !b || !c || schon(-p - q, p * q) || Math.abs(y) > 8 || Math.abs(m * q + t) > 9 || Math.abs(p) === 1);
    const o = sicht([[p, y], [q, m * q + t]], [Pa(1, b, c), Ge(m, t)]); kopf = [[`y = ${term(1, b, c)}`, "t-gross"], [`y = ${vorne(m, "x")} + t`, "t-gut"]]; titel = `Parabel y = ${term(1, b, c)} und Gerade y = ${vorne(m, "x")} + t. Sie treffen sich bei x = ${mi(p)}. Gesucht ist t.`; geg = `Rückwärts: Parabel und Gerade treffen sich bei ${nw(`x = ${mi(p)}.`)} Gesucht ist die Zahl t in der Geradengleichung.`;
    schritte = [einFeld({ bild: `P(${mi(p)}| ? )`, frage: `Setz ${nw(`x = ${mi(p)}`)} in die Parabel ein. Wie groß ist y?`, vor: "y =", wert: y, ok: `${nw(`${setzPar(1, b, c, p)} = ${mi(y)}`)}. Der Schnittpunkt ist ${nw(pkt("P", p, y))}.`, fehler: sauber([{ wert: p * p - b * p + c, text: "Achte auf das Vorzeichen vor dem x." }, { wert: -p * p + b * p + c, text: "Ein Quadrat ist nie negativ." }, { wert: 2 * p + b * p + c, text: "Hoch 2 heißt: die Zahl mal sich selbst." }, { wert: p * p + b * p, text: `Es fehlt noch ${pm(c).trim()}.` }], y), sonst: `Rechne ${nw(setzPar(1, b, c, p) + ".")}`, hilfen: [`Einsetzen: ${nw(setzPar(1, b, c, p))}.`, `${nw(`${p * p}${pm(b * p)}${pm(c)} = ${mi(y)}`)}.`] }),
      einFeld({ bild: "t = ?", frage: `Die Gerade ${nw(`y = ${vorne(m, "x")} + t`)} geht auch durch ${nw(pkt("P", p, y))}. Wie groß ist t?`, vor: "t =", wert: t, ok: `${nw(`${mi(y)} = ${mi(m * p)} + t`)}, also ${nw(`t = ${mi(y)}${pm(-m * p)} = ${mi(t)}`)}.`, fehler: sauber([{ wert: -t, text: "Achte auf das Vorzeichen." }, { wert: y + m * p, text: `Rechne auf beiden Seiten ${nw(pm(-m * p).trim())}, dann steht t allein.` }, { wert: y, text: "Das ist y. t ist das, was in der Geraden noch dazukommt." }, { wert: p - m * y, text: `Du hast x und y vertauscht. x ist ${mi(p)}, y ist ${mi(y)}.` }], t), sonst: `Setz x = ${mi(p)} und y = ${mi(y)} in die Geradengleichung ein.`, hilfen: [`Einsetzen: ${nw(`${mi(y)} = ${mi(m)} · ${klam(p)} + t`)}.`, `${nw(`${mi(y)} = ${mi(m * p)} + t`)}. Rechne auf beiden Seiten ${nw(pm(-m * p).trim() + ".")}`, `${nw(`t = ${mi(t)}`)}.`], dann: () => zeig(o, [seitlich(p, y, "P")]) })];
  } else if (art === "anzahl") {
    const n = zwischen(0, 2); let m, t, B, C, b, c, s, k; do { s = ohne0(-3, 3); k = zwischen(1, 3); m = wuerfel([1, 2, -1, -2]); t = ohne0(-4, 4); B = -2 * s; C = s * s + (n === 0 ? k : n === 1 ? 0 : -k * k); b = B + m; c = C + t; } while (!b || !c || !C || schon(B, C) || Math.abs(m * s + t) > 6);
    const d = diskr(1, B, C), xs = n === 2 ? [s + k, s - k] : n ? [s] : []; kopf = [...zweiKarten(`y = ${term(1, b, c)}`, `y = ${lin(m, t)}`), [`${term(1, B, C)} = 0`]]; titel = `Parabel y = ${term(1, b, c)} und Gerade y = ${lin(m, t)}. Gesucht ist, wie viele gemeinsame Punkte sie haben.`; geg = `Gleichgesetzt und geordnet ist das ${nw(`${term(1, B, C)} = 0.`)} Wie viele gemeinsame Punkte haben Parabel und Gerade?`;
    schritte = [einFeld(dSchritt(1, B, C, { frage: `Wie groß ist ${nw("D = b² − 4ac?")}` })), einFeld({ bild: "Wie viele Punkte?", frage: `D ist ${mi(d)}. Wie viele gemeinsame Punkte gibt es: 0, 1 oder 2?`, wert: n, ok: n === 2 ? "D ist größer als 0, also gibt es zwei Schnittpunkte." : n ? "D ist 0, also gibt es genau einen Punkt. Die Gerade ist eine Tangente." : "D ist kleiner als 0, also gibt es keinen gemeinsamen Punkt.", fehler: [], sonst: `D ist ${d > 0 ? "größer als 0" : d ? "kleiner als 0" : "genau 0"}. Kannst du die Wurzel ziehen? Kommen mit + und − verschiedene Zahlen heraus?`, hilfen: ["D größer als 0: zwei. D gleich 0: einer. D kleiner als 0: keiner.", `Hier ist D = ${mi(d)}, also ${n}.`], dann: () => zeig(sicht([...xs.map(x => [x, m * x + t]), [s, m * s + t]], [Pa(1, b, c), Ge(m, t)]), xs.map(x => [x, m * x + t, ""])) })];
  } else if (art === "finde") {
    let p, q, b, c, y1, y2; do { p = ohne0(-3, 3); q = ohne0(-3, 4); b = ohne0(-5, 5); c = ohne0(-6, 6); y1 = p * p + b * p + c; y2 = q * q + b * q + c; } while (q <= p || Math.abs(y1) > 9 || Math.abs(y2) > 9 || !y1 || !y2 || ["-2,-1", "-3,4"].includes(`${b},${c}`));
    const r1 = y1 - p * p, r2 = y2 - q * q; kopf = [["y = x² + bx + c", "t-gross"], [`${pkt("A", p, y1)}\u2003${pkt("B", q, y2)}`]]; titel = `Gesucht ist die Parabel y = x² + bx + c durch ${pkt("A", p, y1)} und ${pkt("B", q, y2)}.`; geg = `Eine nach oben offene Normalparabel geht durch ${nw(pkt("A", p, y1))} und ${nw(pkt("B", q, y2))}. Finde b und c in ${nw("y = x² + bx + c.")}`;
    schritte = [punktSchritt(1, "A", p, y1), punktSchritt(1, "B", q, y2), bSchritt(p, r1, q, r2), cSchritt(p, r1, b, { ok: `${nw(`c = ${mi(c)}`)}. Die Parabel heißt ${nw(`y = ${term(1, b, c)}`)}.`, dann: () => zeig(sicht([[p, y1], [q, y2]], [Pa(1, b, c)]), [seitlich(p, y1, "A"), seitlich(q, y2, "B")]) })];
  } else if (art === "para") {
    let x, k, b1, b2, c1, c2, y; do { x = ohne0(-3, 3); k = wuerfel([2, 3, 4, 5, 6]); b2 = ohne0(-3, 3); b1 = b2 + k; c1 = ohne0(-6, 6); c2 = c1 + k * x; y = x * x + b1 * x + c1; } while (!b1 || !c2 || Math.abs(y) > 7 || Math.abs(c2) > 12);
    const l = `${lin(b1, c1)} = ${lin(b2, c2)}`; kopf = [[`y = ${term(1, b1, c1)}`, "t-gross"], [`y = ${term(1, b2, c2)}`, "t-klein"]]; titel = `Zwei Parabeln, y = ${term(1, b1, c1)} und y = ${term(1, b2, c2)}. Gesucht ist ihr gemeinsamer Punkt.`; geg = "Finde den gemeinsamen Punkt der beiden Parabeln. Beim Gleichsetzen fällt x² weg.";
    schritte = [einFeld({ bild: "x = ?", frage: `Ohne x² bleibt ${nw(l + ".")} Wie groß ist x?`, vor: "x =", wert: x, ok: `${nw(`${k}x = ${mi(k * x)}`)}, also ${nw(`x = ${mi(x)}`)}.`, fehler: sauber([{ wert: -x, text: "Achte auf das Vorzeichen. Mach die Probe in beiden Seiten der Gleichung." }, { wert: k * x, text: `Teile noch durch ${k}.` }], x), sonst: "Rechne auf beiden Seiten dasselbe, bis alle x auf der einen Seite stehen und alle Zahlen auf der anderen.", hilfen: [`Auf beiden Seiten ${nw(glied(-b2).trim() + ":")} ${nw(`${k}x${pm(c1)} = ${mi(c2)}`)}.`, `Auf beiden Seiten ${nw(pm(-c1).trim() + ":")} ${nw(`${k}x = ${mi(k * x)}`)}.`, `Teile durch ${k}: ${nw(`x = ${mi(x)}`)}.`] }),
      einFeld({ bild: `S(${mi(x)}| ? )`, frage: `Wie groß ist y dort? Setz ${nw(`x = ${mi(x)}`)} in eine der Parabeln ein.`, vor: "y =", wert: y, ok: `${nw(`${setzPar(1, b1, c1, x)} = ${mi(y)}`)}. Der gemeinsame Punkt ist ${nw(pkt("S", x, y))}.`, fehler: sauber([{ wert: -x * x + b1 * x + c1, text: "Ein Quadrat ist nie negativ." }, { wert: b1 * x + c1, text: "Hier fehlt x². Setz in die ganze Parabelgleichung ein." }, { wert: x * x + b1 * x, text: `Es fehlt noch ${pm(c1).trim()}.` }, { wert: x * x - b1 * x + c1, text: "Achte auf das Vorzeichen vor dem x." }], y), sonst: `Rechne ${nw(setzPar(1, b1, c1, x) + ".")}`, hilfen: [`Einsetzen: ${nw(setzPar(1, b1, c1, x))}.`, `${nw(`${x * x}${pm(b1 * x)}${pm(c1)} = ${mi(y)}`)}.`], dann: () => zeig(sicht([[x, y]], [Pa(1, b1, c1), Pa(1, b2, c2, { farbe: OR })]), [seitlich(x, y, "S")]) })];
  } else {
    const [p, k, m] = wuerfel([[10, 1, .2], [15, 2, .4], [10, 3, .5], [12, 5, .6], [14, 1, .2]]), t = -p * k / 10, b = rund((p - k) / 10 + m), B = k - p, C = -p * k, y = rund(m * p + t), fuss = rund(-t / m);
    kopf = [[`y = −0,1x²${glied(b)}`, "t-gross"], [`y = ${lin(m, t)}`, "t-gut"], [`${term(1, B, C)} = 0`]]; titel = `Flugbahn y = −0,1x²${glied(b)} und Hang y = ${lin(m, t)}. Gesucht ist, wo der Ball landet.`; geg = `Ein Fußball fliegt gegen einen Hang. x ist die Entfernung vom Abschuss, y die Höhe, beides in Metern. Der Hang beginnt bei ${nw(`x = ${mi(fuss)}.`)} Gleichgesetzt und geordnet ist das ${nw(`${term(1, B, C)} = 0.`)}`;
    schritte = [xSchritt(1, B, C, { frage: `Löse ${nw(`${term(1, B, C)} = 0.`)}` }), einFeld({ bild: "Wo landet er?", frage: `Die Lösungen sind ${mi(p)} und ${mi(-k)}. Wie weit vom Abschuss landet der Ball?`, einheit: "m", wert: p, ok: `${p} m. Bei ${mi(-k)} wäre der Ball hinter dem Abschuss, dort fliegt er nicht.`, fehler: [{ wert: -k, text: "Der Ball fliegt nach rechts, also in die Richtung, in der x größer wird." }, { wert: k, text: `${k} ist keine Lösung der Gleichung.` }, { wert: p + k, text: "Nimm eine der beiden Lösungen." }], sonst: "Nur eine der beiden Lösungen liegt am Hang.", hilfen: [`Der Hang beginnt bei x = ${mi(fuss)} und geht nach rechts weiter.`, `Nur ${p} liegt dort.`] }),
      einFeld({ bild: "Wie hoch?", frage: `Wie hoch liegt diese Stelle? Nimm den Hang ${nw(`y = ${lin(m, t)}.`)}`, einheit: "m", wert: y, ok: `${nw(`${mi(m)} · ${p}${pm(t)} = ${mi(y)}`)}. Der Ball landet in ${mi(y)} m Höhe.`, fehler: sauber([{ wert: m * p, text: `Es fehlt noch ${pm(t).trim()}.` }, { wert: m * p - t, text: `Hinten steht ${pm(t).trim()}.` }, { wert: 0, text: "Höhe 0 ist nur am Boden vor dem Hang." }], y), sonst: `Setz x = ${p} in ${nw(`y = ${lin(m, t)}`)} ein.`, hilfen: [`${mi(m)} · ${p} = ${mi(m * p)}.`, `${nw(`${mi(m * p)}${pm(t)} = ${mi(y)}`)}.`], dann: () => { const h = Math.ceil(b * b / .4) + 1, ux = 580 / (p + 2), f = o => ({ x: [0, p + 2], y: [0, h], ux, sx: 5, sy: h > 5 ? 2 : 1, ...o }); spiel(svg, 3000, t0 => koord(svg, f({ kurven: [Pa(-.1, b, 0, { von: 0, bis: p * weich(t0, 200, 1400) })], nach: (add, P) => { add(linie(P(fuss, 0), P(p + 2, m * (p + 2) + t), { stroke: GR, "stroke-width": 9 })); markiere(add, svg, P, [p, y, `(${p}|${mi(y)})`, 14, -32], t0, 1700); } }))); } })];
  }
  fig = { art, hilfe: false }; svg.setAttribute("aria-label", titel); $("ueb-gegeben").innerHTML = geg;
  const letzte = schritte.at(-1), danach = letzte.dann; schritte.forEach(s => { const d = s.dann; s.dann = (v, stufe) => { fig.hilfe ||= stufe >= s.hilfen.length; if (s !== letzte) return d?.(); danach?.();
    if (fig.hilfe) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); }; });
  kette($("a-ueben"), schritte, frageKarte(svg, kopf));
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => $("a-ueben").loesung(); // für tools/pruefen.mjs

/* ---------- 9 Erwisch ihn, Ende ---------- */
const FK = zweiKarten("y = x² + 3x − 2", "y = 2x + 4"); karte($("f1"), FK);
erwisch([["x² + 3x − 2 = 2x + 4", "Diese Zeile stimmt. Er hat die beiden Gleichungen gleichgesetzt."], ["x² + 5x − 6 = 0", null], ["D = 5² − 4 · 1 · (−6) = 49", "D passt zu der Gleichung darüber. Aber schon vorher stimmt eine Zeile nicht."], ["x₁ = 2 : 2 = 1, x₂ = −12 : 2 = −6", "Oben in der Formel steht −5 + 7 = 2 und −5 − 7 = −12. Das hat er richtig gerechnet. Aber schon vorher stimmt eine Zeile nicht."], ["y₁ = 2 · 1 + 4 = 6, y₂ = 2 · (−6) + 4 = −8", "Das y hat er richtig ausgerechnet. Aber schon vorher stimmt eine Zeile nicht."]].map(([t, r]) => [fest(t), r]),
  { richtig: { 2: "x² + 3x − 2x − 2 − 4 = 0, denn das 2x wird auf beiden Seiten abgezogen.", 3: "", 4: "", 5: "" }, tipp: "Rechts steht 2x. Was muss er auf beiden Seiten rechnen, damit es verschwindet?", ok: "Rechts steht + 2x. Damit es verschwindet, muss er auf beiden Seiten − 2x rechnen. Er hat links 2x dazugezählt." });
const F2 = { x: [-7, 3], y: [-10, 10], ux: 56, uy: 25, sy: 2, rechts: true, kurven: [Pa(1, 3, -2), Ge(2, 4)] };
kette($("a-erwisch"), [
  { frage: "Ordne auf „= 0“. Welche Zahlen fehlen? Schreib sie mit Vorzeichen. Denk daran: x\u00a0heißt\u00a01 · x.", klein: true, bild: GERUEST, nach: " = 0", felder: [{ vor: "x² +", name: "Zahl vor x", wert: 1, fehler: [{ wert: 5, text: "So hat der Professor gerechnet. Zieh 2x auf beiden Seiten ab." }, { wert: -1, text: "3x − 2x ist größer als 0." }, { wert: 0, text: "3x − 2x = x. x heißt 1 · x." }], sonst: "Rechne 3x − 2x." }, { vor: "· x +", name: "Zahl ohne x", wert: -6, fehler: [{ wert: 2, text: "Rechts steht + 4. Zieh 4 auf beiden Seiten ab." }, { wert: 6, text: "−2 − 4 ist kleiner als 0." }], sonst: "Rechne −2 − 4." }], ok: nw("x² + x − 6 = 0."), hilfen: ["Auf beiden Seiten − 2x: 3x − 2x = 1x.", "Auf beiden Seiten − 4: −2 − 4 = −6."] },
  xSchritt(1, 1, -6), ySchritt(2, 4, [2, -3], ["P", "Q"], { frage: `Rechne zu jedem x das y aus. Nimm die Gerade ${nw("y = 2x + 4.")}`,
    ok: `${nw("2 · 2 + 4 = 8")} und ${nw("2 · (−3) + 4 = −2.")} Die Punkte sind P(2|8) und Q(−3|−2). Im Bild siehst du: Die Punkte vom Professor liegen auf der Geraden, aber nicht auf der Parabel. Die y-Achse ist gestaucht, ein Kästchen ist 2 hoch.`,
    dann: () => zeigen($("f2"), F2, [[2, 8, "P", -26, -8], [-3, -2, "Q", 26, 14]], (add, P, t) => { if (t > 1500) for (const [x, y] of [[1, 6], [-6, -8]]) { const q = P(x, y), s = { stroke: TX, "stroke-width": 6 }; add(linie([q[0] - 11, q[1] - 11], [q[0] + 11, q[1] + 11], s)); add(linie([q[0] + 11, q[1] - 11], [q[0] - 11, q[1] + 11], s)); } }) })], frageKarte($("f2"), FK));

const SZ = o => hang($("sz"), { marken: [0, 5], ...o });
const treffer = (add, u = 1) => { const x = HX(10), s = { stroke: "#8a1660", "stroke-width": 5 }; if (u < .02) return; add(linie([x, 406], [x, 406 + (HY(2) - 406) * u], { ...s, "stroke-dasharray": "9 9" })); if (u === 1) { add(imBild([x, 438], "10 m", "#8a1660", 31)); add(imBild([x - 14, HY(.85)], "2 m hoch", "#8a1660", 30, "end")); } };
const WARTET = 5.6; // unter der Flugbahn, das Netz hat Abstand zu ihr
SZ({ prof: WARTET, blick: -1, spur: 10, nach: add => { add(el("circle", { cx: HX(10), cy: HY(2), r: 11, fill: "#8a1660" })); add(imBild([HX(10) + 6, HY(2) - 46], "?", "#8a1660", 66)); } });
let endLauf = 0;
async function gefangen() {
  const n = ++endLauf, alt = () => n !== endLauf || !$("sz").getBoundingClientRect().height, sag = t => { $("blase-ende").textContent = t; $("blase-ende").hidden = !t; }, r = $("sz").closest(".rahmen"), schluss = "„Er rollt schon wieder weg!“";
  $("ende-titel").textContent = "Gefangen. Kurz."; $("ende-rest").hidden = false; r.classList.add("klebt"); $("sz").setAttribute("aria-label", "Der Professor hält das Netz bei 10 Metern an den Hang. Der Ball fliegt genau hinein. Vor Freude reißt er das Netz hoch. Der Ball fällt heraus und rollt den Hang hinunter.");
  if (!ruhig && !r.querySelector(".ecke")) { r.classList.add("mit-ecke"); r.insertAdjacentHTML("beforeend", `<div class="ecke" style="left:.3rem;right:auto"><button type="button" class="rund" aria-label="Noch mal ansehen" title="Noch mal ansehen">${symbol("arrow-clockwise")}</button></div>`); r.querySelector(".ecke button").onclick = gefangen; }
  const S = 11.25, T = o => SZ({ spur: 10, ...o, nach: add => treffer(add) }); if (ruhig) { T({ prof: S, ball: rollt(4.2) }); return sag(schluss); }
  sag(""); await verlauf(2600, (u, t) => SZ({ prof: WARTET + (S - WARTET) * u, blick: -1, kipp: 3 * Math.sin(t / 80), nach: add => treffer(add, u === 1 ? 1 : 0) }), alt); if (alt()) return;
  SZ({ prof: S, netz: "boden", nach: add => treffer(add) }); await warte(900); if (alt()) return;
  await verlauf(1700, u => SZ({ prof: S, netz: "boden", spur: 10 * u, ball: [10 * u, flug(10 * u)], nach: add => treffer(add) }), alt); if (alt()) return;
  T({ prof: S, netz: "boden", ball: [10.05, 2.05] }); sag("„Gefangen!“"); await warte(1300); if (alt()) return;
  await verlauf(500, u => T({ prof: S, netz: u > .3 ? "hoch" : "boden", ball: [10 - .3 * u, wiese(10 - .3 * u) + 1.2 * u * (1 - u)], kipp: 6 * u }), alt); if (alt()) return;
  await verlauf(1900, u => T({ prof: S, ball: rollt(9.7 - 5.5 * u * u) }), alt); if (alt()) return; sag(schluss);
}
kette($("a-ende"), [
  { frage: "Setz Ball und Hang gleich und ordne auf „= 0“. Welche Gleichung kommt heraus?", hilfen: [`Gleichsetzen: ${nw("−0,1x² + 1,2x = 0,4x − 2.")}`, "Rechts müssen 0,4x und − 2 weg. Rechne auf beiden Seiten − 0,4x und + 2."], antworten: [
    ["−0,1x² + 1,2x = 0", false, "Das hat der Professor am Anfang gerechnet. Der Hang fehlt."], ["−0,1x² + 1,6x − 2 = 0", false, "Rechts müssen 0,4x und − 2 verschwinden. Rechne auf beiden Seiten − 0,4x und + 2."], ["−0,1x² + 0,8x + 2 = 0", true, "1,2x − 0,4x = 0,8x. Rechts steht − 2, also kommt links + 2 dazu."]] },
  { frage: "Nimm beide Seiten mal (−10), denn −0,1 · (−10) = 1. Dann steht vorne x². Welche Zahlen folgen? Schreib sie mit Vorzeichen.", klein: true, bild: GERUEST, nach: " = 0", felder: [{ vor: "x² +", name: "Zahl vor x", wert: -8, fehler: [{ wert: 8, text: "Mal (−10) dreht das Vorzeichen um." }, { wert: -.8, text: "0,8 · 10 = 8. Das Komma rückt eine Stelle nach rechts." }], sonst: "Rechne 0,8 · (−10)." }, { vor: "· x +", name: "Zahl ohne x", wert: -20, fehler: [{ wert: 20, text: "Mal (−10) dreht das Vorzeichen um." }, { wert: -2, text: "Auch die 2 wird mal (−10) genommen." }], sonst: "Rechne 2 · (−10)." }], ok: nw("x² − 8x − 20 = 0."), hilfen: ["0,8 · (−10) = −8.", "2 · (−10) = −20."] },
  xSchritt(1, -8, -20),
  { frage: "Wo muss der Professor das Netz hinhalten? Welche Lösung passt, und wie hoch liegt die Stelle?", zeilen: true, felder: [{ vor: "Entfernung x", name: "Entfernung", einheit: "m", wert: 10, fehler: [{ wert: -2, text: "Bei −2 wäre der Ball hinter der Maschine. Er fliegt aber nach rechts." }, { wert: 12, text: "Bei 12 m stand er am Anfang. Welche Lösung hast du gerade ausgerechnet?" }, { wert: 2, text: "Bei x = 2 gibt es noch keinen Hang." }], sonst: "Die Lösungen sind 10 und −2. Der Hang beginnt bei x = 5." }, { vor: "Höhe y", name: "Höhe", einheit: "m", wert: 2, fehler: [{ wert: 0, text: "Höhe 0 ist nur der Boden vor dem Hang." }, { wert: 4, text: "Es fehlt noch − 2." }, { wert: 6, text: "In der Gleichung vom Hang steht − 2, nicht + 2." }, { wert: -2, text: "0,4 · 10 = 4, nicht 0. Dann noch − 2." }], sonst: "Setz dein x in y = 0,4x − 2 ein." }],
    ok: "Der Ball landet 10 m von der Maschine entfernt, in 2 m Höhe. Die zweite Lösung, −2, läge hinter der Maschine. Dort fliegt der Ball nicht.", hilfen: ["Der Ball fliegt nach rechts, und der Hang beginnt bei x = 5. Also passt x = 10.", "y = 0,4 · 10 − 2 = 4 − 2 = 2."], dann: gefangen }]);
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-film", { satz: "„C liegt mitten im Hang. Zum Warten müsste ich graben.“" });
nachHilfe("a-tangente", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen" });
starten();
