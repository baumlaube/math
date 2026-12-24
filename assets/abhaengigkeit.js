"use strict";
/* Lektion „Wenn die Form von x abhängt“: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: was dazukommt orange, was wegfällt lila, Fläche und Graph blau. */
const FD = "var(--klein)", FW = "var(--z)", FF = "var(--gross)", TL = "var(--leise)", TX = "var(--text)", TON = { [FD]: "t-klein", [FW]: "t-z", [FF]: "t-gross" };
const neuBild = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: Math.max(b, 0), height: Math.max(h, 0), ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 92); // Wiederholknopf rechts oben
const zeitSpanne = (ms, alt, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });

/* Terme nicht umbrechen: feste Leerzeichen in jeder Klammer, hinter jedem Rechenzeichen und vor Einheiten */
const FEST = "\u00a0", festMachen = t => t.replace(/\([^()]{1,14}\)/g, k => k.replace(/ /g, FEST)).replace(/([+−·:=≠]) (?=[\dx(−?½])/g, "$1" + FEST).replace(/([\dx²)½]) (?=[+−·])/g, "$1" + FEST).replace(/([\dx]) (?=[cd]?m\b)/g, "$1" + FEST).replace(/(^|[\s(„])([a-zA-Z]) (?==\s)/g, "$1$2" + FEST).replace(/([\][]\d+); (?=[\d,]+[\][])/g, "$1;" + FEST);
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data) e.data = t; } return; }
  if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));

/* ---------- Terme lesen: a·x² + b·x + c ----------
   Gibt { k: [c, b, a], roh } zurück. roh: Es stimmt vielleicht schon, ist aber noch nicht fertig zusammengefasst. null: nicht lesbar. */
function liesTerm(text) {
  let s = gemischtAlsKomma(text).toLowerCase().split("=").pop().replace(/\s/g, "").replace(/[−–—]/g, "-").replace(/[·*×∙•]/g, "*").replace(/²/g, "^2").replace(/,/g, ".").replace(/[cd]?m(\^2|2)?$/, "").replace(/(\d)½/g, "$1.5").replace(/½/g, "0.5").replace(/:/g, "/");
  if (!s || !/^[-+*/^().\dx]+$/.test(s) || /x\d/.test(s)) return null;
  let i = 0, roh = /[()]/.test(s) || /[-+][-+]/.test(s), kaputt = false;
  const plus = (a, b, v = 1) => [0, 1, 2].map(n => a[n] + v * b[n]), art = k => k.filter(v => v).length;
  const mal = (a, b) => { const r = [0, 0, 0, 0, 0]; a.forEach((v, n) => b.forEach((w, m) => { r[n + m] += v * w; })); if (r[3] || r[4]) kaputt = true; return r.slice(0, 3); };
  const faktor = () => {
    if (s[i] === "(") { i++; const k = summe(); if (s[i] !== ")") kaputt = true; i++; return { k, x: 0, z: 1 }; }
    if (s[i] === "x") { i++; if (s[i] === "^") { if (s[i + 1] !== "2") kaputt = true; i += 2; return { k: [0, 0, 1], x: 1, z: 0 }; } return { k: [0, 1, 0], x: 1, z: 0 }; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/); if (!m) { kaputt = true; i++; return { k: [0, 0, 0], x: 0, z: 0 }; }
    i += m[0].length; if (s[i] === "^") kaputt = true; return { k: [+m[0], 0, 0], x: 0, z: 1 };
  };
  const vorzeichen = () => { let v = 1; while (s[i] === "-" || s[i] === "+") { if (s[i] === "-") v = -v; i++; } return v; };
  const produkt = () => {
    const v = vorzeichen(); let f = faktor(), k = f.k, x = f.x, z = f.z;
    while (i < s.length && !kaputt && s[i] !== "+" && s[i] !== "-" && s[i] !== ")") { const durch = s[i] === "/"; if (durch || s[i] === "*") { i++; if (/[-+)]/.test(s[i] ?? ")")) { kaputt = true; break; } } f = faktor(); x += f.x; z += f.z;
      if (durch) { if (!f.k[0] || f.k[1] || f.k[2]) { kaputt = true; break; } k = k.map(n => n / f.k[0]); roh = true; } else k = mal(k, f.k); }
    if (x > 1 || z > 1) roh = true; return k.map(n => n * v);
  };
  const summe = () => { let k = produkt(), n = 1; while (i < s.length && !kaputt && s[i] !== ")") { k = plus(k, produkt()); n++; } if (n > Math.max(1, art(k))) roh = true; return k; };
  const k = summe(); return kaputt || i < s.length ? null : { k, roh };
}
const gleich = (a, b) => a.every((v, n) => Math.abs(v - b[n]) < 1e-9);
const wertVon = t => liesTerm(String(t)).k;
const glied = (n, p) => (p && Math.abs(n) === 1 ? "" : zahl(Math.abs(n))) + ["", "x", "x²"][p];
/* Aus [c, b, a] wird „x² − 3x + 10“ */
const term = k => [2, 1, 0].filter(p => k[p]).map((p, i) => (k[p] < 0 ? (i ? " − " : "−") : i ? " + " : "") + glied(k[p], p)).join("") || "0";
const pm = n => (n < 0 ? "− " : "+ ") + zahl(Math.abs(n));
/* Dasselbe mit der Zahl vorn: 48 + 8x − x² */
const summe = k => [0, 1, 2].filter(p => k[p]).map((p, i) => (k[p] < 0 ? (i ? " − " : "−") : i ? " + " : "") + glied(k[p], p)).join("");

/* Denkfehler, die bei jeder Aufgabe vorkommen können */
function allgemein(k, soll) {
  const da = [2, 1, 0].filter(p => soll[p]), nur = da.length === 1 ? da[0] : -1, b = k.map(Math.abs), s = soll.map(Math.abs);
  if (nur === 1 && gleich(k, [soll[1], 0, 0])) return "Die Zahl stimmt. Es fehlt nur noch das x dahinter.";
  if (nur === 2 && gleich(k, [0, soll[2], 0])) return "Fast. x · x ist x², nicht x.";
  if (nur === 0 && gleich(k, [0, soll[0], 0])) return "Die Zahl stimmt. Ein x gehört hier aber nicht dazu.";
  if (gleich(b, s)) { const f = da.filter(p => k[p] !== soll[p]); return f.length === 1 ? `Fast. Prüf noch einmal das Vorzeichen von ${glied(soll[f[0]], f[0])}.` : "Fast. Prüf noch einmal die Vorzeichen."; }
  if (soll[0] && soll[1] && !k[0] && !k[2] && !soll[2] && (b[1] === Math.abs(soll[0] + soll[1]) || b[1] === s[0] + s[1])) return "Du hast Glieder mit x und Zahlen ohne x zusammengezählt. Die bleiben getrennt.";
  const f = da.filter(p => !k[p]); if (da.length > 1 && f.length === 1 && [0, 1, 2].every(p => p === f[0] || k[p] === soll[p])) return "Was du hast, stimmt. Es fehlt aber noch ein Glied.";
  return null;
}
/* Einen Term eintippen. s: { frage, term, ok, fehler: [[Term, Text], …], sonst: Text oder Funktion, hilfen }. ende: Wer gleich das Endergebnis eintippt, ist auch fertig. */
let probeTerm = null; // nur für tools/pruefen.mjs: Das Werkzeug kann nur Zahlen eintippen, die Kennzahl steht dann für den gesuchten Term
const KENNZAHL = 918273;
function termFrage(ziel, s, { letzt, ende, faktor, frage, fertig }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe term"><div class="tasten" role="group" aria-label="Zeichen einfügen"></div><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Deine Antwort">
    <button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, feld = box.querySelector("input"), aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), soll = wertVon(s.term), alle = ende && wertVon(ende), hilfen = s.hilfen;
  const quadrat = /²/.test(s.term); if (s.zahl) box.querySelector(".tasten").hidden = true; // x² erst, wenn es gebraucht wird; keine Tasten, wenn nur eine Zahl gefragt ist
  for (const [z, n] of [["x", "x"], ...(quadrat ? [["x²", "x Quadrat"]] : []), ["+", "plus"], ["−", "minus"], ...(s.klammern ? [["(", "Klammer auf"], [")", "Klammer zu"], ["·", "mal"]] : [])]) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = z; b.setAttribute("aria-label", n);
    b.onpointerdown = e => { if (document.activeElement === feld) e.preventDefault(); }; // Die Handytastatur bleibt offen
    b.onclick = () => { if (feld.readOnly) return; const a = feld.selectionStart ?? feld.value.length, e = feld.selectionEnd ?? a; feld.setRangeText(z, a, e, "end"); feld.focus({ preventScroll: true }); };
    box.querySelector(".tasten").append(b);
  }
  let versuche = 0, stufe = 0, zu = false;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (probeTerm !== null && feld.value === String(KENNZAHL)) { feld.value = probeTerm; probeTerm = null; }
    // Beim Ausklammern darf man auch alles hinschreiben: 4(2x + 3)
    const ganz = faktor && feld.value.replace(/\s/g, "").match(/(\d+)[·*×]?\((.+)\)$/), innen = ganz && ganz[1] === faktor && liesTerm(ganz[2]), gut = innen && !innen.roh && gleich(innen.k, alle), t = gut ? (letzt ? innen : { k: alle, roh: false }) : liesTerm(faktor ? feld.value.trim().replace(/^\(([^()]*)\)$/, "$1") : feld.value); // (x + 1) gilt beim Ausklammern auch
    if (!t) return zeig(`<p>${/x\s*\d/i.test(feld.value) ? (quadrat ? "Meinst du x²? Dann nimm die Taste x². " : "") + "Eine Zahl, die mit x malgenommen wird, schreibst du vor das x, zum Beispiel 7x." : /^\s*$/.test(feld.value) ? "Tipp zuerst deine Antwort ein." + (s.zahl ? "" : " Die Tasten über dem Feld helfen dir.") : "Das kann ich nicht lesen. " + (s.zahl ? "Gesucht ist eine Zahl." : `Schreib es zum Beispiel so: ${quadrat ? "20 + 3x − x²" : "7x + 4"}.`)}</p>`, "hinweis");
    const frueh = !letzt && (faktor ? gut : alle && gleich(t.k, alle) && (!gleich(t.k, soll) || !t.roh));
    const ganzAmEnde = letzt && !faktor && alle && gleich(t.k, alle); // im letzten Schritt gleich das ganze Ergebnis
    if (gleich(t.k, soll) || frueh || ganzAmEnde) {
      if (t.roh && !s.klammern && !s.roh) return zeig(`<p>${/[(]/.test(feld.value) ? "Der Wert stimmt. Schreib es jetzt noch ohne Klammer." : s.lang || "Der Wert stimmt. Fass es noch zusammen, so weit es geht."}</p>`, "hinweis");
      zu = true; feld.readOnly = true; box.classList.add("geloest"); for (const b of [h, box.querySelector(".haupt"), box.querySelector(".tasten")]) b.hidden = true;
      if (letzt || frueh) zeig(`<p><strong>${frueh ? "Richtig, das ist schon das Endergebnis." : "Richtig."}</strong> ${frueh ? "" : s.ok}</p>`, "ok");
      return fertig(aus, stufe, frueh);
    }
    versuche++;
    const f = (s.fehler || []).find(x => gleich(wertVon(x[0]), t.k)); let r = `<p>${f ? f[1] : allgemein(t.k, soll) || (typeof s.sonst === "function" ? s.sonst(t.k) : s.sonst)}</p>`;
    if (versuche >= 2) { mehr(); r += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + hilfeText(); }
    zeig(r, "hinweis"); feld.select();
  };
}
/* Fragen nacheinander auf einer Seite: Term, Zahl oder Auswahl. zeig(i): Bild vor Schritt i, zeig(n): nach dem letzten. dann(verraten): alles gelöst. */
function folge(ziel, schritte, { zeig = () => {}, ende = null, faktor = "", offen = false, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + (n > 1 ? `<span class="nr">Schritt ${i + 1} von ${n}</span>` : "") + s.frage;
    const fertig = (aus, stufe = 0, frueh = false) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt || frueh) { if (frueh) aus.querySelector("p").insertAdjacentHTML("beforeend", schritte[n - 1].ok); if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten); }
      los(i + 1, s.ok); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, letzt, fertig });
    if (s.wert !== undefined) { aufgabe(ziel, { einheit: "", tol: .004, ...s, frage, offen: true, dann: (v, h) => fertig(ziel.querySelector(".antwort"), h) }); ziel.querySelector("input")?.setAttribute("aria-label", "Deine Antwort"); return; }
    termFrage(ziel, s, { letzt, ende: ende === false ? null : ende || schritte[n - 1].term, faktor, frage, fertig });
  };
  los(0);
}
function wahl(ziel, { frage, antworten, letzt, fertig }) {
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; fertig(aus); }
    };
  });
}

/* ---------- Zeichenhilfen ---------- */
/* Strecke mit Maß. Waagrecht: Text darunter (oder darüber), senkrecht: Text links (oder rechts) */
function mass(add, p, q, t, { f = TL, ueber = false, rechts = false, px = 34, deckt = 1 } = {}) {
  if (!t?.trim()) return null; const w = p[1] === q[1], s = { stroke: f, "stroke-width": 3.5, opacity: deckt };
  add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 8], [r[0], r[1] + 8], s) : linie([r[0] - 8, r[1]], [r[0] + 8, r[1]], s));
  const e = add(gr(schrift(w ? [(p[0] + q[0]) / 2, p[1] + (ueber ? -ueber : 30)] : [p[0] + (rechts ? 16 : -16), (p[1] + q[1]) / 2], t, t === "?" ? "t-z" : TON[f] || "", w ? "middle" : rechts ? "start" : "end"), t === "?" ? 44 : px)); e.setAttribute("opacity", deckt); return e;
}
/* Dicker Pfeil von p nach q, waagrecht oder senkrecht */
function richtung(add, p, q, f) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], b = [q[0] - 20 * e[0], q[1] - 20 * e[1]]; if (l > 22) add(linie(p, b, { stroke: f, "stroke-width": 7, "stroke-linecap": "butt" })); add(el("polygon", { points: punkte([q, [b[0] - 12 * e[1], b[1] + 12 * e[0]], [b[0] + 12 * e[1], b[1] - 12 * e[0]]]), fill: f })); }
const stift = document.createElement("canvas").getContext("2d"), breit = (t, px) => { stift.font = `600 ${px}px system-ui, sans-serif`; return stift.measureText(t).width; };
const LEER = { fill: "none", stroke: FW, "stroke-width": 3, "stroke-dasharray": "9 7" };

/* Rechteck, das nach rechts wächst und oben niedriger wird.
   a, b: Maße am Anfang, x: jetziger Wert, p: so viele x kommen rechts dazu, q: so viele x fallen oben weg. xm: größtes x, das ins Bild passen muss.
   t: Texte { a, dx, lang (ganze neue Länge), b, wx, hoch (neue Höhe), innen }. ecken: Namen an den Ecken. */
function rechteck(svg, { a, b, x, p = 1, q = 1, xm = x, t = {}, X = 236, hmax = 210, bmax = 460, oben = 22, ecken = null, note = "" }) {
  if (ecken) { oben = 40; bmax = Math.min(bmax, 415); }
  const E = Math.min(hmax / b, bmax / (a + p * xm)), B = oben + b * E, h = Math.max(b - q * x, 0) * E, W = a * E, D = p * x * E, z1 = t.a || t.dx, add = neuBild(svg, B + (z1 ? 68 : 8) + (t.lang ? 64 : 0) + (ecken ? 34 : 0) + (note ? 40 : 0)), u = B + 18, l = X - (ecken ? 58 : 18);
  if (x) add(kasten(X, B - b * E, W, q * x * E, { ...LEER, fill: FW, "fill-opacity": .13 }));
  add(kasten(X, B - h, W, h, { fill: FF, "fill-opacity": .16 })); if (x && p) add(kasten(X + W, B - h, D, h, { fill: FD, "fill-opacity": .28 }));
  add(el("path", { d: `M${X + W} ${B - h}H${X}V${B}H${X + W}${x && p ? "" : "Z"}`, fill: "none", stroke: FF, "stroke-width": 4 })); // Die Naht lässt Platz für den Text in der Mitte
  if (x && p) { const o = { fill: "none", stroke: FD, "stroke-width": 4 }, frei = t.innen && h > 30 ? Math.min(24, h * .42) : 0; add(el("path", { d: `M${X + W} ${B - h}H${X + W + D}V${B}H${X + W}`, ...o })); add(el("path", { d: frei ? `M${X + W} ${B - h}V${B - h / 2 - frei}M${X + W} ${B - h / 2 + frei}V${B}` : `M${X + W} ${B - h}V${B}`, ...o })); }
  const u1 = ecken ? B + 48 : u;
  mass(add, [X + 1, u1], [X + W - 1, u1], t.a); if (x && p) mass(add, [X + W + 1, u1], [X + W + D - 1, u1], t.dx, { f: FD });
  if (t.lang) mass(add, [X, u1 + (z1 ? 64 : 0)], [X + W + D, u1 + (z1 ? 64 : 0)], t.lang);
  if (h) mass(add, [l, B - h + 1], [l, B - 1], t.hoch); if (x) mass(add, [l, B - b * E + 1], [l, B - h - 1], t.wx, { f: FW });
  if (t.b) mass(add, [t.hoch || t.wx ? l - 142 : l, B - b * E], [t.hoch || t.wx ? l - 142 : l, B], t.b);
  if (t.innen && h > 30) add(gr(schrift([X + (W + D) / 2, B - h / 2], t.innen, t.innen === "?" ? "t-z" : "t-gross"), Math.min(38, (W + D - 16) / breit(t.innen, 100) * 100, h * .8)));
  if (ecken) for (const [n, i, j, dx, dy] of [["A", 0, 0, -22, 22], ["B", 1, 0, 22, 22], ["C", 1, 1, 24, -6], ["D", 0, 1, -24, -6]]) add(gr(schrift([X + i * (W + D) + dx, B - j * h + dy], n), 34));
  if (note) add(gr(schrift([360, B + (z1 ? 92 : 30)], note), 27));
  return { add, X, B, E, W, D, h };
}
/* Dreieck mit waagrechter Grundseite. Sie wird an beiden Enden um x länger, die Höhe um x kürzer. */
function dreieck(svg, { g, h, x, xm = x, t = {}, spitze = .42 }) {
  const E = Math.min(200 / h, 440 / (g + 2 * xm)), B = 34 + h * E, M = 420, L = M - g * E / 2, R = M + g * E / 2, d = x * E, S = L + g * E * spitze, H = Math.max(h - x, 0) * E, add = neuBild(svg, B + 68 + (t.ges ? 64 : 0)), u = B + 18;
  add(el("polygon", { points: punkte([[L, B], [R, B], [S, B - h * E]]), ...LEER, stroke: TL }));
  add(el("polygon", { points: punkte([[L - d, B], [R + d, B], [S, B - H]]), fill: FF, "fill-opacity": .16, stroke: FF, "stroke-width": 4, "stroke-linejoin": "round" }));
  add(linie([S, B], [S, B - H], { stroke: FF, "stroke-width": 4, "stroke-dasharray": "3 9" })); add(el("path", { d: `M${S + 18} ${B}V${B - 18}H${S}`, fill: "none", stroke: TX, "stroke-width": 2.5 }));
  if (x) { add(linie([S, B - H], [S, B - h * E], { stroke: FW, "stroke-width": 6, "stroke-dasharray": "9 7", "stroke-linecap": "butt" })); for (const [p, q] of [[L - d, L], [R, R + d]]) add(linie([p, B], [q, B], { stroke: FD, "stroke-width": 9, "stroke-linecap": "butt" })); }
  mass(add, [L + 1, u], [R - 1, u], t.g); if (x) { mass(add, [L - d, u], [L - 1, u], t.dx, { f: FD }); mass(add, [R + 1, u], [R + d, u], t.dx, { f: FD }); }
  if (t.ges) mass(add, [L - d, u + 64], [R + d, u + 64], t.ges);
  const l = M - (g / 2 + xm) * E - 26; if (H) mass(add, [l, B - H + 1], [l, B], t.hoch); if (x) mass(add, [l, B - h * E], [l, B - H - 1], t.wx, { f: FW }); if (t.h) mass(add, [x ? l - 116 : l, B - h * E], [x ? l - 116 : l, B], t.h);
  if (t.innen) add(gr(schrift([S + 46, B - H * .3], t.innen, "t-gross", "start"), 32));
}
/* Raute: Diagonale e waagrecht, an beiden Enden x kürzer, f senkrecht, an beiden Enden x länger. rahmen: das Rechteck darum */
function raute(svg, { e, f, x, xm = x, t = {}, rahmen = false }) {
  const E = Math.min(400 / e, 270 / (f + 2 * xm)), My = 18 + (f / 2 + xm) * E, M = 440, a = e / 2 * E, c = f / 2 * E, d = x * E, u = My + (f / 2 + xm) * E + 20, add = neuBild(svg, u + 52 + (t.eges ? 64 : 0));
  if (rahmen) add(kasten(M - a + d, My - c - d, 2 * (a - d), 2 * (c + d), { fill: "none", stroke: TL, "stroke-width": 2.5, "stroke-dasharray": "6 7" }));
  if (x) add(el("polygon", { points: punkte([[M - a, My], [M, My - c], [M + a, My], [M, My + c]]), ...LEER, stroke: TL }));
  add(el("polygon", { points: punkte([[M - a + d, My], [M, My - c - d], [M + a - d, My], [M, My + c + d]]), fill: FF, "fill-opacity": .16, stroke: FF, "stroke-width": 4, "stroke-linejoin": "round" }));
  const s = { stroke: TX, "stroke-width": 3 }; add(linie([M - a + d, My], [M + a - d, My], s)); add(linie([M, My - c], [M, My + c], s));
  if (x > .3) { for (const v of [-1, 1]) { add(linie([M + v * a, My], [M + v * (a - d), My], { stroke: FW, "stroke-width": 6, "stroke-dasharray": "9 7", "stroke-linecap": "butt" })); add(linie([M, My + v * c], [M, My + v * (c + d)], { stroke: FD, "stroke-width": 8, "stroke-linecap": "butt" })); richtung(add, [M + v * (a - d + 1), My], [M + v * (a - d), My], FW); richtung(add, [M, My + v * (c + d - 1)], [M, My + v * (c + d)], FD); } } // Pfeile: e wird kürzer, f wird länger
  mass(add, [M - a + d + 1, u], [M + a - d - 1, u], t.e); if (x) for (const v of [-1, 1]) mass(add, [M + v * a, u], [M + v * (a - d), u], t.wx, { f: FW });
  if (t.eges) mass(add, [M - a, u + 64], [M + a, u + 64], t.eges);
  const l = M - a - 24; mass(add, [l, My - c + 1], [l, My + c - 1], t.f); if (x) for (const v of [-1, 1]) mass(add, [l, My + v * c], [l, My + v * (c + d)], t.dx, { f: FD }); if (t.fges) mass(add, [l - 96, My - c - d], [l - 96, My + c + d], t.fges);
}
/* Terme untereinander, ab Zeile neu erscheinen sie nacheinander */
function terme(svg, zeilen, { neu = zeilen.length, t = 1e6, px = 48 } = {}) {
  const add = neuBild(svg, zeilen.length * 76 + 20), p = Math.min(px, ...zeilen.map(z => 680 / breit(z, 100) * 100));
  zeilen.forEach((z, i) => { const e = add(gr(schrift([360, 50 + i * 76], z), p)); if (i >= neu) e.setAttribute("opacity", weich(t, 200 + (i - neu) * 900, 600)); });
}
/* Regler mit Werten, die mitlaufen. zeile(x) gibt [[Name, Rechnung, Ergebnis], …] zurück. */
function regler(ziel, { min = 0, max, wert, name = "x", zeile, zeichne, svg }) {
  ziel.innerHTML = `<div class="zieh"><label class="regler"><span></span><input type="range" min="${min}" max="${max}" step="1" value="${wert}"></label><dl></dl></div>`;
  const r = ziel.querySelector("input"), los = echt => {
    const x = +r.value; ziel.querySelector("span").textContent = `${name} = ${x}`; r.setAttribute("aria-valuetext", `${name} gleich ${x}`);
    ziel.querySelector("dl").innerHTML = zeile(x).map(([n, w, e], i, l) => `<dt${i === l.length - 1 ? ' class="stark"' : ""}>${n}</dt><dd>${w}</dd><dd>${e}</dd>`).join("");
    if (echt) { stopp(svg); svg.closest(".rahmen").querySelector(".ecke")?.remove(); } zeichne(x, echt); };
  r.oninput = () => los(true); los(false); return r;
}

const NOTIZ = A => `Blau + Orange = ${A} cm². Nicht maßstäblich.`;
const stopp = svg => laeufe.set(svg, (laeufe.get(svg) || 0) + 1); // laufende Bewegung anhalten

/* ---------- Das Bett von oben ----------
   1 dm = 15 Punkte. Die Decke beginnt am Hals (BX, BY). Der Professor liegt auf dem Rücken, der Kopf links. */
const BX = 212, BY = 76, DM = 15, PLATZ = 760, STOFF = "#7fa9d6", NEU = "#efb27c";
const socken = g => { g.querySelectorAll(".bein1 path:last-child,.bein2 path:last-child").forEach((p, n) => p.setAttribute("stroke", ["#d6402b", "#2f9c57"][n])); };
/* o: laenge, breite der Decke in dm. alt: so viel davon ist alter Stoff (Rest orange angenäht). extra: [[Mitte x, y in Punkten, Breite, Höhe in dm, Drehung, Farbe, Text], …] lose Stücke.
   gesicht, wackel: Winkel der Füße. lang, breitT: Maße, dazu, weg: Beschriftung der Stücke, innen: Text auf der Decke. ziel: gestrichelt bis zu dieser Länge. */
function bett(svg, { laenge = 14, breite = 10, alt = 14, extra = [], gesicht = "verlegen", wackel = 0, lang = "", breitT = "", dazu = "", weg = "", innen = "", ziel = 0, umriss = true, vorher = false, hoehe = 350 }) {
  const add = neuBild(svg, hoehe, PLATZ), L = laenge * DM, H = breite * DM; svg.classList.add("hell");
  add(kasten(0, 0, PLATZ, hoehe, { fill: "#f1e8d8" })); for (let y = 58; y < hoehe; y += 58) add(linie([0, y], [PLATZ, y], { stroke: "#e2d5bd", "stroke-width": 2 }));
  add(kasten(2, BY - 32, 598, 206, { rx: 12, fill: "#a8743f", stroke: "#6b4720", "stroke-width": 3 })); add(kasten(14, BY - 22, 574, 186, { rx: 8, fill: "#fffdf6", stroke: "#cdbfa6", "stroke-width": 2 })); add(kasten(24, BY - 12, 150, 142, { rx: 20, fill: "#e6edf6", stroke: "#b8c4d4", "stroke-width": 2 }));
  if (!document.body.classList.contains("ohne-prof")) { const g = add(el("g", { class: "prof-liegt", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${BX + 264} ${BY + 56}) rotate(-90) scale(3)` })); g.innerHTML = profBild(["steht", { gesicht, bein1: [2 + wackel, 2 + wackel, wackel * 2], bein2: [-2 + wackel, -2 + wackel, wackel * 2] }]); socken(g); }
  if (umriss && (laenge !== 14 || breite !== 10)) add(kasten(BX, BY, 14 * DM, 10 * DM, { ...LEER, stroke: FW }));
  if (H > 0) {
    const al = Math.min(alt, laenge) * DM, st = { stroke: "#24476e", "stroke-width": 3 };
    add(kasten(BX, BY, al, H, { fill: STOFF, ...st })); for (let i = 1; i < al / 30; i++) add(linie([BX + i * 30, BY + 2], [BX + i * 30, BY + H - 2], { stroke: "#a9c8e8", "stroke-width": 4, "stroke-linecap": "butt" }));
    if (laenge > alt) { add(kasten(BX + al, BY, L - al, H, { fill: NEU, stroke: "#8a4a12", "stroke-width": 3 })); add(linie([BX + al, BY + 3], [BX + al, BY + H - 3], { stroke: "#fff", "stroke-width": 4, "stroke-dasharray": "7 8", "stroke-linecap": "butt" })); }
  }
  for (const [x, y, b, h, w, f, text] of extra) { const g = add(el("g", { transform: `translate(${x} ${y}) rotate(${w})` })); g.append(kasten(-b * DM / 2, -h * DM / 2, b * DM, h * DM, { fill: f, stroke: "#5c3a12", "stroke-width": 3 })); if (text) add(gr(schrift([x, y], text), 30)); }
  if (ziel) { add(linie([BX + ziel * DM, BY - 26], [BX + ziel * DM, BY + 178], { stroke: FD, "stroke-width": 4, "stroke-dasharray": "9 7" })); mass(add, [BX, BY + 192], [BX + ziel * DM, BY + 192], `soll: ${ziel} dm`, { f: FD }); }
  if (lang) mass(add, [BX, BY + 192], [BX + L, BY + 192], lang);
  if (breitT) { for (const y of [BY, BY + H]) add(linie([BX + L + 6, y], [612, y], { stroke: TL, "stroke-width": 2, "stroke-dasharray": "4 7" })); mass(add, [622, BY], [622, BY + H], breitT, { rechts: true }); }
  if (dazu) mass(add, [BX + 14 * DM, BY - 14], [BX + L, BY - 14], dazu, { f: FD, ueber: BY - 36 });
  if (weg) { add(linie([BX + 14 * DM + 4, BY + 150], [612, BY + 150], { stroke: FW, "stroke-width": 2, "stroke-dasharray": "4 7" })); mass(add, [622, BY + H], [622, BY + 150], weg, { f: FW, rechts: true });  }
  if (vorher) add(gr(schrift([18, 312], "vorher: 14 dm mal 10 dm", "", "start"), 27)); // Rahmen gestrichelt
  if (innen && H > 34) add(gr(schrift([BX + L / 2, BY + H / 2], innen), Math.min(36, H * .7)));
  return add;
}
/* Zuschneiden, 4 dm: Der Streifen 14 × 4 löst sich, 6 × 4 davon kommen unten an die Decke, 8 × 4 bleiben übrig. t in ms, fertig nach 3600. zahlen: Flächen dazuschreiben, der Rest bleibt neben dem Bett liegen. Sonst rutscht er aus dem Bild, denn er verrät die Antwort. */
function schneiden(svg, t, mehr = {}, zahlen = false) {
  const u1 = weich(t, 200, 700), u2 = weich(t, 1100, 1000), u3 = weich(t, 2500, 900), y = BY + 8 * DM + 34 * u1, stueck = misch([BX + 11 * DM, y, 0], [BX + 16 * DM, BY + 3 * DM, 90], u2), rest = misch([BX + 4 * DM, y, 0], zahlen ? [96, 292, -6] : [96, 420, -30], u3), da = u2 === 1;
  return bett(svg, { laenge: da ? 18 : 14, breite: 6, extra: [...(da ? [] : [[stueck[0], stueck[1], 6, 4, stueck[2], u2 > 0 ? NEU : STOFF, ""]]), [...rest.slice(0, 2), 8, 4, rest[2], STOFF, zahlen && u3 === 1 ? "32 dm²" : ""]], innen: zahlen && u3 === 1 ? "108 dm²" : "", ...mehr });
}

/* Denkblase: alte Decke, neue Decke. Gleich groß? */
const DECKE_BLASE = { x: 132, y: -224, b: 616, h: 236, kopf: [172, 58], tief: -36 };
const gleichGross = g => {
  const st = { stroke: "#24476e", "stroke-width": 4 }; g.append(kasten(246, -146, 112, 80, { fill: STOFF, ...st })); denkText(g, 302, -38, "14", 44); denkText(g, 214, -104, "10", 44);
  denkText(g, 414, -138, "?", 76, DENKFRAGE); denkText(g, 414, -78, "=", 70);
  g.append(kasten(474, -146, 112, 80, { fill: "none", stroke: "#8a1660", "stroke-width": 3, "stroke-dasharray": "8 6" }), kasten(474, -146, 112, 48, { fill: STOFF, ...st }), kasten(586, -146, 32, 48, { fill: NEU, stroke: "#8a4a12", "stroke-width": 4 })); denkText(g, 604, -174, "+4", 44, "#b84a00"); denkText(g, 624, -74, "−4", 44, "#8a1660"); };
const hebtSichAuf = g => denkText(g, 440, -102, "+4 − 4 = 0", 82, "#b84a00"); // sein Denkfehler: gleich viel dazu und weg, also gleich groß
async function szeneDecke(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; };
  blase.hidden = true; ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen liegt im Bett, die Füße schauen am Fußende aus der Decke. In seiner Denkblase sind die alte Decke, 14 mal 10, und eine neue, 4 länger und 4 schmaler, dazwischen ein Fragezeichen: Gleich groß? Dann denkt er: plus 4 minus 4 gleich 0. Er schneidet an der Seite einen 4 Dezimeter breiten Streifen ab und näht ein Stück davon am Fußende an. Die Füße sind bedeckt, aber jetzt liegt ein Arm im Freien. In der Denkblase steht wieder die Frage."></svg>';
  const svg = ziel.firstChild, letzt = "„Jetzt ist der Arm kalt.“", ende = { gesicht: "verlegen", dazu: "+4 dm", weg: "−4 dm", vorher: true };
  const hoch = () => denkRaum(svg, 268, "#f1e8d8"), liegt = o => { bett(svg, o); hoch(); }, naeht = (t, o) => { schneiden(svg, t, o); hoch(); }, frage = () => denkBlase(svg, DECKE_BLASE, gleichGross);
  if (ruhig) { naeht(1e6, ende); frage(); sag(letzt); return fertig(); }
  await zeitSpanne(800, alt, u => liegt({ lang: "14 dm", breitT: "10 dm", wackel: 7 * Math.sin(u * 4 * Math.PI) })); if (alt()) return;
  await denkAblauf(svg, alt, DECKE_BLASE, gleichGross, hebtSichAuf); if (alt()) return;
  sag("„Am Fußende fehlen 4 dm. Die nehme ich von der Seite.“"); await zeitSpanne(2600, alt, u => naeht(u * 3600, { gesicht: "freundlich" })); if (alt()) return;
  naeht(1e6, { ...ende, gesicht: "stolz" }); sag("„Die Füße sind warm.“"); await warte(1200); if (alt()) return;
  naeht(1e6, { ...ende, gesicht: "erschrocken" }); sag(letzt); await warte(900); if (alt()) return;
  naeht(1e6, ende); await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}

/* ---------- 1 Die Decke ---------- */
{ const svg = $("b-decke-1"), LOS = "Rechne Länge mal Breite.";
const zeig = i => i === 0 ? bett(svg, { lang: "14 dm", breitT: "10 dm", innen: "?" }) : i === 1 ? bett(svg, { laenge: 18, breite: 6, dazu: "+4 dm", weg: "−4 dm", vorher: true, innen: "?" }) : spiel(svg, 3900, t => schneiden(svg, t, t > 3500 ? { lang: "18 dm", breitT: "6 dm" } : {}, true));
beimZeigen["decke-1"] = einmal(filmBuehne($("decke-1"), szeneDecke));
folge($("a-decke-1"), [
  { frage: "Wie groß war die Decke am Anfang?", einheit: "dm²", wert: 140, ok: "14 · 10 = 140 dm².", fehler: [{ wert: 48, text: "Das ist der Umfang, also der Rand. Gesucht ist die Fläche: Länge mal Breite." }, { wert: 24, text: "Du hast zusammengezählt. Fläche ist Länge mal Breite." }], sonst: LOS, hilfen: ["Die Decke war 14 dm lang und 10 dm breit.", "14 · 10 = 140."] },
  { frage: "Jetzt ist sie 4 dm länger und 4 dm schmaler. Wie groß ist sie jetzt?", einheit: "dm²", wert: 108, ok: "18 · 6 = 108 dm². Das sind 32 dm² weniger. Im Bild siehst du, wo sie sind: Von dem langen Streifen passt am Fußende nur ein Stück hin. Der Rest liegt auf dem Boden.<br>Zusammengezählt ist alles gleich geblieben: 14 + 10 = 24 und 18 + 6 = 24. Bei der Fläche nimmst du aber mal. Darum hilft „+4 − 4 = 0“ hier nicht.",
    fehler: [{ wert: 140, text: "Das hat der Professor auch gedacht. Rechne nach: Wie lang ist die Decke jetzt? Wie breit?" }, { wert: 180, text: "Die Länge stimmt. Aber die Decke ist auch schmaler geworden." }, { wert: 84, text: "Die Breite stimmt. Aber die Decke ist auch länger geworden." }, { wert: 252, text: "Du hast beide Male 4 dazugezählt. An der Seite sind aber 4 dm weg." }, { wert: 24, text: "Du hast zusammengezählt. Fläche ist Länge mal Breite." }, { wert: 48, text: "Das ist der Umfang, also der Rand. Gesucht ist die Fläche." }],
    sonst: "Rechne zuerst die neue Länge und die neue Breite aus.", hilfen: ["Neue Länge: 14 + 4 = 18 dm.", "Neue Breite: 10 − 4 = 6 dm.", "18 · 6 = 108."] }], { zeig });
}
const deckeWerte = x => [["Länge", `14 + ${x} =`, `${14 + x} dm`], ["Breite", `10 − ${x} =`, `${10 - x} dm`], ["Fläche", `${14 + x} · ${10 - x} =`, `${(14 + x) * (10 - x)} dm²`]];
{ const svg = $("b-regler"), zeig = x => bett(svg, { laenge: 14 + x, breite: 10 - x, lang: x < 10 ? `${14 + x} dm` : "", breitT: `${10 - x} dm`, gesicht: x < 3 ? "verlegen" : x < 7 ? "freundlich" : "erschrocken", hoehe: 320 });
const r = regler($("r-regler"), { max: 10, wert: 1, zeile: deckeWerte, zeichne: zeig, svg });
folge($("a-regler"), [{ frage: "Die Decke soll noch 80 dm² groß sein. Bei welchem x ist das so?", einheit: "", wert: 6, ok: "Bei x = 6 ist die Decke 20 dm lang und 4 dm breit: 20 · 4 = 80. x ist die Zahl, die sich ändert. Länge, Breite und Fläche ändern sich mit.", fehler: [{ wert: 80, text: "80 ist die Fläche. Gesucht ist das x, das oben am Regler steht." }, { wert: 20, text: "20 ist die Länge. Gesucht ist das x, das oben am Regler steht." }, { wert: 4, text: "4 ist die Breite. Gesucht ist das x, das oben am Regler steht." }], sonst: "Zieh am Regler, bis unten bei Fläche 80 dm² steht. Lies dann das x ab.", hilfen: ["Zieh den Regler langsam nach rechts. Schau dabei auf die Zeile „Fläche“.", "Bei x = 5 sind es 95 dm², bei x = 7 nur 63 dm².", "Bei x = 6 sind es genau 80 dm²."] }], { zeig: i => { if (i) { r.value = 6; r.oninput(); } } }); }

/* ---------- 2 Seiten mit x ---------- */
{ const svg = $("b-seiten"), D = { a: 14, b: 10, xm: 8 }, z = (l, h, x = "x") => rechteck(svg, { ...D, x: 5, t: { a: "14", dx: x, wx: x, b: "10", lang: l, hoch: h } });
folge($("a-seiten"), [
  { frage: "Wie lang ist die Decke bei x = 5?", einheit: "dm", wert: 19, ok: "14 + 5 = 19.", fehler: [{ wert: 9, text: "Die Decke wird länger, nicht kürzer." }, { wert: 5, text: "5 dm kommen dazu. Wie lang ist sie dann ganz?" }, { wert: 70, text: "Es kommen 5 dm dazu. Das ist plus, nicht mal." }], sonst: "Am Anfang ist sie 14 dm lang. Dann kommen 5 dm dazu.", hilfen: ["Am Anfang ist sie 14 dm lang. 5 dm kommen dazu.", "14 + 5 = 19."] },
  { frage: "Jetzt für jedes x: Wie lang ist die Decke? Schreib es mit x.", term: "14+x", klammern: false, ok: "Neue Länge: 14 + x. Mehr kannst du nicht zusammenrechnen, solange du x nicht kennst.", fehler: [["14x", "14x heißt 14 mal x. Es kommen aber x dm dazu, das ist plus."], ["14-x", "Die Decke wird länger. Also kommt x dazu."], ["18", "Das stimmt nur für x = 4. Schreib x statt einer Zahl."], ["19", "Das stimmt nur für x = 5. Schreib x statt der 5."], ["x", "Nur das neue Stück ist x lang. Davor liegen noch 14 dm."], ["10+x", "10 dm ist die Breite. Hier geht es um die Länge."]], sonst: "Bei x = 5 war es 14 + 5. Was schreibst du, wenn die Zahl x heißt?", hilfen: ["Bei x = 5 hast du 14 + 5 gerechnet.", "Statt 5 schreibst du x: 14 + x."] },
  { frage: "Und wie breit ist die Decke? Schreib es mit x.", term: "10-x", ok: "Neue Breite: 10 − x. Das Bild zeigt: Bei jedem x stimmen die beiden Terme.", fehler: [["10+x", "An der Seite wird abgeschnitten. Also geht x weg."], ["x-10", "x − 10 ist falsch herum: Am Anfang sind es 10 dm, davon gehen x dm weg."], ["10x", "10x heißt 10 mal x. Hier wird x weggenommen."], ["14-x", "14 dm ist die Länge. Hier geht es um die Breite."], ["5", "Das stimmt nur für x = 5. Schreib x statt der 5."], ["6", "Das stimmt nur für x = 4. Schreib x statt einer Zahl."], ["x", "x dm fallen weg. Gesucht ist, was übrig bleibt."]], sonst: "Am Anfang sind es 10 dm. Davon gehen x dm weg.", hilfen: ["Am Anfang sind es 10 dm.", "x dm gehen weg: 10 − x."] }],
  { ende: false, zeig: i => i < 1 ? z("?", "", "x = 5") : i === 1 ? z("?") : i === 2 ? z("14 + x", "?") : spiel(svg, 4600, t => rechteck(svg, { ...D, x: 5 + 2.9 * Math.sin(weich(t, 300, 4000) * 2 * Math.PI), t: { a: "14", dx: "x", wx: "x", b: "10", lang: "14 + x", hoch: "10 − x" } })) }); }
{ const svg = $("b-grenze"), z = (x, h = "10 − x") => rechteck(svg, { a: 14, b: 10, x, xm: 10, t: { lang: "14 + x", hoch: h, wx: x < 9.6 ? "x" : "", b: "10" } });
folge($("a-grenze"), [
  { frage: "Bei welchem x ist die Decke 0 dm breit?", einheit: "", wert: 10, ok: "10 − 10 = 0. Dann ist nichts mehr übrig.", fehler: [{ wert: 0, text: "Bei x = 0 ist noch nichts abgeschnitten. Die Decke ist dann 10 dm breit." }, { wert: 14, text: "14 dm ist die Länge. Es geht um die Breite 10 − x." }, { wert: 3, text: "3 dm breit ist die Decke bei x = 7. Gesucht ist das x, bei dem 0 herauskommt." }], sonst: "Wie viel musst du von 10 wegnehmen, damit nichts übrig bleibt?", hilfen: ["Die Breite ist 10 − x. Sie soll 0 sein.", "10 − 10 = 0, also x = 10."] },
  { frage: "Der Professor setzt x = 12 ein. Was bekommt er für die Breite 10 − x heraus?", einheit: "dm", wert: -2, ok: "10 − 12 = −2. So eine Breite gibt es nicht. x muss also kleiner als 10 sein.", fehler: [{ wert: 2, text: "Achte auf die Reihenfolge: 10 − 12, nicht 12 − 10." }, { wert: 22, text: "Du hast zusammengezählt. Es heißt 10 − x." }, { wert: 26, text: "Das wäre die Länge 14 + 12. Gefragt ist die Breite." }], sonst: "Setz für x die 12 ein: 10 − 12.", hilfen: ["10 − 12 geht unter die Null.", "10 − 12 = −2."] }],
  { zeig: i => i === 0 ? z(7) : i === 1 ? spiel(svg, 2200, t => z(7 + 3 * weich(t, 300, 1600))) : 0 }); }
/* Zahlenstrahl mit Intervall. marke: [Zahl, passt] */
function strahl(svg, { von, bis, a, b, marken = [], t = 1e6 }) {
  const add = neuBild(svg, 170), X = n => 40 + (n - von) * 630 / (bis - von), y = 90; add(linie([18, y], [690, y], { stroke: TX, "stroke-width": 3 })); add(el("path", { d: `M704 ${y}l-18 -9v18z`, fill: TX }));
  for (let i = von; i <= bis; i++) { add(linie([X(i), y - 8], [X(i), y + 8], { stroke: TX, "stroke-width": 3 })); if (i === a || i === b || i === 5) add(gr(schrift([X(i), y + 38], i + ""), 34)); }
  add(linie([X(a) + 11, y], [X(b) - 11, y], { stroke: FF, "stroke-width": 11, "stroke-linecap": "butt" })); for (const q of [a, b]) add(el("circle", { cx: X(q), cy: y, r: 11, fill: "var(--papier)", stroke: FF, "stroke-width": 5 }));
  for (const [z, gut] of marken) { const f = gut ? "var(--gut)" : FW, i = add(gr(schrift([X(z), y - 46], gut ? "✓" : "✗"), 34)); i.style.fill = f; add(linie([X(z), y - 26], [X(z), y - 14], { stroke: f, "stroke-width": 5 })); }
}
{ const svg = $("b-intervall"), Z = [["3", true, "3 liegt zwischen 0 und 10.", "3 liegt zwischen 0 und 10. Die Decke ist dann 7 dm breit."], ["10", false, "Die Klammer zeigt von der 10 weg. Die 10 gehört nicht dazu.", "Schau auf den Kreis bei der 10: Er ist leer. Wie breit wäre die Decke bei x = 10?"], ["8,5", true, "Auch Kommazahlen gehören dazu. Die Decke ist dann 1,5 dm breit.", "8,5 ist kleiner als 10. Wie breit ist die Decke dann?"], ["−1", false, "−1 ist kleiner als 0. Dann wäre die Decke nicht länger, sondern kürzer.", "Wo liegt −1 auf dem Zahlenstrahl?"]], marken = [], aus = $("a-intervall"); let offen = Z.length;
  const zeig = () => strahl(svg, { von: -1, bis: 12, a: 0, b: 10, marken }); zeig();
  for (const [t, ja, grund, nein] of Z) { const li = document.createElement("li"); li.innerHTML = `<b>x = ${t}</b><span></span>`;
    for (const [w, a] of [["erlaubt", true], ["nicht erlaubt", false]]) { const b = document.createElement("button"); b.type = "button"; b.textContent = w; b.setAttribute("aria-label", `x = ${t}: ${w}`); li.lastChild.append(b);
      b.onclick = () => { if (li.classList.contains("gut")) return; const gut = a === ja; aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Richtig.</strong> " + grund : nein}</p>`;
        if (gut) { li.classList.add("gut"); b.classList.add("an"); li.querySelectorAll("button").forEach(x => { if (x !== b) x.hidden = true; }); marken.push([+t.replace(",", ".").replace("−", "-"), ja]); zeig(); if (!--offen) geloest(aus, aus); } inSicht(aus); }; }
    $("p-intervall").append(li); } }
{ const svg = $("b-blatt"), D = { a: 5, b: 9, p: 2, xm: 4, X: 250, ecken: true, hmax: 230, bmax: 420 }, z = (x, t) => rechteck(svg, { ...D, x, t });
const pfeile = ({ add, X, B, W, h }) => { richtung(add, [X + W + 6, B], [X + W + 96, B], FD); richtung(add, [X + W, B - h + 4], [X + W, B - h + 64], FW); add(gr(schrift([X + W + 112, B], "länger", "t-klein", "start"), 32)); add(gr(schrift([X + W + 18, B - h + 48], "kürzer", "t-z", "start"), 32)); }; // B rückt nach rechts, C nach unten
folge($("a-blatt"), [
  { frage: "Wie lang ist die verlängerte Seite? Schreib es mit x.", term: "5+2x", ok: "[AB] wird länger, und zwar um 2x: 5 + 2x.", fehler: [["5+x", "Lies nach: [AB] wird um 2x verlängert, nicht um x."], ["5-2x", "[AB] wird verlängert. Also plus."], ["5-x", "[AB] wird verlängert, und zwar um 2x."], ["7x", "5 und 2x darfst du nicht zusammenzählen. Bei der 5 steht kein x."], ["10x", "2x kommen dazu. Das ist plus, nicht mal."], ["9-x", "Das ist [BC]. Gefragt ist zuerst [AB]."], ["9+2x", "[AB] ist am Anfang 5 cm lang. 9 cm ist [BC]."], ["2x", "Nur das neue Stück ist 2x lang. Die 5 cm sind auch noch da."]], sonst: "[AB] ist am Anfang 5 cm lang. Such im Text, was mit [AB] passiert.", hilfen: ["Such zu jeder Seite zwei Dinge: Wird sie länger (+) oder kürzer (−)? Und um wie viel, x oder 2x?", "[AB] ist am Anfang 5 cm lang.", "„Verlängert um 2x“ heißt: 2x kommen dazu.", "5 + 2x."] },
  { frage: "Wie lang ist die verkürzte Seite? Schreib es mit x.", term: "9-x", ok: "[BC] wird kürzer, und zwar um x: 9 − x.", fehler: [["9-2x", "2x gehört zu [AB]. [BC] wird nur um x kürzer."], ["9+x", "[BC] wird verkürzt. Also minus."], ["x-9", "x − 9 ist falsch herum: Am Anfang sind es 9 cm, davon geht x weg."], ["5-x", "[BC] ist am Anfang 9 cm lang. 5 cm ist [AB]."]], sonst: "[BC] ist am Anfang 9 cm lang. Such im Text, was mit [BC] passiert.", hilfen: ["[BC] ist am Anfang 9 cm lang.", "„Verkürzt um x“ heißt: x geht weg.", "9 − x."] },
  { frage: "Welche x sind erlaubt?", antworten: [["]0; 5[", false, "5 cm ist [AB]. Diese Seite wird länger, da gibt es keine Grenze. Schau auf die Seite, die kürzer wird."], ["]0; 9[", true, "[BC] ist 9 − x lang. Das muss größer als 0 sein, also ist x kleiner als 9. Nur die Seite, die kürzer wird, setzt eine Grenze."], ["]0; 4,5[", false, "Das wäre so, wenn [BC] um 2x kürzer würde. Es ist aber nur x."], ["]9; 0[", false, "Die kleinere Zahl steht immer links."]] }],
  { ende: false, zeig: i => i === 0 ? pfeile(z(0, { a: "5 cm", b: "9 cm" })) : i === 1 ? spiel(svg, 1700, t => { const u = weich(t, 200, 1300); rechteck(svg, { ...D, x: Math.max(2 * u, .01), q: 0, t: { a: "5", dx: u === 1 ? "2x" : "", b: "9 cm" } }); }) : i === 2 ? (stopp(svg), spiel(svg, 1700, t => { const u = weich(t, 200, 1300); rechteck(svg, { ...D, x: 2, q: Math.max(u, .001), t: { a: "5", dx: "2x", wx: u === 1 ? "x" : "", hoch: u === 1 ? "9 − x" : "" } }); })) : 0 }); }

/* ---------- 3 Die Fläche A(x) ---------- */
const DECKE = { a: 14, b: 10, x: 4, xm: 4 };
{ const svg = $("b-klammer"), z = innen => rechteck(svg, { ...DECKE, t: { lang: "14 + x", hoch: "10 − x", innen } }); 
folge($("a-klammer"), [
  { frage: "Setz x = 4 in seine Zeile ein: 14 + 4 · 10 − 4. Was kommt heraus?", einheit: "", wert: 50, ok: "Mal kommt zuerst: 14 + 40 − 4 = 50. Die Decke ist aber 108 dm² groß. Seine Zeile ist also falsch: Ohne Klammern wird nur x · 10 malgenommen.", fehler: [{ wert: 108, text: "108 ist die richtige Fläche. In seiner Zeile stehen aber keine Klammern. Rechne genau, was da steht: mal zuerst." }, { wert: 176, text: "Mal kommt vor plus: zuerst 4 · 10." }, { wert: 38, text: "Zuerst 4 · 10 = 40. Dann 14 dazu und 4 weg." }], sonst: "Mal kommt vor plus und minus: zuerst 4 · 10.", hilfen: ["Zuerst mal: 4 · 10 = 40.", "14 + 40 − 4 = 50."] },
  { frage: "Welche Zeile stimmt für die Fläche der Decke?", antworten: [["14 + x · (10 − x)", false, "Probier x = 4: 14 + 4 · 6 = 38. Richtig sind 108. Auch die Länge ist eine Rechnung mit Plus."], ["(14 + x) · 10 − x", false, "Probier x = 4: 18 · 10 − 4 = 176. Richtig sind 108. Auch die Breite ist eine Rechnung mit Minus."], ["(14 + x) · (10 − x)", true, "Probe mit x = 4: 18 · 6 = 108. Die ganze Länge wird mit der ganzen Breite malgenommen. Darum bekommt jede Seite, in der plus oder minus steht, eine Klammer."]] }],
  { zeig: i => { const f = document.querySelector(".falschzettel"); if (i === 1) f.innerHTML = '<b class="urteil">✗ falsch:</b> <s class="ganz">14 + x · 10 − x</s>'; if (i > 1 && !f.nextElementSibling.classList.contains("berichtigt")) f.insertAdjacentHTML("afterend", '<p class="berichtigt"><b>✓ Richtig:</b> (14 + x) · (10 − x)</p>'); i < 2 ? z("108 dm²") : z("(14 + x) · (10 − x)"); } }); }
rechteck($("b-heft-1"), { ...DECKE, t: { lang: "14 + x", hoch: "10 − x", innen: "A(x)" } });
$("heft-a").innerHTML = heftSchritte([
  ["Schreib die Formel für die Fläche auf. Beim Rechteck ist das Länge mal Breite.", "A = Länge · Breite"],
  ["Setz für beide Seiten den Term mit x ein. Jede Seite bekommt eine Klammer.", "A(x) = (14 + x) · (10 − x)"],
  ["Nimm jedes Glied der ersten Klammer mit jedem der zweiten mal: 14 · 10, 14 · (−x), x · 10 und x · (−x).", "A(x) = 140 − 14x + 10x − x²"],
  ["Fass zusammen: −14x + 10x = −4x.", "A(x) = 140 − 4x − x²"],
  ["Mach eine Probe mit x = 4. Ohne Klammern: 140 − 16 − 16 = 108. Das ist 18 · 6.", "108 = 108"],
  ["Schreib dazu, welche x erlaubt sind.", "x ∈ ]0; 10["]]).replace(/(A\(x\)) = /g, '<span class="ganz">$1 =</span> ');
{ const svg = $("b-einsetzen"), Z = ["A(x) = 140 − 4x − x²", "A(3) = 140 − 4 · 3 − 3²", "A(3) = 140 − 12 − 9", "A(3) = 119"];
folge($("a-einsetzen"), [
  { frage: "Setz in A(x) = 140 − 4x − x² für x die 3 ein. Wie groß ist A(3)?", einheit: "dm²", wert: 119, ok: "140 − 12 − 9 = 119.", fehler: [{ wert: 137, text: "Vor x² steht ein Minus. Die 9 geht auch weg." }, { wert: 122, text: "3² heißt 3 · 3 = 9, nicht 6." }, { wert: 129, text: "Bei 4x rechnest du 4 · 3 und bei x² rechnest du 3 · 3. Zieh beides von 140 ab." }, { wert: 131, text: "Du hast 4x vergessen. Auch 4 · 3 geht weg." }, { wert: 128, text: "Du hast x² vergessen. Auch 3 · 3 geht weg." }, { wert: 88, text: "4x heißt 4 · x, nicht 43." }], sonst: "Rechne zuerst 4 · 3 und 3 · 3. Zieh dann beides von 140 ab.", hilfen: ["4x ist 4 · 3 = 12.", "x² ist 3 · 3 = 9.", "140 − 12 − 9 = 119."] },
  { frage: "Probe ohne A(x): Bei x = 3 ist die Decke 17 dm lang. Wie breit ist sie?", einheit: "dm", wert: 7, ok: "10 − 3 = 7, und 17 · 7 = 119. Beide Wege geben dieselbe Fläche.", fehler: [{ wert: 13, text: "Die Decke wird schmaler. Also 10 − 3." }, { wert: 119, text: "119 ist die Fläche. Gefragt ist die Breite." }], sonst: "Die Breite ist 10 − x.", hilfen: ["Die Breite ist 10 − x, und x ist 3.", "10 − 3 = 7."] }],
  { zeig: i => i === 0 ? terme(svg, [Z[0], "A(3) = ?"]) : i === 1 ? spiel(svg, 3000, t => terme(svg, Z, { neu: 1, t })) : 0 }); }
{ const svg = $("b-selbst"), z = (lang, hoch, innen, x = 3) => rechteck(svg, { a: 4, b: 12, x, xm: 9, hmax: 250, t: { a: "4", dx: "x", wx: "x", b: "12", lang, hoch, innen } });
folge($("a-selbst"), [
  { frage: "Wie lang ist das neue Rechteck? Schreib es mit x.", term: "4+x", ok: "Unten kommt x dazu: 4 + x.", fehler: [["4x", "4x heißt 4 mal x. Es kommt aber x dazu."], ["4-x", "Es wird länger. Also plus."], ["12+x", "12 cm ist die Höhe."]], sonst: "Am Anfang 4 cm, dazu kommt x.", hilfen: ["Am Anfang sind es 4 cm. x cm kommen dazu.", "4 + x."] },
  { frage: "Wie hoch ist das neue Rechteck? Schreib es mit x.", term: "12-x", ok: "Oben fällt x weg: 12 − x.", fehler: [["12+x", "Es wird niedriger. Also minus."], ["x-12", "x − 12 ist falsch herum: Von 12 geht x weg."], ["4-x", "4 cm ist die Länge."]], sonst: "Am Anfang 12 cm, davon geht x weg.", hilfen: ["Am Anfang sind es 12 cm. x cm fallen weg.", "12 − x."] },
  { frage: "Stell A(x) auf. Klammern darfst du erst einmal stehen lassen.", term: "48+8x-x²", klammern: true, ok: "A(x) = (4 + x) · (12 − x).", fehler: [["4+12x-x", "Ohne Klammern wird nur x · 12 malgenommen. Setz um jede Seite eine Klammer."], ["16", "Du hast Länge und Höhe zusammengezählt. Fläche ist Länge mal Höhe."], ["4+12x-x²", "Auch die 4 gehört zur Länge. Setz 4 + x in eine Klammer."], ["48+11x", "Auch das − x gehört zur Höhe. Setz 12 − x in eine Klammer."]], sonst: "Fläche ist Länge mal Höhe. Setz beide Terme ein, jeden in einer Klammer.", hilfen: ["Fläche ist Länge mal Höhe.", "Länge: (4 + x). Höhe: (12 − x).", "A(x) = (4 + x) · (12 − x)."] },
  { frage: "Schreib A(x) ohne Klammern und fass zusammen.", term: "48+8x-x²", ok: "48 − 4x + 12x − x² = 48 + 8x − x².", fehler: [["48-x²", "Das sind nur zwei von vier Teilen. Es fehlen 4 · (−x) und x · 12."], ["48-8x-x²", "−4x + 12x ist +8x."], ["48+16x-x²", "Vor 4x steht ein Minus: −4x + 12x."], ["48+8x+x²", "x · (−x) ist −x²."], ["48+12x-x²", "Es fehlt noch 4 · (−x)."], ["48-4x-x²", "Es fehlt noch x · 12."]], sonst: "Nimm jedes Glied der ersten Klammer mit jedem der zweiten mal. Das sind vier Teile.", hilfen: ["4 · 12 = 48 und 4 · (−x) = −4x.", "x · 12 = 12x und x · (−x) = −x².", "−4x + 12x = 8x. Also 48 + 8x − x²."] }],
  { zeig: i => i === 0 ? z("?") : i === 1 ? z("4 + x", "?") : i < 4 ? z("4 + x", "12 − x", "?") : z("4 + x", "12 − x", "A(x)") }); }

/* ---------- 4 Tabelle und Graph ---------- */
const FL = x => (4 + x) * (12 - x);
/* bei: Fläche je Spalte, "?" = gesucht, "" = noch offen */
function wertetabelle(svg, bei, t = 1e6, neu = -1) {
  const xs = [2, 4, 6, 8, 10], add = neuBild(svg, 196), L = 128, w = 112; ["x", "A(x)"].forEach((n, j) => { const y = 14 + j * 84; add(kasten(10, y, L, 84, { fill: "var(--linie)", "fill-opacity": .6, stroke: TL, "stroke-width": 3 })); add(gr(schrift([10 + L / 2, y + 44], n, j ? "t-gross" : ""), 38));
    xs.forEach((x, i) => { add(kasten(10 + L + i * w, y, w, 84, { fill: "none", stroke: TL, "stroke-width": 3 })); const s = j ? bei[i] : x + ""; if (s) { const e = add(gr(schrift([10 + L + i * w + w / 2, y + 44], s, !j ? "" : s === "?" ? "t-z" : "t-gross"), s === "?" ? 46 : 38)); if (i === neu && j) nameFliegt(e, t, 200, [10 + L + i * w + w / 2, 58]); } }); });
}
rechteck($("b-tabelle-form"), { a: 4, b: 12, x: 3, xm: 3, hmax: 150, t: { a: "4", dx: "x", wx: "x", b: "12" } });
{ const svg = $("b-tabelle"); folge($("a-tabelle"), [
  { frage: "Rechne A(6) aus: Setz in 48 + 8x − x² für x die 6 ein.", einheit: "cm²", wert: 60, ok: "48 + 48 − 36 = 60.", fehler: [{ wert: 132, text: "Vor x² steht ein Minus. 6 · 6 = 36 geht weg." }, { wert: 84, text: "6² heißt 6 · 6 = 36, nicht 12." }, { wert: 96, text: "Du hast x² vergessen. 6 · 6 geht noch weg." }, { wert: 12, text: "8x heißt 8 · 6. Das kommt noch dazu." }, { wert: 300, text: "8 · 6 zuerst ausrechnen, dann 48 dazu." }], sonst: "Rechne zuerst 8 · 6 und 6 · 6.", hilfen: ["8 · 6 = 48 und 6 · 6 = 36.", "48 + 48 − 36 = 60."] },
  { frage: "Rechne A(10) aus.", einheit: "cm²", wert: 28, ok: "48 + 80 − 100 = 28. Bei x = 2 und x = 6 kommt dieselbe Fläche heraus. Die Fläche wird also erst größer und dann kleiner. Ob sie wächst, hängt vom Rechteck ab: Bei der Decke wurde sie nur kleiner.", fehler: [{ wert: 228, text: "Vor x² steht ein Minus. 10 · 10 = 100 geht weg." }, { wert: 108, text: "10² heißt 10 · 10 = 100, nicht 20." }, { wert: 128, text: "Du hast x² vergessen. 10 · 10 geht noch weg." }, { wert: -52, text: "8 · 10 = 80 kommt noch dazu." }], sonst: "Rechne zuerst 8 · 10 und 10 · 10.", hilfen: ["8 · 10 = 80 und 10 · 10 = 100.", "48 + 80 − 100 = 28."] }],
  { zeig: i => i === 0 ? wertetabelle(svg, ["60", "64", "?", "48", ""]) : i === 1 ? wertetabelle(svg, ["60", "64", "60", "48", "?"]) : spiel(svg, 1300, t => wertetabelle(svg, ["60", "64", "60", "48", "28"], t, 4)) }); }

/* Oben die Figur, unten der Graph. besucht: Stellen, an denen schon ein Punkt liegt. kurve: 0 bis 1, so viel vom Graphen ist gezeichnet */
function figurUndGraph(svg, x, besucht, kurve = 0) {
  const add = neuBild(svg, 640), E = 13.5, B = 190, X = 200, h = (12 - x) * E, w = 4 * E, d = x * E;
  if (x) add(kasten(X, B - 12 * E, w, d, { ...LEER, fill: FW, "fill-opacity": .13 })); if (h) { add(kasten(X, B - h, w, h, { fill: FF, "fill-opacity": .16, stroke: FF, "stroke-width": 4 })); if (x) add(kasten(X + w, B - h, d, h, { fill: FD, "fill-opacity": .28, stroke: FD, "stroke-width": 4 })); }
  if (h) mass(add, [X - 18, B - h], [X - 18, B], `${12 - x} cm`); mass(add, [X, B + 18], [X + w + d, B + 18], `${4 + x} cm`);
  add(gr(schrift([478, 78], `${4 + x} · ${12 - x} =`, "", "start"), 34)); add(gr(schrift([478, 124], `${FL(x)} cm²`, "t-gross", "start"), 40));
  const GX = 84, GY = 580, sx = 48, sy = 4, P = (a, b) => [GX + a * sx, GY - b * sy], git = { stroke: "var(--linie)", "stroke-width": 2 };
  for (let i = 0; i <= 12; i++) { add(linie(P(i, 0), P(i, 70), git)); if (i % 2 === 0) add(gr(schrift([P(i, 0)[0], GY + 28], i + ""), 28)); } for (let j = 0; j <= 70; j += 10) { add(linie(P(0, j), P(12, j), git)); if (j && j % 20 === 0) add(gr(schrift([GX - 12, P(0, j)[1]], j + "", "", "end"), 28)); }
  add(linie(P(0, 0), P(12.6, 0), { stroke: TX, "stroke-width": 4 })); add(linie(P(0, 0), P(0, 73), { stroke: TX, "stroke-width": 4 })); add(el("path", { d: `M${P(12.9, 0)[0]} ${GY}l-18 -10v20zM${GX} ${P(0, 76)[1]}l-10 18h20z`, fill: TX }));
  add(gr(schrift([704, GY - 26], "x"), 32)); add(gr(schrift([GX + 18, P(0, 74)[1]], "A(x)", "t-gross", "start"), 32));
  if (kurve) add(el("polyline", { points: punkte(Array.from({ length: 61 }, (_, i) => P(12 * kurve * i / 60, FL(12 * kurve * i / 60)))), fill: "none", stroke: FF, "stroke-width": 6, "stroke-linejoin": "round", "stroke-linecap": "round" }));
  for (const b of besucht) if (b !== x) add(el("circle", { cx: P(b, 0)[0], cy: P(b, FL(b))[1], r: 7, fill: FF }));
  const q = P(x, FL(x)); add(linie(P(x, 0), q, { stroke: FW, "stroke-width": 4, "stroke-dasharray": "3 9" })); add(linie(P(0, FL(x)), q, { stroke: FF, "stroke-width": 4, "stroke-dasharray": "3 9" })); add(el("circle", { cx: q[0], cy: q[1], r: 13, fill: FF, stroke: "var(--papier)", "stroke-width": 3 }));
}
{ const svg = $("b-graph"), besucht = new Set([1]); let kurve = 0; const r = regler($("r-graph"), { max: 12, wert: 1, svg, zeile: x => [["Fläche", `A(${x}) =`, `${FL(x)} cm²`]], zeichne: x => { besucht.add(x); figurUndGraph(svg, x, besucht, kurve); } });
folge($("a-graph"), [
  { frage: "Bei welchem x ist das Rechteck noch 39 cm² groß?", einheit: "", wert: 9, ok: "A(9) = 13 · 3 = 39. Der Punkt liegt über der 9 auf der Höhe 39.", fehler: [{ wert: 13, text: "13 cm ist die Länge. Gesucht ist das x am Regler." }, { wert: 3, text: "3 cm ist die Höhe. Gesucht ist das x am Regler." }, { wert: 39, text: "39 ist die Fläche. Gesucht ist das x am Regler." }], sonst: "Zieh am Regler, bis bei Fläche 39 cm² steht. Lies dann das x ab.", hilfen: ["Zieh den Regler ganz nach rechts und dann langsam zurück.", "Bei x = 10 sind es 28 cm², bei x = 8 sind es 48 cm².", "Bei x = 9 sind es 39 cm²."] },
  { frage: "Bei welchem x liegt der Punkt am höchsten?", einheit: "", wert: 4, ok: "Bei x = 4 ist die Fläche am größten: 8 · 8 = 64 cm². Das Rechteck ist dann ein Quadrat. Der Graph ist die Linie aus allen Punkten. Nach dem höchsten Punkt geht es wieder abwärts.", fehler: [{ wert: 64, text: "64 ist die größte Fläche. Gefragt ist, bei welchem x sie entsteht." }, { wert: 12, text: "Bei x = 12 liegt der Punkt ganz unten. Dann ist die Höhe 0." }, { wert: 8, text: "8 cm ist die Seitenlänge. Gesucht ist das x am Regler." }], sonst: "Zieh langsam von links nach rechts und schau auf den Punkt. Wo dreht er um?", hilfen: ["Von x = 1 bis x = 3 steigt der Punkt noch.", "Bei x = 5 liegt er schon wieder tiefer als bei x = 4.", "Am höchsten liegt er bei x = 4."] }],
  { zeig: i => { if (i < 2) return; r.value = 4; r.oninput(); kurve = 1; spiel(svg, 2600, t => figurUndGraph(svg, 4, besucht, Math.max(weich(t, 300, 2000), .001))); } }); }

/* ---------- 5 Rückwärts ---------- */
rechteck($("b-heft-2"), { a: 8, b: 8, x: 6, xm: 6, t: { a: "8", dx: "x", wx: "x", lang: "8 + x", hoch: "8 − x", b: "8", innen: "28 cm²" } });
$("heft-b").innerHTML = heftSchritte([
  ["Stell die Fläche mit x auf. −8x und +8x heben sich auf.", '<span class="ganz">A(x) = (8 + x) · (8 − x)</span> <span class="ganz">= 64 − 8x + 8x − x²</span> <span class="ganz">= 64 − x²</span>'],
  ["Die Fläche soll 28 sein. Setz A(x) gleich 28.", "64 − x² = 28"],
  ["Rechne auf beiden Seiten vom = plus x² und minus 28. Dann steht x² allein.", "x² = 36"],
  ["Welche Zahl mal sich selbst ist 36? Das sind zwei: 6 und −6.", "x = 6 oder x = −6"],
  ["Prüf, welche x erlaubt sind: x liegt zwischen 0 und 8. −6 fällt weg.", "x = 6"],
  ["Mach die Probe mit den Seiten: 8 + 6 = 14 und 8 − 6 = 2.", "14 · 2 = 28"]]);
{ const svg = $("b-rueck"), z = (x, t, note) => rechteck(svg, { a: 10, b: 10, x, xm: 4, t, note });
folge($("a-rueck"), [
  { frage: "Stell A(x) auf, ohne Klammern und zusammengefasst.", term: "100-x²", ok: "(10 + x) · (10 − x) = 100 − x².", fehler: [["100-2x", "x · x ist x², nicht 2x."], ["100+x²", "x · (−x) ist −x²."], ["100+20x+x²", "Eine Seite wird kürzer: 10 − x."], ["100-20x+x²", "Eine Seite wird länger: 10 + x."], ["100-x", "x · (−x) ist −x², nicht −x."], ["20", "Du hast die Seiten zusammengezählt. Fläche ist Länge mal Höhe."], ["100-20x-x²", "−10x und +10x heben sich auf."], ["100+20x-x²", "−10x und +10x heben sich auf."]], sonst: "Eine Seite ist 10 + x, die andere 10 − x. Nimm sie mal.", hilfen: ["Die Seiten sind 10 + x und 10 − x.", "(10 + x) · (10 − x) = 100 − 10x + 10x − x².", "−10x und +10x heben sich auf: 100 − x²."] },
  { frage: "Für welches x ist 100 − x² = 84?", einheit: "", wert: 4, ok: "x² = 16, also x = 4. Dann sind die Seiten 14 cm und 6 cm lang: 14 · 6 = 84. x = −4 fällt weg, weil x zwischen 0 und 10 liegt.", fehler: [{ wert: 16, text: "16 ist x². Welche Zahl mal sich selbst ist 16?" }, { wert: 8, text: "Du hast 16 halbiert. x² heißt x mal x. Welche Zahl mal sich selbst ist 16?" }, { wert: -4, text: "(−4)² ist auch 16. Aber x sagt, um wie viel cm die Seite länger wird. x muss zwischen 0 und 10 liegen." }], sonst: "Was muss von 100 weg, damit 84 bleibt? Das ist x².", hilfen: ["100 − x² = 84. Von 100 bis 84 fehlen 16, also ist x² = 16.", "4 · 4 = 16.", "x = 4."] }],
  { ende: false, zeig: i => i < 2 ? z(2.6, { a: "10", dx: "x", wx: "x", b: "10", innen: "84 cm²" }, NOTIZ(84)) : spiel(svg, 1900, t => { const u = weich(t, 200, 1300); z(2.6 + 1.4 * u, u === 1 ? { a: "10", dx: "4", wx: "4", hoch: "6 cm", lang: "14 cm", innen: "84 cm²" } : { a: "10", lang: " ", innen: "84 cm²" }); }) }); }

/* ---------- 6 Dreieck und Raute ---------- */
{ const svg = $("b-dreieck"), z = (x, t) => dreieck(svg, { g: 6, h: 8, x, xm: 3, t });
folge($("a-dreieck"), [
  { frage: "Wie lang ist die neue Grundseite bei x = 2?", einheit: "cm", wert: 10, ok: "2 + 6 + 2 = 10. An beiden Enden kommen 2 cm dazu.", fehler: [{ wert: 8, text: "Das ist nur ein Ende. Auf der anderen Seite kommen auch 2 cm dazu." }, { wert: 6, text: "6 cm war sie am Anfang. An beiden Enden kommt etwas dazu." }, { wert: 4, text: "2 + 2 kommt dazu. In der Mitte liegen noch 6 cm." }], sonst: "Schau ins Bild: links x, in der Mitte 6 cm, rechts x.", hilfen: ["Links 2 cm, Mitte 6 cm, rechts 2 cm.", "2 + 6 + 2 = 10."] },
  { frage: "Und für jedes x: Wie lang ist die neue Grundseite? Schreib es mit x.", term: "6+2x", roh: true, ok: "x + 6 + x = 6 + 2x. Nach beiden Seiten verlängert heißt: 2x dazu.", fehler: [["6+x", "x kommt zweimal dazu, links und rechts."], ["8x", "6 und 2x darfst du nicht zusammenzählen. Bei der 6 steht kein x."], ["6+x²", "x + x ist 2x. x² wäre x mal x."], ["6-2x", "Sie wird länger. Also plus."], ["10", "Das stimmt nur für x = 2. Schreib x statt einer Zahl."]], sonst: "Zähl die drei Stücke zusammen: x, 6 und x.", hilfen: ["Drei Stücke: x + 6 + x.", "x + x = 2x. Also 6 + 2x."] },
  { frage: "Wie hoch ist das neue Dreieck? Schreib es mit x.", term: "8-x", ok: "Die Höhe wird nur um x kürzer: 8 − x.", fehler: [["8-2x", "Die Höhe wird nur oben kürzer, also einmal x."], ["8+x", "Die Höhe wird kürzer. Also minus."], ["x-8", "x − 8 ist falsch herum: Von 8 geht x weg."]], sonst: "Am Anfang 8 cm, davon geht x weg.", hilfen: ["Am Anfang 8 cm. x cm gehen weg.", "8 − x."] },
  { frage: "Dreieck: A = ½ · Grundseite · Höhe. Stell A(x) auf. Klammern dürfen stehen bleiben. Statt ½ kannst du 0,5 tippen.", term: "24+5x-x²", klammern: true, ok: "A(x) = ½ · (6 + 2x) · (8 − x). Ausgerechnet: ½ · (48 + 10x − 2x²) = 24 + 5x − x².", fehler: [["48+10x-2x²", "Fast. Das ist Grundseite mal Höhe. Beim Dreieck brauchst du davon die Hälfte."], ["24+x-0.5x²", "Prüf die Grundseite: Sie ist 6 + 2x lang."], ["3+16x-x", "Setz um jede Seite eine Klammer."], ["3+2x*8-x", "Setz um jede Seite eine Klammer."], ["3+2x*(8-x)", "Auch die Grundseite 6 + 2x braucht eine Klammer."]], sonst: "Setz die Grundseite 6 + 2x und die Höhe 8 − x in die Formel ein, jede in einer Klammer.", hilfen: ["Grundseite: (6 + 2x). Höhe: (8 − x).", "A(x) = ½ · (6 + 2x) · (8 − x). Zum Eintippen: 0,5(6 + 2x)(8 − x)."] }],
  { ende: "24+5x-x²", zeig: i => i === 0 ? z(2, { g: "6", dx: "x", wx: "x", h: "8", ges: "?" }) : i === 1 ? z(2, { g: "6", dx: "x", wx: "x", h: "8", ges: "?" }) : i === 2 ? z(2, { g: "6", dx: "x", wx: "x", h: "8", hoch: "?", ges: "6 + 2x" }) : i === 3 ? z(2, { g: "6", dx: "x", wx: "x", hoch: "8 − x", ges: "6 + 2x" }) : spiel(svg, 4400, t => z(2 + .95 * Math.sin(weich(t, 300, 3900) * 2 * Math.PI), { g: "6", dx: "x", wx: "x", hoch: "8 − x", ges: "6 + 2x" })) }); }
{ const svg = $("b-raute"), z = (x, t, rahmen) => raute(svg, { e: 12, f: 8, x, xm: 1.5, t, rahmen });
folge($("a-raute"), [
  { frage: "Wie groß ist die Raute am Anfang, mit e = 12 cm und f = 8 cm?", einheit: "cm²", wert: 48, ok: "½ · 12 · 8 = 48. Das Rechteck darum hat 96 cm², die Raute die Hälfte.", fehler: [{ wert: 96, text: "Das ist das ganze Rechteck. Die Raute ist nur die Hälfte davon." }, { wert: 10, text: "Du hast zusammengezählt. e und f werden malgenommen." }, { wert: 40, text: "Das wäre der Rand vom Rechteck. Gesucht ist die Fläche der Raute." }], sonst: "Rechne ½ · e · f, also ½ · 12 · 8.", hilfen: ["12 · 8 = 96. Das ist das Rechteck.", "Die Hälfte: 48."] },
  { frage: "e wird an beiden Enden um x kürzer. Wie lang ist e dann? Schreib es mit x.", term: "12-2x", roh: true, ok: "Links x weg, rechts x weg: 12 − 2x.", fehler: [["12-x", "x fällt zweimal weg, links und rechts."], ["12+2x", "e wird kürzer. Also minus."], ["10x", "12 und 2x darfst du nicht verrechnen. Bei der 12 steht kein x."], ["8-2x", "8 cm ist f. Hier geht es um e, die waagrechte Diagonale."]], sonst: "e ist am Anfang 12 cm lang. An beiden Enden geht x weg.", hilfen: ["12 − x − x.", "Zusammen: 12 − 2x."] },
  { frage: "Welche Zahl setzt die Grenze? x muss kleiner sein als …", einheit: "", wert: 6, ok: "12 − 2 · 6 = 0. Bei x = 6 ist von e nichts mehr übrig. Also <span class=\"ganz\">x ∈ ]0; 6[</span>.", fehler: [{ wert: 12, text: "Setz x = 12 ein: 12 − 24 ist kleiner als 0. e wird ja an beiden Enden kürzer." }, { wert: 8, text: "f wird länger, da gibt es keine Grenze. Schau auf e: Wann ist 12 − 2x = 0?" }, { wert: 4, text: "Setz x = 4 ein: 12 − 8 = 4. Von e ist noch etwas übrig." }, { wert: 5, text: "Bei x = 5 ist e noch 2 cm lang. Und bei 5,5? Da ist auch noch etwas übrig." }], sonst: "Wann ist 12 − 2x = 0?", hilfen: ["12 − 2x soll größer als 0 sein.", "Bei 12 − 2x = 0 ist 2x = 12, also x = 6."] },
  { frage: "f wird an beiden Enden um x länger, also 8 + 2x. Stell A(x) auf. Klammern dürfen stehen bleiben. Statt ½ kannst du 0,5 tippen.", term: "48+4x-2x²", klammern: true, ok: "A(x) = ½ · (12 − 2x) · (8 + 2x). Ausgerechnet: 48 + 4x − 2x².", fehler: [["96+8x-4x²", "Fast. Das ist e mal f, also das ganze Rechteck. Nimm davon die Hälfte."], ["48+2x-0.5x²", "Prüf e und f: Beide ändern sich um 2x."], ["6-2x*8+2x", "Setz um e und um f eine Klammer."], ["6-2x*(8+2x)", "Auch e = 12 − 2x braucht eine Klammer."]], sonst: "Setz e = 12 − 2x und f = 8 + 2x in ½ · e · f ein, jede in einer Klammer.", hilfen: ["e: (12 − 2x). f: (8 + 2x).", "A(x) = ½ · (12 − 2x) · (8 + 2x). Zum Eintippen: 0,5(12 − 2x)(8 + 2x)."] }],
  { ende: "48+4x-2x²", zeig: i => i === 0 ? z(0, { e: "e = 12 cm", f: "f = 8 cm" }, true) : i === 1 ? spiel(svg, 1700, t => { const u = weich(t, 200, 1300); z(1.5 * u, u === 1 ? { e: "?", wx: "x", eges: "12", f: "8", dx: "x" } : { eges: "12" }); }) : i === 2 ? (stopp(svg), z(1.5, { e: "12 − 2x", wx: "x", eges: "12", f: "8", dx: "x" })) : i === 3 ? z(1.5, { e: "12 − 2x", wx: "x", eges: "12", f: "8", dx: "x", fges: "8 + 2x" }) : (stopp(svg), spiel(svg, 1700, t => { const u = weich(t, 200, 1300); z(1.5 * u, { e: u === 1 ? "12 − 2x" : "", eges: "12", fges: u === 1 ? "8 + 2x" : "" }, true); })) }); }

/* ---------- 7 Punkt wandert ----------
   A und B fest, C auf der Geraden y = m·x + n. x: Lage von C, frueher: weitere Dreiecke, hoehe: Text an der Höhe */
function wandern(svg, { A = [1, 1], B = [7, 1], m = .5, n = 3, x, name = "C", hoehe = "", grund = "", koord = "", frueher = [], namen = null, ohneC = false, xm = 10, ym = 8 }) {
  const u = Math.min(620 / xm, 62), add = neuBild(svg, 60 + ym * u + 46), P = (a, b) => [64 + a * u, 44 + (ym - b) * u], g = v => m * v + n, git = { stroke: "var(--linie)", "stroke-width": 2 };
  for (let i = 0; i <= xm; i++) { add(linie(P(i, 0), P(i, ym), git)); if (i) add(gr(schrift([P(i, 0)[0], P(0, 0)[1] + 26], i + ""), 27)); } for (let j = 0; j <= ym; j++) { add(linie(P(0, j), P(xm, j), git)); if (j) add(gr(schrift([50, P(0, j)[1]], j + "", "", "end"), 27)); }
  const a = { stroke: TX, "stroke-width": 4 }, xe = P(xm, 0)[0], ye = P(0, ym)[1]; add(linie(P(0, 0), [xe + 8, P(0, 0)[1]], a)); add(linie(P(0, 0), [64, ye - 12], a)); add(el("path", { d: `M${xe + 22} ${P(0, 0)[1]}l-18 -10v20zM64 ${ye - 28}l-10 18h20z`, fill: TX })); add(gr(schrift([xe + 12, P(0, 0)[1] - 26], "x"), 30)); add(gr(schrift([90, 20], "y"), 30));
  add(linie(P(0, g(0)), P(xm, g(xm)), { stroke: FD, "stroke-width": 5 }));
  for (const f of frueher) if (f !== x) add(el("polygon", { points: punkte([P(...A), P(...B), P(f, g(f))]), fill: "none", stroke: FF, "stroke-width": 2, opacity: .45, "stroke-linejoin": "round" }));
  if (namen) frueher.forEach((f, i) => { if (f === x) return; const p = P(f, g(f)); add(el("circle", { cx: p[0], cy: p[1], r: 7, fill: FD })); add(gr(schrift([p[0] - 8, p[1] - 28], namen[i], "t-klein", f ? "end" : "start"), 28)); }); // die alten Lagen behalten ihren Namen
  const C = P(x, g(x)), F = P(x, A[1]); if (ohneC) { add(linie(P(...A), P(...B), { stroke: FF, "stroke-width": 5 })); add(el("circle", { cx: P(x, 0)[0], cy: P(0, 0)[1], r: 11, fill: FW })); } else add(el("polygon", { points: punkte([P(...A), P(...B), C]), fill: FF, "fill-opacity": .18, stroke: FF, "stroke-width": 5, "stroke-linejoin": "round" }));
  if (hoehe) { if (x > B[0] || x < A[0]) add(linie(P(...(x > B[0] ? B : A)), F, { stroke: TL, "stroke-width": 3, "stroke-dasharray": "4 7" })); add(linie(C, F, { stroke: FW, "stroke-width": 6 })); add(el("path", { d: `M${F[0] - 16} ${F[1]}v-16h16`, fill: "none", stroke: TX, "stroke-width": 2.5 })); add(gr(schrift([C[0] + 14, (C[1] + F[1]) / 2 + 16], hoehe, "t-z", "start"), hoehe === "?" ? 46 : 34)); }
  if (grund) { const y = P(0, A[1])[1]; add(gr(schrift([(P(...A)[0] + P(...B)[0]) / 2 + (hoehe ? -40 : 0), y + 24], grund), 30)); }
  for (const [q, t, dx, dy, k] of [[P(...A), "A", -22, 20], [P(...B), "B", 22, 20], [C, name + koord, x > xm - 2.5 ? -8 : -14, -28, "e"]].slice(0, ohneC ? 2 : 3)) { add(el("circle", { cx: q[0], cy: q[1], r: k ? 12 : 9, fill: k ? FD : TX })); add(gr(schrift([q[0] + dx, q[1] + dy], t, k ? "t-klein" : "", k ? "end" : "middle"), 34)); }
}
{ const svg = $("b-wander-1"), z = o => wandern(svg, { x: 4, name: "C₁", ...o });
folge($("a-wander-1"), [
  { frage: "C₁ liegt auf y = 0,5x + 3 bei x = 4. Wie groß ist y?", einheit: "", wert: 5, ok: "0,5 · 4 + 3 = 5. C₁ hat die Koordinaten (4|5).", fehler: [{ wert: 4, text: "4 ist die x-Koordinate. Setz sie in 0,5x + 3 ein." }, { wert: 2, text: "0,5 · 4 = 2 stimmt. Es fehlt noch + 3." }, { wert: 3.5, text: "Mal kommt vor plus: zuerst 0,5 · 4, dann + 3." }], sonst: "Setz für x die 4 ein: 0,5 · 4 + 3.", hilfen: ["0,5 · 4 ist die Hälfte von 4, also 2.", "2 + 3 = 5."] },
  { frage: "Wie hoch ist das Dreieck ABC₁?", einheit: "cm", wert: 4, ok: "Die Grundseite [AB] liegt bei y = 1. Von dort bis C₁ sind es 5 − 1 = 4 cm.", fehler: [{ wert: 5, text: "5 ist der Abstand von C₁ zur x-Achse. Das Dreieck beginnt aber erst bei [AB], bei y = 1." }, { wert: 6, text: "6 cm ist die Grundseite [AB]. Gesucht ist die Höhe." }], sonst: "Zähl die Kästchen von [AB] senkrecht hinauf bis C₁.", hilfen: ["C₁ liegt bei y = 5, die Seite [AB] bei y = 1.", "5 − 1 = 4."] },
  { frage: "[AB] ist 6 cm lang. Wie groß ist die Fläche von ABC₁?", einheit: "cm²", wert: 12, ok: "½ · 6 · 4 = 12 cm².", fehler: [{ wert: 24, text: "Das ist Grundseite mal Höhe. Beim Dreieck ist es die Hälfte." }, { wert: 15, text: "Die Höhe ist 4, nicht 5." }, { wert: 30, text: "Die Höhe ist 4, und beim Dreieck nimmst du die Hälfte." }], sonst: "Rechne ½ · Grundseite · Höhe.", hilfen: ["Grundseite 6, Höhe 4.", "½ · 6 · 4 = 12."] }],
  { zeig: i => i === 0 ? z({ ohneC: true }) : i === 1 ? z({ koord: "(4|5)", hoehe: "?" }) : i === 2 ? z({ koord: "(4|5)", hoehe: "4 cm", grund: "6 cm" }) : spiel(svg, 3600, t => { const xs = [0, 2, 6, 8].filter((_, k) => t > 500 + k * 700), n = xs.length; wandern(svg, { x: n && t < 3300 ? xs[n - 1] : 4, name: n && t < 3300 ? "C" + "₂₃₄₅"[n - 1] : "C₁", frueher: [4, ...xs], namen: ["C₁", "C₂", "C₃", "C₄", "C₅"] }); }) }); }
{ const svg = $("b-wander-2"), besucht = new Set(), y = x => .5 * x + 3, h = x => zahl(y(x) - 1);
const r = regler($("r-wander"), { max: 10, wert: 2, svg, zeile: x => [["y von Cₙ", `0,5 · ${x} + 3 =`, zahl(y(x))], ["Höhe", `${zahl(y(x))} − 1 =`, h(x) + " cm"], ["Fläche", `½ · 6 · ${h(x)} =`, zahl(3 * (y(x) - 1)) + " cm²"]], zeichne: x => { besucht.add(x); wandern(svg, { x, name: "Cₙ", hoehe: h(x), grund: "6", frueher: [...besucht] }); } });
folge($("a-wander-2"), [
  { frage: "Cₙ hat die y-Koordinate 0,5x + 3. A und B haben die y-Koordinate 1. Wie hoch ist das Dreieck ABCₙ? Schreib es mit x.", term: "0.5x+2", roh: true, ok: "0,5x + 3 − 1 = 0,5x + 2.", fehler: [["0.5x+3", "Das ist der Abstand zur x-Achse. Das Dreieck beginnt erst bei [AB], bei y = 1."], ["0.5x+4", "Zieh die 1 ab. Das Dreieck beginnt erst bei [AB], bei y = 1."], ["2.5x", "0,5x und 2 darfst du nicht zusammenzählen. Bei der 2 steht kein x."]], sonst: "Nimm die y-Koordinate von Cₙ und zieh die 1 von [AB] ab.", hilfen: ["Oben ist Cₙ bei 0,5x + 3, unten [AB] bei 1.", "0,5x + 3 − 1 = 0,5x + 2."] },
  { frage: "[AB] ist 6 cm lang. Stell A(x) auf, ohne Klammern.", term: "1.5x+6", ok: "½ · 6 · (0,5x + 2) = 3 · (0,5x + 2) = 1,5x + 6.", fehler: [["3x+12", "Das ist Grundseite mal Höhe. Beim Dreieck nimmst du die Hälfte."], ["1.5x+2", "Auch die 2 wird mit 3 malgenommen. Die ganze Höhe steht in einer Klammer."], ["1.5x+9", "Die Höhe ist 0,5x + 2, nicht 0,5x + 3."], ["0.5x+6", "Auch 0,5x wird mit 3 malgenommen."]], sonst: "½ · Grundseite · Höhe, und die Höhe 0,5x + 2 kommt in eine Klammer.", hilfen: ["½ · 6 · (0,5x + 2).", "½ · 6 = 3, also 3 · (0,5x + 2).", "3 · 0,5x = 1,5x und 3 · 2 = 6. Also 1,5x + 6."] },
  { frage: "Für welches x ist das Dreieck 18 cm² groß? Rechne zuerst, prüf dann am Regler.", einheit: "", wert: 8, ok: "1,5x + 6 = 18, also 1,5x = 12 und x = 8. Der Regler zeigt bei x = 8 dasselbe.", fehler: [{ wert: 12, text: "12 ist 1,5x. Teile noch durch 1,5." }, { wert: 16, text: "Zieh zuerst die 6 ab: 1,5x = 12." }, { wert: 33, text: "Du hast 18 für x eingesetzt. 18 ist aber die Fläche: 1,5x + 6 = 18." }], sonst: "Schreib 1,5x + 6 = 18 und rechne x aus.", hilfen: ["1,5x + 6 = 18. Auf beiden Seiten vom = minus 6: 1,5x = 12.", "Durch 1,5 teilen: x = 8."] }],
  { ende: false, zeig: i => { if (i === 3) { r.value = 8; r.oninput(); } } }); }

/* ---------- 8 Üben ---------- */
const SU = $("b-ueben"), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ruf = v => v === 1 ? "x" : v + "x";
const ohne = (paare, a, b) => paare.some(([p, q]) => p === a && q === b);
/* Trapez: unten a, oben c, rechts wird die obere Seite um x länger, die Höhe um x kürzer */
function trapez(svg, { a, c, h, x, t }) {
  const E = Math.min(190 / h, 400 / Math.max(a, c + x)), B = 74 + h * E, X = 250, s = Math.max((a - c - x) * E / 2, 0), H = (h - x) * E, add = neuBild(svg, B + 62);
  add(el("polygon", { points: punkte([[X, B], [X + a * E, B], [X + s + c * E, B - h * E], [X + s, B - h * E]]), ...LEER, stroke: TL }));
  add(el("polygon", { points: punkte([[X, B], [X + a * E, B], [X + s + (c + x) * E, B - H], [X + s, B - H]]), fill: FF, "fill-opacity": .16, stroke: FF, "stroke-width": 4, "stroke-linejoin": "round" }));
  add(linie([X + s + c * E, B - H], [X + s + (c + x) * E, B - H], { stroke: FD, "stroke-width": 9, "stroke-linecap": "butt" }));
  add(gr(schrift([X + s + c * E / 2, B - H + 26], c + ""), 32)); add(gr(schrift([X + s + (c + x / 2) * E, B - H + 26], "x", "t-klein"), 32)); mass(add, [X, B + 18], [X + a * E, B + 18], t.a);
  mass(add, [X - 24, B - H + 1], [X - 24, B], t.hoch); mass(add, [X - 24, B - h * E], [X - 24, B - H - 1], "x", { f: FW }); if (t.h) mass(add, [X - 140, B - h * E], [X - 140, B], t.h);
}
const ARTEN = {
  recht() { // geführt: beide Seiten, dann A(x)
    let a, b; do { a = zw(3, 12); b = zw(4, 12); } while (a === b || ohne([[14, 10], [4, 12]], a, b)); const x = Math.min(3, b * .4), z = (l, h, i) => rechteck(SU, { a, b, x, t: { a: a + "", dx: "x", wx: "x", b: b + "", lang: l, hoch: h, innen: i } }), m = b - a, E = summe([a * b, m, -1]);
    return { was: `Ein Rechteck ist ${a} cm lang und ${b} cm hoch. Es wird um x cm länger und um x cm niedriger.`, ende: E, zeig: i => i === 0 ? z("?") : i === 1 ? z(`${a} + x`, "?") : z(`${a} + x`, `${b} − x`, i === 2 ? "?" : "A(x)"), schritte: [
      { frage: "Wie lang ist das neue Rechteck? Schreib es mit x.", term: `${a}+x`, ok: `Neue Länge: ${a} + x.`, fehler: [[`${a}x`, `${a}x heißt ${a} mal x. Hier kommt x dazu.`], [`${a}-x`, "Es wird länger. Also plus."]], sonst: `Am Anfang ${a} cm, dazu kommt x.`, hilfen: [`Am Anfang ${a} cm, x kommt dazu: ${a} + x.`] },
      { frage: "Wie hoch ist das neue Rechteck? Schreib es mit x.", term: `${b}-x`, ok: `Neue Höhe: ${b} − x.`, fehler: [[`${b}+x`, "Es wird niedriger. Also minus."], [`x-${b}`, `x − ${b} ist falsch herum: Von ${b} geht x weg.`]], sonst: `Am Anfang ${b} cm, davon geht x weg.`, hilfen: [`Am Anfang ${b} cm, x geht weg: ${b} − x.`] },
      { frage: "Stell A(x) auf, ohne Klammern und zusammengefasst.", term: E, ok: `(${a} + x) · (${b} − x) = ${a * b} − ${a}x + ${b}x − x² = ${E}.`, fehler: [[`${a * b}-x²`, `Es fehlen −${a}x und ${b}x.`], [term([a * b, -m, 0]) + "-x²", `Prüf das Vorzeichen: −${a}x + ${b}x.`], [`${a * b}+${a + b}x-x²`, `Vor ${a}x steht ein Minus.`], [`${a}+${b}x-x`, "Setz zuerst um jede Seite eine Klammer."], [`${a * b}${m < 0 ? "-" : "+"}${Math.abs(m)}x+x²`, "x · (−x) ist −x²."]], sonst: "Setz beide Seiten in Klammern und nimm jedes Glied mit jedem mal.", hilfen: [`A(x) = (${a} + x) · (${b} − x).`, `Vier Teile: ${a * b} − ${a}x + ${b}x − x².`, `Zusammen: ${E}.`] }] };
  },
  rueck() { // rückwärts, aus einem Quadrat
    let n, x; do { n = zw(5, 12); x = zw(2, n - 1); } while (ohne([[8, 6], [10, 4]], n, x) || x === 2 && n * n - 4 === n); const A = n * n - x * x, bild = n * .32;
    return { was: `Ein Quadrat hat ${n} cm lange Seiten. Eine Seite wird x cm länger, die andere x cm kürzer. Die Fläche ist dann A(x) = ${n * n} − x².`, zeig: i => i ? spiel(SU, 1700, t => { const u = weich(t, 200, 1200); rechteck(SU, { a: n, b: n, x: bild + (x - bild) * u, xm: x, t: u === 1 ? { lang: `${n + x} cm`, hoch: `${n - x} cm`, innen: A + " cm²" } : { lang: " ", innen: A + " cm²" } }); }) : rechteck(SU, { a: n, b: n, x: bild, xm: Math.max(x, bild), note: NOTIZ(A), t: { a: n + "", dx: "x", wx: "x", b: n + "", innen: A + " cm²" } }), schritte: [
      { frage: `Für welches x ist das neue Rechteck ${A} cm² groß?`, einheit: "", wert: x, ok: `x² = ${x * x}, also x = ${x}. Probe: ${n + x} · ${n - x} = ${A}.`, fehler: [{ wert: x * x, text: `${x * x} ist x². Welche Zahl mal sich selbst ist ${x * x}?` }, { wert: x * x / 2, text: `x² heißt x mal x. Welche Zahl mal sich selbst ist ${x * x}?` }, { wert: -x, text: `(−${x})² ist auch ${x * x}. Aber x muss zwischen 0 und ${n} liegen.` }].filter(f => f.wert !== x), sonst: `Schreib ${n * n} − x² = ${A}. Was muss von ${n * n} weg?`, hilfen: [`${n * n} − x² = ${A}. Es fehlen ${x * x}, also ist x² = ${x * x}.`, `${x} · ${x} = ${x * x}. Also x = ${x}.`] }] };
  },
  grenze() {
    let a, b, k; do { a = zw(3, 9); k = zw(1, 3); b = k * zw(3, 7); } while (a === b || a === b / k || (a === 5 && b === 9)); const p = k === 1 ? 2 : 1, x = b / k * .4;
    return { was: `Im Rechteck ABCD ist AB ${a} cm und BC ${b} cm lang. [AB] wird um ${ruf(p)} cm verlängert, [BC] um ${ruf(k)} cm verkürzt.`, ende: false, zeig: i => rechteck(SU, { a, b, x: i === 0 ? .001 : x, p, q: k, ecken: true, t: i === 0 ? { a: a + " cm", b: b + " cm" } : { a: a + "", dx: ruf(p), wx: ruf(k), hoch: i === 1 ? "" : `${b} − ${ruf(k)}`, b: "" } }), schritte: [
      { frage: "Wie lang ist die verkürzte Seite? Schreib es mit x.", term: `${b}-${k}x`, ok: `[BC] ist ${b} − ${ruf(k)} lang.`, fehler: [[`${b}+${k}x`, "[BC] wird verkürzt. Also minus."], [`${b}-${p}x`, `Lies nach, um wie viel [BC] kürzer wird: um ${ruf(k)}.`], [`${a}+${p}x`, "Das ist [AB]. Gefragt ist [BC]."], [`${k}x-${b}`, `${k}x − ${b} ist falsch herum: Von ${b} geht ${ruf(k)} weg.`]], sonst: `[BC] ist am Anfang ${b} cm lang. Such im Text, was mit [BC] passiert.`, hilfen: [`Am Anfang ${b} cm. „Verkürzt um ${ruf(k)}“ heißt minus: ${b} − ${ruf(k)}.`] },
      { frage: "Welche Zahl setzt die Grenze? x muss kleiner sein als …", einheit: "", wert: b / k, ok: `Bei x = ${b / k} ist ${b} − ${k === 1 ? "" : k + " · "}${b / k} = 0. Also <span class="ganz">x ∈ ]0; ${b / k}[</span>.`, fehler: [...(k > 1 ? [{ wert: b, text: `Setz x = ${b} ein: ${b} − ${k * b} ist kleiner als 0. Es geht jedes Mal ${ruf(k)} weg.` }] : []), { wert: a, text: `[AB] wird länger, da gibt es keine Grenze. Schau auf [BC].` }], sonst: `Wann ist ${b} − ${ruf(k)} = 0?`, hilfen: [`${b} − ${ruf(k)} muss größer als 0 sein.`, `${b} − ${ruf(k)} = 0 gilt bei x = ${b / k}.`] }] };
  },
  wert() {
    let a, b, x; do { a = zw(3, 11); b = zw(5, 12); x = zw(2, Math.min(b - 1, 6)); } while (Math.abs(a - b) < 2 || a === 14 || (a === 4 && b === 12)); const m = b - a, T = `${a * b} ${pm(m)}x − x²`, A = (a + x) * (b - x);
    return { was: `Ein Rechteck war ${a} cm lang und ${b} cm hoch. Es wird um x cm länger und um x cm niedriger. Dann ist A(x) = ${T}.`, zeig: i => rechteck(SU, i ? { a, b, x, t: { lang: `${a + x} cm`, hoch: `${b - x} cm`, innen: A + " cm²" } } : { a, b, x, t: { a: a + "", dx: "x", wx: "x", b: b + "", innen: "?" } }), schritte: [{ frage: `Wie groß ist A(${x})?`, einheit: "cm²", wert: A, ok: `${a * b} ${pm(m * x)} − ${x * x} = ${A}. Probe: ${a + x} · ${b - x} = ${A}.`, fehler: [{ wert: a * b + m * x + x * x, text: "Vor x² steht ein Minus." }, ...(x > 2 ? [{ wert: a * b + m * x - 2 * x, text: `${x}² heißt ${x} · ${x}, nicht 2 · ${x}.` }] : []), { wert: a * b + m * x, text: `Du hast x² vergessen. ${x} · ${x} geht noch weg.` }, { wert: a * b - m * x - x * x, text: `Vor ${Math.abs(m)}x steht ein ${m > 0 ? "Plus" : "Minus"}.` }].filter(f => f.wert !== A), sonst: `Setz für x überall ${x} ein. Rechne zuerst ${Math.abs(m)} · ${x} und ${x} · ${x}.`, hilfen: [`${Math.abs(m)} · ${x} = ${Math.abs(m) * x} und ${x} · ${x} = ${x * x}.`, `${a * b} ${pm(m * x)} − ${x * x} = ${A}.`] }] };
  },
  dreieck() {
    let g, h; do { g = 2 * zw(2, 6); h = zw(4, 10); } while (ohne([[6, 8], [10, 6]], g, h)); const x = Math.min(2, h * .35), m = h - g / 2, E = summe([g / 2 * h, m, -1]), z = (ges, hoch) => dreieck(SU, { g, h, x, t: { g: g + "", dx: "x", wx: "x", h: hoch ? "" : h + "", hoch, ges } });
    return { was: `Ein Dreieck hat eine ${g} cm lange Grundseite und ist ${h} cm hoch. Die Grundseite wird an beiden Enden um x cm länger, die Höhe um x cm kürzer.`, ende: E, zeig: i => i === 0 ? z("?") : z(`${g} + 2x`, `${h} − x`), schritte: [
      { frage: "Wie lang ist die neue Grundseite? Schreib es mit x.", term: `${g}+2x`, roh: true, ok: `x + ${g} + x = ${g} + 2x. Die neue Höhe ist ${h} − x.`, fehler: [[`${g}+x`, "x kommt zweimal dazu, links und rechts."], [`${g}+x²`, "x + x ist 2x, nicht x²."], [`${g + 2}x`, `${g} und 2x darfst du nicht zusammenzählen.`]], sonst: `Zähl die drei Stücke zusammen: x, ${g} und x.`, hilfen: [`x + ${g} + x = ${g} + 2x.`] },
      { frage: "A = ½ · Grundseite · Höhe. Stell A(x) auf. Klammern dürfen stehen bleiben. Statt ½ kannst du 0,5 tippen.", term: E, klammern: true, ok: `½ · (${g} + 2x) · (${h} − x) = ${E}.`, fehler: [[`(${g}+2x)*(${h}-x)`, "Fast. Beim Dreieck brauchst du davon die Hälfte."], [`${g / 2}+2x*${h}-x`, "Setz um jede Seite eine Klammer."], [`0.5*(${g}+x)*(${h}-x)`, "Die Grundseite wird an beiden Enden länger, also um 2x."]], sonst: `Setz ${g} + 2x und ${h} − x in die Formel ein, jede in einer Klammer.`, hilfen: [`Grundseite: (${g} + 2x). Höhe: (${h} − x).`, `Zum Eintippen: 0,5(${g} + 2x)(${h} − x).`] }] };
  },
  trapez() {
    let a, c, h; do { c = zw(2, 5); a = c + zw(3, 6); h = zw(4, 9); } while ((a + c) % 2 || a + c === 2 * h); const s = a + c, x = Math.min(2, h * .35), E = summe([s * h / 2, (h - s) / 2, -.5]), z = hoch => trapez(SU, { a, c, h, x, t: { a: a + "", h: hoch ? "" : h + "", hoch } });
    return { was: `Ein Trapez hat unten a = ${a} cm und oben c = ${c} cm und ist h = ${h} cm hoch. c wird um x cm länger, die Höhe um x cm kürzer.`, ende: false, zeig: i => z(i ? `${h} − x` : ""), schritte: [
      { frage: "Zähl a und das neue c zusammen. Wie viel ist a + c? Schreib es mit x.", term: `${s}+x`, roh: true, ok: `${a} + ${c} + x = ${s} + x. Die neue Höhe ist ${h} − x.`, fehler: [[`${s}`, "c wird noch um x länger."], [`${c}+x`, `Das ist nur c. Zähl a = ${a} noch dazu.`], [`${s}+2x`, "Nur c wird länger, a bleibt gleich. Also nur ein x."], [`${s}x`, `Bei der ${s} steht kein x. Schreib plus.`]], sonst: `a = ${a} und das neue c = ${c} + x.`, hilfen: [`Neues c: ${c} + x.`, `${a} + ${c} + x = ${s} + x.`] },
      { frage: "Trapez: A = ½ · (a + c) · h. Stell A(x) auf. Klammern dürfen stehen bleiben. Statt ½ kannst du 0,5 tippen.", term: E, klammern: true, ok: `A(x) = ½ · (${s} + x) · (${h} − x). Ausgerechnet: ${E}.`, fehler: [[`(${s}+x)*(${h}-x)`, "Fast. In der Formel steht noch ½."], [`${s / 2}+x*${h}-x`, "Setz um a + c und um h eine Klammer."]], sonst: `Setz ${s} + x und ${h} − x in die Formel ein, jede in einer Klammer.`, hilfen: [`a + c: (${s} + x). h: (${h} − x).`, `Zum Eintippen: 0,5(${s} + x)(${h} − x).`] }] };
  },
  punkt() {
    let g, n, x, k, h; do { k = wuerfel([1, 2, 3]); g = 2 * zw(2, 4); n = zw(2, 4); x = 2 * zw(1, 4); h = .5 * x + n - k; } while (n <= k || (g === 6 && n === 3 && k === 1) || h < 2 || h === g / 2); const Y = .5 * x + n, A = g * h / 2, B = [1 + g, k], T = `y = 0,5x + ${n}`;
    const o = { A: [1, k], B, n, x };
    return { was: `A(1|${k}) und B(${B[0]}|${k}) sind fest. Cₙ liegt auf der Geraden ${T}. 1 Kästchen ist 1 cm breit und 1 cm hoch.`, zeig: i => wandern(SU, { ...o, name: "Cₙ", ohneC: i === 0, hoehe: i === 1 ? "?" : i > 1 ? h + "" : "", grund: i > 0 ? g + "" : "" }), schritte: [
      { frage: `Cₙ liegt bei x = ${x}. Wie groß ist y?`, einheit: "", wert: Y, ok: `0,5 · ${x} + ${n} = ${Y}.`, fehler: [{ wert: x, text: `${x} ist die x-Koordinate. Setz sie in 0,5x + ${n} ein.` }, { wert: .5 * x, text: `Es fehlt noch + ${n}.` }].filter(f => f.wert !== Y), sonst: `Setz für x die ${x} ein.`, hilfen: [`0,5 · ${x} = ${x / 2}, und ${x / 2} + ${n} = ${Y}.`] },
      { frage: "Wie groß ist die Fläche vom Dreieck ABCₙ?", einheit: "cm²", wert: A, ok: `Höhe: ${Y} − ${k} = ${h}. Fläche: ½ · ${g} · ${h} = ${A}.`, fehler: [{ wert: g * Y / 2, text: `Die Höhe beginnt bei [AB], also bei y = ${k}. Rechne ${Y} − ${k}.` }, { wert: g * h, text: "Beim Dreieck nimmst du die Hälfte von Grundseite mal Höhe." }, { wert: h, text: `${h} ist die Höhe. Rechne damit die Fläche aus.` }].filter(f => f.wert !== A), sonst: `Rechne zuerst die Höhe aus: von y = ${k} hinauf bis Cₙ. Dann ½ · Grundseite · Höhe.`, hilfen: [`Höhe: ${Y} − ${k} = ${h}. Die Grundseite [AB] ist ${g} cm lang.`, `½ · ${g} · ${h} = ${A}.`] }] };
  }
};
let richtig = 0, nr = 0, akt = null, soll = null;
const PLAN = ["recht", "rueck", "grenze", "dreieck", "wert", "trapez", "punkt"];
function ueben() {
  let a; do a = ARTEN[PLAN[nr] || wuerfel(PLAN)](); while (akt && a.was === akt.was); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; stopp(SU); SU.closest(".rahmen").classList.remove("klebt"); SU.closest(".rahmen").querySelector(".ecke")?.remove();
  const schritte = a.schritte.map(s => s.term ? { ...s, fehler: s.fehler.filter(f => !gleich(wertVon(f[0]), wertVon(s.term))) } : s);
  folge($("a-ueben"), schritte, { offen: true, ende: a.ende, zeig: i => { if (i < schritte.length) soll = schritte[i]; a.zeig(i); SU.setAttribute("aria-label", "Zeichnung zur Aufgabe: " + a.was); }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { if (soll.wert !== undefined) return soll.wert; probeTerm = String(soll.term); return KENNZAHL; }; // für tools/pruefen.mjs

/* ---------- 9 Erwisch ihn ---------- */
dreieck($("b-erwisch-1"), { g: 10, h: 6, x: 2, xm: 2, t: { g: "10", dx: "x", wx: "x", h: "6" } });
erwisch([["Neue Höhe: 6 − x", "Diese Zeile stimmt. Die Höhe war 6 cm und wird um x kürzer."], ["Neue Grundseite: 10 + x", null], ["A(x) = ½ · (10 + x) · (6 − x)", "Er hat richtig eingesetzt, was er vorher ausgerechnet hat. Aber schon vorher stimmt eine Zeile nicht."], ["A(x) = 30 − 2x − 0,5x²", "Aus der Zeile davor kommt das wirklich heraus. Der Fehler steckt weiter oben."]],
  { richtig: { 2: "Neue Grundseite: 10 + x + x = 10 + 2x", 3: "", 4: "" }, tipp: "Schau dir im Bild die Grundseite an. Wie oft kommt x dazu?", ok: "Die Grundseite wird an beiden Enden länger. Das x am linken Ende hat er vergessen." });
{ const svg = $("b-erwisch-2"), z = (ges, hoch) => dreieck(svg, { g: 10, h: 6, x: 2, xm: 2, t: { g: "10", dx: "x", wx: "x", h: hoch ? "" : "6", hoch, ges } });
folge($("a-erwisch-2"), [
  { frage: "Wie lang ist die neue Grundseite wirklich? Schreib es mit x.", term: "10+2x", roh: true, ok: "x + 10 + x = 10 + 2x. Die neue Höhe ist 6 − x.", fehler: [["10+x", "Das hat der Professor geschrieben. Im Bild kommt x zweimal dazu."], ["12x", "10 und 2x darfst du nicht zusammenzählen."], ["10+x²", "x + x ist 2x, nicht x²."]], sonst: "Zähl die drei Stücke im Bild zusammen.", hilfen: ["x + 10 + x.", "10 + 2x."] },
  { frage: "A = ½ · Grundseite · Höhe. Stell A(x) auf, ohne Klammern und zusammengefasst.", term: "30+x-x²", ok: "½ · (10 + 2x) · (6 − x) = ½ · (60 + 2x − 2x²) = 30 + x − x².", fehler: [["60+2x-2x²", "Fast. Beim Dreieck nimmst du davon noch die Hälfte."], ["30-2x-0.5x²", "Das ist das Ergebnis vom Professor. Die Grundseite ist 10 + 2x."], ["30-x-x²", "−10x + 12x ist +2x, die Hälfte davon ist +x."], ["30-x²", "Es fehlt noch der Teil mit x: −10x + 12x."], ["30+2x-2x²", "Du hast nur 60 halbiert. Halbier auch 2x und 2x²."]], sonst: "Nimm zuerst (10 + 2x) · (6 − x) ohne Klammern. Halbier dann alles.", hilfen: ["(10 + 2x) · (6 − x) = 60 − 10x + 12x − 2x².", "Zusammengefasst: 60 + 2x − 2x².", "Die Hälfte: 30 + x − x²."] }],
  { ende: "30+x-x²", zeig: i => i === 0 ? z("?") : z("10 + 2x", "6 − x") }); }
{ const svg = $("b-decke-2"); folge($("a-decke-2"), [
  { frage: "Für welches x ist die Decke 23 dm lang?", einheit: "", wert: 9, ok: "14 + 9 = 23.", fehler: [{ wert: 23, text: "23 dm ist die neue Länge. x ist das Stück, das dazukommt." }, { wert: 37, text: "Du hast zusammengezählt. Von 14 bis 23 fehlen nur ein paar dm." }, { wert: 13, text: "Rechne von der Länge aus: 14 + x = 23." }], sonst: "14 + x = 23. Wie viel fehlt von 14 bis 23?", hilfen: ["14 + x = 23.", "23 − 14 = 9."] },
  { frage: "Wie groß ist die Decke dann noch?", einheit: "dm²", wert: 23, ok: "Sie ist nur noch 10 − 9 = 1 dm breit: 23 · 1 = 23 dm². Am Anfang waren es 140 dm².", fehler: [{ wert: 1, text: "1 dm ist die Breite. Rechne noch Länge mal Breite." }, { wert: 230, text: "Die Decke ist auch schmaler geworden: 10 − 9." }, { wert: 140, text: "So groß war sie am Anfang. Rechne mit der neuen Länge und der neuen Breite." }, { wert: 437, text: "An der Seite wird abgeschnitten. Also 10 − 9." }, { wert: 207, text: "9 dm sind an der Seite weg. Wie breit ist die Decke dann noch?" }], sonst: "Wie breit ist sie bei x = 9? Dann Länge mal Breite.", hilfen: ["Breite: 10 − 9 = 1 dm.", "23 · 1 = 23."] }],
  { zeig: i => i < 2 ? bett(svg, { breitT: "10 dm", ziel: 23, hoehe: 325 }) : spiel(svg, 3200, t => { const x = 9 * weich(t, 300, 2600); bett(svg, { laenge: 14 + x, breite: 10 - x, gesicht: x > 6 ? "erschrocken" : "verlegen", ...(x === 9 ? { lang: "23 dm", breitT: "1 dm" } : {}), hoehe: 325 }); }) }); }

/* Schluss: Er trägt die Decke als Schal, 23 dm lang. Das Ende hängt am Bettpfosten fest, der Schal wird straff, es reißt ihn zurück. */
let endeLauf = 0;
function schalBild(svg, { x, haltung, dreh = 0 }) {
  const add = neuBild(svg, 300), S = 1.3, F = 262, PX = 610, LANG = 23 * 160 * S / 18; svg.classList.add("hell");
  add(kasten(0, 0, 720, 300, { fill: "#e9eef4" })); add(kasten(0, F - 6, 720, 44, { fill: "#d8c4a0" }));
  add(kasten(PX, F - 104, 18, 108, { rx: 4, fill: "#a8743f", stroke: "#6b4720", "stroke-width": 3 })); add(kasten(PX + 10, F - 66, 110, 40, { fill: "#a8743f", stroke: "#6b4720", "stroke-width": 3 })); add(kasten(PX + 18, F - 84, 104, 24, { rx: 6, fill: "#fffdf6", stroke: "#cdbfa6", "stroke-width": 2 }));
  if (!document.body.classList.contains("ohne-prof")) { const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${F}) rotate(${dreh}) scale(${S})` })); g.innerHTML = profBild(haltung); socken(g); }
  const w = dreh * Math.PI / 180, hals = [x + 90 * S * Math.sin(w), F - 90 * S * Math.cos(w)], E = [PX + 2, F - 20], d = Math.hypot(E[0] - hals[0], E[1] - hals[1]), schlaff = Math.max(0, 1 - d / LANG), tief = [(hals[0] + E[0]) / 2 - 40 * schlaff, Math.min((hals[1] + E[1]) / 2 + 260 * schlaff, F + 60)];
  const weg = `M${hals[0]} ${hals[1]}Q${tief[0]} ${tief[1]} ${E[0]} ${E[1]}`; for (const [f, b] of [["#24476e", 16], [STOFF, 11]]) { add(el("path", { d: weg, fill: "none", stroke: f, "stroke-width": b, "stroke-linecap": "round" })); add(linie([hals[0] - 13, hals[1] - 1], [hals[0] + 13, hals[1] - 1], { stroke: f, "stroke-width": b + 3 })); }
  add(el("path", { d: weg, fill: "none", stroke: NEU, "stroke-width": 11, "stroke-dasharray": `${d * .34} 2000` })); add(kasten(PX - 6, F - 30, 30, 18, { rx: 5, fill: STOFF, stroke: "#24476e", "stroke-width": 3 }));
  return LANG;
}
async function szeneSchal() {
  const ziel = $("szene-ende"), blase = $("blase-ende"), lauf = ++endeLauf, alt = () => lauf !== endeLauf || !ziel.offsetHeight, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; };
  ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen trägt die schmale lange Decke als Schal. Das andere Ende hängt am Bettpfosten fest. Der Schal ist gespannt."></svg>'; const svg = ziel.firstChild, A = 500, Z = 372, letzt = "„23 dm lang, 1 dm breit. Ein guter Schal. Er hängt nur am Bett fest.“"; blase.hidden = true;
  if (!ruhig) {
    schalBild(svg, { x: A, haltung: "stolz" }); sag("„23 dm lang, 1 dm breit. Ein guter Schal.“"); await warte(2000); if (alt()) return;
    await zeitSpanne(1500, alt, u => schalBild(svg, { x: A + (Z - A) * u, haltung: ["steht", { schritt: u * 5 * Math.PI, gesicht: "stolz" }] })); if (alt()) return;
    await zeitSpanne(500, alt, u => schalBild(svg, { x: Z + 8 * u, haltung: "erschrickt", dreh: 16 * Math.sin(u * Math.PI) })); if (alt()) return;
  }
  schalBild(svg, { x: Z + 6, haltung: "verlegen" }); sag(letzt);
}
beimZeigen.ende = szeneSchal;
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-klammer", { gesicht: "verlegen", satz: "„50 statt 108. Ich dachte, die Decke ist in der Wäsche geschrumpft.“" });
nachHilfe("a-dreieck", { seite: "links" });
nachAntwort("a-graph", { satz: "„Bei x = 12 hatte ich ein sehr langes Rechteck. Es war nur nicht mehr zu sehen.“" });
starten();
