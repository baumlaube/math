"use strict";
/* Lektion „Das Größte und das Kleinste“: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: x und was wächst orange, die andere Seite und was wegfällt lila, Fläche und Graph blau. Die Rechenhilfen sind dieselben wie in abhaengigkeit.js. */
const FD = "var(--klein)", FW = "var(--z)", FF = "var(--gross)", TL = "var(--leise)", TX = "var(--text)", TON = { [FD]: "t-klein", [FW]: "t-z", [FF]: "t-gross" };
const neuBild = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: Math.max(b, 0), height: Math.max(h, 0), ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 92); // Wiederholknopf rechts oben
const zeitSpanne = (ms, alt, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });

/* Terme nicht umbrechen: feste Leerzeichen in jeder Klammer, hinter jedem Rechenzeichen und vor Einheiten */
const FEST = "\u00a0", festMachen = t => t.replace(/\([^()]{1,14}\)/g, k => k.replace(/ /g, FEST)).replace(/([+−·:=≠]) (?=[\dx(−?½])/g, "$1" + FEST).replace(/([\dx²)½]) (?=[+−·])/g, "$1" + FEST).replace(/([\dx]) (?=[cd]?m\b)/g, "$1" + FEST).replace(/(^|[\s(„])([a-zA-Z]|A\([x\d]\)) (?==)/g, "$1$2" + FEST).replace(/([\][]\d+); (?=[\d,]+[\][])/g, "$1;" + FEST);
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
/* Auf vielen Handys hat die Zahlentastatur kein Minus: Taste über dem Feld */
function minusTaste(ziel) {
  const form = ziel.querySelector("form"), feld = form.querySelector("input"), d = document.createElement("div"), b = document.createElement("button"); d.className = "tasten"; b.type = "button"; b.textContent = "−"; b.setAttribute("aria-label", "minus"); d.append(b); form.prepend(d); form.classList.add("mit-tasten");
  b.onpointerdown = e => { if (document.activeElement === feld) e.preventDefault(); };
  b.onclick = () => { if (feld.readOnly) return; const a = feld.selectionStart ?? feld.value.length; feld.setRangeText("−", a, feld.selectionEnd ?? a, "end"); feld.focus({ preventScroll: true }); };
}
/* Fragen nacheinander auf einer Seite: Term, Zahl oder Auswahl. zeig(i): Bild vor Schritt i, zeig(n): nach dem letzten. dann(verraten): alles gelöst. */
function folge(ziel, schritte, { zeig = () => {}, ende = null, faktor = "", offen = false, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + (n > 1 ? `<span class="nr">Schritt ${i + 1} von ${n}</span>` : "") + s.frage;
    const fertig = (aus, stufe = 0, frueh = false) => { const lob = s.ok ?? s.antworten?.find(a => a[1])[2];
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt || frueh) { if (frueh) aus.querySelector("p").insertAdjacentHTML("beforeend", schritte[n - 1].ok); if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten); }
      los(i + 1, lob); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, letzt, fertig });
    if (s.wert !== undefined) { aufgabe(ziel, { einheit: "", tol: .004, ...s, frage, offen: true, dann: (v, h) => fertig(ziel.querySelector(".antwort"), h) }); ziel.querySelector("input")?.setAttribute("aria-label", "Deine Antwort"); if (s.minus) minusTaste(ziel); return; }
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
/* Regler mit Werten, die mitlaufen. zeile(x) gibt [[Name, Rechnung, Ergebnis], …] zurück. */
function regler(ziel, { min = 0, max, wert, name = "x", zeile, zeichne, svg }) {
  ziel.innerHTML = `<div class="zieh"><label class="regler"><span></span><input type="range" min="${min}" max="${max}" step="1" value="${wert}"></label><dl></dl></div>`;
  const r = ziel.querySelector("input"), los = echt => {
    const x = +r.value; ziel.querySelector("span").textContent = `${name} = ${x}`; r.setAttribute("aria-valuetext", `${name} gleich ${x}`);
    ziel.querySelector("dl").innerHTML = zeile(x).map(([n, w, e], i, l) => `<dt${i === l.length - 1 ? ' class="stark"' : ""}>${n}</dt><dd>${w}</dd><dd>${e}</dd>`).join("");
    if (echt) { stopp(svg); svg.closest(".rahmen").querySelector(".ecke")?.remove(); } zeichne(x, echt); };
  r.oninput = () => los(true); los(false); return r;
}

const stopp = svg => laeufe.set(svg, (laeufe.get(svg) || 0) + 1); // laufende Bewegung anhalten
const socken = g => { g.querySelectorAll(".bein1 path:last-child,.bein2 path:last-child").forEach((p, n) => p.setAttribute("stroke", ["#d6402b", "#2f9c57"][n])); };

/* ---------- Weitere Zeichenhilfen ---------- */
const istFrage = t => /\?/.test(t), farbig = (t, f) => istFrage(t) ? "t-z" : TON[f] || "";
/* Achsen mit Gitter. P(x, y) gibt den Punkt im Bild. */
function achsen(svg, { x0 = 0, x1, y0 = 0, y1, dx = 1, dy = 1, lx = dx, ly = dy, h = 400, l = 84, r = 60, o = 46, u = 46, xn = "x", yn = "A(x)", zahlen = true, links = 0, add = neuBild(svg, h), oben = 0 }) {
  const W = 720 - l - r, H = h - o - u, P = (a, b) => [l + (a - x0) / (x1 - x0) * W, oben + o + (y1 - b) / (y1 - y0) * H], git = { stroke: "var(--linie)", "stroke-width": 2 }, a = { stroke: TX, "stroke-width": 4 };
  if (zahlen) { for (let i = x0; i <= x1; i += dx) { add(linie(P(i, y0), P(i, y1), git)); if (i % lx === 0 && (i || (x0 === 0 && y0 === 0))) add(gr(schrift([P(i, 0)[0], P(0, 0)[1] + 28], zahl(i)), 28)); } for (let j = y0; j <= y1; j += dy) { add(linie(P(x0, j), P(x1, j), git)); if (j && j % ly === 0) add(gr(schrift([P(links, 0)[0] - 12, P(0, j)[1]], zahl(j), "", "end"), 28)); } }
  const X = P(x1, 0), Y = P(0, y1); add(linie(P(x0, 0), [X[0] + 14, X[1]], a)); add(linie(P(0, y0), [Y[0], Y[1] - 12], a)); add(el("path", { d: `M${X[0] + 28} ${X[1]}l-18 -10v20zM${Y[0]} ${Y[1] - 28}l-10 18h20z`, fill: TX }));
  add(gr(schrift([X[0] + 20, X[1] - 28], xn), 32)); add(gr(schrift([Y[0] + 20, Y[1] - 18], yn, yn === "A(x)" ? "t-gross" : "", "start"), 32));
  return { add, P };
}
const kurve = (add, P, f, a, b, attr = {}) => add(el("polyline", { points: punkte(Array.from({ length: 81 }, (_, i) => { const x = a + (b - a) * i / 80; return P(x, f(x)); })), fill: "none", stroke: FF, "stroke-width": 6, "stroke-linejoin": "round", "stroke-linecap": "round", ...attr }));
const punkt = (add, p, r = 12, f = FF) => add(el("circle", { cx: p[0], cy: p[1], r, fill: f, stroke: "var(--papier)", "stroke-width": 3 }));
const strichel = (add, p, q, f) => add(linie(p, q, { stroke: f, "stroke-width": 4, "stroke-dasharray": "3 9" }));
/* Skizze ohne Zahlen: der Scheitel, darunter die Stelle xt, daneben der Wert wt. auf: nach oben offen. s: 0 bis 1, die Punkte links und rechts laufen zum Scheitel */
function gipfel(svg, { auf = false, xt = "", wt = "", s = 1 }) {
  const add = neuBild(svg, 356), M = 360, B = 290, S = auf ? 190 : 86, f = v => S + (auf ? -1 : 1) * v * v / 260, w = auf ? 200 : 218;
  add(linie([60, B], [672, B], { stroke: TX, "stroke-width": 4 })); add(el("path", { d: `M690 ${B}l-18 -10v20z`, fill: TX })); add(gr(schrift([676, B - 28], "x"), 32));
  add(el("path", { d: "M" + Array.from({ length: 61 }, (_, i) => { const v = -w + 2 * w * i / 60; return `${M + v} ${f(v).toFixed(1)}`; }).join("L"), fill: "none", stroke: FF, "stroke-width": 6, "stroke-linecap": "round" }));
  strichel(add, [M, S], [M, B], TL);
  if (s < 1) for (const v of [-1, 1]) { const q = v * w * (1 - s); punkt(add, [M + q, f(q)], 10, FD); } punkt(add, [M, S], 13);
  add(gr(schrift([M, B + 36], xt, farbig(xt, FD)), 38));
  if (wt) add(gr(auf ? schrift([M + 22, (S + B) / 2 + 4], wt, farbig(wt, FF), "start") : schrift([M, S - 42], wt, farbig(wt, FF)), 38));
}
/* Rechnung Zeile für Zeile. {…} ist die Stelle, um die es gerade geht. Zeilen mit „= “ vorn rücken ein. */
function leiter(svg, zeilen, { hoch = zeilen.length, neu = 99, t = 1e6 } = {}) {
  const add = neuBild(svg, hoch * 72 + 24), glatt = z => z.replace(/[{}]/g, ""), kopf = z => (z.match(/^[^=]*/) || [""])[0], vor = kopf(zeilen[0]), px = Math.min(42, ...zeilen.map(z => 640 / breit((z[0] === "=" ? vor : "") + glatt(z), 100) * 100)), X = 36 + breit(vor, px);
  zeilen.forEach((z, i) => { const e = schrift([z[0] === "=" ? X : 36, 48 + i * 72], "", "", "start"); z.replace(/ /g, FEST).split(/[{}]/).forEach((s, k) => s && e.append(el("tspan", k % 2 ? { class: "t-z" } : {}, s))); if (i >= neu) e.setAttribute("opacity", weich(t, 200 + (i - neu) * 800, 600)); add(gr(e, px)); });
}
/* Rechteck aus einem Seil: unten und oben x (orange), links und rechts die andere Seite (lila). u: halber Umfang, t: Texte */
function seilrecht(svg, { x, u, t = {}, xm = .7, X = 250 }) {
  const E = 230 / (xm * u), B = 40 + 230, h = (u - x) * E, w = x * E, add = neuBild(svg, B + 66), s = { "stroke-width": 7, "stroke-linecap": "butt" };
  add(kasten(X, B - h, w, h, { fill: FF, "fill-opacity": .16 })); for (const y of [B, B - h]) add(linie([X - 3, y], [X + w + 3, y], { stroke: FD, ...s })); for (const q of [X, X + w]) add(linie([q, B - h], [q, B], { stroke: FW, ...s }));
  if (t.unten) add(gr(schrift([X + w / 2, B + 32], t.unten, farbig(t.unten, FD)), istFrage(t.unten) ? 44 : 36)); if (t.oben) add(gr(schrift([X + w / 2, B - h - 26], t.oben, farbig(t.oben, FD)), 36));
  if (t.links) add(gr(schrift([X - 18, B - h / 2], t.links, farbig(t.links, FW), "end"), istFrage(t.links) ? 44 : 36)); if (t.rechts) add(gr(schrift([X + w + 18, B - h / 2], t.rechts, farbig(t.rechts, FW), "start"), istFrage(t.rechts) ? 44 : 36));
  if (t.innen) add(gr(schrift([X + w / 2, B - h / 2], t.innen, farbig(t.innen, FF)), Math.min(38, (w - 20) / breit(t.innen, 100) * 100)));
}
/* Zeilen mit je zwei Knöpfen. Z: [Text, erste Antwort stimmt, Rückmeldung richtig, Rückmeldung falsch], knopf: die beiden Wörter */
function paare(liste, aus, Z, knopf, nach = () => {}) {
  let offen = Z.length; for (const [t, ja, grund, nein] of Z) { const li = document.createElement("li"); li.innerHTML = `<b>${t}</b><span></span>`;
    knopf.forEach((w, k) => { const b = document.createElement("button"); b.type = "button"; b.textContent = w; b.setAttribute("aria-label", `${li.firstChild.textContent}: ${w}`); li.lastChild.append(b);
      b.onclick = () => { if (li.classList.contains("gut")) return; const gut = (k === 0) === ja; aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Richtig.</strong> " + grund : nein}</p>`;
        if (gut) { li.classList.add("gut"); b.classList.add("an"); li.querySelectorAll("button").forEach(x => { if (x !== b) x.hidden = true; }); if (!--offen) geloest(aus, aus); nach(k, offen); } inSicht(aus); }; });
    liste.append(li); }
}

/* ---------- Der Strand von oben ----------
   Das Seil ist 24 m lang. L: Länge nach rechts, B: Breite, M: Punkte je Meter, X: linker Rand, My: Mitte.
   prof: [x, y der Füße, Haltung, Größe, Drehung], tuch: [Mitte x, y, liegt quer], krabbe: [x, y], see: y der Wasserlinie, flut: y, bis wohin das Wasser über alles läuft.
   drei: Die untere Seite liegt am Wasser und hat kein Seil. gitter: Quadratmeter einzeichnen, vorher: [L, B] gestrichelt */
const SAND = "#f3e2b8", MEER = "#8cc8ea";
function strand(svg, { L, B, M = 50, X = 80, My = 215, b = 760, hoehe = 400, prof = null, tuch = null, krabbe = null, see = 0, flut = 0, drei = false, gitter = false, vorher = null, lang = "", breitT = "", links = "", unten = false, abst = 24, innen = "", inX = .5, ente = false, welle = 0 }) {
  const add = neuBild(svg, hoehe, b), w = L * M, h = B * M, y0 = My - h / 2, y1 = My + h / 2; svg.classList.add("hell");
  const wasser = (y, o) => { let d = `M-600 ${y}`; for (let x = -600; x < b + 600; x += 40) d += `q10 ${-7 - 3 * Math.sin(welle + x)} 20 0t20 0`; add(el("path", { d: d + `V${hoehe + 10}H-600Z`, fill: MEER, stroke: "#fff", "stroke-width": 4, "fill-opacity": o })); };
  svg.style.overflow = "visible"; svg.parentNode.style.overflow = "hidden"; add(kasten(-600, 0, b + 1200, hoehe, { fill: SAND })); for (let i = 0; i < 46; i++) add(el("circle", { cx: (i * 167) % b, cy: (i * 97 + 31) % hoehe, r: 2.2, fill: "#d9bf86" }));
  if (see) wasser(see, 1);
  if (vorher) add(kasten(X, My - vorher[1] * M / 2, vorher[0] * M, vorher[1] * M, { ...LEER }));
  add(kasten(X, y0, w, h, { fill: FF, "fill-opacity": .15 }));
  if (gitter) { const g = { stroke: FF, "stroke-width": 1.5, opacity: .55 }; for (let i = 1; i < L - .01; i++) add(linie([X + i * M, y0], [X + i * M, y1], g)); for (let j = 1; j < B - .01; j++) add(linie([X, y0 + j * M], [X + w, y0 + j * M], g)); }
  for (const [f, s, d] of [["#6b4a1c", 9, ""], ["#e0b45a", 5, "9 5"]]) add(el("path", { d: `M${X} ${y1}V${y0}H${X + w}V${y1}${drei ? "" : "Z"}`, fill: "none", stroke: f, "stroke-width": s, "stroke-linejoin": "round", ...(d ? { "stroke-dasharray": d } : {}) }));
  for (const x of [X, X + w]) for (const y of [y0, y1]) add(el("circle", { cx: x, cy: y, r: 7, fill: "#8a5a26", stroke: "#4c3010", "stroke-width": 2 }));
  if (!document.body.classList.contains("ohne-prof")) {
    if (tuch) { const [tx, ty, q, s = .6] = tuch, k = s / .6, tb = (q ? 56 : 112) * k, th = (q ? 112 : 56) * k; add(kasten(tx - tb / 2, ty - th / 2, tb, th, { rx: 4, fill: "#d9534a", stroke: "#8f2d26", "stroke-width": 2 })); for (let i = 1; i < 6; i += 2) add(q ? kasten(tx - tb / 2 + 2, ty - th / 2 + i * th / 7, tb - 4, th / 7, { fill: "#fff" }) : kasten(tx - tb / 2 + i * tb / 7, ty - th / 2 + 2, tb / 7, th - 4, { fill: "#fff" })); }
    if (prof) { const [px, py, haltung, s = .6, dreh = 0] = prof, g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${px} ${py}) rotate(${dreh}) scale(${s})` })); g.innerHTML = profBild(haltung); socken(g); if (ente) g.querySelector(".ente")?.setAttribute("opacity", 1); }
  }
  if (krabbe) { const g = add(el("g", { transform: `translate(${krabbe[0]} ${krabbe[1]})`, stroke: "#7d1f12", "stroke-width": 2.5, "stroke-linecap": "round" })); g.innerHTML = `<path d="M-10 6l-9 8M-4 9l-5 9M10 6l9 8M4 9l5 9M-13-4l-9-8M13-4l9-8" fill="none"/><circle cx="-24" cy="-14" r="6" fill="#e2563c"/><circle cx="24" cy="-14" r="6" fill="#e2563c"/><ellipse rx="16" ry="11" fill="#e2563c"/><path d="M-5-10v-7M5-10v-7" fill="none"/><circle cx="-5" cy="-18" r="2.5" fill="#fff"/><circle cx="5" cy="-18" r="2.5" fill="#fff"/>`; }
  if (flut) wasser(flut, .82);
  if (lang) mass(add, [X, unten ? y1 + abst : y0 - abst], [X + w, unten ? y1 + abst : y0 - abst], lang, unten ? {} : { ueber: 28 });
  if (breitT) mass(add, [X + w + 22, y0], [X + w + 22, y1], breitT, { rechts: true }); if (links) mass(add, [X - 22, y0], [X - 22, y1], links);
  if (innen) add(gr(schrift([X + w * inX, My], innen, farbig(innen, FF)), istFrage(innen) ? 50 : 38));
  return add;
}
const LIEGT = ["steht", { gesicht: "freundlich", arm: [28, 34], arm2: [-28, -34] }], QUER = { x: 280, y: 263 };
const FILM = { L: 8, B: 4, prof: [QUER.x, QUER.y, LIEGT], tuch: [QUER.x, 215, true] };
/* Denkblase: zwei Plätze aus demselben Seil. Wo ist mehr Platz? */
const NB_M = "\u00a0m", SEIL_BLASE = { x: 112, y: -226, b: 580, h: 250, kopf: [324, 168] }, SEIL_ENDE = { ...SEIL_BLASE, kopf: [268, 168] };
const mehrPlatz = g => {
  for (const [x, y, b, h] of [[186, -122, 136, 68], [440, -100, 187, 17]]) { g.append(kasten(x, y, b, h, { fill: "#d3e2c4", stroke: "#6b4a1c", "stroke-width": 9 }), kasten(x, y, b, h, { fill: "none", stroke: "#e0b45a", "stroke-width": 5, "stroke-dasharray": "9 5" })); denkText(g, x + b / 2, -154, "24" + NB_M, 44, "#6b4a1c"); }
  denkText(g, 384, -88, "?", 100, DENKFRAGE); };
const laengerIstMehr = g => denkText(g, 402, -96, "11" + NB_M + " > 8" + NB_M, 80, "#b84a00"); // sein Denkfehler: schaut nur auf die Länge
async function szeneSeil(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; };
  blase.hidden = true; ziel.innerHTML = '<svg role="img" aria-label="Ein Strand von oben. Professor Daumen liegt auf seinem Handtuch in einem Rechteck aus Seil, 8 Meter lang und 4 Meter breit. In seiner Denkblase sind zwei Rechtecke, beide aus 24 Meter Seil, dazwischen ein Fragezeichen: Wo ist mehr Platz? Dann denkt er: 11 Meter sind mehr als 8 Meter. Er zieht das Seil auf 11 Meter Länge. Jetzt ist es nur noch 1 Meter breit. Kopf und Füße liegen draußen, und eine Krabbe sitzt an seinen Füßen. In der Denkblase steht wieder die Frage."></svg>';
  const svg = ziel.firstChild, letzt = "„Kopf und Füße liegen jetzt draußen.“", schmal = { L: 11, B: 1, lang: "11 m", abst: 48, breitT: "1 m", tuch: FILM.tuch }, K = [QUER.x + 44, 286], ende = { ...schmal, prof: [QUER.x, QUER.y, ["steht", { gesicht: "erschrocken", arm: [28, 34], arm2: [-28, -34] }]], krabbe: K };
  const bild = o => { strand(svg, o); denkRaum(svg, 234, SAND); }, frage = () => denkBlase(svg, SEIL_ENDE, mehrPlatz);
  if (ruhig) { bild(ende); frage(); sag(letzt); return fertig(); }
  bild({ ...FILM, lang: "8 m", breitT: "4 m" }); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, SEIL_BLASE, mehrPlatz, laengerIstMehr); if (alt()) return;
  sag("„Ich will mehr Platz. Also ziehe ich ihn länger.“");
  await zeitSpanne(700, alt, u => bild({ ...FILM, prof: [QUER.x + 230 * u, QUER.y, ["steht", { schritt: u * 3 * Math.PI, gesicht: "freundlich" }], .6] })); if (alt()) return;
  await zeitSpanne(1500, alt, u => { const v = weich(u, 0, 1), L = 8 + 3 * v; bild({ L, B: 12 - L, tuch: FILM.tuch, prof: [80 + L * 50 + 30, QUER.y, ["steht", { schritt: -u * 6 * Math.PI, gesicht: "stolz", arm: [78, 88], arm2: [58, 84] }]] }); }); if (alt()) return;
  bild({ ...schmal, breitT: "", prof: [660, QUER.y, "stolz"] }); sag("„11 m! So lang ist hier kein anderer Platz.“"); await warte(900); if (alt()) return;
  await zeitSpanne(900, alt, u => bild({ ...schmal, prof: [660 - 380 * u, QUER.y, ["steht", { schritt: u * 6 * Math.PI, gesicht: "freundlich" }]] })); if (alt()) return;
  const liegt = { ...schmal, prof: [QUER.x, QUER.y, LIEGT] }; await zeitSpanne(1100, alt, u => bild({ ...liegt, krabbe: [90 + (K[0] - 90) * u, 360 - 74 * u + 4 * Math.sin(u * 30)] })); if (alt()) return;
  bild(ende); sag(letzt); await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}

/* ---------- 1 Das Seil ---------- */
{ const svg = $("b-seil-1"), LOS = "Rechne Länge mal Breite.", P1 = { L: 8, B: 4, prof: [170, 263, LIEGT], tuch: [170, 215, true] }, P2 = { ...P1, L: 11, B: 1 };
beimZeigen["seil-1"] = einmal(filmBuehne($("seil-1"), szeneSeil));
folge($("a-seil-1"), [
  { frage: "Erst war der Platz 8 m lang und 4 m breit. Wie groß war er?", einheit: "m²", wert: 32, ok: "8 · 4 = 32 m².", fehler: [{ wert: 24, text: "24 m ist das Seil, also der Rand. Gesucht ist die Fläche: Länge mal Breite." }, { wert: 12, text: "Du hast zusammengezählt. Fläche ist Länge mal Breite." }], sonst: LOS, hilfen: ["Fläche ist Länge mal Breite.", "8 · 4 = 32."] },
  { frage: "Jetzt ist er 11 m lang und 1 m breit. Wie groß ist er jetzt?", einheit: "m²", wert: 11, ok: "11 · 1 = 11 m². Das ist viel weniger als vorher. Der längste Platz ist also nicht der größte.", fehler: [{ wert: 24, text: "24 m ist das Seil, also der Rand. Gesucht ist die Fläche: Länge mal Breite." }, { wert: 12, text: "Du hast zusammengezählt. Fläche ist Länge mal Breite." }, { wert: 44, text: "Der Platz ist auch schmaler geworden: nur noch 1 m breit." }], sonst: LOS, hilfen: ["Fläche ist Länge mal Breite.", "11 · 1 = 11."] }],
  { zeig: i => i === 0 ? strand(svg, { ...P1, lang: "8 m", breitT: "4 m", innen: "?", inX: .65 }) : i === 1 ? strand(svg, { ...P2, lang: "11 m", abst: 48, breitT: "1 m", innen: "?", inX: .65 }) : spiel(svg, 3000, t => { const v = weich(t, 700, 1500), L = 8 + 3 * v; strand(svg, { L, B: 12 - L, gitter: true, vorher: [8, 4], lang: v === 1 ? "" : v ? "" : "8 m", innen: v === 1 ? "11 m²" : v ? "" : "32 m²" }); }) }); }
{ const svg = $("b-regler"), GR = x => { const M = 33, B = 12 - x, mitte = [150 + x * M / 2, 400 - B * M / 2], q = x < 3; return strand(svg, { L: x, B, M, X: 150, My: mitte[1], b: 720, hoehe: 482, lang: x + " m", unten: true, links: B + " m", tuch: [mitte[0], mitte[1], q, .4], prof: q ? [mitte[0], mitte[1] + 32, x < 3 ? ["steht", { gesicht: "verlegen", arm: [8, 4], arm2: [-8, -4] }] : LIEGT, .4] : [mitte[0] + 32, mitte[1], ["steht", { gesicht: B < 2 ? "erschrocken" : "freundlich", arm: [28, 34], arm2: [-28, -34] }], .4, -90] }); };
const r = regler($("r-regler"), { min: 1, max: 11, wert: 8, svg, zeile: x => [["Länge", "x =", x + " m"], ["Breite", "", 12 - x + " m"], ["Fläche", `${x} · ${12 - x} =`, x * (12 - x) + " m²"]], zeichne: GR });
folge($("a-regler"), [
  { frage: "Bei welcher Länge x ist die Fläche am größten?", einheit: "m", wert: 6, ok: "Bei x = 6 ist der Platz ein Quadrat. Auch ein Quadrat ist ein Rechteck.", fehler: [{ wert: 36, text: "36 ist die Fläche in m². Gesucht ist die Länge x, die oben am Regler steht." }, { wert: 11, text: "11 m ist die größte Länge. Gesucht ist die Länge, bei der die Fläche am größten ist. Schau auf die unterste Zahl." }, { wert: 8, text: "Zieh ein Stück nach links. Wird die Fläche dann noch größer?" }], sonst: "Zieh am Regler und schau nur auf die Zeile „Fläche“. Bei welchem x steht dort die größte Zahl?", hilfen: ["Zieh den Regler langsam und schau auf die Zeile „Fläche“.", "Bei x = 5 und bei x = 7 sind es 35 m². Dazwischen ist es noch mehr.", "Bei x = 6 sind es 36 m²."] },
  { frage: "Und wie groß ist die Fläche dann?", einheit: "m²", wert: 36, ok: "6 · 6 = 36 m². Merk dir: Das sind zwei verschiedene Zahlen. <strong>x = 6</strong> sagt, bei welcher Länge. <strong>36</strong> sagt, wie groß die Fläche dann ist.", fehler: [{ wert: 6, text: "6 m ist die Länge. Gesucht ist die Fläche." }, { wert: 12, text: "Länge mal Breite, nicht plus." }, { wert: 24, text: "24 m ist das Seil. Gesucht ist die Fläche." }], sonst: "Stell den Regler auf x = 6 und lies die Fläche ab.", hilfen: ["Stell den Regler auf x = 6.", "6 · 6 = 36."] }],
  { zeig: i => { if (i) { r.value = 6; r.oninput(); } } }); }

/* ---------- 2 Ein Term für die Fläche ---------- */
{ const svg = $("b-breite"), z = (x, t) => seilrecht(svg, { x, u: 12, t });
folge($("a-breite"), [
  { frage: "Der Platz ist 7 m lang. Wie breit ist er?", einheit: "m", wert: 5, ok: "Zweimal 7 m sind 14 m. Vom Seil bleiben 10 m für zwei Breiten, also 5 m für jede. Kürzer: Länge und Breite sind zusammen immer 12 m, das halbe Seil.", fehler: [{ wert: 17, text: "Das Seil liegt auch oben 7 m lang. Und es gibt zwei Breiten." }, { wert: 10, text: "10 m bleiben für beide Breiten zusammen. Gesucht ist eine." }, { wert: 8.5, text: "Das Seil liegt unten und oben, also zweimal 7 m." }], sonst: "Das Seil ist 24 m lang. Wie viel davon liegt unten und oben? Der Rest reicht für links und rechts.", hilfen: ["Unten 7 m und oben 7 m, zusammen 14 m.", "24 − 14 = 10 m bleiben für links und rechts.", "Jede Seite: 10 : 2 = 5 m."] },
  { frage: "Jetzt für jede Länge x: Wie breit ist der Platz?", term: "12-x", ok: "Länge und Breite sind zusammen 12 m. Also ist die Breite 12 − x.", fehler: [["24-x", "24 m ist das ganze Seil. Länge und Breite sind zusammen nur das halbe Seil."], ["24-2x", "Das sind beide Breiten zusammen. Gesucht ist eine."], ["x-12", "x − 12 ist falsch herum: Von 12 geht x weg."], ["5", "Das stimmt nur für x = 7. Schreib es mit x."], ["12+x", "Je länger der Platz, desto schmaler. Also minus."]], sonst: "Bei x = 7 war es 12 − 7 = 5. Was schreibst du, wenn die Länge x heißt?", hilfen: ["Bei x = 7 hast du 12 − 7 = 5.", "Statt 7 schreibst du x: 12 − x."] },
  { frage: "Stell A(x) auf: Länge mal Breite. Klammern dürfen stehen bleiben.", term: "12x-x²", klammern: true, ok: "A(x) = x · (12 − x) = 12x − x². Länge und Breite stehen jetzt beide mit x da. Das ging, weil das Seil immer 24 m lang bleibt. Im Schulbuch heißt so eine Bedingung <strong>Nebenbedingung</strong>.", fehler: [["11x", "Setz die Breite in eine Klammer: Die ganze Breite wird mit x malgenommen."], ["12", "Du hast Länge und Breite zusammengezählt. Fläche ist Länge mal Breite."], ["12-x²", "Auch die 12 wird mit x malgenommen."], ["12x-x", "x · x ist x²."], ["12x+x²", "x · (−x) ist −x²."]], sonst: "Länge ist x, Breite ist 12 − x. Nimm sie mal, die Breite in einer Klammer.", hilfen: ["Länge: x. Breite: (12 − x).", "A(x) = x · (12 − x)."] }],
  { zeig: i => i === 0 ? z(7, { unten: "7 m", oben: "7 m", links: "?" }) : i === 1 ? z(7, { unten: "x", oben: "x", links: "?" }) : i === 2 ? z(7, { unten: "x", links: "12 − x", innen: "?" }) : spiel(svg, 4600, t => z(6 + 1 * (1 - weich(t, 300, 500)) + 2.3 * Math.sin(weich(t, 800, 3600) * 2 * Math.PI), { unten: "x", links: "12 − x", innen: "A(x)" })) }); }

const SF = x => x * (12 - x);
/* Wertetabelle, xs und as sind Texte. boegen: 0 bis 1, die Bögen verbinden gleiche Werte. mitte: x-Wert in der Mitte hervorheben */
function tabelleBild(svg, xs, as, { boegen = 0, mitte = false } = {}) {
  const add = neuBild(svg, 270), L = 110, w = 118, xm = i => 10 + L + i * w + w / 2; if (mitte) add(kasten(xm(2) - w / 2, 12, w, 168, { fill: FD, "fill-opacity": .2 }));
  ["x", "A(x)"].forEach((n, j) => { const y = 12 + j * 84; add(kasten(10, y, L, 84, { fill: "var(--linie)", "fill-opacity": .6, stroke: TL, "stroke-width": 3 })); add(gr(schrift([10 + L / 2, y + 44], n, j ? "t-gross" : "t-klein"), 38));
    xs.forEach((x, i) => { add(kasten(10 + L + i * w, y, w, 84, { fill: "none", stroke: TL, "stroke-width": 3 })); const s = (j ? as : xs)[i]; if (s) add(gr(schrift([xm(i), y + 44], s, farbig(s, j ? FF : FD)), istFrage(s) ? 46 : 38)); }); });
  if (boegen) for (const [i, j, t] of [[0, 4, 70], [1, 3, 46]]) add(el("path", { d: `M${xm(i)} 186C${xm(i)} ${186 + t} ${xm(j)} ${186 + t} ${xm(j)} 186`, fill: "none", stroke: FF, "stroke-width": 4, opacity: boegen }));
}
{ const svg = $("b-tabelle"); folge($("a-tabelle"), [
  { frage: "Rechne A(2) aus: Setz in 12x − x² für x die 2 ein.", einheit: "m²", wert: 20, ok: "12 · 2 − 2 · 2 = 24 − 4 = 20.", fehler: [{ wert: 28, text: "Vor x² steht ein Minus. 2 · 2 = 4 geht weg." }, { wert: 24, text: "Du hast x² vergessen. 2 · 2 geht noch weg." }, { wert: 22, text: "x² heißt 2 · 2 = 4. Das geht von 24 weg." }], sonst: "Rechne zuerst 12 · 2 und 2 · 2.", hilfen: ["12 · 2 = 24 und 2 · 2 = 4.", "24 − 4 = 20."] },
  { frage: "Bei x = 2 sind es 20 m². Bei welcher anderen Länge x sind es auch 20 m²?", einheit: "m", wert: 10, ok: "10 · 2 ist dasselbe wie 2 · 10. Es ist dasselbe Rechteck, nur gedreht.", fehler: [{ wert: 2, text: "Das ist die Länge, die du schon hast. Gesucht ist die andere." }, { wert: 20, text: "20 ist die Fläche. Gesucht ist die Länge x." }], sonst: "Bei x = 2 ist der Platz 2 m lang und 10 m breit. Dreh das Rechteck.", hilfen: ["Bei x = 2 ist der Platz 2 m lang und 10 m breit.", "Dreh ihn: 10 m lang und 2 m breit. Das sind auch 20 m²."] },
  { frage: "Welche Zahl liegt genau in der Mitte zwischen 2 und 10?", einheit: "", wert: 6, ok: "(2 + 10) : 2 = 6. Links und rechts davon stehen dieselben Werte. In der Mitte ist die Fläche am größten.", fehler: [{ wert: 5, text: "5 ist die Mitte zwischen 0 und 10. Hier fängst du bei 2 an." }, { wert: 4, text: "4 ist der Abstand bis zur Mitte. Geh von 2 aus 4 weiter." }, { wert: 8, text: "8 ist der Abstand von 2 bis 10. Gesucht ist die Zahl in der Mitte." }, { wert: 12, text: "Teile die Summe noch durch 2." }], sonst: "Zähl die beiden Zahlen zusammen und teile durch 2.", hilfen: ["2 + 10 = 12.", "12 : 2 = 6."] }],
  { zeig: i => i === 0 ? tabelleBild(svg, ["2", "4", "6", "8"], ["?", "32", "36", "32"]) : i === 1 ? tabelleBild(svg, ["2", "4", "6", "8", "?"], ["20", "32", "36", "32", "20"]) : i === 2 ? tabelleBild(svg, ["2", "4", "6", "8", "10"], ["20", "32", "36", "32", "20"]) : spiel(svg, 1700, t => tabelleBild(svg, ["2", "4", "6", "8", "10"], ["20", "32", "36", "32", "20"], { boegen: Math.max(weich(t, 200, 700), .001), mitte: t > 1000 })) }); }

/* ---------- 3 Der Graph ---------- */
function seilGraph(svg, x, besucht, { bis = 0, S = "" } = {}) {
  const add = neuBild(svg, 640), E = 14, B = 186, X = 190, h = (12 - x) * E, w = x * E;
  add(kasten(X, B - h, w, h, { fill: FF, "fill-opacity": .16 })); for (const y of [B, B - h]) add(linie([X, y], [X + w, y], { stroke: FD, "stroke-width": 5 })); for (const q of [X, X + w]) add(linie([q, B - h], [q, B], { stroke: FW, "stroke-width": 5 }));
  if (h) mass(add, [X - 18, B - h], [X - 18, B], `${12 - x} m`, { f: FW }); if (w) mass(add, [X, B + 16], [X + w, B + 16], `${x} m`, { f: FD }); add(gr(schrift([440, 74], `${x} · ${12 - x} =`, "", "start"), 34)); add(gr(schrift([440, 120], `${SF(x)} m²`, "t-gross", "start"), 40));
  const { P } = achsen(svg, { x1: 12, y1: 40, dy: 10, lx: 2, h: 400, oben: 240, add });
  if (bis) kurve(add, P, SF, 0, 12 * bis); for (const b of besucht) if (b !== x) punkt(add, P(b, SF(b)), 8);
  const q = P(x, SF(x)); strichel(add, P(x, 0), q, FD); strichel(add, P(0, SF(x)), q, FF); punkt(add, q, 14); if (S) add(gr(schrift([q[0], q[1] - 32], S), 34));
}
{ const svg = $("b-graph"), besucht = new Set([1]); let kv = 0, S = ""; const r = regler($("r-graph"), { max: 12, wert: 1, svg, zeile: x => [["Fläche", `A(${x}) =`, SF(x) + " m²"]], zeichne: x => { besucht.add(x); seilGraph(svg, x, besucht, { bis: kv, S: x === 6 ? S : "" }); } });
folge($("a-graph"), [
  { frage: "Zieh den Regler von links nach rechts. Was macht der Punkt?", antworten: [["Er steigt immer weiter.", false, "Zieh bis ganz nach rechts, bis x = 12. Wo liegt der Punkt dann?"], ["Er fällt immer weiter.", false, "Fang bei x = 0 an. Dort ist die Fläche 0. Zieh dann nach rechts."], ["Er steigt, dann fällt er.", true, "Alle Punkte zusammen ergeben eine Parabel, die nach unten offen ist. Das liegt am Minus vor x² in A(x) = 12x − x²."]] },
  { frage: "Der höchste Punkt heißt Scheitel. Er liegt hier bei S(6|36). Was sagt die 6?", antworten: [["das x für die größte Fläche", true, "Die erste Zahl gehört zu x."], ["die größte Fläche in m²", false, "Die Fläche liest du nach oben ab. Die erste Zahl im Punkt gehört zu x, nach rechts."], ["die größte Länge, die geht", false, "Länger als 6 m geht auch, bis fast 12 m. Bei x = 6 ist aber die Fläche am größten."]] },
  { frage: "Und was sagt die 36 in S(6|36)?", antworten: [["die größte Fläche", true, "36 m² ist die größte Fläche. Mehr geht mit diesem Seil nicht. Kurz: A<sub>max</sub> = 36 m² bei x = 6."], ["die Länge, bei der die Fläche am größten ist", false, "Die Länge ist x, also die erste Zahl im Punkt."], ["die Länge vom Seil", false, "Das Seil ist 24 m lang."]] }],
  { zeig: i => { if (i === 1) { kv = 1; S = "S(6|36)"; r.value = 6; r.oninput(); spiel(svg, 2400, t => seilGraph(svg, 6, besucht, { bis: Math.max(weich(t, 200, 1800), .001), S: t > 1900 ? S : "" })); } } }); }
{ const svg = $("b-richtung"), z = () => { const add = neuBild(svg, 340); [[190, -1, "höchster Punkt", "−x² + 12x"], [540, 1, "tiefster Punkt", "x² − 12x + 40"]].forEach(([M, v, t, f]) => { const S = v < 0 ? 92 : 210, y = q => S - v * q * q / 95; add(el("path", { d: "M" + Array.from({ length: 41 }, (_, i) => { const q = -118 + 236 * i / 40; return `${M + q} ${y(q).toFixed(1)}`; }).join("L"), fill: "none", stroke: FF, "stroke-width": 6, "stroke-linecap": "round" })); punkt(add, [M, S], 13, FD); add(gr(schrift([M, v < 0 ? S - 40 : S + 40], t, "t-klein"), 32)); add(gr(schrift([M, 306], f), 34)); }); add(linie([365, 40], [365, 320], { stroke: "var(--linie)", "stroke-width": 3 })); }; z();
paare($("p-richtung"), $("a-richtung"), [
  ["−x² + 8x", true, "Vor x² steht ein Minus. Die Parabel ist nach unten offen, der Scheitel ist der höchste Punkt.", "Schau auf das Zeichen vor x². Welche der beiden Parabeln im Bild passt?"],
  ["2x² − 8x + 30", false, "Vor x² steht die 2, ein Plus. Die Parabel ist nach oben offen, der Scheitel ist der tiefste Punkt. Das Minus vor 8x ändert daran nichts.", "Das Minus steht vor 8x. Es zählt nur das Zeichen vor x²."],
  ["20 + 6x − x²", true, "x² steht hier hinten, mit einem Minus davor. Also nach unten offen.", "Such zuerst x². Welches Zeichen steht direkt davor?"],
  ["x² − 10x + 60", false, "Vor x² steht kein Minus. Die Parabel ist nach oben offen.", "Vor x² steht nichts, das heißt plus. Welche Parabel passt?"]], ["Maximum", "Minimum"]); }

/* ---------- 4 Scheitelform lesen ---------- */
const VF = x => -((x - 6) ** 2) + 36;
{ const svg = $("b-form"), z = (stellen, { frage = "", u = 1, S = "" } = {}) => { const { add, P } = achsen(svg, { x1: 12, y1: 40, dy: 10, lx: 2, h: 430 }); add(linie(P(0, 36), P(12, 36), { stroke: TL, "stroke-width": 3, "stroke-dasharray": "10 8" })); add(gr(schrift([P(0, 36)[0] - 12, P(0, 36)[1] + 14], "36", "t-gross", "end"), 28)); kurve(add, P, VF, 0, 12);
    for (const x of stellen) { const p = P(x, 36), q = P(x, 36 - (36 - VF(x)) * u); if (x !== 6) add(linie(p, q, { stroke: FW, "stroke-width": 7, "stroke-linecap": "butt" })); punkt(add, P(x, VF(x)), 9); } if (frage) add(gr(schrift([P(8, 34)[0] + 16, P(8, 34)[1] + 2], frage, "t-z", "start"), 40)); if (S) { punkt(add, P(6, 36), 14); add(gr(schrift([P(6, 36)[0], P(6, 36)[1] + 40], S), 34)); } };
folge($("a-form"), [
  { frage: "Nimm x = 8. Rechne (8 − 6)² aus. So viel wird von 36 abgezogen.", einheit: "", wert: 4, ok: "(8 − 6)² = 2² = 4. Also A(8) = −4 + 36 = 32.", fehler: [{ wert: 2, text: "8 − 6 = 2 stimmt. Jetzt noch hoch 2." }, { wert: 32, text: "32 ist schon die Fläche. Gefragt ist, wie viel von 36 abgezogen wird." }, { wert: 28, text: "Zuerst die Klammer: 8 − 6. Dann hoch 2." }, { wert: -4, text: "Fast. (8 − 6)² ist plus. Das Minus davor sagt, dass du es abziehst." }], sonst: "Zuerst die Klammer: 8 − 6. Dann das Ergebnis mal sich selbst.", hilfen: ["8 − 6 = 2.", "2 · 2 = 4."] },
  { frage: "Bei welchem x wird nichts abgezogen?", einheit: "", wert: 6, ok: "6 − 6 = 0. Bei jedem anderen x wird etwas abgezogen, denn ein Quadrat ist nie kleiner als 0.", fehler: [{ wert: 0, text: "Setz x = 0 ein: (0 − 6)² = 36. Da wird viel abgezogen. Wann ist die Klammer selbst 0?" }, { wert: -6, text: "Setz −6 ein: −6 − 6 = −12. Wann ist x − 6 gleich 0?" }, { wert: 36, text: "36 steht hinten. Wann ist die Klammer x − 6 gleich 0?" }], sonst: "Es wird nichts abgezogen, wenn die Klammer 0 ist. Wann ist x − 6 = 0?", hilfen: ["Die Klammer x − 6 soll 0 sein.", "6 − 6 = 0, also x = 6."] },
  { frage: "Wie groß ist die Fläche dann?", einheit: "m²", wert: 36, ok: "A(6) = 0 + 36 = 36. Die Klammer ist 0, übrig bleibt die Zahl hinten: die größte Fläche.", fehler: [{ wert: 6, text: "6 ist das x. Gesucht ist die Fläche: Was bleibt, wenn nichts abgezogen wird?" }, { wert: 0, text: "0 wird abgezogen. Was bleibt dann von 36?" }], sonst: "Es wird nichts abgezogen. Was bleibt?", hilfen: ["A(6) = −0² + 36.", "Das sind 36 m²."] }],
  { zeig: i => i === 0 ? z([8], { frage: "?" }) : i === 1 ? z([2, 4, 8, 10]) : i === 2 ? z([2, 4, 6, 8, 10]) : spiel(svg, 2600, t => z([0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12], { u: weich(t, 200, 1600), S: t > 1800 ? "S(6|36)" : "" })) }); }
{ const svg = $("b-ablesen"); folge($("a-ablesen"), [
  { frage: "Für welches x ist die Fläche am größten?", einheit: "", minus: true, wert: 3, ok: "Die Klammer x − 3 ist 0 bei x = 3.", fehler: [{ wert: -3, text: "Setz −3 ein: −3 − 3 = −6. Die Klammer soll aber 0 werden." }, { wert: 50, text: "50 steht hinten. Das ist die Fläche, nicht x." }, { wert: -2, text: "Die −2 sagt nur, dass die Parabel nach unten offen und schmaler ist. Schau in die Klammer." }], sonst: "Wann ist die Klammer x − 3 gleich 0?", hilfen: ["Die Klammer x − 3 soll 0 sein.", "Also x = 3."] },
  { frage: "Wie groß ist die größte Fläche?", einheit: "cm²", wert: 50, ok: "Bei x = 3 wird nichts abgezogen. Es bleiben 50 cm².", fehler: [{ wert: 3, text: "3 ist das x. Die Fläche steht hinten." }, { wert: 100, text: "Die −2 gehört nur zur Klammer. Bei x = 3 ist die Klammer 0, und −2 · 0 = 0." }, { wert: 48, text: "Bei x = 3 ist die Klammer 0, und −2 · 0 = 0. Es wird nichts abgezogen." }], sonst: "Setz x = 3 ein: −2 · 0² + 50.", hilfen: ["−2 · (3 − 3)² + 50 = −2 · 0 + 50.", "Das sind 50."] },
  { frage: "Eine andere Parabel: y = (x + 4)² + 7. Vor der Klammer steht kein Minus, sie ist nach oben offen. Für welches x ist y am kleinsten?", einheit: "", minus: true, wert: -4, ok: "−4 + 4 = 0. Bei Plus in der Klammer ist x also negativ.", fehler: [{ wert: 4, text: "Setz 4 ein: 4 + 4 = 8. Die Klammer soll aber 0 werden." }, { wert: 7, text: "7 steht hinten. Das ist der kleinste Wert von y, nicht x." }, { wert: 0, text: "Setz 0 ein: 0 + 4 = 4. Die Klammer soll 0 werden." }], sonst: "Wann ist die Klammer x + 4 gleich 0?", hilfen: ["Die Klammer x + 4 soll 0 sein.", "−4 + 4 = 0, also x = −4. Das Minus tippst du mit der Taste über dem Feld."] },
  { frage: "Wie groß ist dieser kleinste Wert von y?", einheit: "", minus: true, wert: 7, ok: "Bei x = −4 kommt nichts dazu. Es bleibt 7. Kleiner wird y nie.", fehler: [{ wert: -4, text: "−4 ist das x. Der Wert von y steht hinten." }, { wert: 23, text: "Setz x = −4 ein, nicht 0: Die Klammer ist dann 0." }], sonst: "Setz x = −4 ein: 0² + 7.", hilfen: ["(−4 + 4)² + 7 = 0 + 7.", "Das ist 7."] }],
  { zeig: i => i === 0 ? gipfel(svg, { xt: "x = ?" }) : i === 1 ? gipfel(svg, { xt: "x = 3", wt: "?" }) : i === 2 ? gipfel(svg, { auf: true, xt: "x = ?" }) : i === 3 ? gipfel(svg, { auf: true, xt: "x = −4", wt: "?" }) : spiel(svg, 1700, t => gipfel(svg, { auf: true, xt: "x = −4", wt: "7", s: weich(t, 200, 1300) })) }); }

/* ---------- 5 Scheitel ausrechnen ---------- */
const heft = s => heftSchritte(s).replace(/<b>(.*?)<\/b>/g, (_, z) => `<b>${z.replace(/ /g, FEST)}</b>`);
seilrecht($("b-heft-1"), { x: 7, u: 12, t: { unten: "x", links: "12 − x", innen: "A(x)" } });
$("heft-a").innerHTML = heft([
  ["Schreib x² nach vorn. Das Minus davor wandert mit.", "A(x) = −x² + 12x"],
  ["Klammere das Minus aus. Dabei ändern sich in der Klammer <strong>alle</strong> Vorzeichen: Aus +12x wird −12x.", "= −(x² − 12x)"],
  ["Aus x² − 12x soll ein Quadrat werden. Welche Zahlen fehlen?", "x² − 12x + ? = (x − ?)²"],
  ["In einem solchen Quadrat steht vor dem x das Doppelte der Zahl in der Klammer, hinten steht sie hoch 2. Also rückwärts: Nimm die 12 ohne Vorzeichen. Die Hälfte ist 6, und 6² = 36.", "x² − 12x + 36 = (x − 6)²"],
  ["Schreib in der Klammer + 36 und gleich wieder − 36 dazu. Dann bleibt der Wert gleich.", "= −(x² − 12x + 36 − 36)"],
  ["Die ersten drei Teile sind ein Quadrat: (x − 6)². Das Übrige bleibt stehen. Die eckigen Klammern sind nur zur Übersicht.", "= −[(x − 6)² − 36]"],
  ["Löse die eckige Klammer auf. Das Minus gilt für beide Teile: −(−36) ist +36.", "= −(x − 6)² + 36"],
  ["Lies ab: Die Klammer x − 6 ist 0 bei x = 6. Übrig bleibt die 36.", "A<sub>max</sub> = 36 m² bei x = 6"]]);
/* Nach der Rechnung: Das Rechteck wächst auf die beste Form. r: Maße wie bei rechteck, x: bestes x */
const zumBesten = (svg, r, x, E) => spiel(svg, 2300, t => { const u = weich(t, 300, 1500); rechteck(svg, { ...r, x: Math.max(x * u, .01), xm: x, t: u === 1 ? { lang: `${r.a + (r.p || 1) * x} cm`, hoch: `${r.b - x} cm`, innen: E } : { lang: " ", innen: "" } }); });
{ const svg = $("b-selbst-1"), Z = "A(x) = −x² + 10x + 39", z = (...l) => leiter(svg, [Z, ...l], { hoch: 4 });
folge($("a-selbst-1"), [
  { frage: "Klammere das Minus aus. Die 39 bleibt draußen. Was steht in der Klammer?", term: "x²-10x", klammern: true, ok: "Aus +10x wird −10x.", fehler: [["x²+10x", "Das Minus gehört zu beiden Teilen. Prüf es: −(x² + 10x) wäre −x² − 10x."], ["-x²+10x", "Das Minus steht schon vor der Klammer. In der Klammer drehen sich beide Vorzeichen um."], ["-x²-10x", "In der Klammer drehen sich beide Vorzeichen um. Aus −x² wird x²."], ["-x²+10x+39", "Das ist der ganze Term. Gefragt ist nur, was in der Klammer steht."], ["x²-10x-39", "Die Vorzeichen stimmen. Hier bleibt die 39 aber draußen."], ["10x", "In die Klammer kommt auch x²."]], sonst: "In der Klammer stehen x² und 10x, beide mit umgedrehtem Vorzeichen.", hilfen: ["Beide Vorzeichen drehen sich um: Aus −x² wird x², aus +10x wird −10x.", "x² − 10x."] },
  { frage: "Welche Zahl ergänzt du in der Klammer?", einheit: "", wert: 25, ok: "Die Hälfte von 10 ist 5, und 5² = 25.", fehler: [{ wert: 5, text: "5 ist die Hälfte von 10. Jetzt noch hoch 2." }, { wert: 100, text: "Zuerst 10 halbieren, dann hoch 2." }, { wert: 10, text: "5² heißt 5 · 5, nicht 5 + 5." }, { wert: 50, text: "Zuerst 10 halbieren, dann hoch 2." }, { wert: 20, text: "Nimm die Hälfte von 10, nicht das Doppelte." }], sonst: "Nimm die Zahl vor dem x ohne Vorzeichen, halbier sie und rechne hoch 2.", hilfen: ["Die Hälfte von 10 ist 5.", "5 · 5 = 25."] },
  { frage: "Die ersten drei Teile sind ein Quadrat: (x − 5)². Für welches x ist die Fläche am größten?", einheit: "", minus: true, wert: 5, ok: "Bei x = 5 ist die Klammer 0.", fehler: [{ wert: -5, text: "Setz −5 ein: −5 − 5 = −10. Die Klammer soll 0 werden." }, { wert: 25, text: "25 ist die ergänzte Zahl. Wann ist x − 5 gleich 0?" }, { wert: 39, text: "39 steht hinten. Wann ist x − 5 gleich 0?" }], sonst: "Wann ist x − 5 gleich 0?", hilfen: ["x − 5 soll 0 sein.", "Also x = 5."] },
  { frage: "Löse die eckige Klammer auf. Wie groß ist die größte Fläche?", einheit: "cm²", wert: 64, ok: "−(−25) = +25, und 25 + 39 = 64. Mit x = 5 ist das Rechteck 3 + 5 = 8 cm lang und 13 − 5 = 8 cm hoch. Probe: 8 · 8 = 64.", fehler: [{ wert: 14, text: "Du hast 39 − 25 gerechnet. Vor der eckigen Klammer steht ein Minus: −(−25) ist +25." }, { wert: 5, text: "5 ist das x. Gesucht ist die Fläche." }, { wert: 25, text: "Die 39 kommt noch dazu." }, { wert: 39, text: "Aus der eckigen Klammer kommt noch etwas dazu." }, { wert: -14, text: "Aus −(−25) wird +25." }], sonst: "Rechne −(−25) und zähl 39 dazu.", hilfen: ["−(−25) ist +25.", "25 + 39 = 64."] }],
  { ende: false, zeig: i => i === 0 ? z("= −({?}) + 39") : i === 1 ? z("= −(x² − 10x) + 39", "= −(x² − 10x + {?} − {?}) + 39") : i === 2 ? z("= −(x² − 10x) + 39", "= −(x² − 10x + 25 − 25) + 39", "= −[(x − 5)² − 25] + 39") : i === 3 ? z("= −(x² − 10x) + 39", "= −[(x − 5)² − 25] + 39", "= −(x − 5)² + {?}") : zumBesten(svg, { a: 3, b: 13 }, 5, "64 cm²") }); }
rechteck($("b-heft-2"), { a: 2, b: 7, x: 2, p: 2, xm: 2, t: { a: "2", dx: "2x", b: "7", wx: "x", hoch: "7 − x", innen: "A(x)" } });
$("heft-b").innerHTML = heft([
  ["Schreib A(x) auf, x² nach vorn: (2 + 2x) · (7 − x) ohne Klammern.", "A(x) = −2x² + 12x + 14"],
  ["Klammere −2 aus, nur bei den beiden Teilen mit x. Teile dafür beide durch −2. Aus 12x wird −6x.", "= −2 · (x² − 6x) + 14"],
  ["Nimm die 6 ohne Vorzeichen: Die Hälfte ist 3, und 3² = 9. Schreib + 9 und gleich wieder − 9 dazu.", "= −2 · (x² − 6x + 9 − 9) + 14"],
  ["Die ersten drei Teile sind ein Quadrat: (x − 3)².", "= −2 · [(x − 3)² − 9] + 14"],
  ["Löse die eckige Klammer auf. Die −2 gilt auch für die −9: −2 · (−9) = +18.", "= −2 · (x − 3)² + 18 + 14"],
  ["Zähl hinten zusammen.", "= −2 · (x − 3)² + 32"],
  ["Lies ab: Die Klammer x − 3 ist 0 bei x = 3. Probe mit den Seiten: 2 + 6 = 8 und 7 − 3 = 4, und 8 · 4 = 32.", "A<sub>max</sub> = 32 cm² bei x = 3"]]);
{ const svg = $("b-selbst-2"), Z = "A(x) = −2x² + 16x + 18", z = (...l) => leiter(svg, [Z, ...l], { hoch: 4 });
folge($("a-selbst-2"), [
  { frage: "Klammere −2 aus. Die 18 bleibt draußen. Was steht in der Klammer?", term: "x²-8x", klammern: true, ok: "16x geteilt durch −2 ist −8x.", fehler: [["x²+8x", "−2 · 8x wäre −16x. In der Klammer dreht sich das Vorzeichen um."], ["x²-16x", "Teile auch 16x durch 2."], ["x²+16x", "Teile auch 16x durch −2."], ["-x²+8x", "Das Minus steht schon vor der Klammer. In der Klammer drehen sich beide Vorzeichen um."], ["x²-14x", "Teile 16x durch −2, zieh nicht 2 ab."], ["-2x²+16x+18", "Das ist der ganze Term. Gefragt ist nur, was in der Klammer steht."], ["x²-8x-9", "Rechnen kann man so auch. Hier bleibt die 18 aber draußen."]], sonst: "Teile beide Teile durch −2: −2x² und 16x.", hilfen: ["−2x² geteilt durch −2 ist x².", "16x geteilt durch −2 ist −8x. Also x² − 8x."] },
  { frage: "Welche Zahl ergänzt du in der Klammer?", einheit: "", wert: 16, ok: "Die Hälfte von 8 ist 4, und 4² = 16.", fehler: [{ wert: 4, text: "4 ist die Hälfte von 8. Jetzt noch hoch 2." }, { wert: 64, text: "Zuerst 8 halbieren, dann hoch 2." }, { wert: 8, text: "4² heißt 4 · 4, nicht 4 + 4." }, { wert: 32, text: "Zuerst 8 halbieren, dann hoch 2." }], sonst: "Nimm die Zahl vor dem x in der Klammer ohne Vorzeichen, halbier sie und rechne hoch 2.", hilfen: ["Die Hälfte von 8 ist 4.", "4 · 4 = 16."] },
  { frage: "Für welches x ist die Fläche am größten?", einheit: "", minus: true, wert: 4, ok: "Bei x = 4 ist die Klammer x − 4 gleich 0.", fehler: [{ wert: -4, text: "Setz −4 ein: −4 − 4 = −8. Die Klammer soll 0 werden." }, { wert: 16, text: "16 ist die ergänzte Zahl. Wann ist x − 4 gleich 0?" }], sonst: "Wann ist x − 4 gleich 0?", hilfen: ["x − 4 soll 0 sein.", "Also x = 4."] },
  { frage: "Löse die eckige Klammer auf. Wie groß ist die größte Fläche?", einheit: "cm²", wert: 50, ok: "−2 · (−16) = +32, und 32 + 18 = 50. Mit x = 4 ist das Rechteck 2 + 8 = 10 cm lang und 9 − 4 = 5 cm hoch. Probe: 10 · 5 = 50.", fehler: [{ wert: 34, text: "Du hast 16 + 18 gerechnet. Vor der eckigen Klammer steht aber −2: −2 · (−16) = 32." }, { wert: 2, text: "Du hast 18 − 16 gerechnet. Vor der eckigen Klammer steht −2: −2 · (−16) = +32." }, { wert: -14, text: "−2 · (−16) ist +32. Minus mal minus ist plus." }, { wert: 4, text: "4 ist das x. Gesucht ist die Fläche." }, { wert: 32, text: "Die 18 kommt noch dazu." }], sonst: "Rechne −2 · (−16) und zähl 18 dazu.", hilfen: ["−2 · (−16) = +32.", "32 + 18 = 50."] }],
  { ende: false, zeig: i => i === 0 ? z("= −2 · ({?}) + 18") : i === 1 ? z("= −2 · (x² − 8x) + 18", "= −2 · (x² − 8x + {?} − {?}) + 18") : i === 2 ? z("= −2 · (x² − 8x) + 18", "= −2 · (x² − 8x + 16 − 16) + 18", "= −2 · [(x − 4)² − 16] + 18") : i === 3 ? z("= −2 · (x² − 8x) + 18", "= −2 · [(x − 4)² − 16] + 18", "= −2 · (x − 4)² + {?}") : zumBesten(svg, { a: 2, b: 9, p: 2 }, 4, "50 cm²") }); }
{ const svg = $("b-nullstellen"), f = x => (2 + 2 * x) * (9 - x), z = ({ r = "", l = "", m = "", w = "", u = 0 }) => { const { add, P } = achsen(svg, { x0: -2, x1: 11, y0: -6, y1: 62, h: 410, u: 40, zahlen: false }); kurve(add, P, f, -1, 9);
    if (u) for (const [a, v] of [[-1, 1], [9, -1]]) add(linie(P(a, 0), P(a + v * 5 * u, 0), { stroke: FD, "stroke-width": 9, "stroke-linecap": "butt" })); if (m) { strichel(add, P(4, 0), P(4, 50), TL); add(gr(schrift([P(4, 0)[0], P(4, 0)[1] + 32], m, farbig(m, FD)), 36)); } if (w) { punkt(add, P(4, 50), 13); add(gr(schrift([P(4, 50)[0], P(4, 50)[1] - 34], w, farbig(w, FF)), 36)); }
    for (const [x, t, d] of [[9, r, 8], [-1, l, -14]]) if (t) { punkt(add, P(x, 0), 11, FD); add(gr(schrift([P(x, 0)[0] + d, P(x, 0)[1] + 32], t, farbig(t, FD)), 36)); } };
folge($("a-nullstellen"), [
  { frage: "Für welches x ist die zweite Klammer 9 − x gleich 0?", einheit: "", wert: 9, ok: "9 − 9 = 0. Das ist die rechte Stelle, an der die Parabel die x-Achse schneidet.", fehler: [{ wert: -9, text: "9 − (−9) = 18. Es soll 0 herauskommen." }, { wert: 0, text: "9 − 0 = 9. Es soll 0 herauskommen." }], sonst: "Was musst du von 9 wegnehmen, damit 0 bleibt?", hilfen: ["9 − x = 0.", "9 − 9 = 0, also x = 9."] },
  { frage: "Für welches x ist die erste Klammer 2 + 2x gleich 0?", einheit: "", minus: true, wert: -1, ok: "2 + 2 · (−1) = 0. Das ist die linke Stelle. Als Länge ist −1 nicht erlaubt, zum Rechnen brauchst du sie trotzdem.", fehler: [{ wert: 1, text: "2 + 2 · 1 = 4. Es soll 0 herauskommen." }, { wert: -2, text: "2 + 2 · (−2) = −2. Es soll 0 herauskommen." }, { wert: 0, text: "2 + 2 · 0 = 2. Es soll 0 herauskommen." }, { wert: 2, text: "2 + 2 · 2 = 6. Es soll 0 herauskommen." }], sonst: "2x muss −2 sein, damit mit der 2 zusammen 0 herauskommt.", hilfen: ["2 + 2x = 0, also 2x = −2.", "x = −1. Das Minus tippst du mit der Taste über dem Feld."] },
  { frage: "Welche Zahl liegt genau in der Mitte zwischen −1 und 9?", einheit: "", minus: true, wert: 4, ok: "(−1 + 9) : 2 = 8 : 2 = 4. Dort ist der Scheitel.", fehler: [{ wert: 5, text: "Du hast 1 + 9 gerechnet. Es ist −1 + 9 = 8." }, { wert: 8, text: "Teile die 8 noch durch 2." }, { wert: 4.5, text: "4,5 ist die Mitte zwischen 0 und 9. Du fängst aber bei −1 an." }, { wert: 10, text: "10 ist der Abstand. Gesucht ist die Zahl in der Mitte." }], sonst: "Zähl beide Zahlen zusammen und teile durch 2.", hilfen: ["−1 + 9 = 8.", "8 : 2 = 4."] },
  { frage: "Setz x = 4 in (2 + 2x) · (9 − x) ein. Wie groß ist die größte Fläche?", einheit: "cm²", wert: 50, ok: "10 · 5 = 50. Dasselbe wie mit der quadratischen Ergänzung.", fehler: [{ wert: 4, text: "4 ist das x. Setz es ein: (2 + 8) · (9 − 4)." }, { wert: 80, text: "Mal kommt vor plus: 2 + 2 · 4 = 10." }, { wert: 15, text: "Die beiden Klammern werden malgenommen." }, { wert: 30, text: "2x heißt 2 · 4 = 8. Also 2 + 8." }], sonst: "Rechne zuerst beide Klammern aus: 2 + 2 · 4 und 9 − 4.", hilfen: ["2 + 2 · 4 = 10 und 9 − 4 = 5.", "10 · 5 = 50."] }],
  { zeig: i => i === 0 ? z({ r: "?" }) : i === 1 ? z({ r: "9", l: "?" }) : i === 2 ? z({ r: "9", l: "−1", m: "?" }) : i === 3 ? z({ r: "9", l: "−1", m: "4", w: "?" }) : spiel(svg, 2400, t => { const u = weich(t, 200, 1500); z({ r: "9", l: "−1", u: Math.max(u, .001), m: u === 1 ? "4" : "", w: u === 1 ? "50" : "" }); }) }); }

/* ---------- 6 Antwort geben ---------- */
{ const svg = $("b-antwort"), R = { a: 2, b: 8, x: 3, xm: 3 }, z = t => rechteck(svg, { ...R, t });
folge($("a-antwort"), [
  { frage: "Welcher Antwortsatz stimmt?", antworten: [["Die größte Fläche ist 3 cm².", false, "3 ist das x. In der Scheitelform steht die Fläche hinten."], ["Bei x = 25 ist die Fläche am größten. Sie ist dann 3 cm² groß.", false, "Hier sind die beiden Zahlen vertauscht. x ist die Zahl, bei der die Klammer 0 wird."], ["Bei x = 3 ist die Fläche am größten. Sie ist dann 25 cm² groß.", true, "Beide Zahlen sind genannt und richtig zugeordnet: erst wo, dann wie groß."], ["x ist höchstens 3.", false, "x darf auch größer sein, zum Beispiel 5. Dann ist nur die Fläche kleiner."]] },
  { frage: "Oft sind auch die Seiten gefragt. Wie lang ist das Rechteck bei x = 3?", einheit: "cm", wert: 5, ok: "2 + 3 = 5 cm lang.", fehler: [{ wert: 3, text: "3 cm kommen dazu. Am Anfang sind es schon 2 cm." }, { wert: 25, text: "25 cm² ist die Fläche. Gesucht ist die Länge 2 + x." }], sonst: "Die Länge ist 2 + x.", hilfen: ["Die Länge ist 2 + x, und x ist 3.", "2 + 3 = 5."] },
  { frage: "Die Höhe ist 8 − 3 = 5 cm. Gibt es bei einem anderen x ein Rechteck mit 30 cm²?", antworten: [["Ja, wenn x groß genug ist.", false, "Wird x größer als 3, wird die Fläche wieder kleiner."], ["Nein, so viel geht nicht.", true, "25 cm² ist das Größte. 30 ist mehr, also gibt es so ein Rechteck nicht. Solche Fragen kommen oft in Prüfungen vor."], ["Das kann man nicht wissen.", false, "Doch: Du kennst die größte Fläche. Vergleich sie mit 30."]] }],
  { zeig: i => i === 0 ? z({ a: "2", dx: "x", wx: "x", b: "8" }) : i === 1 ? z({ a: "2", dx: "3", wx: "3", lang: "?" }) : i === 2 ? z({ lang: "5 cm", hoch: "5 cm" }) : z({ lang: "5 cm", hoch: "5 cm", innen: "25 cm²" }) }); }
{ const svg = $("b-bereich"), f = x => 100 - (x + 2) ** 2, z = (ganz, u = 1) => { const { add, P } = achsen(svg, { x0: -6, x1: 9, y1: 110, dy: 20, ly: 20, lx: 2, h: 430, links: -6 }), a = P(0, 0), b = P(8, 110); add(kasten(a[0], b[1], b[0] - a[0], a[1] - b[1], { fill: "var(--gut)", "fill-opacity": .13 })); add(gr(schrift([(a[0] + b[0]) / 2 + 30, b[1] + 24], "hier darf x sein"), 28));
    kurve(add, P, f, -6, 0, { "stroke-dasharray": "4 12" }); if (ganz) { if (u === 1) { punkt(add, P(-2, 100), 12, FW); strichel(add, P(-2, 0), P(-2, 100), FW); add(gr(schrift([P(-2, 0)[0] - 26, P(-2, 100)[1] + 26], "S", "t-z"), 36)); } } kurve(add, P, f, 0, 8); };
folge($("a-bereich"), [
  { frage: "Bei welchem x liegt der Scheitel der ganzen Parabel? Der gestrichelte Teil gehört dazu.", einheit: "", minus: true, wert: -2, ok: "Die Klammer x + 2 ist 0 bei x = −2.", fehler: [{ wert: 0, text: "Bei x = 0 beginnt nur der erlaubte Teil. Der Scheitel der ganzen Parabel liegt dort, wo die Klammer x + 2 gleich 0 ist." }, { wert: 2, text: "Setz 2 ein: 2 + 2 = 4. Die Klammer soll 0 werden." }, { wert: 100, text: "100 steht hinten. Gesucht ist das x, bei dem die Klammer 0 ist." }], sonst: "Wann ist x + 2 gleich 0?", hilfen: ["x + 2 soll 0 sein.", "−2 + 2 = 0, also x = −2."] },
  { frage: "x muss zwischen 0 und 8 liegen. Der Scheitel liegt bei x = −2. Was heißt das?", antworten: [["Die 100 cm² gibt es hier nicht.", true, "Der Scheitel liegt nicht im erlaubten Bereich. Schau am Graphen nur auf den erlaubten Teil: Er fällt nur. Je kleiner x ist, desto größer ist die Fläche. Sie bleibt immer unter den 96 cm² vom Anfang."], ["Die größte Fläche ist 100 cm².", false, "Die 100 gehört zu x = −2. Das wäre um −2 cm länger, also kürzer. So war die Aufgabe nicht gemeint."], ["Man muss x = 2 nehmen.", false, "Das Minus darfst du nicht einfach weglassen. Bei x = 2 sind es nur 14 · 6 = 84 cm²."]] }],
  { zeig: i => i === 0 ? z(false) : i === 1 ? spiel(svg, 1700, t => z(true, Math.max(weich(t, 200, 1200), .01))) : 0 }); }

/* ---------- 7 Typische Aufgaben ---------- */
/* Quadrat mit Seite n, darin das schräge Quadrat: auf jeder Seite x cm von der Ecke weg. t: { n, x, rest, drei, innen } */
function innenquadrat(svg, { n, x, t = {} }) {
  const E = 260 / n, X = 230, Y = 44, s = n * E, d = x * E, add = neuBild(svg, 366), Q = [[X + d, Y + s], [X + s, Y + s - d], [X + s - d, Y], [X, Y + d]], O = [[X + s, Y + s], [X + s, Y], [X, Y], [X, Y + s]];
  Q.forEach((q, i) => add(el("polygon", { points: punkte([q, O[i], Q[(i + 1) % 4]]), fill: FW, "fill-opacity": .16, stroke: FW, "stroke-width": 3, "stroke-linejoin": "round" })));
  add(el("polygon", { points: punkte(Q), fill: FF, "fill-opacity": .2, stroke: FF, "stroke-width": 5, "stroke-linejoin": "round" }));
  if (t.x) { mass(add, [X, Y + s + 16], [X + d, Y + s + 16], t.x, { f: FD }); mass(add, [X - 18, Y], [X - 18, Y + d], t.x, { f: FD }); } if (t.rest) mass(add, [X + d + 2, Y + s + 16], [X + s, Y + s + 16], t.rest); if (t.n) mass(add, [X + s + 20, Y], [X + s + 20, Y + s], t.n, { rechts: true });
  if (t.drei) add(gr(schrift([X + s - (s - d) / 3 + 4, Y + s - d / 3], t.drei, "t-z"), istFrage(t.drei) ? 40 : 32)); if (t.innen) add(gr(schrift([X + s / 2, Y + s / 2], t.innen, farbig(t.innen, FF)), istFrage(t.innen) ? 48 : 36));
}
{ const svg = $("b-minimum"), z = (x, t) => innenquadrat(svg, { n: 6, x, t });
folge($("a-minimum"), [
  { frage: "Nimm zuerst x = 2. Wie groß ist eines der vier Dreiecke?", einheit: "cm²", wert: 4, ok: "Die Seiten am rechten Winkel sind 2 cm und 4 cm: ½ · 2 · 4 = 4.", fehler: [{ wert: 8, text: "Das ist das Rechteck 2 mal 4. Ein Dreieck ist die Hälfte davon." }, { wert: 6, text: "Rechne ½ · 2 · 4. Die zweite Seite ist nur noch 6 − 2 = 4 cm lang." }, { wert: 16, text: "Das sind alle vier Dreiecke. Gefragt ist eines." }, { wert: 2, text: "Rechne ½ · 2 · 4." }], sonst: "Ein Dreieck: ½ · Grundseite · Höhe. Die Seiten am rechten Winkel sind 2 cm und 4 cm.", hilfen: ["Die Seiten am rechten Winkel sind 2 cm und 6 − 2 = 4 cm.", "½ · 2 · 4 = 4."] },
  { frage: "Wie groß ist dann das blaue Quadrat?", einheit: "cm²", wert: 20, ok: "36 − 4 · 4 = 20. Für jedes x geht es genauso: A(x) = 36 − 4 · ½ · x · (6 − x) = 2x² − 12x + 36.", fehler: [{ wert: 32, text: "Es sind vier Dreiecke, nicht eins." }, { wert: 16, text: "16 cm² sind die vier Dreiecke zusammen. Zieh sie vom großen Quadrat ab." }, { wert: 36, text: "36 cm² ist das große Quadrat. Die vier Dreiecke gehen noch weg." }, { wert: 8, text: "Das große Quadrat ist 6 · 6 = 36 cm² groß." }], sonst: "Großes Quadrat 6 · 6, davon gehen vier Dreiecke weg.", hilfen: ["Großes Quadrat: 6 · 6 = 36. Vier Dreiecke: 4 · 4 = 16.", "36 − 16 = 20."] },
  { frage: "A(x) = 2x² − 12x + 36. Hat die Fläche einen größten oder einen kleinsten Wert am Scheitel?", antworten: [["einen größten", false, "Schau auf das Zeichen vor x². Dort steht 2, ein Plus."], ["einen kleinsten", true, "Vor x² steht ein Plus. Die Parabel ist nach oben offen."]] },
  { frage: "Für welches x ist das blaue Quadrat am kleinsten? Forme A(x) auf einem Blatt Papier um.", einheit: "", minus: true, wert: 3, ok: "2 · (x² − 6x + 9 − 9) + 36 = 2 · (x − 3)² + 18.", fehler: [{ wert: -3, text: "In der Klammer steht x − 3. Sie ist 0 bei x = 3." }, { wert: 6, text: "Nach dem Ausklammern steht −6x in der Klammer. Davon nimmst du die Hälfte." }, { wert: 18, text: "18 ist die kleinste Fläche. Gesucht ist das x." }, { wert: 9, text: "9 ist die ergänzte Zahl. Gesucht ist das x." }], sonst: "Klammere zuerst 2 aus: 2 · (x² − 6x) + 36. Dann ergänzen.", hilfen: ["2 ausklammern: 2 · (x² − 6x) + 36.", "Die Hälfte von 6 ist 3, und 3² = 9: 2 · (x² − 6x + 9 − 9) + 36.", "Als Quadrat: 2 · [(x − 3)² − 9] + 36. Also x = 3."] },
  { frage: "Wie groß ist das blaue Quadrat dann?", einheit: "cm²", wert: 18, ok: "36 − 18 = 18. Bei x = 3 liegen die Ecken genau in der Mitte der Seiten. Kurz: A<sub>min</sub> = 18 cm².", fehler: [{ wert: 27, text: "2 · (−9) ist −18, nicht −9. Die 2 vor der Klammer gilt auch für die −9." }, { wert: 54, text: "2 · (−9) ist −18. Das geht von 36 weg." }, { wert: 3, text: "3 ist das x. Gesucht ist die Fläche." }, { wert: 9, text: "9 ist die ergänzte Zahl. Rechne 2 · (−9) + 36." }], sonst: "Setz x = 3 in 2x² − 12x + 36 ein, oder rechne 2 · (−9) + 36.", hilfen: ["2 · (−9) = −18.", "−18 + 36 = 18."] }],
  { zeig: i => i === 0 ? z(2, { n: "6 cm", x: "2", rest: "4", drei: "?" }) : i === 1 ? z(2, { n: "6 cm", x: "2", rest: "4", drei: "4", innen: "?" }) : i < 5 ? z(2, { n: "6 cm", x: "x", rest: "6 − x", innen: "A(x)" }) : spiel(svg, 5200, t => { const a = weich(t, 300, 1500), b = weich(t, 1900, 1200), c = weich(t, 3300, 1200), x = 2 - 1.3 * a + 4.6 * b - 2.3 * c; z(x, { n: "6 cm", ...(c === 1 ? { x: "3", rest: "3" } : {}), innen: zahl(2 * x * x - 12 * x + 36, 0) + " cm²" }); }) }); }
/* Rechtwinkliges Dreieck, unten b, links k · b hoch. In der Ecke ein Rechteck, x breit. */
function imDreieck(svg, { b, k, x, t = {} }) {
  const H = k * b, E = 262 / H, X = 300, B = 320, add = neuBild(svg, B + (t.ganz ? 124 : 66)), y = (H - k * x) * E, P = (p, q) => [X + p * E, B - q * E];
  add(el("polygon", { points: punkte([P(0, 0), P(b, 0), P(0, H)]), fill: "none", stroke: TX, "stroke-width": 4, "stroke-linejoin": "round" })); add(kasten(X, B - y, x * E, y, { fill: FF, "fill-opacity": .2, stroke: FF, "stroke-width": 5 })); punkt(add, P(x, H - k * x), 9);
  if (t.stufe) { const s = { stroke: FW, "stroke-width": 5 }; add(linie(P(0, H), P(1, H), { ...s, stroke: FD })); add(linie(P(1, H), P(1, H - k), s)); add(gr(schrift([P(1, H)[0] + 14, P(0, H - k / 2)[1]], t.stufe, "t-z", "start"), istFrage(t.stufe) ? 40 : 32)); add(gr(schrift([X - 4, P(0, H)[1] - 28], "1 cm", "t-klein", "start"), 32)); }
  if (t.x) mass(add, [X, B + 16], [X + x * E, B + 16], t.x, { f: FD }); if (t.hoch) mass(add, [X - 20, B - y], [X - 20, B], t.hoch, { f: FW }); if (t.H) mass(add, [t.hoch ? X - 96 : X - 20, B - H * E], [t.hoch ? X - 96 : X - 20, B], t.H); if (t.b) mass(add, [X + (t.x ? x * E + 2 : 0), B + 16], [X + b * E, B + 16], t.b);
  if (t.ganz) mass(add, [X, B + 76], [X + b * E, B + 76], t.ganz);
  if (t.innen) add(linie([X + b * E * .62 + 12, B - H * E * .6], [X + x * E * .55, B - y * .6], { stroke: farbig(t.innen, FF) === "t-z" ? FW : FF, "stroke-width": 3 }));
  if (t.innen) add(gr(schrift([X + b * E * .62 + 22, B - H * E * .6], t.innen, farbig(t.innen, FF), "start"), istFrage(t.innen) ? 48 : 36));
}
{ const svg = $("b-dreieck"), z = (x, t) => imDreieck(svg, { b: 8, k: 2, x, t });
folge($("a-dreieck"), [
  { frage: "Die schräge Seite geht auf 8 cm Breite um 16 cm nach unten. Wie viel tiefer liegt sie, wenn man 1 cm nach rechts geht?", einheit: "cm", wert: 2, ok: "16 : 8 = 2. Mit jedem Zentimeter nach rechts wird das Rechteck 2 cm niedriger.", fehler: [{ wert: .5, text: "Falsch herum geteilt. Auf 8 cm Breite fallen 16 cm." }, { wert: 14, text: "So hoch liegt sie dann noch. Gefragt ist, wie viel sie tiefer liegt." }, { wert: 8, text: "Rechne 16 : 8." }, { wert: 16, text: "16 cm fällt sie auf der ganzen Breite von 8 cm." }], sonst: "Verteile die 16 cm auf 8 gleiche Schritte.", hilfen: ["8 cm nach rechts sind 16 cm nach unten.", "1 cm nach rechts: 16 : 8 = 2 cm nach unten."] },
  { frage: "Das Rechteck ist x breit. Wie hoch ist es?", term: "16-2x", ok: "Von 16 geht für jedes x zweimal so viel weg: 16 − 2x.", fehler: [["16-x", "Mit jedem Zentimeter fallen 2 cm weg, nicht 1."], ["2x", "So viel fällt weg. Was bleibt von 16?"], ["14x", "16 und 2x darfst du nicht verrechnen."], ["8-x", "Das ist der Rest unten. Gesucht ist die Höhe."], ["16-0.5x", "Mit jedem Zentimeter fallen 2 cm weg."], ["2x-16", "2x − 16 ist falsch herum: Von 16 geht 2x weg."]], sonst: "Am linken Rand sind es 16 cm. Nach x cm sind 2 · x cm weg.", hilfen: ["Am linken Rand 16 cm hoch.", "Nach x cm sind 2x weg: 16 − 2x."] },
  { frage: "Stell A(x) auf: Breite mal Höhe. Klammern dürfen stehen bleiben.", term: "16x-2x²", klammern: true, ok: "A(x) = x · (16 − 2x) = 16x − 2x².", fehler: [["14x", "Setz die Höhe in eine Klammer."], ["16-2x²", "Auch die 16 wird mit x malgenommen."], ["8x-x²", "Das ist die Hälfte. Beim Rechteck ist es Breite mal Höhe, ohne ½."], ["128-2x²", "Die Breite ist x, nicht 8."]], sonst: "Breite x, Höhe 16 − 2x. Nimm sie mal, die Höhe in einer Klammer.", hilfen: ["Breite: x. Höhe: (16 − 2x).", "A(x) = x · (16 − 2x)."] },
  { frage: "A(x) = x · (16 − 2x). Für welches x ist das Rechteck am größten?", einheit: "", minus: true, wert: 4, ok: "A(x) ist 0 bei x = 0 und bei x = 8. Die Mitte ist 4.", fehler: [{ wert: 8, text: "Bei x = 8 ist die Höhe 0, dann ist kein Rechteck mehr da. Nimm die Mitte zwischen 0 und 8." }, { wert: -4, text: "In der Klammer steht x − 4. Sie ist 0 bei x = 4." }, { wert: 32, text: "32 ist die größte Fläche. Gesucht ist das x." }], sonst: "Bei welchen x ist die Fläche 0? In der Mitte dazwischen liegt der Scheitel.", hilfen: ["x · (16 − 2x) ist 0 bei x = 0 und bei x = 8.", "Die Mitte: (0 + 8) : 2 = 4."] },
  { frage: "Wie groß ist das größte Rechteck?", einheit: "cm²", wert: 32, ok: "4 · (16 − 8) = 4 · 8 = 32.", fehler: [{ wert: 4, text: "4 ist das x. Setz es in A(x) ein." }, { wert: 64, text: "Das ist das ganze Dreieck. Setz x = 4 in x · (16 − 2x) ein." }, { wert: 16, text: "Setz x = 4 ein: 4 · (16 − 8)." }, { wert: 56, text: "2x heißt 2 · 4 = 8. Also 16 − 8." }], sonst: "Setz x = 4 in x · (16 − 2x) ein.", hilfen: ["Höhe: 16 − 2 · 4 = 8.", "4 · 8 = 32."] }],
  { ende: false, zeig: i => i === 0 ? z(2.6, { H: "16 cm", x: "x", ganz: "8 cm", stufe: "?" }) : i === 1 ? z(2.6, { H: "16 cm", x: "x", hoch: "?" }) : i === 2 ? z(2.6, { x: "x", hoch: "16 − 2x", innen: "?" }) : i < 5 ? z(2.6, { x: "x", hoch: "16 − 2x", innen: "A(x)" }) : spiel(svg, 5000, t => { const a = weich(t, 300, 1200), b = weich(t, 1700, 1500), c = weich(t, 3500, 1200), x = 2.6 - 1.4 * a + 5.6 * b - 2.8 * c; z(x, { ...(c === 1 ? { x: "4 cm", hoch: "8 cm" } : {}), innen: zahl(x * (16 - 2 * x), 0) + " cm²" }); }) }); }
{ const svg = $("b-blatt"), da = [false, false], z = () => { const add = neuBild(svg, 350), B = 286;
    for (const [M, v] of [[205, -1], [555, 1]]) { const S = v < 0 ? 122 : 206, y = q => S - v * q * q / 118, l = M - 150; add(linie([l - 14, B], [M + 126, B], { stroke: TX, "stroke-width": 4 })); add(linie([l, B + 14], [l, 60], { stroke: TX, "stroke-width": 4 })); add(el("path", { d: `M${M + 142} ${B}l-18 -10v20zM${l} 44l-10 18h20z`, fill: TX })); add(gr(schrift([M + 132, B - 28], "x"), 30)); add(gr(schrift([l - 12, 24], "Fläche", "", "start"), 28));
      add(el("path", { d: "M" + Array.from({ length: 41 }, (_, i) => { const q = -118 + 236 * i / 40; return `${M + q} ${y(q).toFixed(1)}`; }).join("L"), fill: "none", stroke: FF, "stroke-width": 6, "stroke-linecap": "round" })); strichel(add, [M, S], [M, B], TL); punkt(add, [M, S], 12);
      if (da[0]) add(gr(schrift([M, B + 34], "das x", "t-klein"), 34)); if (da[1]) add(gr(schrift([M, S + (v < 0 ? -36 : -84)], "die Fläche", "t-gross"), 32)); } }; z();
paare($("p-blatt"), $("a-blatt"), [
  ["Für welchen Wert von x wird der Flächeninhalt maximal?", true, "„Für welchen Wert von x“ heißt: Gib das x an.", "Lies den Anfang noch einmal: „Für welchen Wert von x …“"],
  ["Berechne A<sub>max</sub>, den größten Wert von A(x).", false, "A(x) ist die Fläche, max heißt: die größte.", "A(x) ist die Fläche. Gesucht ist ihr größter Wert."],
  ["Unter den Rechtecken hat eines den kleinsten Flächeninhalt. Gib ihn an.", false, "„Ihn“ ist der Flächeninhalt.", "Was sollst du angeben? „Ihn“ ist der kleinste Flächeninhalt."],
  ["Berechne den zugehörigen Wert von k.", true, "k ist nur ein anderer Buchstabe für x. Rechne genauso, schreib überall k.", "k ist hier die Zahl, die sich ändert. Bei uns heißt sie x."],
  ["Der Term nimmt den Extremwert 40 cm² an. Für welche Belegung von x?", true, "Die 40 cm² stehen schon da. Gesucht ist das x. „Belegung“ heißt: die Zahl, die du für x einsetzt.", "Die Fläche 40 cm² steht schon da. Was fehlt noch?"]], ["das x", "die Fläche"], k => { da[k] = true; z(); }); }
{ const svg = $("b-strecke"), p = x => x * x - 5 * x + 12, g = x => x - 1, z = (x, { t = "", namen = true, koord = false } = {}) => { const { add, P } = achsen(svg, { x1: 6, y0: -1, y1: 10, dy: 1, ly: 2, h: 560, u: 30, yn: "y" }); kurve(add, P, p, .45, 4.55); add(linie(P(0, -1), P(6, 5), { stroke: FD, "stroke-width": 5 })); add(gr(schrift([P(4.55, 0)[0] + 18, P(0, 9.3)[1]], "p", "t-gross", "start"), 36)); add(gr(schrift([P(5.6, 0)[0], P(0, 5.4)[1]], "g", "t-klein"), 36));
    const a = P(x, p(x)), b = P(x, g(x)); add(linie(a, b, { stroke: FW, "stroke-width": 8, "stroke-linecap": "butt" })); for (const q of [a, b]) punkt(add, q, 11, TX); if (namen) { const re = x < 2.5; add(gr(schrift([a[0] + (re ? 16 : -14), a[1] - 18], koord ? "P(1|8)" : "P", "", re ? "start" : "end"), koord ? 30 : 34)); add(gr(schrift([b[0] - 14, b[1] - 20], "Q", "", "end"), 34)); } if (t) add(gr(schrift([a[0] + 16, (a[1] + b[1]) / 2 + 4], t, "t-z", "start"), istFrage(t) ? 48 : 36)); };
folge($("a-strecke"), [
  { frage: "Bei x = 1 liegen P(1|8) auf der Parabel und Q(1|0) auf der Geraden. Wie lang ist die Strecke [PQ]?", einheit: "cm", wert: 8, ok: "Oben minus unten: 8 − 0 = 8.", fehler: [{ wert: 7, text: "Die Strecke geht von y = 0 bis y = 8." }, { wert: 1, text: "1 ist das x. Zähl die Kästchen von Q senkrecht nach oben bis P." }], sonst: "Zähl von Q senkrecht nach oben bis P.", hilfen: ["P liegt bei y = 8, Q bei y = 0.", "8 − 0 = 8."] },
  { frage: "Für jedes x: oben minus unten, also (x² − 5x + 12) − (x − 1). Fass zusammen.", term: "x²-6x+13", ok: "x² − 5x + 12 − x + 1 = x² − 6x + 13.", fehler: [["x²-6x+11", "Das Minus gilt für die ganze Klammer: −(x − 1) = −x + 1."], ["x²-4x+11", "Hier wird abgezogen: −(x − 1) = −x + 1."], ["x²-4x+13", "Aus −(x − 1) wird −x + 1. Also −5x − x."]], sonst: "Löse zuerst die zweite Klammer auf: −(x − 1) = −x + 1.", hilfen: ["−(x − 1) = −x + 1.", "−5x − x = −6x und 12 + 1 = 13. Also x² − 6x + 13."] },
  { frage: "Für welches x ist die Strecke am kürzesten?", einheit: "", minus: true, wert: 3, ok: "x² − 6x + 9 − 9 + 13 = (x − 3)² + 4.", fehler: [{ wert: -3, text: "In der Klammer steht x − 3. Sie ist 0 bei x = 3." }, { wert: 4, text: "4 ist die Länge. Gesucht ist das x." }, { wert: 6, text: "Nimm von 6 die Hälfte." }, { wert: 2.5, text: "2,5 ist der Scheitel von der Parabel p. Gesucht ist der Scheitel vom neuen Term x² − 6x + 13." }], sonst: "Ergänze x² − 6x + 13 zu einem Quadrat.", hilfen: ["Die Hälfte von 6 ist 3, und 3² = 9.", "x² − 6x + 9 − 9 + 13 = (x − 3)² + 4.", "Also x = 3."] },
  { frage: "Wie lang ist die Strecke dann?", einheit: "cm", wert: 4, ok: "−9 + 13 = 4. Kürzer als 4 cm wird [PQ] nie.", fehler: [{ wert: 3, text: "3 ist das x. Gesucht ist die Länge." }, { wert: 22, text: "Die 9 wird abgezogen: −9 + 13." }, { wert: 13, text: "Die −9 kommt noch dazu." }], sonst: "Rechne −9 + 13.", hilfen: ["(3 − 3)² − 9 + 13.", "Das ist 4."] }],
  { ende: false, zeig: i => i === 0 ? z(1, { t: "?", koord: true }) : i < 3 ? z(1.6) : i === 3 ? z(3, { t: "?" }) : spiel(svg, 4400, t => { const a = weich(t, 200, 1500), b = weich(t, 2000, 1700), x = 3 - 2 * a + 2 * b + (a === 1 ? 1.4 * Math.sin(b * Math.PI) : 0); z(x, { t: zahl(x * x - 6 * x + 13, 1), namen: b === 1 }); }) }); }

/* ---------- 8 Üben ---------- */
const SU = $("b-ueben"), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const klammer = d => `(x ${d > 0 ? "−" : "+"} ${Math.abs(d)})`, vorn = a => a === 1 ? "" : a === -1 ? "−" : zahl(a) + " · ", zweite = (d, e) => ({ wert: d, text: `${zahl(d)} ist das x. Gesucht ist der Wert ${e}.` });
const sauber = (f, w) => f.filter((x, i, l) => x.wert !== w && l.findIndex(y => y.wert === x.wert) === i);
const ARTEN = {
  form() { // geführt: beide Zahlen ablesen
    let a, d, e; do { a = nr ? wuerfel([-3, -2, -1, 1, 2]) : -2; d = (Math.random() < .5 && nr ? -1 : 1) * zw(2, 9); e = zw(11, 60); } while (e === 50 || e === 36 || d === -4 || e === d * d); const T = `${vorn(a)}${klammer(d)}² + ${e}`, gro = a < 0, w = gro ? "größten" : "kleinsten";
    return { was: `Gegeben ist y = ${T}.`, zeig: i => gipfel(SU, { auf: !gro, xt: i ? `x = ${zahl(d)}` : "x = ?", wt: i === 0 ? "" : i === 1 ? "?" : e + "" }), schritte: [
      { frage: `Für welches x ist y am ${w}?`, minus: true, wert: d, ok: `Die Klammer ist 0 bei x = ${zahl(d)}.`, fehler: sauber([{ wert: -d, text: `Setz ${zahl(-d)} ein: Dann ist die Klammer ${zahl(-2 * d)}, nicht 0.` }, { wert: e, text: `${e} steht hinten. Das ist der Wert von y, nicht x.` }], d), sonst: `Wann ist die Klammer ${klammer(d)} gleich 0?`, hilfen: [`Die Klammer ${klammer(d)} soll 0 sein.`, `Also x = ${zahl(d)}.`] },
      { frage: `Wie groß ist y dann?`, minus: true, wert: e, ok: `Der ${gro ? "größte" : "kleinste"} Wert ist ${e}, bei x = ${zahl(d)}.`, fehler: sauber([zweite(d, "von y"), { wert: a * d * d + e, text: `Das ist y bei x = 0. Setz x = ${zahl(d)} ein, dann ist die Klammer 0.` }], e), sonst: "Die Klammer ist 0. Was bleibt stehen?", hilfen: [`Die Klammer ist 0. Es bleibt ${e}.`] }] };
  },
  seil() { // rückwärts: vom größten Rechteck zum Seil
    let s; do s = zw(5, 12); while (s === 6); const A = s * s;
    return { was: `Aus einem Seil legt der Professor Rechtecke. Das größte davon ist ${A} m² groß. Es ist ein Quadrat.`, zeig: i => { const add = neuBild(SU, 330), q = 220; add(kasten(250, 30, q, q, { fill: FF, "fill-opacity": .16, stroke: FD, "stroke-width": 8 })); add(gr(schrift([360, 140], `${A} m²`, "t-gross"), 40)); add(gr(schrift([360, 294], i ? `4 · ${s} m = ${4 * s} m` : "Seil ringsum: ?", i ? "t-klein" : "t-z"), 38)); }, schritte: [
      { frage: "Wie lang ist das Seil?", einheit: "m", wert: 4 * s, ok: `Eine Seite ist ${s} m lang, denn ${s} · ${s} = ${A}. Das Seil liegt an vier Seiten: 4 · ${s} = ${4 * s} m.`, fehler: sauber([{ wert: s, text: `${s} m ist eine Seite. Das Seil geht um alle vier.` }, { wert: 2 * s, text: "Das sind nur zwei Seiten. Das Seil geht um alle vier." }, { wert: A, text: `${A} m² ist die Fläche. Gesucht ist die Länge vom Seil.` }, { wert: A / 4, text: "Teile die Fläche nicht durch 4. Such zuerst die Seite: Welche Zahl mal sich selbst ergibt die Fläche?" }, { wert: A / 2, text: "Halbier die Fläche nicht. Welche Zahl mal sich selbst ergibt sie?" }], 4 * s), sonst: `Welche Zahl mal sich selbst ist ${A}? Das ist eine Seite.`, hilfen: [`${s} · ${s} = ${A}. Eine Seite ist also ${s} m lang.`, `Vier Seiten: 4 · ${s} = ${4 * s}.`] }] };
  },
  umfang() {
    let s; do s = zw(5, 15); while (s === 6); const h = 2 * s, x = h * .62;
    return { was: `Rechtecke mit dem Umfang ${4 * s} cm: Eine Seite ist x cm lang.`, ende: false, zeig: i => i < 2 ? seilrecht(SU, { x, u: h, t: { unten: "x", links: i ? `${h} − x` : "?", innen: i ? "A(x)" : "" } }) : seilrecht(SU, { x: s, u: h, t: { unten: `${s} cm`, links: i === 2 ? "" : `${s} cm`, innen: i === 2 ? "?" : `${s * s} cm²` } }), schritte: [
      { frage: "Wie lang ist die andere Seite? Schreib es mit x.", term: `${h}-x`, ok: `Beide Seiten zusammen sind der halbe Umfang, also ${h} cm.`, fehler: [[`${4 * s}-x`, `${4 * s} cm ist der ganze Umfang. Zwei Seiten zusammen sind nur die Hälfte.`], [`${4 * s}-2x`, "Das sind beide anderen Seiten zusammen. Gesucht ist eine."], [`x-${h}`, `x − ${h} ist falsch herum: Von ${h} geht x weg.`]], sonst: `Eine lange und eine kurze Seite sind zusammen der halbe Umfang: ${h} cm.`, hilfen: [`Der halbe Umfang ist ${h} cm.`, `${h} − x.`] },
      { frage: `A(x) = x · (${h} − x). Für welches x ist die Fläche am größten?`, minus: true, wert: s, ok: `A(x) ist 0 bei x = 0 und x = ${h}. Die Mitte ist ${s}.`, fehler: sauber([{ wert: h, text: `Bei x = ${h} ist die andere Seite 0. Nimm die Mitte.` }, { wert: s * s, text: `${s * s} ist die Fläche. Gesucht ist das x.` }, { wert: -s, text: `In der Klammer steht x − ${s}. Sie ist 0 bei x = ${s}.` }], s), sonst: "Bei welchen x ist A(x) = 0? Nimm die Mitte dazwischen.", hilfen: [`A(x) ist 0 bei x = 0 und bei x = ${h}.`, `Die Mitte: ${h} : 2 = ${s}.`] },
      { frage: "Wie groß ist die größte Fläche?", einheit: "cm²", wert: s * s, ok: `${s} · ${s} = ${s * s}. Das größte Rechteck ist ein Quadrat.`, fehler: sauber([zweite(s, "der Fläche"), { wert: h * s, text: `Die andere Seite ist ${h} − ${s} lang.` }, { wert: 2 * s, text: "Fläche ist Seite mal Seite, nicht plus." }], s * s), sonst: `Setz x = ${s} ein.`, hilfen: [`Die andere Seite: ${h} − ${s} = ${s}.`, `${s} · ${s} = ${s * s}.`] }] };
  },
  ergaenzen() {
    let a, b; do { a = zw(1, 9); b = a + 2 * zw(1, 6); } while ((a === 3 && b === 13) || (a === 2 && b === 8)); const m = b - a, d = m / 2, c = a * b, e = c + d * d, T = `−x² + ${m}x + ${c}`, Z = [`A(x) = ${T}`];
    return { was: `Ein Rechteck hat die Fläche A(x) = ${T} (in cm²).`, zeig: i => i === 0 ? leiter(SU, [...Z, `= −(x − {?})² + …`], { hoch: 3 }) : leiter(SU, [...Z, `= −[(x − ${d})² − ${d * d}] + ${c}`, `= −(x − ${d})² + ${i === 1 ? "{?}" : e}`], { hoch: 3 }), schritte: [
      { frage: "Für welches x ist die Fläche am größten?", minus: true, wert: d, ok: `−(x² − ${m}x) + ${c}, die Hälfte von ${m} ist ${d}: In der Klammer steht x − ${d}.`, fehler: sauber([{ wert: -d, text: `Beim Ausklammern vom Minus wird aus +${m}x ein −${m}x. In der Klammer steht dann x − ${d}.` }, { wert: m, text: `Nimm von ${m} noch die Hälfte.` }, { wert: d * d, text: `${d * d} ist die ergänzte Zahl. Gesucht ist das x.` }, { wert: e, text: `${e} ist die Fläche. Gesucht ist das x.` }], d), sonst: `Klammere zuerst das Minus aus: −(x² − ${m}x) + ${c}.`, hilfen: [`Minus ausklammern: −(x² − ${m}x) + ${c}.`, `Die Hälfte von ${m} ist ${d}. Also (x − ${d})² und x = ${d}.`] },
      { frage: "Wie groß ist die größte Fläche?", einheit: "cm²", wert: e, ok: `${d * d} + ${c} = ${e}, bei x = ${d}.`, fehler: sauber([zweite(d, "der Fläche"), { wert: c - d * d, text: `Vor der eckigen Klammer steht ein Minus: −(−${d * d}) ist +${d * d}.` }, { wert: c, text: "Aus der eckigen Klammer kommt noch etwas dazu." }, { wert: d * d, text: `Die ${c} kommt noch dazu.` }], e), sonst: `Rechne −(−${d * d}) + ${c}.`, hilfen: [`−(−${d * d}) ist +${d * d}.`, `${d * d} + ${c} = ${e}.`] }] };
  },
  mitte() {
    let a, b; do { a = zw(1, 7); b = a + 2 * zw(1, 5); } while (a === 2 && b === 8 || a === 3 && b === 13); const d = (b - a) / 2, e = (a + d) * (b - d), R = { a, b, x: Math.max(1, d * .6), xm: d };
    return { was: `Ein Rechteck ist ${a} cm lang und ${b} cm hoch. Es wird um x cm länger und um x cm niedriger: A(x) = (${a} + x) · (${b} − x).`, zeig: i => i < 4 ? rechteck(SU, { ...R, t: { lang: `${a} + x`, hoch: `${b} − x`, innen: i === 3 ? "?" : "A(x)" } }) : rechteck(SU, { ...R, x: d, t: { lang: `${a + d} cm`, hoch: `${b - d} cm`, innen: `${e} cm²` } }), schritte: [
      { frage: `Für welches x ist die zweite Klammer ${b} − x gleich 0?`, wert: b, ok: `${b} − ${b} = 0.`, fehler: [{ wert: -b, text: `${b} − (−${b}) ist nicht 0.` }], sonst: `${b} minus wie viel ist 0?`, hilfen: [`${b} − ${b} = 0.`] },
      { frage: `Für welches x ist die erste Klammer ${a} + x gleich 0?`, minus: true, wert: -a, ok: `${a} + (−${a}) = 0.`, fehler: [{ wert: a, text: `${a} + ${a} = ${2 * a}. Es soll 0 herauskommen.` }], sonst: `${a} plus wie viel ist 0? Die Zahl ist negativ.`, hilfen: [`${a} + (−${a}) = 0. Also x = −${a}.`] },
      { frage: `In der Mitte zwischen −${a} und ${b} liegt der Scheitel. Welches x ist das?`, minus: true, wert: d, ok: `(−${a} + ${b}) : 2 = ${d}.`, fehler: sauber([{ wert: (a + b) / 2, text: `Es ist −${a}, nicht ${a}. Rechne −${a} + ${b}.` }, { wert: b - a, text: "Teile noch durch 2." }, { wert: b / 2, text: `Das ist die Mitte zwischen 0 und ${b}. Du fängst bei −${a} an.` }], d), sonst: "Zähl beide Zahlen zusammen und teile durch 2.", hilfen: [`−${a} + ${b} = ${b - a}.`, `${b - a} : 2 = ${d}.`] },
      { frage: "Wie groß ist die größte Fläche?", einheit: "cm²", wert: e, ok: `(${a} + ${d}) · (${b} − ${d}) = ${a + d} · ${b - d} = ${e}.`, fehler: sauber([zweite(d, "der Fläche"), { wert: a * b, text: `Das ist die Fläche am Anfang. Setz x = ${d} ein.` }, { wert: a + b, text: "Die Klammern werden malgenommen." }], e), sonst: `Setz x = ${d} in beide Klammern ein.`, hilfen: [`${a} + ${d} = ${a + d} und ${b} − ${d} = ${b - d}.`, `${a + d} · ${b - d} = ${e}.`] }] };
  },
  zwei() {
    let a, b, d; do { a = 2 * zw(1, 5); d = zw(2, 6); b = 2 * d + a / 2; } while ((a === 2 && b === 7) || (a === 2 && b === 9) || (a === 4 && b === 12) || b > 15); const c = a * b, e = c + 2 * d * d, T = `−2x² + ${4 * d}x + ${c}`, Z = `A(x) = ${T}`;
    return { was: `Ein Rechteck hat die Fläche A(x) = ${T} (in cm²).`, ende: false, zeig: i => leiter(SU, i === 0 ? [Z, `= −2 · ({?}) + ${c}`] : i === 1 ? [Z, `= −2 · (x² − ${2 * d}x) + ${c}`, "= −2 · (x − {?})² + …"] : [Z, `= −2 · [(x − ${d})² − ${d * d}] + ${c}`, `= −2 · (x − ${d})² + ${i === 2 ? "{?}" : e}`], { hoch: 3 }), schritte: [
      { frage: `Klammere −2 aus. Die ${c} bleibt draußen. Was steht in der Klammer?`, term: `x²-${2 * d}x`, klammern: true, ok: `${4 * d}x geteilt durch −2 ist −${2 * d}x.`, fehler: [[`x²+${2 * d}x`, `−2 · ${2 * d}x wäre −${4 * d}x. Das Vorzeichen dreht sich um.`], [`x²-${4 * d}x`, `Teile auch ${4 * d}x durch 2.`], [`x²+${4 * d}x`, `Teile auch ${4 * d}x durch −2.`], [`-x²+${2 * d}x`, "Das Minus steht schon vor der Klammer."], [`-2x²+${4 * d}x+${c}`, "Das ist der ganze Term. Gefragt ist nur, was in der Klammer steht."], [`x²-${2 * d}x-${c / 2}`, `Rechnen kann man so auch. Hier bleibt die ${c} aber draußen.`]], sonst: `Teile −2x² und ${4 * d}x durch −2.`, hilfen: [`−2x² : (−2) = x² und ${4 * d}x : (−2) = −${2 * d}x.`, `x² − ${2 * d}x.`] },
      { frage: "Für welches x ist die Fläche am größten?", minus: true, wert: d, ok: `Die Hälfte von ${2 * d} ist ${d}. In der Klammer steht x − ${d}.`, fehler: sauber([{ wert: -d, text: `In der Klammer steht x − ${d}. Sie ist 0 bei x = ${d}.` }, { wert: 2 * d, text: `Nimm von ${2 * d} noch die Hälfte.` }, { wert: d * d, text: `${d * d} ist die ergänzte Zahl. Gesucht ist das x.` }], d), sonst: `Ergänze x² − ${2 * d}x zu einem Quadrat.`, hilfen: [`Die Hälfte von ${2 * d} ist ${d}: (x − ${d})².`, `Also x = ${d}.`] },
      { frage: "Wie groß ist die größte Fläche?", einheit: "cm²", wert: e, ok: `−2 · (−${d * d}) = ${2 * d * d}, und ${2 * d * d} + ${c} = ${e}.`, fehler: sauber([{ wert: c + d * d, text: `Vor der eckigen Klammer steht −2: −2 · (−${d * d}) = ${2 * d * d}.` }, { wert: c - d * d, text: `−2 · (−${d * d}) ist +${2 * d * d}.` }, { wert: c - 2 * d * d, text: `Minus mal minus ist plus: +${2 * d * d}.` }, zweite(d, "der Fläche"), { wert: 2 * d * d, text: `Die ${c} kommt noch dazu.` }], e), sonst: `Rechne −2 · (−${d * d}) + ${c}.`, hilfen: [`−2 · (−${d * d}) = ${2 * d * d}.`, `${2 * d * d} + ${c} = ${e}.`] }] };
  },
  minimum() {
    let n; do n = 2 * zw(2, 7); while (n === 6); const d = n / 2, e = n * n / 2;
    return { was: `Ein Quadrat hat ${n} cm lange Seiten. Gegen den Uhrzeigersinn liegt immer x cm nach einer Ecke ein Punkt. Das blaue Quadrat dazwischen hat die Fläche A(x) = 2x² − ${2 * n}x + ${n * n}.`, zeig: i => innenquadrat(SU, { n, x: i ? d : n * .3, t: { n: n + " cm", x: i ? d + "" : "x", innen: i === 0 ? "A(x)" : i === 1 ? "?" : e + " cm²" } }), schritte: [
      { frage: "Für welches x ist das blaue Quadrat am kleinsten?", minus: true, wert: d, ok: `2 · (x² − ${n}x) + ${n * n}, die Hälfte von ${n} ist ${d}: In der Klammer steht x − ${d}.`, fehler: sauber([{ wert: -d, text: `In der Klammer steht x − ${d}. Sie ist 0 bei x = ${d}.` }, { wert: n, text: `Nach dem Ausklammern steht −${n}x in der Klammer. Nimm davon die Hälfte.` }, { wert: e, text: `${e} ist die Fläche. Gesucht ist das x.` }, { wert: d * d, text: `${d * d} ist die ergänzte Zahl. Gesucht ist das x.` }], d), sonst: `Klammere zuerst 2 aus: 2 · (x² − ${n}x) + ${n * n}.`, hilfen: [`2 · (x² − ${n}x) + ${n * n}.`, `Die Hälfte von ${n} ist ${d}: 2 · [(x − ${d})² − ${d * d}] + ${n * n}. Also x = ${d}.`] },
      { frage: "Wie groß ist das blaue Quadrat dann?", einheit: "cm²", wert: e, ok: `2 · (−${d * d}) + ${n * n} = ${e}.`, fehler: sauber([{ wert: n * n - d * d, text: `Vor der Klammer steht eine 2: 2 · (−${d * d}) = −${2 * d * d}.` }, { wert: n * n + 2 * d * d, text: `2 · (−${d * d}) ist negativ. Das geht weg.` }, zweite(d, "der Fläche"), { wert: n * n, text: "Das ist das große Quadrat." }], e), sonst: `Rechne 2 · (−${d * d}) + ${n * n}.`, hilfen: [`2 · (−${d * d}) = −${2 * d * d}.`, `−${2 * d * d} + ${n * n} = ${e}.`] }] };
  },
  dreieck() {
    let b, k; do { k = wuerfel([1, 2, 3]); b = 2 * zw(2, 6); } while ((b === 8 && k === 2) || k * b > 24 || k * b < 6); const H = k * b, d = b / 2, e = d * H / 2, hz = `${H} − ${k === 1 ? "" : k}x`;
    return { was: `Ein rechtwinkliges Dreieck ist unten ${b} cm breit und links ${H} cm hoch. In der Ecke liegt ein Rechteck, x cm breit. Seine rechte obere Ecke liegt auf der schrägen Seite.`, ende: false, zeig: i => imDreieck(SU, { b, k, x: i > 1 ? d : b * .32, t: i === 0 ? { x: "x", b: k > 1 ? "" : "", hoch: "?", H: H + " cm" } : i === 1 ? { x: "x", hoch: hz, innen: "A(x)" } : i === 2 ? { x: d + " cm", innen: "?" } : { x: d + "", hoch: H / 2 + "", innen: e + " cm²" } }), schritte: [
      { frage: `Unten sind es ${b} cm, links ${H} cm. Wie hoch ist das Rechteck? Schreib es mit x.`, term: `${H}-${k}x`, ok: `Pro Zentimeter nach rechts fallen ${H} : ${b} = ${k} cm weg: ${hz}.`, fehler: [...(k > 1 ? [[`${H}-x`, `Mit jedem Zentimeter fallen ${k} cm weg, nicht 1.`]] : []), [`${k}x`, `So viel fällt weg. Was bleibt von ${H}?`], ...(k > 1 ? [[`${b}-x`, "Das ist der Rest unten. Gesucht ist die Höhe."]] : [])], sonst: `Wie viel tiefer liegt die schräge Seite, wenn man 1 cm nach rechts geht? Teile ${H} durch ${b}.`, hilfen: [`${H} : ${b} = ${k}. Pro Zentimeter fallen ${k} cm weg.`, `${hz}.`] },
      { frage: `A(x) = x · (${hz}). Für welches x ist das Rechteck am größten?`, minus: true, wert: d, ok: `A(x) ist 0 bei x = 0 und x = ${b}. Die Mitte ist ${d}.`, fehler: sauber([{ wert: b, text: `Bei x = ${b} ist die Höhe 0. Nimm die Mitte zwischen 0 und ${b}.` }, { wert: e, text: `${e} ist die Fläche. Gesucht ist das x.` }], d), sonst: "Bei welchen x ist A(x) = 0? Nimm die Mitte dazwischen.", hilfen: [`A(x) ist 0 bei x = 0 und bei x = ${b}.`, `Die Mitte ist ${d}.`] },
      { frage: "Wie groß ist das größte Rechteck?", einheit: "cm²", wert: e, ok: `${d} · ${H / 2} = ${e}.`, fehler: sauber([zweite(d, "der Fläche"), { wert: H / 2, text: `${H / 2} cm ist die Höhe. Rechne noch Breite mal Höhe.` }, { wert: b * H / 2, text: `Das ist das ganze Dreieck. Setz x = ${d} ein.` }, { wert: d * H, text: `Die Höhe ist ${hz} mit x = ${d}.` }], e), sonst: `Setz x = ${d} in x · (${hz}) ein.`, hilfen: [`Höhe: ${H} − ${k * d} = ${H / 2}.`, `${d} · ${H / 2} = ${e}.`] }] };
  }
};
let richtig = 0, nr = 0, akt = null, soll = null;
const PLAN = ["form", "seil", "umfang", "ergaenzen", "mitte", "zwei", "minimum", "dreieck"];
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
const ER = { a: 4, b: 12, p: 2 };
rechteck($("b-erwisch-1"), { ...ER, x: 3, xm: 4, t: { a: "4", dx: "2x", wx: "x", b: "12" } });
erwisch([["A(x) = −2x² + 20x + 48", "Diese Zeile stimmt: (4 + 2x) · (12 − x) ohne Klammern."], ["A(x) = −2 · (x² − 10x) + 48", "Diese Zeile stimmt. −2 · (−10x) ist wieder +20x."], ["A(x) = −2 · (x² − 10x + 25 − 25) + 48", "Diese Zeile stimmt. Die Hälfte von 10 ist 5, und 5² = 25."], ["A(x) = −2 · (x − 5)² − 25 + 48", null], ["A(x) = −2 · (x − 5)² + 23", "Aus der Zeile davor kommt das wirklich heraus. Der Fehler steckt weiter oben."], ["Die größte Fläche ist 23 cm².", "Das liest er richtig aus seiner letzten Zeile ab. Der Fehler steckt weiter oben."]],
  { richtig: { 4: "A(x) = −2 · (x − 5)² + 50 + 48, denn −2 · (−25) = 50", 5: "", 6: "" }, tipp: "Die −25 stand in der Klammer. Was gilt für alles, was in der Klammer steht?", ok: "Die −25 kommt aus der Klammer heraus. Vor der Klammer steht −2, also muss er auch die −25 mit −2 malnehmen." });
{ const svg = $("b-erwisch-2"), Z = ["A(x) = −2 · (x² − 10x + 25 − 25) + 48"];
folge($("a-erwisch-2"), [
  { frage: "Was wird aus der −25, wenn sie aus der Klammer herauskommt?", einheit: "", minus: true, wert: 50, ok: "−2 · (−25) = +50. Minus mal minus ist plus.", fehler: [{ wert: -50, text: "Minus mal minus ist plus." }, { wert: -25, text: "Das hat der Professor geschrieben. Die −2 fehlt noch." }, { wert: 25, text: "Rechne 2 · 25, und minus mal minus ist plus." }, { wert: -27, text: "Mal, nicht plus." }], sonst: "Die −2 vor der Klammer gilt auch für die −25.", hilfen: ["Die −2 vor der Klammer gilt auch für die −25: −2 · (−25).", "2 · 25 = 50.", "Minus mal minus ist plus: +50."] },
  { frage: "Wie groß ist die größte Fläche wirklich?", einheit: "cm²", wert: 98, ok: "50 + 48 = 98. Probe mit x = 5: Das Rechteck ist 4 + 10 = 14 cm lang und 12 − 5 = 7 cm hoch, und 14 · 7 = 98.", fehler: [{ wert: 23, text: "Das ist das falsche Ergebnis vom Professor." }, { wert: 5, text: "5 ist das x. Gesucht ist die Fläche." }, { wert: 50, text: "Die 48 kommt noch dazu." }, { wert: 73, text: "Aus der Klammer kommt +50, nicht +25." }, { wert: 2, text: "50 und 48 werden zusammengezählt." }], sonst: "Zähl 50 und 48 zusammen.", hilfen: ["Hinten steht + 50 + 48.", "50 + 48 = 98."] }],
  { zeig: i => i === 0 ? leiter(svg, [...Z, "= −2 · (x − 5)² {?} + 48"], { hoch: 3 }) : i === 1 ? leiter(svg, [...Z, "= −2 · (x − 5)² + 50 + 48", "= −2 · (x − 5)² + {?}"], { hoch: 3 }) : zumBesten(svg, ER, 5, "98 cm²") }); }

/* ---------- 10 Am Wasser ---------- */
const UFER = { M: 28, b: 720, hoehe: 400, see: 296, drei: true };
const ufer = (svg, x, mehr = {}) => { const M = UFER.M, L = 24 - 2 * x, X = 372 - L * M / 2; return strand(svg, { ...UFER, L, B: x, X, My: 296 - x * M / 2, ...mehr }); };
{ const svg = $("b-seil-2"), PR = (x, s = .4) => { const y = 296 - x * 14; return { tuch: [240, y, false, s], prof: [272, y, LIEGT, s, -90] }; };
folge($("a-seil-2"), [
  { frage: "Nimm zuerst x = 5. Links und rechts liegen je 5 m Seil. Wie viele Meter Seil bleiben für die lange Seite?", einheit: "m", wert: 14, ok: "24 − 5 − 5 = 14. Am Wasser liegt kein Seil.", fehler: [{ wert: 19, text: "Links und rechts liegen je 5 m, also zweimal 5 m." }, { wert: 7, text: "Am Wasser liegt kein Seil. Die lange Seite kommt nur einmal vor, du brauchst nicht zu halbieren." }], sonst: "Vom ganzen Seil gehen links 5 m und rechts 5 m weg.", hilfen: ["Links 5 m, rechts 5 m, zusammen 10 m.", "24 − 10 = 14."] },
  { frage: "Wie lang ist diese Seite für jedes x?", term: "24-2x", ok: "Zweimal x geht weg: 24 − 2x.", fehler: [["24-x", "x kommt zweimal vor, links und rechts."], ["12-x", "Das war das Seil um alle vier Seiten. Hier hat das Wasser kein Seil."], ["22x", "24 und 2x darfst du nicht verrechnen."], ["14", "Das stimmt nur für x = 5."], ["2x-24", "2x − 24 ist falsch herum: Von 24 geht 2x weg."]], sonst: "Vom Seil gehen links x und rechts x weg.", hilfen: ["24 − x − x.", "Zusammen: 24 − 2x."] },
  { frage: "A(x) = x · (24 − 2x). Für welches x ist der Platz am größten?", einheit: "", minus: true, wert: 6, ok: "A(x) ist 0 bei x = 0 und bei x = 12. Die Mitte ist 6.", fehler: [{ wert: 12, text: "Bei x = 12 bleibt für die lange Seite kein Seil. Nimm die Mitte zwischen 0 und 12." }, { wert: 72, text: "72 ist die Fläche. Gesucht ist das x." }, { wert: -6, text: "In der Klammer steht x − 6. Sie ist 0 bei x = 6." }, { wert: 8, text: "Bei x = 8 ist der Platz ein Quadrat mit 64 m². Es geht noch mehr. Rechne den Scheitel aus." }], sonst: "Bei welchen x ist A(x) = 0? In der Mitte liegt der Scheitel.", hilfen: ["x · (24 − 2x) ist 0 bei x = 0 und bei x = 12.", "Die Mitte: 12 : 2 = 6."] },
  { frage: "Wie groß ist der Platz dann?", einheit: "m²", wert: 72, ok: "6 · 12 = 72 m². Mit Seil an allen vier Seiten waren es höchstens 36 m². Und diesmal ist es kein Quadrat.", fehler: [{ wert: 36, text: "Die lange Seite ist 24 − 2 · 6 = 12 m lang." }, { wert: 6, text: "6 ist das x. Gesucht ist die Fläche." }, { wert: 12, text: "12 m ist die lange Seite. Rechne noch mal 6." }, { wert: 108, text: "Links und rechts gehen je 6 m weg: 24 − 12." }], sonst: "Setz x = 6 in x · (24 − 2x) ein.", hilfen: ["Lange Seite: 24 − 12 = 12 m.", "6 · 12 = 72."] }],
  { ende: false, zeig: i => i === 0 ? ufer(svg, 5, { ...PR(5), links: "5 m", breitT: "5 m", lang: "?" }) : i === 1 ? ufer(svg, 5, { ...PR(5), links: "x", breitT: "x", lang: "?" }) : i === 2 ? ufer(svg, 5, { links: "x", breitT: "x", lang: "24 − 2x", innen: "A(x)" }) : i === 3 ? ufer(svg, 6, { links: "6 m", breitT: "6 m", innen: "?" }) : spiel(svg, 4200, t => { const a = weich(t, 300, 1100), b = weich(t, 1500, 1200), c = weich(t, 2900, 1000), x = 6 - 3.4 * a + 5.6 * b - 2.2 * c; ufer(svg, x, { innen: zahl(x * (24 - 2 * x), 0) + " m²", ...(c === 1 ? { links: "6 m", breitT: "6 m", lang: "12 m" } : {}) }); }) }); }

/* Schluss: der größte Platz am Wasser, dann kommt die Flut */
let endeLauf = 0;
async function szeneFlut() {
  const ziel = $("szene-ende"), blase = $("blase-ende"), lauf = ++endeLauf, alt = () => lauf !== endeLauf || !ziel.offsetHeight, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; };
  ziel.innerHTML = '<svg role="img" aria-label="Der größte Platz am Wasser, 12 Meter lang und 6 Meter breit. Die Flut ist gekommen und bedeckt die Hälfte. Professor Daumen steht bis zum Bauch im Wasser, auf seinem Kopf sitzt eine Ente."></svg>'; const svg = ziel.firstChild; blase.hidden = true;
  const X = 372, z = o => ufer(svg, 6, { prof: [X, 262, "stolz", .8], ...o }), letzt = "„Größer ging nicht. Kleiner schon.“", nass = { prof: [X, 262, "verlegen", .8], ente: true, flut: 212 };
  if (!ruhig) {
    z({ lang: "12 m", breitT: "6 m" }); sag("„72 m². Größer geht es nicht.“"); await warte(2300); if (alt()) return; blase.hidden = true;
    await zeitSpanne(2600, alt, u => z({ flut: 296 - 84 * u, welle: u * 14, prof: [X, 262, u > .35 ? "erschrickt" : "stolz", .8] })); if (alt()) return;
  }
  z(nass); sag(letzt);
}
beimZeigen.ende = szeneFlut;
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-regler", { gesicht: "verlegen", satz: "„6 m. Ich habe in die falsche Richtung gezogen.“" });
nachHilfe("a-selbst-2", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen", satz: "„23 cm² als Größtes. Dabei waren es am Anfang schon 48.“" });
starten();
