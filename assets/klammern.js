"use strict";
/* Lektion Klammern auflösen: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend, wie bei den binomischen Formeln: x² orange, x blau, Zahlen ohne x lila. */
const FQ = "var(--klein)", FX = "var(--gross)", FZ = "var(--z)", FARBE = { q: FQ, x: FX, z: FZ }, TON = { q: "t-klein", x: "t-gross", z: "t-z" };
const neuBild = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 92); // Wiederholknopf rechts oben

/* Terme nicht mitten in der Klammer umbrechen: feste Leerzeichen in jeder Klammer und hinter jedem Rechenzeichen */
const FEST = "\u00a0", festMachen = t => t.replace(/\([^()]{1,14}\)/g, k => k.replace(/ /g, FEST)).replace(/([+−·:=≠]) (?=[\dx(−?])/g, "$1" + FEST).replace(/([\dx²)]) (?=[+−·])/g, "$1" + FEST);
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data) e.data = t; } return; }
  if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));

/* ---------- Terme lesen: a·x² + b·x + c ----------
   Gibt { k: [c, b, a], roh } zurück. roh: Es stimmt vielleicht schon, ist aber noch nicht fertig zusammengefasst. null: nicht lesbar. */
function liesTerm(text) {
  let s = text.toLowerCase().split("=").pop().replace(/\s/g, "").replace(/[−–—]/g, "-").replace(/[·*×∙•]/g, "*").replace(/²/g, "^2").replace(/,/g, ".");
  if (!s || !/^[-+*^().\dx]+$/.test(s) || /x\d/.test(s)) return null;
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
    while (i < s.length && !kaputt && s[i] !== "+" && s[i] !== "-" && s[i] !== ")") { if (s[i] === "*") { i++; if (/[-+)]/.test(s[i] ?? ")")) { kaputt = true; break; } } f = faktor(); k = mal(k, f.k); x += f.x; z += f.z; }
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
/* Farbe je Glied, fürs Heft (html) und fürs Bild (tspan) */
const TEILE = /(\d*x²|\d*x|\d+|\?)/, artVon = t => /x²$/.test(t) ? "q" : /x$/.test(t) ? "x" : /^\d+$/.test(t) ? "z" : "";
const bunt = t => t.split(TEILE).map(s => artVon(s) ? `<span class="${{ q: "t1", x: "t3", z: "t2" }[artVon(s)]}">${s}</span>` : s).join("");
function zeile(p, t, px = 48, { anker = "middle", farbig = true } = {}) {
  const e = gr(schrift(p, "", "", anker), px); e.setAttribute("xml:space", "preserve");
  t.split(TEILE).forEach(s => { if (s) e.append(el("tspan", { class: s === "?" ? "t-klein" : farbig && artVon(s) ? TON[artVon(s)] : "" }, s)); }); return e;
}

/* Denkfehler, die bei jeder Aufgabe vorkommen können */
function allgemein(k, soll) {
  const da = [2, 1, 0].filter(p => soll[p]), nur = da.length === 1 ? da[0] : -1, b = k.map(Math.abs), s = soll.map(Math.abs);
  if (nur === 1 && gleich(k, [soll[1], 0, 0])) return "Die Zahl stimmt. Es fehlt nur noch das x dahinter.";
  if (nur === 2 && gleich(k, [0, soll[2], 0])) return "Fast. x · x ist x², nicht x.";
  if (nur === 0 && gleich(k, [0, soll[0], 0])) return "Die Zahl stimmt. Ein x gehört hier aber nicht dazu.";
  if (gleich(b, s)) { const f = da.filter(p => k[p] !== soll[p]); return f.length === 1 ? `Fast. Prüf noch einmal das Vorzeichen von ${glied(soll[f[0]], f[0])}.` : "Fast. Prüf noch einmal die Vorzeichen."; }
  if (soll[0] && soll[1] && !k[0] && !k[2] && !soll[2] && (b[1] === Math.abs(soll[0] + soll[1]) || b[1] === s[0] + s[1])) return "Du hast Glieder mit x und Zahlen ohne x zusammengezählt. Die bleiben getrennt.";
  const f = da.filter(p => !k[p]); if (da.length > 1 && f.length === 1 && da.every(p => p === f[0] || k[p] === soll[p])) return "Was du hast, stimmt. Es fehlt aber noch ein Glied.";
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
  for (const [z, n] of [["x", "x"], ...(quadrat ? [["x²", "x Quadrat"]] : []), ["+", "plus"], ["−", "minus"]]) {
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
    if (!t) return zeig(`<p>${/x\s*\d/i.test(feld.value) ? (quadrat ? "Meinst du x²? Dann nimm die Taste x². " : "") + "Eine Zahl, die mit x malgenommen wird, schreibst du vor das x, zum Beispiel 7x." : /^\s*$/.test(feld.value) ? "Tipp zuerst deine Antwort ein." + (s.zahl ? "" : " Die Tasten über dem Feld helfen dir.") : "Das kann ich nicht lesen. " + (s.zahl ? "Gesucht ist eine Zahl." : "Schreib es zum Beispiel so: 7x + 4.")}</p>`, "hinweis");
    const frueh = !letzt && (faktor ? gut : alle && !gleich(t.k, soll) && gleich(t.k, alle));
    const ganzAmEnde = letzt && !faktor && alle && gleich(t.k, alle); // im letzten Schritt gleich das ganze Ergebnis
    if (gleich(t.k, soll) || frueh || ganzAmEnde) {
      if (t.roh) return zeig(`<p>${/[(]/.test(feld.value) ? "Der Wert stimmt. Schreib es jetzt noch ohne Klammer." : s.lang || "Der Wert stimmt. Fass es noch zusammen, so weit es geht."}</p>`, "hinweis");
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

/* ---------- Der Steg ----------
   Seitenansicht: links das Ufer mit Bank (8 Bretter) und Tisch (5 Bretter), rechts der See. Brett i liegt bei steg(i). */
const DECK = 262, BB = 26, SX = 164, HOLZ = ["#c98f4e", "#d6a163"], steg = i => [SX + i * BB, DECK, BB - 1.5, 14];
const bankTeile = (x, y) => [0, 1, 2].map(i => [x + 2, y - 74 + i * 12, 70, 10]).concat([0, 1, 2].map(i => [x - 1 + i, y - 36 + i * 5, 74 - 2 * i, 6]), [[x + 6, y - 22, 9, 22], [x + 59, y - 22, 9, 22]]);
const tischTeile = (x, y) => [0, 1, 2].map(i => [x - 2 + i, y - 56 + i * 6, 76 - 2 * i, 7]).concat([[x + 7, y - 37, 9, 37], [x + 58, y - 37, 9, 37]]);
const BANK = bankTeile(84, DECK), TISCH = tischTeile(6, DECK), STAPEL = Array.from({ length: 8 }, (_, i) => [92, DECK - 13 - i * 13, 60, 12]);
/* n: so viele Bretter liegen fest. extra: [[x, y, b, h], …] weitere Bretter. prof: { x, y, wie, dreh, blick }. */
function see(svg, { n = 20, extra = [], prof = null, oben = 0, sonne = 650 }) {
  const add = neuBild(svg, 400 - oben); svg.setAttribute("viewBox", `0 ${oben} 720 ${400 - oben}`); svg.classList.add("hell");
  add(kasten(0, oben, 720, 400 - oben, { fill: "#cdeafc" })); add(el("circle", { cx: sonne, cy: oben + 46, r: 26, fill: "#ffd23f" })); add(el("path", { d: "M150 246Q330 214 520 236T720 226V260H150Z", fill: "#9ccf84" })); add(kasten(0, 246, 720, 154, { fill: "#8cc4e2" }));
  for (let i = 1; i < 20; i += 4) { const x = SX + i * BB + BB / 2 + 13; add(kasten(x - 5, DECK + 4, 10, 130, { fill: "#7d5a35" })); }
  add(el("path", { d: `M0 ${DECK}H${SX - 4}Q176 330 210 400H0Z`, fill: "#8cc36c" }));
  const brett = (r, i) => add(kasten(...r, { fill: HOLZ[i % 2], stroke: "#6b4720", "stroke-width": 1.8, rx: 1.5 }));
  for (let i = 0; i < n; i++) brett(steg(i), i);
  extra.forEach(brett);
  if (prof) { const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${prof.x} ${prof.y}) rotate(${prof.dreh || 0}) scale(${-.8 * (prof.blick || 1)} .8)` })); g.innerHTML = profBild(prof.wie || "steht"); }
  add(el("path", { d: "M178 326q14-8 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t10 0V400H210Q190 356 178 326Z", fill: "#4a9ad0", "fill-opacity": .82 }));
  return add;
}
/* Schrift im Seebild: gleiche Farben im hellen und im dunklen Modus */
const imBild = (p, t, px = 34, f = "#24221f", anker = "middle") => { const e = gr(schrift(p, t, "", anker), px); e.style.fill = f; e.style.stroke = "#fff"; return e; };
/* Klammer mit Text über den Brettern a bis b (b zählt nicht mehr mit) */
function spanne(add, a, b, t, f = "#24221f", y = 226, px = 34) {
  const x0 = SX + a * BB + 2, x1 = SX + b * BB - 3; add(el("path", { d: `M${x0} ${y + 16}V${y}H${x1}V${y + 16}`, fill: "none", stroke: f, "stroke-width": 4 })); return t ? add(imBild([(x0 + x1) / 2, y - 26], t, px, f)) : null;
}
const flug = (von, nach, u) => { const r = misch(von, nach, u); r[1] -= 90 * Math.sin(u * Math.PI); return r; };
/* Bretter wandern vom Ende des Stegs in Bank und Tisch. t in ms, Bank ab 0, Tisch ab 2600 */
const wandern = (von, ziele, t, ab, je = 150) => ziele.map((z, i) => flug(steg(von + ziele.length - 1 - i), z, weich(t, ab + i * je, 900)));

/* ---------- Der Film: gezeichnet nach entwurf/drehbuecher/klammern.md, Bild 390 × 260 ----------
   Jedes Bild ist eine Funktion (b, t): b(teil) zeichnet, t sind Millisekunden seit Bildanfang. Bank = 8 Bretter rosa, Tisch = 5 Bretter orange, auf der Tafel und auf den leeren Plätzen.
   Nie zu sehen: wie viele Bretter bleiben. Das Ende vom Steg liegt hinter Schilf, die erste lesbare Zahl ist 11. */
const FILM = (() => {
  const ROSA = "#ff9ad5", ORA = "#ffb03a", GELB = "#ffd84a", LILA = "#8a1660", RAND = "#3b2c21", TINTE = "#24221f", NB = "\u00a0", DECK = 180, SX = 122, BB = 13, PLATZ_T = [7, 12, "#c25a00"], PLATZ_B = [12, 20, "#b3247f"];
  const gruppe = (attr, ...teile) => { const g = el("g", attr); g.append(...teile.filter(Boolean)); return g; };
  const flaeche = (d, fill, mehr = {}) => el("path", { d, fill, ...mehr }), kasten = (x, y, b, h, fill, mehr = {}) => el("rect", { x, y, width: b, height: h, fill, ...mehr });
  const zug = (d, stroke = RAND, w = 2, mehr = {}) => el("path", { d, fill: "none", stroke, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...mehr });
  const wort = (x, y, t, gr = 16, farbe = TINTE) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${farbe};stroke:none`; return e; };
  const lauf = (t, ab, ms) => Math.min(Math.max((t - ab) / ms, 0), 1), zw = (a, b, u) => a + (b - a) * u;

  Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`; return {
    augenhoch: a(-9.8) + a(3.8) + '<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>' + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7) }; })());
  /* Das breite Lächeln steht still, nur die Augen wandern. u: 0 geradeaus, 1 nach unten. tropfen: Schweiß */
  const gefroren = (u, tropfen) => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, a = x => `<ellipse cx="${x}" cy="-116" rx="6.8" ry="8.6" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="${x + .3 - 2 * (1 - u)}" cy="${-117 + 6.6 * u}" r="2.6" fill="#1d1a19"/>`;
    return a(-10.4) + a(4.6) + s("M-17-128.6q4-3.6 9-1.6M1.4-129.8q5-3.2 10 .8", "#8f8779", 2.6) + `<path d="M-11.4-101.4Q-2-97.6 10-103.8Q8.6-90.6-1.6-90.6Q-10-91-11.4-101.4Z" fill="#fff" stroke="${R}" stroke-width="1.4"/>` + s("M-10-96.4Q-1.6-93.6 8.6-97.4M-6.4-99.8V-92.4M-1.6-99.4V-90.8M3.6-100.6V-91.4", R, .9) + (tropfen ? '<path d="M-19-122q-3.6 5.6 0 7q3.8-1.4 0-7z" fill="#a9dcf5" stroke="#3f8fd2" stroke-width="1"/>' : ""); };
  /* greift: Punkt im Bild für die vordere Hand. augen: fertiges Gesicht als Zeichnung. mehr: Angaben wie bei profBild */
  function professor({ x, y, gr = 150, wie = "steht", greift, spiegel = false, dreh = 0, augen, ...mehr }) {
    const m = gr / 160, o = { ...PROFFIGUR.HALTUNG[wie], ...mehr };
    if (greift) { const dx = (greift[0] - x) / m * (spiegel ? -1 : 1) + 10, dy = (greift[1] - y) / m + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; o.arm = [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; }
    const g = el("g", { transform: `translate(${x} ${y}) rotate(${dreh}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = PROFFIGUR.profBild(["steht", o]); if (augen) g.querySelector(".gesicht").innerHTML = augen; return g;
  }
  function kind({ x, y, gr, hemd, haar, zeigt = false }) {
    const k = el("g", { transform: `translate(${x} ${y}) scale(${gr / 102})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: RAND, "stroke-width": 1.6 });
    k.append(zug("M-7 0V-34M7 0V-34", "#2f4870", 9), flaeche("M-14-36Q-14-68 0-70Q14-68 14-36Z", hemd), zug(`M-11-60L-24-42M11-60L${zeigt ? "36-84" : "24-42"}`, "#f2c6a0", 7), el("circle", { cy: -84, r: 15, fill: "#f2c6a0" }), flaeche("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", haar));
    for (const p of [-5, 5]) k.append(el("circle", { cx: p + (zeigt ? 2 : 0), cy: -82, r: 1.7, fill: "#1d1a19", stroke: "none" })); k.append(zug("M-5-75.5Q0-72 5-75.5", RAND, 1.6)); return k;
  }
  function denkblase({ x, y, b, h, kopf, op = 1 }, ...inhalt) { const g = el("g", { opacity: op }); gedankenblase(t => g.append(gruppe({ transform: "scale(.5)" }, t)), { x: x * 2, y: y * 2, b: b * 2, h: h * 2, kopf: kopf.map(v => v * 2) }); g.append(...inhalt.filter(Boolean)); return g; }

  /* Steg: x, y = linke obere Ecke von Brett 0, b = Brettbreite, n = so viele liegen. leer: [[von, bis, Farbe], …] gestrichelte leere Plätze */
  const HOLZTON = ["#c98f4e", "#d6a163"], brettchen = (x, y, b, h, i = 0) => kasten(x, y, b, h, HOLZTON[i % 2], { rx: 1, stroke: "#6b4720", "stroke-width": 1.2 });
  function bretter({ x, y, b, n, leer = [], h = b * .6 }) {
    const g = gruppe({}); for (let i = 1; i < 20; i += 4) if (i < n) g.append(kasten(x + (i + .5) * b, y + 2, b * .36, 90, "#7d5a35")); for (let i = 0; i < n; i++) g.append(brettchen(x + i * b, y, b - .8, h, i));
    for (const [v, z, f] of leer) for (let i = v; i < z; i++) g.append(kasten(x + i * b + 1, y, b - 2.4, h, "#ffffff80", { rx: 1, stroke: f, "stroke-width": 1.8, "stroke-dasharray": "3 2.4" })); return g;
  }
  const wasser = (x, y, b = 400, op = .85) => flaeche(`M${x} ${y}` + "q7-4 14 0".repeat(Math.ceil(b / 14)) + `V270H${x + 20}Q${x + 10} ${y + 24} ${x} ${y}Z`, "#4a9ad0", { "fill-opacity": op });
  function schilf(x, y, m = 1) { const g = el("g", { transform: `translate(${x} ${y}) scale(${m})` });
    for (const [a, o, l] of [[-19, -27, 44], [-12, -15, 60], [-5, -10, 50], [2, 4, 64], [9, 16, 52], [16, 27, 46], [-15, -4, 38], [12, 7, 36], [-1, 9, 42], [5, -3, 46]]) g.append(flaeche(`M${a - 2.6} 0Q${a - 2} ${-l * .6} ${o} ${-l}Q${a + 3} ${-l * .5} ${a + 2.6} 0Z`, "#5f9a44", { stroke: "#33601f", "stroke-width": 1 }));
    for (const [a, l] of [[-9, 58], [6, 66], [14, 50]]) g.append(zug(`M${a} 0V${-l}`, "#4d7a33", 2), zug(`M${a} ${-l + 2}V${-l + 14}`, "#6b3f1d", 5.5)); return g; }
  /* Bank aus genau 8, Tisch aus genau 5 Brettern, x, y = links unten */
  const teileBank = [[2, -74, 70, 10], [2, -62, 70, 10], [2, -50, 70, 10], [-1, -36, 74, 6], [0, -31, 72, 6], [1, -26, 70, 6], [6, -20, 9, 20], [59, -20, 9, 20]], teileTisch = [[-2, -56, 76, 7], [-1, -50, 74, 7], [0, -44, 72, 7], [7, -37, 9, 37], [58, -37, 9, 37]];
  const moebel = (teile, x, y, m) => gruppe({ transform: `translate(${x} ${y}) scale(${m})` }, ...teile.map((t, i) => brettchen(...t, i))), BANKORT = [66, 246, .74], TISCHORT = [4, 212, .74];
  /* Die Bretter fliegen einzeln vom Ende des Stegs an ihren Platz im Möbel. von: erstes Brett, das fehlt */
  const fliegen = (teile, [ox, oy, m], von, t, ab, je) => gruppe({}, ...teile.map((z, i) => { const u = weich(t, ab + i * je, 650), a = [SX + (von + teile.length - 1 - i) * BB, DECK, BB - .8, BB * .6], n = [ox + z[0] * m, oy + z[1] * m, z[2] * m, z[3] * m], r = a.map((v, k) => zw(v, n[k], u)); return brettchen(r[0], r[1] - 70 * Math.sin(u * Math.PI), r[2], r[3], i); }));
  const schild = (x, y, t, f) => gruppe({}, el("circle", { cx: x, cy: y, r: 11, fill: f, stroke: TINTE, "stroke-width": 1.8 }), wort(x, y + .5, t, 16)), S_BANK = () => schild(94, 180, "8", ROSA), S_TISCH = () => schild(31, 158, "5", ORA);
  const hammer = (x, y, w = 0, m = 1) => gruppe({ transform: `translate(${x} ${y}) rotate(${w}) scale(${m})` }, zug("M0 8V-22", "#a86b32", 5), kasten(-13, -31, 24, 11, "#7e8894", { rx: 2, stroke: TINTE, "stroke-width": 1.6 }));
  /* Badeentchen, x, y = Wasserlinie unter dem Bauch, 60 breit bei m = 1, Blick nach links. blick: Pupille, lid: 0 offen bis 1 zu */
  function badeente({ x, y, m = 1, spiegel = false, blick = [-.4, 0], lid = .35, spur = false }) {
    const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, stroke: "#6b4a08", "stroke-width": 1.8, "stroke-linejoin": "round", "stroke-linecap": "round" });
    g.append(flaeche("M-24-14Q-28 5-8 6H12Q30 4 30-24Q20-14 8-18Q-8-24-24-14Z", "#f7c600"), flaeche("M-2-10Q10-16 19-10Q14 0 4-1Q-2-3-2-10Z", "#e8ae00"), el("circle", { cx: -13, cy: -29, r: 15.5, fill: "#f7c600" }), zug("M-14-44q-3-7 3-9M-11-44q3-5 8-4", "#6b4a08", 2), flaeche("M-26-27Q-40-30-42-24Q-36-22-28-22Q-36-20-37-17Q-28-15-23-21Z", "#e8730c"));
    for (const ex of [-20, -9]) { g.append(el("ellipse", { cx: ex, cy: -34, rx: 5, ry: 6, fill: "#fff" }), el("circle", { cx: ex + blick[0] * 2.4, cy: -34 + blick[1] * 3, r: 2.3, fill: "#1d1a19", stroke: "none" })); if (lid) g.append(flaeche(`M${ex - 5.4}-34Q${ex - 5}-40.6 ${ex}-40.6Q${ex + 5}-40.6 ${ex + 5.4}-34L${ex + 5.4} ${-40.4 + 11 * lid}H${ex - 5.4}Z`, "#e8ae00", { "stroke-width": 1.2 })); }
    if (spur) g.append(zug("M36 2h12M38 7h18", "#fff", 2)); return g;
  }
  const spritzer = (x, y, m = 1) => gruppe({}, ...[[-46, -8, 5], [-38, -30, 7], [-22, -46, 5], [24, -48, 6], [40, -30, 7], [50, -8, 5]].map(([a, b, r]) => flaeche(`M0 ${-r * 1.7}Q${r} 0 ${r} ${r * .5}A${r} ${r} 0 0 1 ${-r} ${r * .5}Q${-r} 0 0 ${-r * 1.7}Z`, "#e8f5fc", { stroke: "#4a9ad0", "stroke-width": 1.5, transform: `translate(${x + a * m} ${y + b * m}) rotate(${a * .9}) scale(${m})` })));

  /* Ufer links, Steg, Wasser davor, Schilf dort, wo später das Ende ist. nah: Kamera tiefer und näher */
  function ufer(b, { n = 20, leer = [], sonne = 350, x = SX, y = DECK, bb = BB, hor = 0, nah = false, h }) {
    b(kasten(0, 0, 390, 260, "#cdeafc")); b(el("circle", { cx: sonne, cy: 30, r: 15, fill: "#ffd23f" })); b(flaeche("M60 176Q180 148 280 168T400 160V200H60Z", "#9ccf84", { transform: `translate(0 ${hor})` })); b(kasten(0, 176 + hor, 390, 90, "#8cc4e2"));
    b(bretter({ x, y, b: bb, n, leer, h })); b(flaeche(`M-300 ${y}H${x - 1}Q${x + 6} ${y + 40} ${x + 22} 264H-300Z`, "#8cc36c")); b(wasser(x + 8, y + 34 + hor * .3, 560));
    for (const [i, u, m] of nah ? [[5.9, 46, 1.1], [4.4, 52, .82], [7.1, 50, 1.32], [8.1, 50, 1.2], [8.95, 50, 1.15]] : [[4.7, 50, .72], [7.5, 47, .95], [5.9, 48, 1.05], [8.8, 49, .6]]) b(schilf(x + bb * i, y + u, m));
  }
  function rechentafel(b, breit, teile, gr = 32) { b(zug(`M22 60V${DECK + 8}M100 60V${DECK + 8}`, "#7a4b2a", 6)); b(kasten(6, 10, breit, 52, "#2c5446", { rx: 5, stroke: "#8a5a32", "stroke-width": 6 })); const t = wort(18, 37, null, gr); t.setAttribute("text-anchor", "start"); teile.forEach(([s, f]) => { const e = el("tspan", {}, s); e.style.fill = f || "#fff"; t.append(e); }); b(t); }

  const BILDER = [
    [2900, (b, t) => { // 1 Aus dem Steg sollen Bank und Tisch werden. Wie lang ist er dann noch?
      ufer(b, { sonne: 160 }); rechentafel(b, 112, [["20"]], 34); b(kind({ x: 42, y: 238, gr: 84, hemd: "#3f8fd2", haar: "#8b3a1c", zeigt: true })); b(kind({ x: 92, y: 244, gr: 78, hemd: "#e8730c", haar: "#6d431a" }));
      const da = lauf(t, 1300, 250); b(professor({ x: 176, y: DECK + 1, gr: 112, gesicht: da ? "augenhoch" : "freundlich", spiegel: !!da })); b(badeente({ x: 342 - 12 * lauf(t, 0, 2900), y: 230, m: .72 }));
      b(denkblase({ x: 2, y: 72, b: 116, h: 70, kopf: [66, 154], op: lauf(t, 200, 250) }, moebel(teileBank, 18, 122, .44), wort(60, 106, "+", 18), moebel(teileTisch, 70, 122, .44)));
      if (da) b(denkblase({ x: 196, y: 6, b: 176, h: 92, kopf: [196, 86], op: da }, zug("M240 58V78M284 58V78M328 58V78", "#7d5a35", 5), kasten(232, 32, 104, 30, "#fff", { rx: 3, stroke: LILA, "stroke-width": 2.5, "stroke-dasharray": "6 4" }), wort(284, 48, "?", 26, LILA)));
    }],
    [2500, (b, t) => { // 2 Acht Bretter werden die Bank
      const da = t > 1750, schlag = 10 * Math.sin(t / 60) * (t > 300 && !da ? 1 : 0);
      ufer(b, { n: t < 250 ? 20 : 12, leer: t < 250 ? [] : [PLATZ_B] }); rechentafel(b, da ? 142 : 112, da ? [["20" + NB + "−" + NB], ["8", ROSA]] : [["20"]], 34);
      if (t >= 250) b(fliegen(teileBank, BANKORT, 12, t, 250, 110)); if (da) b(S_BANK()); b(professor({ x: 172, y: DECK + 1, gr: 108, greift: [134, 130] })); b(hammer(133, 126, -28 + schlag, .95)); b(badeente({ x: 338, y: 230, m: .72, blick: [-.6, -.8] }));
    }],
    [3000, (b, t) => { // 3 Fünf Bretter werden der Tisch, er schreibt plus
      const los = t >= 200, plus = t > 1350, fertig = t > 1850, an = [["20" + NB + "−" + NB], ["8", ROSA]];
      ufer(b, { n: los ? 7 : 12, leer: los ? [PLATZ_T, PLATZ_B] : [PLATZ_B] }); if (plus) an.push([NB + "+" + NB], ["5", ORA]); if (fertig) an.push([NB + "=" + NB + "17"]); rechentafel(b, fertig ? 262 : plus ? 194 : 142, an);
      b(moebel(teileBank, ...BANKORT)); b(S_BANK()); if (los) b(fliegen(teileTisch, TISCHORT, 7, t, 200, 110)); if (plus) b(S_TISCH());
      b(professor({ x: 158, y: DECK + 1, gr: 104, ...(fertig ? { wie: "stolz", spiegel: true } : { greift: plus ? [140, 78] : [122, 132] }) })); b(badeente({ x: 300, y: 230, m: .78, blick: [-.7, -.9], lid: .5 }));
    }],
    [4000, (b, t) => { // 4, 5 Hinter dem Schilf ist kein Steg mehr. Er zählt in der Luft weiter bis 17 und winkt.
      const x0 = -93, bb = 26, u = lauf(t, 0, 3000), x = zw(30, 336, u), da = u === 1, platz = Math.floor((x + 8 - x0) / bb), op = lauf(t, 100, 200) * (1 - lauf(t, 1700, 200));
      ufer(b, { n: 7, leer: [PLATZ_T, PLATZ_B], x: x0, bb, y: 182, h: 23, sonne: 40, hor: 36, nah: true }); for (let i = 10; i <= Math.min(platz, 16); i++) b(wort(x0 + (i + .5) * bb - .5, 194, i + 1, 16.5));
      b(badeente({ x: 330 - 116 * lauf(t, 0, 4000), y: 250, m: .85, blick: [-.4 + u, -.9], lid: .2, spur: true }));
      b(professor({ x, y: 180, gr: 144, gesicht: "stolz", spiegel: !da, ...(da ? { greift: [308 + 7 * Math.sin(t / 70), 40] } : { schritt: u * 11 * Math.PI, arm: [18 * Math.sin(u * 34), 24], arm2: [-18 * Math.sin(u * 34), -6] }) }));
      if (op) b(denkblase({ x: x + 32, y: 2, b: 112, h: 66, kopf: [x + 25, 64], op }, wort(x + 88, 35, "17", 34)));
    }],
    [2900, (b, t) => { // 6 Stille. Das Entchen schwimmt unter ihm durch, das Lächeln bleibt, nur die Augen wandern nach unten.
      const winkt = 1 - lauf(t, 600, 300), ex = zw(330, 132, lauf(t, 0, 2900)), unten = weich(t, 1250, 450);
      b(kasten(0, 0, 390, 260, "#cdeafc")); b(kasten(0, 206, 390, 60, "#8cc4e2")); b(wort(300, 112, "17", 46)); b(professor({ x: 190, y: 186, gr: 184, augen: gefroren(unten, t > 1900), greift: [128 + 10 * Math.sin(t / 70) * winkt, 30] }));
      b(wasser(-24, 224, 430)); b(badeente({ x: ex, y: 249, m: .95, blick: [-.4 + .5 * lauf(t, 900, 300), -weich(t, 800, 300)], lid: .3, spur: true }));
    }],
    [1500, (b, t) => ende(b, t)]
  ];
  /* 7 Platsch. Die Frage bleibt. t: Millisekunden seit Bildanfang, ohne t das Endbild */
  function ende(b, t = 1e5) {
    const u = lauf(t, 0, 330), s = lauf(t, 330, 450), y = zw(130, 240, u * u);
    ufer(b, { n: 7 }); rechentafel(b, 262, [["20" + NB + "−" + NB + "("], ["8", ROSA], [NB + "+" + NB], ["5", ORA], [")" + NB + "=" + NB], ["?", GELB]]); b(moebel(teileTisch, ...TISCHORT)); b(S_TISCH()); b(moebel(teileBank, ...BANKORT)); b(S_BANK());
    b(professor({ x: 316, y, gr: 140, ...(u < 1 ? { wie: "erschrickt" } : { wie: "sitzt", gesicht: "verlegen" }) })); b(flaeche("M144 226" + "q7-4 14 0".repeat(18) + "V262H144Z", "#4a9ad0", { "fill-opacity": .6 }));
    if (u === 1) { b(badeente({ x: 316, y: 143 - 46 * Math.sin(s * Math.PI), m: .8, lid: .6, blick: [-.5, .2] })); b(spritzer(314, 214 + 6 * s, zw(.6, 1.25, s))); } else b(badeente({ x: 250, y: 240, m: .8, blick: [.8, -.9], lid: 0 }));
  }
  const TEXT = "Ein Steg mit 20 Brettern. Zwei Kinder wünschen sich eine Bank und einen Tisch. Professor Daumen fragt sich, wie lang der Steg dann noch ist. 8 Bretter werden die Bank, 5 Bretter werden der Tisch. Er schreibt: 20 − 8 + 5 = 17. Dann geht er los. Er geht über das Ende hinaus in der Luft weiter, zählt bis 17 und winkt. Ein Badeentchen schwimmt unter ihm durch. Er sieht nach unten und fällt ins Wasser. Das Badeentchen landet auf seinem Kopf. Die Rechnung 20 − 8 + 5 = 17 wird rot durchgestrichen: Sie ist falsch. Der Professor fragt sich wieder, wie viele Bretter der Steg noch hat.";
  async function szene(ziel, blase, fertig = () => {}) {
    const lauf = ++filmLauf, alt = () => lauf !== filmLauf; blase.hidden = true; ziel.innerHTML = `<svg class="hell" viewBox="0 0 390 260" role="img" aria-label="${TEXT}"></svg>`;
    const svg = ziel.firstChild, male = (f, t) => { svg.replaceChildren(); f(e => e && svg.append(e), t); };
    if (ruhig) { male(ende); return fertig(); }
    for (const [ms, f] of BILDER) { await new Promise(g => { let t = 0, vor = null; male(f, 0); requestAnimationFrame(function s(jetzt) { if (alt()) return g(); if (vor !== null) t += Math.min(jetzt - vor, 100); vor = jetzt; male(f, Math.min(t, ms)); t < ms ? requestAnimationFrame(s) : g(); }); }); if (alt()) return; }
    fertig();
  }
  return { szene, badeente, TEXT };
})();

/* ---------- 1 Der Steg ---------- */
const S1 = $("b-steg-1"), GRAU = "#4f4a43", LILA = "#8a1660", ORANGE = "#b84a00";
/* t < 0: der Steg am Anfang, Bank und Tisch nur gestrichelt */
function abbauen(t) {
  const vor = t < 0, b = vor ? 0 : weich(t, 0, 300), n = vor ? 20 : t < 2800 ? 12 : 7, extra = vor ? [] : [...wandern(12, BANK, t, 400), ...(n === 7 ? wandern(7, TISCH, t, 2800) : [])], add = see(S1, { n, extra, oben: 40, sonne: 430 });
  const strich = { fill: "#ffffff60", stroke: GRAU, "stroke-width": 2.5, "stroke-dasharray": "5 4" };
  if (vor) { for (const r of [...BANK, ...TISCH]) add(kasten(...r, strich)); spanne(add, 0, 20, "20 Bretter"); }
  for (const [x, w, z, h] of [[121, "Bank", "8", 74], [44, "Tisch", "5", 56]]) { add(imBild([x, 118], w, 29)); add(imBild([x, 156], z, 38, w === "Bank" ? LILA : ORANGE)); }
  if (!vor && t > 1900) spanne(add, 12, 20, "− 8", LILA, 226, 42); if (!vor && t > 4100) spanne(add, 7, 12, "− 5", ORANGE, 226, 42); if (t > 5000) spanne(add, 0, 7, "7 bleiben");
}
abbauen(-1);
aufgabe($("a-steg-1"), { frage: "Wie viele Bretter hat der Steg wirklich noch?", einheit: "Bretter", wert: 7, dann: () => spiel(S1, 5400, abbauen),
  ok: "8 + 5 = 13 Bretter sind weg, also 20 − 13 = 7. Du kannst sie auch nacheinander wegnehmen: 20 − 8 − 5 = 7. Der Professor hat die 5 vom Tisch dazugezählt, statt sie abzuziehen.",
  fehler: [{ wert: 17, text: "So hat der Professor gerechnet. Die 5 Bretter für den Tisch kommen aber nicht dazu, sie gehen auch weg." }, { wert: 13, text: "13 Bretter sind weg. Gefragt ist, wie viele übrig bleiben." }, { wert: 12, text: "Du hast nur die Bank abgezogen. Der Tisch braucht auch Bretter." }, { wert: 15, text: "Du hast nur den Tisch abgezogen. Die Bank braucht auch Bretter." }, { wert: 33, text: "Du hast alles zusammengezählt. Die Bretter für Bank und Tisch gehen aber weg." }],
  sonst: "Wie viele Bretter sind zusammen weg? Zieh sie von 20 ab.", hilfen: ["Bank und Tisch zusammen: 8 + 5 = 13 Bretter.", "20 − 13 = 7."] });
beimZeigen["steg-1"] = einmal(filmBuehne($("steg-1"), szeneFilm("klammern-1", FILM.TEXT)));

const S2 = $("b-steg-2");
function zurueckLegen(t) {
  const vor = t < 0, rueck = t >= 2600, hin = STAPEL.map((z, i) => flug(steg(19 - i), z, weich(t, 300 + i * 150, 900))), wieder = STAPEL.slice(0, 5).map((z, i) => flug(z, steg(12 + i), weich(t, 2800 + (4 - i) * 150, 900)));
  const add = see(S2, { n: vor ? 20 : 12, extra: vor ? [] : rueck ? [...STAPEL.slice(0, 3), ...STAPEL.slice(3).map((z, i) => flug(z, steg(12 + i), weich(t, 2800 + (4 - i) * 150, 900)))] : hin, oben: 40, sonne: 575 });
  // Vorher: Die 8 Bretter und ihr Platz im Stapel sind markiert, 5 davon wandern zurück
  if (vor) {
    const pfeil = (p, m, q, f) => { add(el("path", { d: `M${p}Q${m} ${q}`, fill: "none", stroke: f, "stroke-width": 5 })); const w = Math.atan2(q[1] - m[1], q[0] - m[0]), z = v => `${q[0] - 20 * Math.cos(w + v)} ${q[1] - 20 * Math.sin(w + v)}`; add(el("path", { d: `M${z(.5)}L${q}L${z(-.5)}`, fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" })); };
    for (let k = 12; k < 20; k++) add(kasten(...steg(k), { fill: "none", stroke: LILA, "stroke-width": 4 }));
    STAPEL.forEach((z, k) => add(kasten(...z, { fill: "#ffffff80", stroke: k < 3 ? LILA : ORANGE, "stroke-width": 2.5, "stroke-dasharray": "5 4" })));
    pfeil([600, 252], [420, 6], [128, 148], LILA); pfeil([160, 184], [350, 150], [534, 252], ORANGE);
    add(imBild([330, 72], "8 weg", 36, LILA)); add(imBild([330, 148], "5 zurück", 36, ORANGE)); add(imBild([424, 302], "20 Bretter")); return;
  }
  if (t > 1900 && t < 4300) spanne(add, 12, 20, "− 8", LILA, 226, 42);
  if (t >= 4300) { spanne(add, 12, 17, "+ 5", ORANGE, 226, 42); }
  if (t > 5000) spanne(add, 0, 17, "17 Bretter", "#24221f", 132);
}
zurueckLegen(-1);
folge($("a-steg-2"), [{ frage: "Wie viele Bretter hat dieser Steg am Ende?", einheit: "Bretter", wert: 17, ok: "Es fehlen 8 − 5 = 3 Bretter, also 20 − 3 = 17. Oder Schritt für Schritt: erst 8 weg, dann kommen 5 wieder dazu: 20 − 8 + 5 = 17. Hier passt diese Rechnung, denn die 5 Bretter liegen wirklich wieder auf dem Steg.",
  fehler: [{ wert: 7, text: "Du hast die 5 Bretter auch abgezogen. Sie kommen aber auf den Steg zurück." }, { wert: 3, text: "3 Bretter fehlen am Ende. Gefragt ist, wie viele auf dem Steg liegen." }, { wert: 12, text: "So viele sind es, solange alle 8 weg sind. 5 davon kommen aber zurück." }, { wert: 25, text: "Die 5 waren vorher schon im Steg. 8 gingen weg, 5 davon kommen zurück." }, { wert: 33, text: "8 Bretter gehen weg. Nur 5 kommen wieder." }],
  sonst: "Wie viele Bretter fehlen am Ende wirklich? Zieh sie von 20 ab.", hilfen: ["8 gehen weg, 5 davon kommen zurück. Es fehlen 8 − 5 = 3.", "20 − 3 = 17."] }], { zeig: i => i && spiel(S2, 5600, zurueckLegen) });

/* Breite von Text, auch wenn die Seite gerade nicht zu sehen ist */
const stift = document.createElement("canvas").getContext("2d"), breit = (t, px) => { stift.font = `600 ${px}px system-ui, sans-serif`; return stift.measureText(t).width; };
/* Setzt Stücke nebeneinander, gibt ihre Mitten zurück */
function reihe(teile, px, mitteX = 360, luft = px * .24) { const b = teile.map(t => breit(t, px)), g = b.reduce((s, v) => s + v, 0) + luft * (teile.length - 1); let x = mitteX - g / 2; return b.map(v => { const m = x + v / 2; x += v + luft; return m; }); }
/* Terme untereinander. Neue Zeilen (ab neu) erscheinen nacheinander */
function terme(svg, zeilen, { neu = zeilen.length, t = 1e6, px = 50, farbig = false } = {}) {
  const add = neuBild(svg, zeilen.length * 78 + 24), p = Math.min(px, ...zeilen.map(z => 660 / breit(z, 1e2) * 1e2));
  zeilen.forEach((z, i) => { const e = add(zeile([360, 52 + i * 78], z, p, { farbig: farbig && i === zeilen.length - 1 })); if (i >= neu) e.setAttribute("opacity", weich(t, 200 + (i - neu) * 900, 600)); });
  svg.setAttribute("aria-label", zeilen.join(", darunter: ").replace(/\?/g, "Fragezeichen").replace(/−/g, "minus"));
}
const S3 = $("b-steg-3");
function zweiZeilen(a, b, t = 1e6, neu = -1) {
  const add = neuBild(S3, 190); [["20 − (8 + 5)", a], ["20 − (8 − 5)", b]].forEach(([l, z], i) => {
    const y = 54 + i * 84, x = reihe(["20", "−", "8", "−", "5"], 44, 540, 12); add(zeile([22, y], l, 44, { anker: "start", farbig: false })); add(zeile([330, y], "=", 44));
    ["20", "−", "8"].forEach((w, n) => add(zeile([x[n], y], w, 44, { farbig: false }))); add(zeile([x[4] + 4, y], "5", 44, { farbig: false }));
    const e = add(gr(schrift([(x[2] + x[4]) / 2 + 2, y], z || "?", "t-klein"), 50)); if (i === neu) { nameFliegt(e, t, 200, [150, y]); }
    if (!z) e.setAttribute("opacity", i === (a ? 1 : 0) ? 1 : .35);
  });
}
folge($("a-steg-3"), [
  { frage: "Obere Zeile, Bank und Tisch: Welches Zeichen kommt vor die 5?", antworten: [["+", false, "Dann wäre der Steg am Ende 17 Bretter lang. So ist der Professor ins Wasser gefallen."], ["−", true, "20 − (8 + 5) = 20 − 8 − 5. Beide Zahlen gehen weg."]] },
  { frage: "Untere Zeile, 5 Bretter zurück: Welches Zeichen kommt hier vor die 5?", antworten: [["+", true, `20 − (8 − 5) = 20 − 8 + 5. Was in der Klammer abgezogen wurde, kommt wieder dazu.<br>In beiden Zeilen hat sich das Vorzeichen vor der 5 umgedreht: aus + wird −, aus − wird +. Ein Vorzeichen ist das Plus oder Minus vor einer Zahl.`], ["−", false, "Dann wären am Ende nur 7 Bretter da. Die 5 Bretter liegen aber wieder auf dem Steg."]] }],
  { zeig: i => i === 0 ? zweiZeilen("", "") : i === 1 ? zweiZeilen("−", "") : spiel(S3, 1300, t => zweiZeilen("−", "+", t, 1)) });

/* ---------- 2 Plus und Minus davor ---------- */
{ const svg = $("b-plus"), Z = ["4x + (3x − 5)", "4x + 3x − 5", "7x − 5"];
folge($("a-plus"), [{ frage: "Schreib 4x + (3x − 5) ohne Klammer und fass zusammen. Die Tasten über dem Feld schreiben x, + und − für dich.", term: "7x-5", ok: "Die Klammer fällt weg: 4x + 3x − 5. Dann 4x + 3x = 7x. Die 5 hat kein x und bleibt extra.",
  fehler: [["12x-5", "Du hast 4 mal 3 gerechnet. Zwischen 4x und der Klammer steht aber plus."], ["x-5", "Vor der Klammer steht plus. Die 3x kommen dazu."], ["x+5", "Vor der Klammer steht plus. Da dreht sich kein Vorzeichen um."]], sonst: "Lass die Klammer weg. Zähl dann nur die Glieder mit x zusammen.", hilfen: ["Vor der Klammer steht plus. Sie fällt einfach weg: 4x + 3x − 5.", "4x + 3x = 7x. Die − 5 bleibt stehen.", "Es kommt 7x − 5 heraus."] }],
  { zeig: i => i ? spiel(svg, 1900, t => terme(svg, Z, { neu: 1, t, farbig: true })) : terme(svg, [Z[0], "= ?"]) }); }

/* Die Vorzeichen in der Klammer fallen herunter und drehen sich dabei um. vor, nach: was davor und dahinter steht, glieder: [[Vorzeichen, Glied], …] */
function drehen(svg, t, { vor, glieder, nach = "" }, frage = false) {
  const px = 50, add = neuBild(svg, 236), oben = [vor, "−", "("]; glieder.forEach(([v, g], i) => oben.push(i || v === "−" ? v : "+", g)); oben.push(")"); if (nach) oben.push(nach);
  const x = reihe(oben, px), y0 = 56, y1 = 176;
  oben.forEach((w, i) => { const e = add(zeile([x[i], y0], w, px, { farbig: false })); if (i === 3 && glieder[0][0] === "+") { e.setAttribute("opacity", .4); } });
  add(zeile([x[0], y1], vor, px, { farbig: false })); if (nach) add(zeile([x[oben.length - 1], y1], nach, px, { farbig: false }));
  glieder.forEach(([v, g], i) => {
    const xi = x[3 + 2 * i], ab = 500 + i * 1500, u = weich(t, ab, 1000), y = y0 + (y1 - y0) * u, neu = v === "+" ? "−" : "+", e = gr(schrift([0, 0], u < .5 ? v : neu, u < .5 ? "" : "t-klein"), 58);
    const d = Math.max(Math.abs(Math.cos(u * Math.PI)), .06); e.setAttribute("transform", `translate(${xi} ${y}) scale(${d} 1)`); if (u > 0) add(e);
    const q = add(zeile([x[4 + 2 * i], y1], g, px, { farbig: false })); q.setAttribute("opacity", frage ? 1 : weich(t, ab - 200, 300));
    if (u > 0 && u < 1) add(linie([xi, y0 + 34], [xi, y1 - 34], { stroke: FQ, "stroke-width": 2, "stroke-dasharray": "4 7" }));
    if (frage && i === glieder.length - 1) add(gr(schrift([xi, y1], "?", "t-klein"), 58));
  });
}
{ const svg = $("b-minus"), Z = "10x − (3x + 4)", D = { vor: "10x", glieder: [["+", "3x"], ["+", "4"]] };
folge($("a-minus"), [
  { frage: "Welches Zeichen kommt vor die 4?", antworten: [["+", false, "Dann ziehst du nur 3x ab und zählst 4 dazu. In der Klammer stehen aber 3x und 4 zusammen, beides soll weg."], ["−", true, "Beide Vorzeichen drehen sich um: 10x − 3x − 4."]] },
  { frage: "Fass 10x − 3x − 4 zusammen.", term: "7x-4", ok: "10x − 3x = 7x. Die 4 bleibt extra. Also ist 10x − (3x + 4) = 7x − 4.", fehler: [["13x-4", "Vor 3x steht ein Minus. 3x gehen weg."], ["7x+4", "Fast. Vor der 4 steht ein Minus, das bleibt."]], sonst: "Rechne nur mit den Gliedern, die ein x haben. Die 4 bleibt extra.", hilfen: ["10x und 3x haben beide ein x: 10x − 3x = 7x.", "Die − 4 bleibt stehen: 7x − 4."] }],
  { zeig: i => i === 0 ? drehen(svg, 2000, D, true) : ($("regel-minus").hidden = false, i === 1) ? spiel(svg, 3200, t => drehen(svg, t, D)) : (() => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); spiel(svg, 2000, t => terme(svg, [Z, "10x − 3x − 4", "7x − 4"], { neu: 2, t, farbig: true })); })() }); }
{ const svg = $("b-heft-minus"), D = { vor: "8x", glieder: [["+", "2x"], ["−", "5"]], nach: "+ 1" }; drehen(svg, 1e6, D); beimZeigen["heft-minus"] = einmal(() => spiel(svg, 3200, t => drehen(svg, t, D))); }
$("heft-1").innerHTML = heftSchritte([
  ["Schreib die Aufgabe ab. Schau, was vor der Klammer steht: ein Minus.", "8x − (2x − 5) + 1"],
  ["Lass Minus und Klammer weg und dreh jedes Vorzeichen in der Klammer um. Aus 2x wird − 2x, aus − 5 wird + 5. Die 1 steht nicht in der Klammer. Vor ihr bleibt das Plus.", "= 8x − 2x + 5 + 1"],
  ["Fass zusammen: 8x − 2x = 6x und 5 + 1 = 6.", `= ${bunt("6x + 6")}`],
  ["Mach eine Probe. Setz für x eine Zahl ein, zum Beispiel 4. In der Aufgabe: 32 − (8 − 5) + 1 = 30. Im Ergebnis: 24 + 6 = 30.", "30 = 30"]]);
{ const svg = $("b-minus-2"), Z = ["9 − (2x − 4)", "9 − 2x + 4", "13 − 2x"];
folge($("a-minus-2"), [{ frage: "Was kommt heraus?", term: "13-2x", ok: "Aus 2x wird − 2x, aus − 4 wird + 4: 9 − 2x + 4. Dann 9 + 4 = 13. Du darfst auch −2x + 13 schreiben, das ist dasselbe.",
  fehler: [["5-2x", "Du hast nur das erste Vorzeichen umgedreht. Auch das Minus vor der 4 dreht sich um, daraus wird plus."], ["5+2x", "Vor der Klammer steht ein Minus. Dann dreht sich jedes Vorzeichen in der Klammer um."], ["7x+4", "9 hat kein x, 2x hat eins. Die beiden darfst du nicht zusammenrechnen."], ["7x-4", "9 hat kein x, 2x hat eins. Die beiden darfst du nicht zusammenrechnen."], ["11x", "Zahlen ohne x und Glieder mit x bleiben getrennt."]],
  sonst: "Lass Minus und Klammer weg und dreh beide Vorzeichen in der Klammer um. Zähl dann die Zahlen ohne x zusammen.", hilfen: ["Beide Vorzeichen drehen sich um: 9 − 2x + 4.", "Die Zahlen ohne x: 9 + 4 = 13. Die − 2x bleibt extra.", "Es kommt 13 − 2x heraus."] }],
  { zeig: i => i ? spiel(svg, 1900, t => terme(svg, Z, { neu: 1, t, farbig: true })) : terme(svg, [Z[0], "= ?"]) }); }

/* ---------- 3 Zahl mal Klammer ---------- */
const schachtel = (add, x, y) => { add(kasten(x, y, 78, 56, { rx: 5, fill: "#c99a5b", stroke: "#6b4720", "stroke-width": 3 })); add(kasten(x + 8, y + 8, 62, 40, { rx: 3, fill: "#fff" })); const t = gr(schrift([x + 39, y + 29], "x"), 34); t.style.fill = "#1259a8"; t.style.stroke = "none"; add(t); };
const schraube = (add, x, y) => { const g = add(el("g", { transform: `translate(${x} ${y})`, stroke: "#4c525c", "stroke-width": 2, "stroke-linejoin": "round" })); g.append(el("path", { d: "M-5 8H5V36L0 46L-5 36Z", fill: "#b9c0ca" }), el("path", { d: "M-6 15L6 19M-6 23L6 27M-6 31L6 35", fill: "none" }), kasten(-11, 0, 22, 9, { rx: 3, fill: "#8d95a1" })); };
function paeckchen(svg, t) {
  const add = neuBild(svg, 330), vor = t < 0, X = [18, 214, 410], b = 186;
  X.forEach(x => { add(kasten(x, 20, b, 116, { rx: 10, fill: "#efdfbd", stroke: "#8a6a3e", "stroke-width": 3 })); add(gr(schrift([x + b / 2, 170], "x + 2"), 38)); });
  X.forEach((x, i) => { const u = vor ? 0 : weich(t, 300 + i * 350, 900); schachtel(add, ...misch([x + 20, 50], [60 + i * 88, 212], u)); for (let j = 0; j < 2; j++) schraube(add, ...misch([x + 120 + j * 36, 54], [414 + (i * 2 + j) * 44, 218], vor ? 0 : weich(t, 1700 + i * 350 + j * 120, 900))); });
  if (vor) return add(gr(schrift([360, 262], "zusammen ?"), 44));
  const o = [[186, "3x", 1500, "t-gross"], [360, "+", 3400, ""], [524, "6", 3400, "t-z"]]; for (const [x, w, ab, k] of o) add(gr(schrift([x, 302], w, k), 48)).setAttribute("opacity", weich(t, ab, 400));
}
{ const svg = $("b-mal-1"); folge($("a-mal-1"), [{ frage: "Schreib 3 · (x + 2) ohne Klammer und fass zusammen. Das Bild hilft dir.", term: "3x+6", lang: "Stimmt, du hast alle drei Päckchen aufgeschrieben. Zähl jetzt noch die x zusammen und dann die Zahlen.", ok: "3 Schachteln sind 3x, und 3 · 2 = 6 Schrauben lagen daneben. Also ist 3 · (x + 2) = 3x + 6.",
  fehler: [["3x+2", "2 Schrauben liegen in jedem Päckchen lose, nicht nur in einem."], ["x+6", "Du hast nur die losen Schrauben mal 3 genommen. In jedem Päckchen ist aber auch eine Schachtel."], ["x+2", "So viele sind in einem Päckchen. Es sind aber drei."], ["3x+5", "Du hast 3 + 2 gerechnet. Es sind dreimal 2 lose Schrauben."]], sonst: "Zähl die Schachteln und die losen Schrauben getrennt.", hilfen: ["Es sind 3 Schachteln, in jeder x Schrauben. Zusammen 3x.", "Lose sind 3 · 2 = 6 Schrauben.", "Alles zusammen: 3x + 6."] }],
  { zeig: i => i ? spiel(svg, 4000, t => paeckchen(svg, t)) : paeckchen(svg, -1) }); }

/* Maßlinie, waagrecht (Text darunter oder darüber) oder senkrecht (Text links) */
function mass(add, p, q, t, { ueber = false, px = 36 } = {}) {
  if (!t) return null; const w = p[1] === q[1], s = { stroke: "var(--leise)", "stroke-width": 3 }; add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 8], [r[0], r[1] + 8], s) : linie([r[0] - 8, r[1]], [r[0] + 8, r[1]], s));
  return add(zeile(w ? [(p[0] + q[0]) / 2, p[1] + (ueber ? -26 : 32)] : [p[0] - 16, (p[1] + q[1]) / 2], t, px, { anker: w ? "middle" : "end", farbig: false }));
}
/* Rechteck aus Feldern. w: Breiten in Pixeln, h: Höhen von unten. unten, links: Beschriftung. f: Felder von links nach rechts, erst die untere Reihe, je [Text, Art q/x/z].
   Gibt Rechtecke und Texte zurück. */
function flaeche(svg, { w, h, unten = [], links = [], f = [], x = 150, y = 18, gesamt = "", holz = [] }) {
  const B = w.reduce((s, v) => s + v, 0), H = h.reduce((s, v) => s + v, 0), add = neuBild(svg, y + H + (gesamt ? 124 : 68)), r = [], s = []; let yy = y + H;
  h.forEach((hh, j) => { yy -= hh; let xx = x; w.forEach((ww, i) => { const n = j * w.length + i, [t = "", art = ""] = f[n] || [], k = [xx, yy, ww, hh];
    r[n] = add(kasten(...k, { fill: FARBE[art] || "var(--text)", "fill-opacity": art ? .2 : .05, stroke: FARBE[art] || "var(--leise)", "stroke-width": 3 }));
    if (holz.includes(n)) { for (let q = 0; q < ww - 2; q += 24) add(kasten(xx + q + 1, yy + 2, Math.min(22, ww - q - 2), hh - 4, { fill: HOLZ[(q / 24) % 2], stroke: "#6b4720", "stroke-width": 1.5 })); }
    if (t) { const e = add(gr(schrift([xx + ww / 2, yy + hh / 2], t, t === "?" ? "t-klein" : TON[art] || ""), Math.min(t === "?" ? 48 : 40, ww / Math.max(1.2, t.length * .62), hh * .85))); s[n] = e; if (holz.includes(n)) { e.style.fill = "#24221f"; e.style.stroke = "#fff"; e.setAttribute("class", ""); } }
    xx += ww; }); mass(add, [x - 16, yy + 1], [x - 16, yy + hh - 1], links[j]); });
  let xx = x; w.forEach((ww, i) => { mass(add, [xx + 1, y + H + 16], [xx + ww - 1, y + H + 16], unten[i]); xx += ww; });
  if (gesamt) mass(add, [x, y + H + 74], [x + B, y + H + 74], gesamt);
  return { add, r, s, x, y, B, H };
}
/* Texte fliegen nacheinander vom Rand in ihre Felder */
const hinein = (g, t, folge, ab = 300, ms = 900) => folge.forEach((n, i) => nameFliegt(g.s[n], t, ab + i * ms, [g.x - 60, g.y + g.H / 2], [g.r[n]]));

{ const svg = $("b-mal-2"), M = { w: [280, 188], h: [150], unten: ["x", "5"], links: ["4"] }, zeig = (a, b, t = 1e6, neu = []) => hinein(flaeche(svg, { ...M, f: [[a, a === "?" ? "" : "x"], [b, b && b !== "?" ? "z" : ""]] }), t, neu);
folge($("a-mal-2"), [
  { frage: "Welche Fläche hat der linke Teil?", term: "4x", ok: "x lang und 4 hoch: 4 · x = 4x.", fehler: [["x+4", "Du hast zusammengezählt. Die Fläche ist Länge mal Höhe."], ["x", "x ist nur die Länge. Die Fläche ist Länge mal Höhe."], ["4x+5", "Das x ist die Länge vom linken Teil. Die 5 gehört zum rechten Teil."]], sonst: "Der linke Teil ist x lang und 4 hoch. Fläche ist Länge mal Höhe.", hilfen: ["Der linke Teil ist x lang und 4 hoch.", "4 · x schreibt man kurz 4x."] },
  { frage: "Welche Fläche hat der rechte Teil?", term: "20", ok: "5 lang und 4 hoch: 4 · 5 = 20. Beide Teile zusammen: 4 · (x + 5) = 4x + 20. Die 4 wird mit jedem Glied in der Klammer malgenommen, mit x und mit 5.", fehler: [["5", "5 ist nur die Länge. Der rechte Teil ist auch 4 hoch."], ["9", "Du hast 5 + 4 gerechnet. Die Fläche ist Länge mal Höhe."]], sonst: "Der rechte Teil ist 5 lang und 4 hoch.", hilfen: ["Der rechte Teil ist 5 lang und 4 hoch.", "4 · 5 = 20."] }],
  { ende: "4x+20", zeig: i => i === 0 ? zeig("?", "") : i === 1 ? zeig("4x", "?") : spiel(svg, 2300, t => zeig("4x", "20", t, [0, 1])) }); }

/* Drei Zeilen, jede bekommt „dasselbe“ oder „etwas anderes“ */
{ const svg = $("b-schreib"), M = { w: [150, 80], h: [122], x: 300, unten: ["x", "3"], links: ["5"], f: [["5x", "x"], ["15", "z"]] };
  const Z = [["(x + 3) · 5", true, "Hier ist nur getauscht: erst die Klammer, dann die 5."], ["5x + 15", true, "5 · x = 5x und 5 · 3 = 15."], ["5x + 3", false, "Hier wurde nur das x mit 5 malgenommen. Die 3 muss auch mal 5 genommen werden, das gibt 15."]];
  flaeche(svg, { ...M, f: [], x: 220, w: [195, 90], h: [150] }); let offen = Z.length; const aus = $("a-schreib");
  $("p-schreib").insertAdjacentHTML("beforebegin", '<p class="kern">Tipp in jeder Zeile an: Ist das dasselbe wie 5(x + 3) oder etwas anderes?</p>');
  Z.forEach(([t, ja, grund]) => { const li = document.createElement("li"); li.innerHTML = `<b>${t}</b><span></span>`;
    for (const [w, a] of [["dasselbe", true], ["etwas anderes", false]]) { const b = document.createElement("button"); b.type = "button"; b.textContent = w; b.setAttribute("aria-label", `${t}: ${w}`); li.lastChild.append(b);
      b.onclick = () => { if (li.classList.contains("gut")) return; const gut = a === ja; aus.className = "antwort " + (gut ? "ok" : "hinweis");
        aus.innerHTML = `<p>${gut ? "<strong>Richtig.</strong> " + grund : ja ? "Rechne nach. Das Rechteck im Bild hat zwei Teile: 5 · x und 5 · 3." : "Schau auf den rechten Teil im Bild. Er ist 3 lang und 5 hoch. Wie groß ist er?"}</p>`;
        if (gut) { li.classList.add("gut"); b.classList.add("an"); li.querySelectorAll("button").forEach(x => { if (x !== b) x.hidden = true; }); if (!--offen) { aus.querySelector("p").insertAdjacentHTML("beforeend", " Im Bild siehst du es: Gedreht ist das Rechteck genauso groß."); geloest(aus, aus); spiel(svg, 2300, kippen); } } inSicht(aus); }; }
    $("p-schreib").append(li); });
  function kippen(t) { // Das Rechteck dreht sich: Aus 5 · (x + 3) wird (x + 3) · 5
    const u = weich(t, 500, 1300), add = neuBild(svg, 330), [a, b, h] = [156, 78, 130], g = add(el("g", { transform: `translate(360 145) rotate(${-90 * u})` }));
    for (const [x, w, art] of [[-120, a, "x"], [36, b, "z"]]) g.append(kasten(x, -h / 2, w, h, { fill: FARBE[art], "fill-opacity": .2, stroke: FARBE[art], "stroke-width": 3 }));
    const w = -90 * u * Math.PI / 180, dreh = x => [360 + x * Math.cos(w), 145 + x * Math.sin(w)]; add(gr(schrift(dreh(-42), "5x", "t-gross"), 38)); add(gr(schrift(dreh(75), "15", "t-z"), 38));
    if (u === 0) { mass(add, [240, 226], [395, 226], "x"); mass(add, [397, 226], [474, 226], "3"); mass(add, [224, 81], [224, 209], "5"); }
    if (u === 1) { mass(add, [296, 281], [424, 281], "5"); mass(add, [280, 109], [280, 264], "x"); mass(add, [280, 32], [280, 107], "3"); }
  } }

/* Rechteck, von dem rechts ein Streifen abgeschnitten wird. t < 0: Frage */
function streifenWeg(svg, t, { n, m, rest = "", weg = "", lang = "x" }) {
  // n und m im selben Maßstab, x ist irgendeine Länge
  const e = Math.min(170 / n, 150 / m), S = m * e, H = n * e, W = 350, K = W - S, x = 110, y = 66 + (170 - H) / 2, u = t < 0 ? 0 : weich(t, 500, 900), d = (S + 12) * u, add = neuBild(svg, y + H + 68);
  const amStreifen = (w, px) => S >= 56 + px / 4 ? add(gr(schrift([x + K + d + S / 2, y + H / 2], w, "t-z"), px)) : add(gr(schrift([x + W + d + 12, y + H / 2], w, "t-z", "start"), px));
  add(kasten(x, y, K, H, { fill: "var(--text)", "fill-opacity": .09, stroke: "var(--text)", "stroke-width": 3 }));
  add(kasten(x + K + d, y, S, H, { fill: FZ, "fill-opacity": .2, stroke: FZ, "stroke-width": 3, "stroke-dasharray": "9 7" }));
  if (u) add(kasten(x + K, y, S, H, { fill: "none", stroke: "var(--leise)", "stroke-width": 2, "stroke-dasharray": "4 8" }));
  mass(add, [x, y - 16], [x + W, y - 16], lang, { ueber: true }); mass(add, [x - 16, y], [x - 16, y + H], n + ""); mass(add, [x + 1, y + H + 16], [x + K - 1, y + H + 16], `${lang} − ${m}`); mass(add, [x + K + d + 1, y + H + 16], [x + K + S + d - 1, y + H + 16], m + "");
  if (t < 0) { add(gr(schrift([x + K / 2, y + H / 2], "?", "t-klein"), Math.min(60, H * .8))); amStreifen("weg", 34); }
  else { const a = add(zeile([x + K / 2, y + H / 2], rest, Math.min(40, 180 / breit(rest, 100) * 100))); a.setAttribute("opacity", weich(t, 1700, 400)); if (u === 1) amStreifen(weg, 38); }
}
{ const svg = $("b-mal-minus"), M = { n: 6, m: 2 }; folge($("a-mal-minus"), [{ frage: "Schreib 6(x − 2) ohne Klammer.", term: "6x-12", ok: "Das ganze Rechteck war 6x groß. Der Streifen mit 6 · 2 = 12 ist weg. Also ist 6(x − 2) = 6x − 12.",
  fehler: [["6x-2", "Du hast nur das x mit 6 malgenommen. Der Streifen ist 2 breit und 6 hoch, also 12 groß."], ["6x-8", "Du hast 6 + 2 gerechnet. Vor der Klammer steht mal."], ["6x+12", "Der Streifen wird abgeschnitten. Das Minus bleibt."], ["4x", "Glieder mit x und Zahlen ohne x bleiben getrennt."], ["x-12", "Die 6 wird auch mit dem x malgenommen."]], sonst: "Wie groß war das ganze Rechteck? Wie groß ist der Streifen, der wegfällt?", hilfen: ["Das ganze Rechteck war x lang und 6 hoch: 6x.", "Der Streifen ist 2 breit und 6 hoch: 6 · 2 = 12. Er fällt weg.", "Es bleibt 6x − 12."] }],
  { zeig: i => i ? spiel(svg, 2300, t => streifenWeg(svg, t, { ...M, rest: "6x − 12", weg: "12" })) : streifenWeg(svg, -1, M) }); }

/* Beide Seiten der Gleichung mit einer eingesetzten Zahl */
function probe(svg, l, r, t = 1e6) {
  const da = l && r && r !== "?", add = neuBild(svg, 270); if (!da) { svg.setAttribute("viewBox", "0 -44 720 314"); add(gr(schrift([360, -8], "?", "t-klein"), 50)); } [[180, "4(x + 3)", l], [540, "4x + 3", r]].forEach(([x, o, u]) => { add(zeile([x, 46], o, 46, { farbig: false })); add(gr(schrift([x, 112], "x = 2", "t-gross"), 36)); add(linie([x, 136], [x, 164], { stroke: FX, "stroke-width": 4 })); add(el("path", { d: `M${x - 9} 154L${x} 166L${x + 9} 154`, fill: "none", stroke: FX, "stroke-width": 4 })); if (u) add(gr(schrift([x, 212], u, u === "?" ? "t-klein" : ""), 56)); });
  add(gr(schrift([360, 46], "="), 46)); if (da) { const e = add(gr(schrift([360, 212], "≠", "t-klein"), 60)); e.setAttribute("opacity", weich(t, 300, 400)); }
}
{ const svg = $("b-probe"); folge($("a-probe"), [
  { frage: "Wie viel ist 4(x + 3), wenn x = 2 ist?", zahl: true, term: "20", ok: "4 · (2 + 3) = 4 · 5 = 20.", fehler: [["11", "Du hast 4 · 2 + 3 gerechnet. Zuerst kommt die Klammer: 2 + 3."], ["9", "Vor der Klammer steht mal, auch wenn man den Malpunkt nicht schreibt."], ["45", "4(5) heißt 4 mal 5."]], sonst: "Rechne zuerst die Klammer aus, dann mal 4.", hilfen: ["In der Klammer steht 2 + 3 = 5.", "4 · 5 = 20."] },
  { frage: "Wie viel ist 4x + 3, wenn x = 2 ist?", zahl: true, term: "11", ok: "4 · 2 + 3 = 11. Links kommt 20 heraus, rechts 11. Das Zeichen ≠ heißt „ist nicht gleich“: Die Rechnung vom Professor ist falsch. Richtig ist 4x + 12, denn 4 · 2 + 12 = 20.<br>Kommt beide Male dasselbe heraus, probier zur Sicherheit noch eine zweite Zahl.", fehler: [["20", "Hier steht keine Klammer. Rechne zuerst 4 · 2 und zähl dann 3 dazu."], ["9", "4x heißt 4 mal x, nicht 4 plus x."], ["45", "4x heißt 4 mal x. Mit x = 2 ist das 4 · 2, nicht 42."]], sonst: "4x heißt 4 · x. Setz für x die 2 ein.", hilfen: ["4x heißt 4 · 2 = 8.", "8 + 3 = 11."] }],
  { ende: false, zeig: i => i === 0 ? probe(svg, "?", "") : i === 1 ? probe(svg, "20", "?") : probe(svg, "20", "11") }); }

/* Bögen von der Zahl vor der Klammer zu beiden Gliedern. a, b: Ergebnisse, "?" = gesucht, "" = noch nicht dran */
function boegen(svg, { vorn, g1, z2, g2, a, b, neu = 0, t = 1e6 }) {
  const add = neuBild(svg, 290), px = 54, T = [vorn, "(", g1, z2, g2, ")"], x = reihe(T, px), y = 130, fuss = y - 34;
  T.forEach((w, i) => add(zeile([x[i], y], w, px, { farbig: false })));
  const bogen = (n, hoch, f, u) => { if (!u) return; const p = [x[0] + 10, fuss], q = [n === 1 ? x[2] : (x[3] + x[4]) / 2, fuss], L = 700, e = add(el("path", { d: `M${p[0]} ${p[1]}Q${(p[0] + q[0]) / 2} ${p[1] - hoch} ${q[0]} ${q[1]}`, fill: "none", stroke: f, "stroke-width": 5 })); if (u < 1) { e.setAttribute("stroke-dasharray", L); e.setAttribute("stroke-dashoffset", L * (1 - u)); } else add(el("path", { d: `M${q[0] - 17} ${q[1] - 14}L${q[0]} ${q[1]}L${q[0] + 3} ${q[1] - 20}`, fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round" })); };
  bogen(1, 90, FX, a ? 1 : 0); bogen(2, 170, FZ, neu === 2 ? weich(t, 200, 700) : 1);
  const e1 = add(gr(schrift([x[2] - 20, 236], a, a === "?" ? "t-klein" : "t-gross"), px)), e2 = b && add(gr(schrift([(x[3] + x[4]) / 2 + 20, 236], b, b === "?" ? "t-klein" : "t-z"), px)); if (neu === 2 && e2) nameFliegt(e2, t, 900, [x[4], y]);
}
{ const svg = $("b-neg"), M = { vorn: "−2", g1: "x", z2: "−", g2: "4" }; folge($("a-neg"), [
  { frage: "Wie viel ist −2 · x?", term: "-2x", ok: "−2 · x = −2x.", fehler: [["2x", "Die Zahl vor der Klammer ist −2. Das Minus gehört dazu."]], sonst: "Du nimmst x mit −2 mal.", hilfen: ["−2 · x schreibt man kurz ohne Malpunkt.", "Es ist −2x."] },
  { frage: "Wie viel ist −2 · (−4)?", term: "8", ok: "Minus mal minus ist plus: −2 · (−4) = 8. Also ist −2(x − 4) = −2x + 8. Auch hier hat sich das Vorzeichen in der Klammer umgedreht.", fehler: [["-8", "Beide Zahlen haben ein Minus. Minus mal minus ist plus."], ["-6", "Zwischen −2 und der Klammer steht mal, nicht plus."], ["6", "Du hast 2 + 4 gerechnet. Hier steht mal."]], sonst: "Rechne 2 · 4 und überleg dann, welches Vorzeichen herauskommt.", hilfen: ["2 · 4 = 8.", "Minus mal minus ist plus. Es ist also 8."] }],
  { ende: "-2x+8", zeig: i => i === 0 ? boegen(svg, { ...M, a: "?", b: "" }) : i === 1 ? boegen(svg, { ...M, a: "−2x", b: "?" }) : spiel(svg, 2200, t => boegen(svg, { ...M, a: "−2x", b: "+ 8", neu: 2, t })) }); }

{ const svg = $("b-x-mal"), M = { w: [220, 72], h: [220], x: 200, unten: ["x", "3"], links: ["x"] }; folge($("a-x-mal"), [{ frage: "Schreib x(x + 3) ohne Klammer.", term: "x²+3x", ok: "Links liegt ein Quadrat: x · x = x². Rechts ein Streifen: x · 3 = 3x. x² und 3x sind verschieden und bleiben getrennt.",
  fehler: [["x²+3", "Du hast nur das erste Glied mit x malgenommen. Der rechte Teil ist 3 lang und x hoch."], ["2x+3", "x · x ist x², nicht 2x. Und auch die 3 wird mit x malgenommen."], ["5x", "x · x ist x², nicht 2x. x² und 3x bleiben getrennt."], ["4x", "x · x ist x², nicht x. x² und 3x bleiben getrennt."], ["4x²", "x² und 3x darfst du nicht zusammenzählen. Das eine ist ein Quadrat, das andere ein Streifen."], ["3x²", "Nimm x mit jedem Glied einzeln mal: erst x · x, dann x · 3."], ["2x+3x²", "Nimm x mit jedem Glied einzeln mal: erst x · x, dann x · 3."]], sonst: "Nimm x mit beiden Gliedern mal: erst mit x, dann mit 3.", hilfen: ["Der linke Teil ist x lang und x hoch: x · x = x².", "Der rechte Teil ist 3 lang und x hoch: 3x.", "Zusammen: x² + 3x."] }],
  { zeig: i => i ? spiel(svg, 2300, t => hinein(flaeche(svg, { ...M, f: [["x²", "q"], ["3x", "x"]] }), t, [0, 1])) : flaeche(svg, { ...M, f: [["?"], ["?"]] }) }); }

/* ---------- 4 Klammer mal Klammer ---------- */
{ const svg = $("b-kk-1"), M = { w: [210, 150], h: [210, 60], unten: ["x", "5"], links: ["x", "2"] }, zeig = (r, o, holz = [0, 3]) => flaeche(svg, { ...M, holz, f: [["x²", "q"], [r, r && r !== "?" ? "x" : ""], [o, o && o !== "?" ? "x" : ""], ["10", "z"]] });
folge($("a-kk-1"), [
  { frage: "Wie viele von den vier Feldern hat der Professor vergessen?", zahl: true, term: "2", ok: "Zwei Felder sind leer. Wer drauftritt, fällt durch.", fehler: [["4", "Vier Felder sind es insgesamt. Auf wie vielen liegen keine Bretter?"]], sonst: "Auf wie vielen Feldern im Bild liegen keine Bretter?", hilfen: ["Bretter liegen unten links und oben rechts.", "Leer sind das Feld unten rechts und das Feld oben links, also 2."] },
  { frage: "Welche Fläche hat das Feld unten rechts?", term: "5x", ok: "5 lang und x breit: 5x.", fehler: [["5x+2", "Die 2 gehört zur oberen Reihe. Unten ist das Feld x hoch."], ["x+5", "Du hast zusammengezählt. Die Fläche ist Länge mal Breite."], ["10", "10 ist das Feld oben rechts. Gefragt ist das Feld darunter."]], sonst: "Lies unten und links ab, wie lang die beiden Seiten sind.", hilfen: ["Unten steht 5, links steht x.", "5 · x = 5x."] },
  { frage: "Welche Fläche hat das Feld oben links?", term: "2x", ok: "x lang und 2 breit: 2x.", fehler: [["x+2", "Du hast zusammengezählt. Die Fläche ist Länge mal Breite."], ["x²", "x² ist das Feld darunter. Das obere ist nur 2 breit."]], sonst: "Lies unten und links ab, wie lang die beiden Seiten sind.", hilfen: ["Unten steht x, links steht 2.", "2 · x = 2x."] },
  { frage: "Zähl alle vier Felder zusammen. Wie groß ist die ganze Plattform?", term: "x²+7x+10", ok: "x² + 5x + 2x + 10 = x² + 7x + 10. Bei Klammer mal Klammer gibt es immer erst vier Teile, wenn in jeder Klammer zwei Glieder stehen.", fehler: [["x²+10", "So hat der Professor gerechnet. Es fehlen die beiden Felder 5x und 2x."], ["x²+10x+10", "5x und 2x werden zusammengezählt, nicht malgenommen."], ["8x+10", "x² ist etwas anderes als x. Es bleibt extra stehen."]], sonst: "Zähl x², 5x, 2x und 10 zusammen. Nur Glieder mit x passen zueinander.", hilfen: ["Die vier Felder: x² + 5x + 2x + 10.", "5x + 2x = 7x.", "Zusammen: x² + 7x + 10."] }],
  { zeig: i => i === 0 ? zeig("", "") : i === 1 ? zeig("?", "") : i === 2 ? zeig("5x", "?") : i === 3 ? zeig("5x", "2x") : spiel(svg, 2600, t => { const g = zeig("5x", "2x", [0, 3, ...(t > 700 ? [1] : []), ...(t > 1500 ? [2] : [])]); blinkt(g.r[1], t, 700); blinkt(g.r[2], t, 1500); }) }); }
{ const svg = $("b-heft-kk"), M = { w: [230, 150], h: [230, 75], unten: ["x", "6"], links: ["x", "3"], f: [["x²", "q"], ["6x", "x"], ["3x", "x"], ["18", "z"]] }; flaeche(svg, M); beimZeigen["heft-kk"] = einmal(() => spiel(svg, 4200, t => hinein(flaeche(svg, M), t, [0, 1, 2, 3]))); }
$("heft-2").innerHTML = heftSchritte([
  ["Schreib die Aufgabe ab.", "(x + 3)(x + 6)"],
  ["Nimm das x aus der ersten Klammer mit beiden Gliedern der zweiten mal: x · x und x · 6.", `= ${bunt("x² + 6x")} …`],
  ["Nimm die 3 aus der ersten Klammer auch mit beiden mal: 3 · x und 3 · 6. Häng das an.", `= ${bunt("x² + 6x + 3x + 18")}`],
  ["Fass zusammen: 6x + 3x = 9x. Der Rest bleibt stehen.", `= ${bunt("x² + 9x + 18")}`],
  ["Mach eine Probe, zum Beispiel mit x = 1. In der Aufgabe: 4 · 7 = 28. Im Ergebnis: 1 + 9 + 18 = 28.", "28 = 28"]]);
/* Tabelle zum Malnehmen: oben die zweite Klammer, links die erste. f: vier Texte, zeilenweise */
function tabelle(svg, oben, links, f, { neu = [], t = 1e6 } = {}) {
  const add = neuBild(svg, 300), X = [70, 220, 450, 680], Y = [12, 84, 188, 292], m = (a, i) => (a[i] + a[i + 1]) / 2, stil = { fill: "none", stroke: "var(--leise)", "stroke-width": 3 };
  oben.forEach((w, i) => { add(kasten(X[i + 1], Y[0], 230, 72, { ...stil, fill: "var(--linie)", "fill-opacity": .5 })); add(zeile([m(X, i + 1), m(Y, 0)], w, 42, { farbig: false })); });
  links.forEach((w, j) => { add(kasten(X[0], Y[j + 1], 150, 104, { ...stil, fill: "var(--linie)", "fill-opacity": .5 })); add(zeile([m(X, 0), m(Y, j + 1)], w, 42, { farbig: false }));
    oben.forEach((_, i) => { const n = j * 2 + i, r = add(kasten(X[i + 1], Y[j + 1], 230, 104, stil)), a = artVon((f[n] || "").replace(/^[−+]\s?/, "")); if (a) { r.setAttribute("fill", FARBE[a]); r.setAttribute("fill-opacity", .16); } if (f[n]) { const e = add(gr(schrift([m(X, i + 1), m(Y, j + 1)], f[n], f[n] === "?" ? "t-klein" : TON[a]), 46)); if (neu.includes(n)) nameFliegt(e, t, 200, [m(X, 0), m(Y, j + 1)], [r]); } }); });
  const e = add(gr(schrift([m(X, 0), m(Y, 0)], "·"), 50)); return e;
}
{ const svg = $("b-kk-minus"), F = ["x²", "−2x", "+5x", "−10"], T = (n, o) => tabelle(svg, ["x", "−2"], ["x", "+5"], F.map((w, i) => i < n ? w : i === n ? "?" : ""), o);
folge($("a-kk-minus"), [
  { frage: "Wie viel ist x · (−2)?", term: "-2x", ok: "x · (−2) = −2x.", fehler: [["2x", "Das Minus gehört zur 2. Plus mal minus ist minus."], ["x-2", "Hier wird malgenommen, nicht abgezogen."]], sonst: "Nimm x mit −2 mal.", hilfen: ["2 · x = 2x. Dazu kommt das Minus von der 2.", "x · (−2) = −2x."] },
  { frage: "In der unteren Reihe steht 5 · x = 5x schon da. Wie viel ist 5 · (−2)?", term: "-10", ok: "5 · (−2) = −10.", fehler: [["10", "Plus mal minus ist minus."], ["3", "Hier wird malgenommen, nicht abgezogen."], ["-7", "Hier steht mal, nicht plus."]], sonst: "Nimm 5 mit −2 mal.", hilfen: ["5 · 2 = 10.", "Plus mal minus ist minus: −10."] },
  { frage: "Zähl alle vier Felder zusammen. Was ist (x + 5)(x − 2)?", term: "x²+3x-10", ok: "x² − 2x + 5x − 10. −2x + 5x = 3x. Also ist (x + 5)(x − 2) = x² + 3x − 10.", fehler: [["x²-3x-10", "Du hast 2 − 5 gerechnet. Es sind −2x und +5x: Von 5x gehen 2x weg."], ["x²+7x-10", "Du hast 5x und 2x zusammengezählt. Vor 2x steht aber ein Minus."], ["x²-7x-10", "Vor 5x steht ein Plus. Rechne −2x + 5x."], ["x²-10", "Es fehlen die Felder −2x und +5x."]], sonst: "Zähl x², −2x, 5x und −10 zusammen. Nur −2x und 5x passen zueinander.", hilfen: ["Die vier Felder: x² − 2x + 5x − 10.", "−2x + 5x = 3x.", "Zusammen: x² + 3x − 10."] }],
  { zeig: i => i === 0 ? T(1) : i === 1 ? T(3) : i === 2 ? T(4) : spiel(svg, 1700, t => { T(4); const e = [...svg.querySelectorAll("rect")]; blinkt(e[3], t, 500); blinkt(e[5], t, 500); }) }); }

/* ---------- 5 Rückweg ---------- */
{ const svg = $("b-aus-1"), M = { w: [250, 114], h: [152], f: [["8x", "x"], ["12", "z"]] }, zeig = (l, u, ges = "", t = 1e6) => { const g = flaeche(svg, { ...M, links: [l], unten: u, gesamt: ges }); return g; };
folge($("a-aus-1"), [
  { frage: "Das Rechteck ist 8x + 12 groß. Welche ist die größte ganze Zahl, durch die du 8 und 12 teilen kannst? Diese Zahl nehmen wir als Höhe.", zahl: true, term: "4", ok: "8 : 4 = 2 und 12 : 4 = 3. Die 4 kommt vor die Klammer.", fehler: [["2", "2 geht, aber es gibt eine größere Zahl, die in beiden steckt."], ["1", "1 geht immer. Such eine größere Zahl."], ["8", "8 steckt in der 8, aber nicht in der 12."], ["12", "12 steckt in der 12, aber nicht in der 8."], ["6", "6 steckt in der 12, aber nicht in der 8."], ["3", "3 steckt in der 12, aber nicht in der 8."], ["4x", "Die 4 stimmt. x steckt in 8x, aber nicht in 12."], ["24", "24 ist ein Vielfaches von beiden. Gesucht ist eine Zahl, durch die du beide teilen kannst."], ["20", "Du hast 8 + 12 gerechnet. Gesucht ist eine Zahl, durch die du beide teilen kannst."]], sonst: "Teile 8 durch die Zahl und 12 durch die Zahl. Beides muss glatt aufgehen.", hilfen: ["8 kannst du durch 1, 2, 4 und 8 teilen.", "12 kannst du durch 1, 2, 3, 4, 6 und 12 teilen.", "Die größte Zahl, die beide Male vorkommt, ist 4."] },
  { frage: "8x + 12 = 4 · ( … ). Was steht in der Klammer?", term: "2x+3", ok: "4 · 2x = 8x und 4 · 3 = 12. Also ist 8x + 12 = 4(2x + 3).", fehler: [["2x+12", "Teile auch die 12 durch 4."], ["8x+3", "Teile auch 8x durch 4."], ["8x+12", "Das wäre noch einmal mal 4. Teile beide Glieder durch 4."], ["x+3", "4 · x ist nur 4x. Du brauchst 8x."], ["4x+8", "Du hast 4 abgezogen. Du musst durch 4 teilen."]], sonst: "Teile 8x durch 4 und teile 12 durch 4.", hilfen: ["4 mal was ist 8x? 2x.", "4 mal was ist 12? 3.", "In der Klammer steht 2x + 3."] }],
  { faktor: "4", zeig: i => i === 0 ? zeig("?", []) : i === 1 ? zeig("4", ["?", "?"]) : zeig("4", ["2x", "3"], "2x + 3") }); }
{ const svg = $("b-aus-2"), M = { w: [300, 40], h: [200], links: ["5"], f: [["5x", "x"], ["5", "z"]] };
folge($("a-aus-2"), [{ frage: "Was steht in der Klammer?", term: "x+1", ok: "5 · x = 5x und 5 · 1 = 5. Also ist 5x + 5 = 5(x + 1). Die 1 darf nicht fehlen: 5(x) wäre nur 5x.", fehler: [["x", "Mach die Probe: 5 · x ist nur 5x. Woher kommt die + 5? 5 mal was ist 5?"], ["x+0", "Mach die Probe: 5 · 0 = 0. 5 mal was ist 5?"], ["x+5", "Mach die Probe: 5 · 5 = 25. 5 mal was ist 5?"], ["5x+1", "Teile auch 5x durch 5."], ["5x+5", "Teile beide Glieder durch 5."]], sonst: "Teile beide Glieder durch 5.", hilfen: ["5 mal was ist 5x? x.", "5 mal was ist 5? 1.", "In der Klammer steht x + 1."] }],
  { faktor: "5", zeig: i => i ? spiel(svg, 1800, t => { const g = flaeche(svg, { ...M, unten: ["x", "1"], gesamt: "x + 1" }); blinkt(g.r[1], t, 500); }) : flaeche(svg, { ...M, gesamt: "?" }) }); }

/* ---------- 6 Üben ---------- */
const SU = $("b-ueben"), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ggt = (a, b) => b ? ggt(b, a % b) : a;
const aufBlatt = (z, neu) => i => i ? spiel(SU, 300 + (z.length - 1) * 900, t => terme(SU, z, { neu: 1, t, farbig: true })) : terme(SU, [z[0], "= ?"]);
const ARTEN = {
  mal() { // geführt, zwei Schritte
    const n = zw(3, 9), m = wuerfel([2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== n && !(n === 4 && v === 5) && !(n === 5 && v === 3) && !(n === 3 && v === 2))), e = Math.min(150 / n, 220 / m), M = { w: [250, m * e], h: [n * e], unten: ["x", m + ""], links: [n + ""] }, z = (a, b) => flaeche(SU, { ...M, f: [[a, a === "?" ? "" : "x"], [b, b && b !== "?" ? "z" : ""]] });
    return { was: `Am Ende sollst du ${n}(x + ${m}) ohne Klammer schreiben. Zuerst geht es nur um den linken Teil. x ist im Bild irgendeine Länge.`, ende: `${n}x+${n * m}`, zeig: i => i === 0 ? z("?", "") : i === 1 ? z(n + "x", "?") : z(n + "x", n * m + ""), schritte: [
      { frage: "Welche Fläche hat der linke Teil?", term: `${n}x`, ok: `${n} · x = ${n}x.`, fehler: [[`x+${n}`, "Die Fläche ist Länge mal Höhe, nicht plus."]], sonst: `Der linke Teil ist x lang und ${n} hoch.`, hilfen: [`Der linke Teil ist x lang und ${n} hoch.`, `${n} · x = ${n}x.`] },
      { frage: "Welche Fläche hat der rechte Teil?", term: `${n * m}`, ok: `${n} · ${m} = ${n * m}. Also ist ${n}(x + ${m}) = ${n}x + ${n * m}.`, fehler: [[`${m}`, `${m} ist nur die Länge. Nimm sie auch mal ${n}.`], [`${n + m}`, "Die Fläche ist Länge mal Höhe, nicht plus."]], sonst: `Der rechte Teil ist ${m} lang und ${n} hoch.`, hilfen: [`Der rechte Teil ist ${m} lang und ${n} hoch.`, `${n} · ${m} = ${n * m}.`] }] };
  },
  minus() {
    let b, a, c; do { b = zw(2, 6); a = b + zw(2, 6); c = zw(2, 9); } while ((a === 8 && b === 2) || (a === 10 && b === 3)); const v = wuerfel([1, -1]), z = v > 0 ? "+" : "−", um = v > 0 ? "−" : "+", T = `${a}x − (${b}x ${z} ${c})`, e = term([-v * c, a - b, 0]);
    return { was: "Schreib ohne Klammer und fass zusammen.", zeig: aufBlatt([T, `${a}x − ${b}x ${um} ${c}`, e]), schritte: [{ frage: `Was ist ${T}?`, term: e, ok: `Beide Vorzeichen drehen sich um: ${a}x − ${b}x ${um} ${c} = ${e}.`, fehler: [[term([v * c, a - b, 0]), `Du hast nur das erste Vorzeichen umgedreht. Auch vor der ${c} dreht es sich um.`], [term([-v * c, a + b, 0]), `Vor der Klammer steht ein Minus. ${b}x gehen also weg.`], [term([v * c, a + b, 0]), "So wäre es bei einem Plus vor der Klammer. Hier steht ein Minus."]], sonst: "Lass Minus und Klammer weg und dreh beide Vorzeichen in der Klammer um.", hilfen: [`Beide Vorzeichen drehen sich um: ${a}x − ${b}x ${um} ${c}.`, `${a}x − ${b}x = ${glied(a - b, 1)}. Die ${c} bleibt extra: ${e}.`] }] };
  },
  rueck() {
    let g, a, b; do { g = zw(2, 9); a = zw(1, 5); b = wuerfel([1, 1, 2, 3, 4, 5, 7]); } while (ggt(a, b) > 1 || (b === 1 && g > 5) || (g === 4 && a === 2 && b === 3) || (g === 5 && a === 1 && b === 1) || (g === 3 && a === 2 && b === 5)); const A = g * a, B = g * b, k = glied(a, 1), e = Math.min(150 / g, 200 / b), M = { w: [250, b * e], h: [g * e], f: [[A + "x", "x"], [B + "", "z"]] };
    return { was: `Rückwärts: Klammere aus ${A}x + ${B} die größte Zahl aus, die in beiden Gliedern steckt.`, faktor: g + "", zeig: i => flaeche(SU, { ...M, links: [i ? g + "" : "?"], unten: i === 0 ? [] : i === 1 ? ["?", "?"] : [k, b + ""] }), schritte: [
      { frage: `Welche ist die größte ganze Zahl, durch die du ${A} und ${B} teilen kannst?`, zahl: true, term: `${g}`, ok: `Die ${g} kommt vor die Klammer.`, fehler: [[`${g}x`, `Die ${g} stimmt. x steckt aber nicht in ${B}.`]], sonst: k => !k[1] && !k[2] && k[0] > 0 && g % k[0] === 0 ? `Durch ${k[0]} geht es, aber es gibt eine größere Zahl.` : `Teile ${A} und ${B} durch die Zahl. Beides muss glatt aufgehen.`, hilfen: [`Such eine Zahl, durch die du ${A} und auch ${B} teilen kannst.`, `${A} : ${g} = ${a} und ${B} : ${g} = ${b}. Die Zahl ist ${g}.`] },
      { frage: `${A}x + ${B} = ${g} · ( … ). Was steht in der Klammer?`, term: `${k}+${b}`, ok: `${g} · ${k} = ${A}x und ${g} · ${b} = ${B}. Also ist ${A}x + ${B} = ${g}(${k} + ${b}).`, fehler: [...(b === 1 ? [[k, `Mach die Probe: ${g} · ${k} ist nur ${A}x. ${g} mal was ist ${B}?`]] : []), [`${k}+${B}`, `Teile auch die ${B} durch ${g}.`], [`${A}x+${b}`, `Teile auch ${A}x durch ${g}.`]], sonst: `Teile ${A}x und ${B} durch ${g}.`, hilfen: [`${g} mal was ist ${A}x? ${k}.`, `${g} mal was ist ${B}? ${b}. In der Klammer steht ${k} + ${b}.`] }] };
  },
  malminus() {
    const n = zw(3, 9), m = wuerfel([2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== n && !(n === 6 && v === 2))), h = Math.random() < .5, T = h ? `(x − ${m}) · ${n}` : `${n}(x − ${m})`, e = `${n}x − ${n * m}`, M = { n, m };
    return { was: `Schreib ${T} ohne Klammer. Vom Rechteck fällt ein Streifen weg, x ist irgendeine Länge.`, zeig: i => i ? spiel(SU, 2300, t => streifenWeg(SU, t, { ...M, rest: e, weg: n * m + "" })) : streifenWeg(SU, -1, M), schritte: [{ frage: `Was ist ${T}?`, term: e, ok: `${n} · x = ${n}x und ${n} · ${m} = ${n * m}. Das Minus bleibt.`, fehler: [[`${n}x-${m}`, `Du hast nur das x mit ${n} malgenommen. Auch die ${m} wird mal ${n} genommen.`], [`x-${n * m}`, `Auch das x wird mal ${n} genommen.`], [`${n}x-${n + m}`, `Du hast ${n} + ${m} gerechnet. Es heißt mal.`]], sonst: `Nimm beide Glieder in der Klammer mal ${n}.`, hilfen: [`${n} · x = ${n}x.`, `${n} · ${m} = ${n * m}. Das Minus bleibt: ${e}.`] }] };
  },
  kk() {
    const a = zw(2, 9); let b = wuerfel([2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== a && !(a + v === 7 && a * v === 10) && !(a + v === 9 && a * v === 18))); if (kkZahl++ % 2) b = -b; if (a === 5 && b === -2) b = -3;
    const T = `(x + ${a})(x ${pm(b)})`, e = term([a * b, a + b, 1]), plus = b > 0, M = { w: [200, 20 * Math.abs(b)], h: [200, 20 * a], unten: ["x", b + ""], links: ["x", a + ""] }, V = v => (v < 0 ? "−" : "+") + Math.abs(v), F = ["x²", V(b) + "x", V(a) + "x", V(a * b)];
    return { was: `Schreib ${T} ohne Klammern und fass zusammen.${plus ? " x ist im Bild irgendeine Länge." : ""}`, zeig: i => plus ? i ? spiel(SU, 4200, t => hinein(flaeche(SU, { ...M, f: [["x²", "q"], [b + "x", "x"], [a + "x", "x"], [a * b + "", "z"]] }), t, [0, 1, 2, 3])) : flaeche(SU, { ...M, f: [["?"], ["?"], ["?"], ["?"]] }) : tabelle(SU, ["x", V(b)], ["x", V(a)], i ? F : ["?", "?", "?", "?"]), schritte: [{ frage: `Was ist ${T}?`, term: e, ok: `Vier Teile: x² ${pm(b)}x ${pm(a)}x ${pm(a * b)} = ${e}.`,
      fehler: [[term([a * b, 0, 1]), "Das sind nur zwei von vier Teilen. Nimm jedes Glied der ersten Klammer mit jedem Glied der zweiten mal."], [term([a + b, a + b, 1]), `Die Zahl am Ende entsteht durch Malnehmen: ${a} · ${b < 0 ? `(−${-b})` : b}.`], [term([a * b, a * b, 1]), `Vor dem x wird zusammengezählt: ${pm(b)}x und ${pm(a)}x.`], ...(plus ? [] : [[term([a * b, a - b, 1]), `Vor ${-b}x steht ein Minus. Rechne ${a}x − ${-b}x.`]])], sonst: "Es sind vier Teile. Schreib sie zuerst einzeln auf.", hilfen: [`x · x = x² und x · ${b < 0 ? `(−${-b})` : b} = ${zahl(b)}x.`, `${a} · x = ${a}x und ${a} · ${b < 0 ? `(−${-b})` : b} = ${zahl(a * b)}.`, `Zusammen: x² ${pm(b)}x ${pm(a)}x ${pm(a * b)} = ${e}.`] }] };
  },
  xmal() {
    const n = wuerfel([2, 4, 5, 6, 7, 8, 9]), h = Math.random() < .5, T = h ? `(x + ${n}) · x` : `x(x + ${n})`, M = { w: [220, 21 * n], h: [220], x: 180, unten: ["x", n + ""], links: ["x"] };
    return { was: `Schreib ${T} ohne Klammer. x ist im Bild irgendeine Länge.`, zeig: i => i ? spiel(SU, 2300, t => hinein(flaeche(SU, { ...M, f: [["x²", "q"], [n + "x", "x"]] }), t, [0, 1])) : flaeche(SU, { ...M, f: [["?"], ["?"]] }), schritte: [{ frage: `Was ist ${T}?`, term: `x²+${n}x`, ok: `x · x = x² und x · ${n} = ${n}x.`, fehler: [[`x²+${n}`, `Auch die ${n} wird mit x malgenommen.`], [`2x+${n}`, "x · x ist x², nicht 2x. Und auch die Zahl wird mit x malgenommen."], [`${n + 2}x`, "x · x ist x², nicht 2x."], [`${n + 1}x²`, `x² und ${n}x bleiben getrennt.`], [`${n}x²`, `Nimm x mit jedem Glied einzeln mal: x · x und x · ${n}.`]], sonst: `Nimm x mit beiden Gliedern mal: mit x und mit ${n}.`, hilfen: ["x · x = x².", `x · ${n} = ${n}x. Zusammen: x² + ${n}x.`] }] };
  },
  minusmal() {
    const n = zw(2, 6), m = wuerfel([2, 3, 4, 5, 6].filter(v => !(n === 2 && v === 4))), c = wuerfel([10, 15, 20, 30, 40]), v = wuerfel([1, -1]), z = v > 0 ? "+" : "−", um = v > 0 ? "−" : "+", T = `${c} − ${n}(x ${z} ${m})`, k = [c - v * n * m, -n, 0], e = k[0] ? `${zahl(k[0])} − ${n}x` : `−${n}x`;
    return { was: "Schreib ohne Klammer und fass zusammen. Erst malnehmen, dann abziehen.", zeig: aufBlatt([T, `${c} − ${n}x ${um} ${n * m}`, e]), schritte: [{ frage: `Was ist ${T}?`, term: e, ok: `−${n} · x = −${n}x und −${n} · ${v > 0 ? m : `(−${m})`} = ${v > 0 ? "−" : "+"}${n * m}. Dann ${c} ${um} ${n * m} = ${zahl(k[0])}.`,
      fehler: [[term([c + v * n * m, -n, 0]), `Das Vorzeichen vor der ${m} dreht sich auch um. Rechne ${c} ${um} ${n * m}.`], [term([c - v * m, -n, 0]), `Auch die ${m} wird mal ${n} genommen.`], [term([c + v * m, -n, 0]), `Auch die ${m} wird mal ${n} genommen, und ihr Vorzeichen dreht sich um.`], [term([(c - n) * m * v, c - n, 0]), `Du hast zuerst ${c} − ${n} gerechnet. Mal kommt vor minus.`]], sonst: `Nimm beide Glieder in der Klammer mit −${n} mal. Zähl dann die Zahlen ohne x zusammen.`, hilfen: [`−${n} · x = −${n}x und −${n} · ${v > 0 ? m : `(−${m})`} = ${v > 0 ? "−" : "+"}${n * m}.`, `Also ${c} − ${n}x ${um} ${n * m}.`, `${c} ${um} ${n * m} = ${zahl(k[0])}. Es kommt ${e} heraus.`] }] };
  },
  plus() {
    const a = zw(2, 9), b = zw(2, 9), c = zw(2, 9), T = `${a}x + (${b}x − ${c})`, e = `${a + b}x − ${c}`;
    return { was: "Schreib ohne Klammer und fass zusammen.", zeig: aufBlatt([T, `${a}x + ${b}x − ${c}`, e]), schritte: [{ frage: `Was ist ${T}?`, term: e, ok: `Nach dem Plus fällt die Klammer einfach weg: ${a}x + ${b}x − ${c}.`, fehler: [[`${a + b}x+${c}`, "Vor der Klammer steht plus. Da dreht sich kein Vorzeichen um."], [`${a * b}x-${c}`, "Zwischen den beiden steht plus, nicht mal."]], sonst: "Lass die Klammer weg und zähl die Glieder mit x zusammen.", hilfen: [`Vor der Klammer steht plus. Sie fällt weg: ${a}x + ${b}x − ${c}.`, `${a}x + ${b}x = ${a + b}x. Es kommt ${e} heraus.`] }] };
  }
};
let kkZahl = 0, richtig = 0, nr = 0, akt = null, soll = "";
const PLAN = ["mal", "minus", "rueck", "malminus", "kk", "xmal", "minusmal", "plus"];
function ueben() {
  let a; do a = ARTEN[PLAN[nr] || wuerfel(PLAN)](); while (akt && a.schritte[0].frage + a.was === akt.schritte[0].frage + akt.was); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; laeufe.set(SU, (laeufe.get(SU) || 0) + 1); SU.closest(".rahmen").classList.remove("klebt"); SU.closest(".rahmen").querySelector(".ecke")?.remove();
  const schritte = a.schritte.map(s => ({ ...s, fehler: (s.fehler || []).filter(f => !gleich(wertVon(f[0]), wertVon(s.term))) }));
  folge($("a-ueben"), schritte, { offen: true, ende: a.ende, faktor: a.faktor, zeig: i => { if (i < schritte.length) soll = schritte[i].term; a.zeig(i); SU.setAttribute("aria-label", "Zeichnung zur Aufgabe: " + a.was); }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { probeTerm = String(soll); return KENNZAHL; }; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
terme($("b-erwisch-1"), ["10x − 2(3x − 4)"]);
erwisch([["Zuerst mal 2: 2 · (3x − 4) = 6x − 8.", "Diese Zeile stimmt. Beide Glieder sind mit 2 malgenommen."], ["Das alles wird abgezogen: 10x − (6x − 8).", "Diese Zeile stimmt. Die Klammer steht noch, das Minus davor gilt für alles darin."], ["Klammer weg: 10x − 6x − 8.", null], ["Zusammenfassen: 4x − 8.", "Das ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Klammer weg: 10x − 6x + 8.", 4: "" }, tipp: "Vor der Klammer steht ein Minus. Schau dir beide Vorzeichen in der Klammer an.", ok: "Er hat nur das erste Vorzeichen umgedreht. Genau dieser Fehler hat ihn auch ins Wasser gebracht." });
{ const svg = $("b-erwisch-2"), Z = ["10x − 2(3x − 4)", "10x − 6x + 8", "4x + 8"]; folge($("a-erwisch-2"), [{ frage: "Was ist 10x − 2(3x − 4)?", term: "4x+8", ok: "Aus − 8 in der Klammer wird + 8: 10x − 6x + 8 = 4x + 8. Probe mit x = 1: 10 − 2 · (3 − 4) = 10 + 2 = 12 und 4 + 8 = 12.",
  fehler: [["4x-8", "Das ist sein Ergebnis. Aus − 8 in der Klammer wird + 8."], ["4x-4", "Auch die 4 wird mal 2 genommen, und ihr Vorzeichen dreht sich um."], ["4x+4", "Das Vorzeichen stimmt. Aber auch die 4 wird mal 2 genommen."], ["16x-8", "Vor der Klammer steht −2. Die 6x gehen weg."], ["16x+8", "Vor der Klammer steht −2. Die 6x gehen weg."], ["24x-32", "Du hast zuerst 10 − 2 gerechnet. Mal kommt vor minus."], ["7x+8", "Auch 3x wird mal 2 genommen."], ["7x-8", "Nimm 3x auch mal 2, und dreh beide Vorzeichen um."]], sonst: "Nimm beide Glieder mal 2 und dreh dann beide Vorzeichen um.", hilfen: ["2 · 3x = 6x und 2 · 4 = 8: 10x − (6x − 8).", "Beide Vorzeichen drehen sich um: 10x − 6x + 8.", "10x − 6x = 4x. Es kommt 4x + 8 heraus."] }],
  { zeig: i => i ? spiel(svg, 1900, t => terme(svg, Z, { neu: 1, t, farbig: true })) : terme(svg, [Z[0], "= ?"]) }); }
const S4 = $("b-steg-4");
function zuviel(t) {
  const add = see(S4, { n: 7, extra: [...BANK, ...TISCH], oben: 0 }), st = { fill: "#ffffff70", "stroke-width": 3, "stroke-dasharray": "8 6" }, x = SX + 7 * BB, L = 10 * BB, u = t < 0 ? 0 : weich(t, 500, 700);
  spanne(add, 0, 7, "7 da"); spanne(add, 0, 17, "17 gerechnet", GRAU, 122);
  if (!u) { add(kasten(x, DECK, L, 14, { ...st, stroke: GRAU })); spanne(add, 7, 17, "?", ORANGE, 226, 48); return; }
  if (t < 1200) spanne(add, 7, 17, "10", ORANGE, 226, 42);
  if (t < 1200) add(kasten(x, DECK, L, 14, { ...st, stroke: GRAU }));
  else { add(kasten(x, DECK, L / 2 - 3, 14, { ...st, stroke: LILA })); add(kasten(x + L / 2 + 3, DECK, L / 2 - 3, 14, { ...st, stroke: ORANGE })); spanne(add, 7, 12, "5", LILA, 226, 42); spanne(add, 12, 17, "+ 5", ORANGE, 226, 42);
    for (const [m, a, b, f] of [[9.4, "nicht", "abgezogen", LILA], [14.7, "dazu-", "gezählt", ORANGE]]) { add(imBild([SX + m * BB, 326], a, 26, f)); add(imBild([SX + m * BB, 356], b, 26, f)); } }
}
folge($("a-steg-4"), [
  { frage: "Um wie viele Bretter ist das Ergebnis vom Professor zu groß?", einheit: "Bretter", wert: 10, ok: "17 − 7 = 10. Er dachte, da kommen noch 10 Bretter.", fehler: [{ wert: 5, text: "Es geht um die 5 vom Tisch. Aber zähl nach: Von 7 bis 17 sind es mehr." }, { wert: 24, text: "Du hast zusammengezählt. Gefragt ist der Unterschied zwischen 17 und 7." }, { wert: 13, text: "13 Bretter hat er verbaut. Gefragt ist, wie weit 17 von 7 weg ist." }, { wert: 17, text: "17 ist sein Ergebnis. Wie viele davon gibt es nicht?" }], sonst: "Er kommt auf 17, wirklich da sind 7.", hilfen: ["Sein Ergebnis ist 17, richtig ist 7.", "17 − 7 = 10."] },
  { frage: "Im Tisch stecken 5 Bretter. Warum ist sein Ergebnis um 10 zu groß?", antworten: [
    ["Er hat die 5 nicht abgezogen und auch noch dazugezählt.", true, "Ohne den Tisch käme er auf 20 − 8 = 12. Richtig sind 5 weniger, also 7. Er hat 5 mehr, also 17. Zweimal 5 daneben sind 10. Dreh also bei jedem Glied in der Klammer das Vorzeichen um."],
    ["Er hat vergessen, die 8 für die Bank abzuziehen.", false, "Die 8 hat er abgezogen: 20 − 8 + 5. Schau, was er mit der 5 gemacht hat."],
    ["Er hat die 5 einfach weggelassen.", false, "Dann hätte er 20 − 8 = 12 herausbekommen, also 5 zu viel. Es sind aber 10 zu viel."]] }],
  { zeig: i => i < 1 ? zuviel(-1) : i === 1 ? zuviel(600) : spiel(S4, 2200, zuviel) });

/* Schluss: Er zählt richtig bis 7 und bleibt stehen. Vor ihm schwimmt das Badeentchen. */
let endeLauf = 0;
async function szeneSieben() {
  const ziel = $("szene-ende"), blase = $("blase-ende"), lauf = ++endeLauf, alt = () => lauf !== endeLauf || !ziel.offsetHeight; ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen steht auf Brett 7, dem letzten Brett vom Steg. Bank und Tisch stehen am Ufer. Vor ihm schwimmt ein gelbes Badeentchen."></svg>';
  const svg = ziel.firstChild, zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  const bild = (i, wie, u) => { const x = SX + (i - .5) * BB, add = see(svg, { n: 7, extra: [...BANK, ...TISCH], prof: { x, y: DECK, wie } }); add(imBild([x - 6, 100], Math.min(7, Math.floor(i + .5)) + "", 54)); add(FILM.badeente({ x: 640 - 170 * u, y: 344, m: 1.6, blick: [-.8, -.7], lid: .3 })); };
  blase.hidden = true;
  if (!ruhig) { await zeit(3600, u => bild(1 + 5.8 * u, ["steht", { schritt: u * 6 * Math.PI }], u)); if (alt()) return; }
  bild(6.8, "stolz", 1); blase.textContent = "Professor Daumen: „7. Hier bleibe ich stehen.“"; blase.hidden = false;
}
beimZeigen.ende = szeneSieben;
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-mal-1", { gesicht: "verlegen", satz: "„3 Schachteln und 2 Schrauben habe ich eingepackt. Der Steg wackelt.“" });
nachHilfe("a-neg", { seite: "links" });
nachAntwort("a-kk-1", { satz: "„Die zwei leeren Felder habe ich gefunden. Mit dem linken Bein.“" });
starten();
