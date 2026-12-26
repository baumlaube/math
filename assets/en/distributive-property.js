/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const FQ = "var(--klein)", FX = "var(--gross)", FZ = "var(--z)", FARBE = { q: FQ, x: FX, z: FZ }, TON = { q: "t-klein", x: "t-gross", z: "t-z" };
const neuBild = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 92);
const FEST = "\u00a0", festMachen = t => t.replace(/\([^()]{1,14}\)/g, k => k.replace(/ /g, FEST)).replace(/([+−·:=≠]) (?=[\dx(−?])/g, "$1" + FEST).replace(/([\dx²)]) (?=[+−·])/g, "$1" + FEST);
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data) e.data = t; } return; }
  if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));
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
const term = k => [2, 1, 0].filter(p => k[p]).map((p, i) => (k[p] < 0 ? (i ? " − " : "−") : i ? " + " : "") + glied(k[p], p)).join("") || "0";
const pm = n => (n < 0 ? "− " : "+ ") + zahl(Math.abs(n));
const TEILE = /(\d*x²|\d*x|\d+|\?)/, artVon = t => /x²$/.test(t) ? "q" : /x$/.test(t) ? "x" : /^\d+$/.test(t) ? "z" : "";
const bunt = t => t.split(TEILE).map(s => artVon(s) ? `<span class="${{ q: "t1", x: "t3", z: "t2" }[artVon(s)]}">${s}</span>` : s).join("");
function zeile(p, t, px = 48, { anker = "middle", farbig = true } = {}) {
  const e = gr(schrift(p, "", "", anker), px); e.setAttribute("xml:space", "preserve");
  t.split(TEILE).forEach(s => { if (s) e.append(el("tspan", { class: s === "?" ? "t-klein" : farbig && artVon(s) ? TON[artVon(s)] : "" }, s)); }); return e;
}
function allgemein(k, soll) {
  const da = [2, 1, 0].filter(p => soll[p]), nur = da.length === 1 ? da[0] : -1, b = k.map(Math.abs), s = soll.map(Math.abs);
  if (nur === 1 && gleich(k, [soll[1], 0, 0])) return "The number is right. Only the x after it is missing.";
  if (nur === 2 && gleich(k, [0, soll[2], 0])) return "Almost. x · x is x², not x.";
  if (nur === 0 && gleich(k, [0, soll[0], 0])) return "The number is right. But there should be no x here.";
  if (gleich(b, s)) { const f = da.filter(p => k[p] !== soll[p]); return f.length === 1 ? `Almost. Check the sign of ${glied(soll[f[0]], f[0])} again.` : "Almost. Check the signs again."; }
  if (soll[0] && soll[1] && !k[0] && !k[2] && !soll[2] && (b[1] === Math.abs(soll[0] + soll[1]) || b[1] === s[0] + s[1])) return "You combined terms with x and numbers without x. They stay separate.";
  const f = da.filter(p => !k[p]); if (da.length > 1 && f.length === 1 && [0, 1, 2].every(p => p === f[0] || k[p] === soll[p])) return "What you have is right. But one term is still missing.";
  return null;
}
let probeTerm = null;
const KENNZAHL = 918273;
function termFrage(ziel, s, { letzt, ende, faktor, frage, fertig }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe term"><div class="tasten" role="group" aria-label="Insert symbols"></div><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer"> <button class="haupt">${symbol("check")}Check</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, feld = box.querySelector("input"), aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), soll = wertVon(s.term), alle = ende && wertVon(ende), hilfen = s.hilfen;
  const quadrat = /²/.test(s.term); if (s.zahl) box.querySelector(".tasten").hidden = true;
  for (const [z, n] of [["x", "x"], ...(quadrat ? [["x²", "x squared"]] : []), ["+", "plus"], ["−", "minus"]]) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = z; b.setAttribute("aria-label", n);
    b.onpointerdown = e => { if (document.activeElement === feld) e.preventDefault(); };
    b.onclick = () => { if (feld.readOnly) return; const a = feld.selectionStart ?? feld.value.length, e = feld.selectionEnd ?? a; feld.setRangeText(z, a, e, "end"); feld.focus({ preventScroll: true }); };
    box.querySelector(".tasten").append(b);
  }
  let versuche = 0, stufe = 0, zu = false;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (probeTerm !== null && feld.value === String(KENNZAHL)) { feld.value = probeTerm; probeTerm = null; }
    const ganz = faktor && feld.value.replace(/\s/g, "").match(/(\d+)[·*×]?\((.+)\)$/), innen = ganz && ganz[1] === faktor && liesTerm(ganz[2]), gut = innen && !innen.roh && gleich(innen.k, alle), t = gut ? (letzt ? innen : { k: alle, roh: false }) : liesTerm(faktor ? feld.value.trim().replace(/^\(([^()]*)\)$/, "$1") : feld.value);
    if (!t) return zeig(`<p>${/x\s*\d/i.test(feld.value) ? (quadrat ? "Do you mean x²? Then use the x² key. " : "") + "A number that multiplies x goes in front of the x, for example 7x." : /^\s*$/.test(feld.value) ? "Type your answer first." + (s.zahl ? "" : " The keys above the box can help you.") : "I can’t read that. " + (s.zahl ? "We want a number." : "Write it like this, for example: 7x + 4.")}</p>`, "hinweis");
    const frueh = !letzt && (faktor ? gut : alle && !gleich(t.k, soll) && gleich(t.k, alle));
    const ganzAmEnde = letzt && !faktor && alle && gleich(t.k, alle);
    if (gleich(t.k, soll) || frueh || ganzAmEnde) {
      if (t.roh) return zeig(`<p>${/[(]/.test(feld.value) ? "The value is right. Now write it without parentheses." : s.lang || "The value is right. Now simplify it as far as you can."}</p>`, "hinweis");
      zu = true; feld.readOnly = true; box.classList.add("geloest"); for (const b of [h, box.querySelector(".haupt"), box.querySelector(".tasten")]) b.hidden = true;
      if (letzt || frueh) zeig(`<p><strong>${frueh ? "Correct, and that is already the final answer." : "Correct."}</strong> ${frueh ? "" : s.ok}</p>`, "ok");
      return fertig(aus, stufe, frueh);
    }
    versuche++;
    const f = (s.fehler || []).find(x => gleich(wertVon(x[0]), t.k)); let r = `<p>${f ? f[1] : allgemein(t.k, soll) || (typeof s.sonst === "function" ? s.sonst(t.k) : s.sonst)}</p>`;
    if (versuche >= 2) { mehr(); r += "<p><strong>Let’s go through it together:</strong></p>" + hilfeText(); }
    zeig(r, "hinweis"); feld.select();
  };
}
function folge(ziel, schritte, { zeig = () => {}, ende = null, faktor = "", offen = false, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Correct.</strong> ${vorher}</span>` : "") + (n > 1 ? `<span class="nr">Step ${i + 1} of ${n}</span>` : "") + s.frage;
    const fertig = (aus, stufe = 0, frueh = false) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt || frueh) { if (frueh) aus.querySelector("p").insertAdjacentHTML("beforeend", schritte[n - 1].ok); if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten); }
      los(i + 1, s.ok); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, letzt, fertig });
    if (s.wert !== undefined) { aufgabe(ziel, { einheit: "", tol: .004, ...s, frage, offen: true, dann: (v, h) => fertig(ziel.querySelector(".antwort"), h) }); ziel.querySelector("input")?.setAttribute("aria-label", "Your answer"); return; }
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
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; fertig(aus); }
    };
  });
}
const DECK = 262, BB = 26, SX = 164, HOLZ = ["#c98f4e", "#d6a163"], steg = i => [SX + i * BB, DECK, BB - 1.5, 14];
const bankTeile = (x, y) => [0, 1, 2].map(i => [x + 2, y - 74 + i * 12, 70, 10]).concat([0, 1, 2].map(i => [x - 1 + i, y - 36 + i * 5, 74 - 2 * i, 6]), [[x + 6, y - 22, 9, 22], [x + 59, y - 22, 9, 22]]);
const tischTeile = (x, y) => [0, 1, 2].map(i => [x - 2 + i, y - 56 + i * 6, 76 - 2 * i, 7]).concat([[x + 7, y - 37, 9, 37], [x + 58, y - 37, 9, 37]]);
const BANK = bankTeile(84, DECK), TISCH = tischTeile(6, DECK), STAPEL = Array.from({ length: 8 }, (_, i) => [92, DECK - 13 - i * 13, 60, 12]);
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
const imBild = (p, t, px = 34, f = "#24221f", anker = "middle") => { const e = gr(schrift(p, t, "", anker), px); e.style.fill = f; e.style.stroke = "#fff"; return e; };
function spanne(add, a, b, t, f = "#24221f", y = 226, px = 34) {
  const x0 = SX + a * BB + 2, x1 = SX + b * BB - 3; add(el("path", { d: `M${x0} ${y + 16}V${y}H${x1}V${y + 16}`, fill: "none", stroke: f, "stroke-width": 4 })); return t ? add(imBild([(x0 + x1) / 2, y - 26], t, px, f)) : null;
}
const flug = (von, nach, u) => { const r = misch(von, nach, u); r[1] -= 90 * Math.sin(u * Math.PI); return r; };
const wandern = (von, ziele, t, ab, je = 150) => ziele.map((z, i) => flug(steg(von + ziele.length - 1 - i), z, weich(t, ab + i * je, 900)));
const FILM = (() => {
  const ROSA = "#ff9ad5", ORA = "#ffb03a", GELB = "#ffd84a", LILA = "#8a1660", RAND = "#3b2c21", TINTE = "#24221f", NB = "\u00a0", DECK = 180, SX = 122, BB = 13, PLATZ_T = [7, 12, "#c25a00"], PLATZ_B = [12, 20, "#b3247f"];
  const gruppe = (attr, ...teile) => { const g = el("g", attr); g.append(...teile.filter(Boolean)); return g; };
  const flaeche = (d, fill, mehr = {}) => el("path", { d, fill, ...mehr }), kasten = (x, y, b, h, fill, mehr = {}) => el("rect", { x, y, width: b, height: h, fill, ...mehr });
  const zug = (d, stroke = RAND, w = 2, mehr = {}) => el("path", { d, fill: "none", stroke, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...mehr });
  const wort = (x, y, t, gr = 16, farbe = TINTE) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${farbe};stroke:none`; return e; };
  const lauf = (t, ab, ms) => Math.min(Math.max((t - ab) / ms, 0), 1), zw = (a, b, u) => a + (b - a) * u;
  Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`; return {
    augenhoch: a(-9.8) + a(3.8) + '<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>' + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7) }; })());
  const gefroren = (u, tropfen) => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, a = x => `<ellipse cx="${x}" cy="-116" rx="6.8" ry="8.6" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="${x + .3 - 2 * (1 - u)}" cy="${-117 + 6.6 * u}" r="2.6" fill="#1d1a19"/>`;
    return a(-10.4) + a(4.6) + s("M-17-128.6q4-3.6 9-1.6M1.4-129.8q5-3.2 10 .8", "#8f8779", 2.6) + `<path d="M-11.4-101.4Q-2-97.6 10-103.8Q8.6-90.6-1.6-90.6Q-10-91-11.4-101.4Z" fill="#fff" stroke="${R}" stroke-width="1.4"/>` + s("M-10-96.4Q-1.6-93.6 8.6-97.4M-6.4-99.8V-92.4M-1.6-99.4V-90.8M3.6-100.6V-91.4", R, .9) + (tropfen ? '<path d="M-19-122q-3.6 5.6 0 7q3.8-1.4 0-7z" fill="#a9dcf5" stroke="#3f8fd2" stroke-width="1"/>' : ""); };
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
  const HOLZTON = ["#c98f4e", "#d6a163"], brettchen = (x, y, b, h, i = 0) => kasten(x, y, b, h, HOLZTON[i % 2], { rx: 1, stroke: "#6b4720", "stroke-width": 1.2 });
  function bretter({ x, y, b, n, leer = [], h = b * .6 }) {
    const g = gruppe({}); for (let i = 1; i < 20; i += 4) if (i < n) g.append(kasten(x + (i + .5) * b, y + 2, b * .36, 90, "#7d5a35")); for (let i = 0; i < n; i++) g.append(brettchen(x + i * b, y, b - .8, h, i));
    for (const [v, z, f] of leer) for (let i = v; i < z; i++) g.append(kasten(x + i * b + 1, y, b - 2.4, h, "#ffffff80", { rx: 1, stroke: f, "stroke-width": 1.8, "stroke-dasharray": "3 2.4" })); return g;
  }
  const wasser = (x, y, b = 400, op = .85) => flaeche(`M${x} ${y}` + "q7-4 14 0".repeat(Math.ceil(b / 14)) + `V270H${x + 20}Q${x + 10} ${y + 24} ${x} ${y}Z`, "#4a9ad0", { "fill-opacity": op });
  function schilf(x, y, m = 1) { const g = el("g", { transform: `translate(${x} ${y}) scale(${m})` });
    for (const [a, o, l] of [[-19, -27, 44], [-12, -15, 60], [-5, -10, 50], [2, 4, 64], [9, 16, 52], [16, 27, 46], [-15, -4, 38], [12, 7, 36], [-1, 9, 42], [5, -3, 46]]) g.append(flaeche(`M${a - 2.6} 0Q${a - 2} ${-l * .6} ${o} ${-l}Q${a + 3} ${-l * .5} ${a + 2.6} 0Z`, "#5f9a44", { stroke: "#33601f", "stroke-width": 1 }));
    for (const [a, l] of [[-9, 58], [6, 66], [14, 50]]) g.append(zug(`M${a} 0V${-l}`, "#4d7a33", 2), zug(`M${a} ${-l + 2}V${-l + 14}`, "#6b3f1d", 5.5)); return g; }
  const teileBank = [[2, -74, 70, 10], [2, -62, 70, 10], [2, -50, 70, 10], [-1, -36, 74, 6], [0, -31, 72, 6], [1, -26, 70, 6], [6, -20, 9, 20], [59, -20, 9, 20]], teileTisch = [[-2, -56, 76, 7], [-1, -50, 74, 7], [0, -44, 72, 7], [7, -37, 9, 37], [58, -37, 9, 37]];
  const moebel = (teile, x, y, m) => gruppe({ transform: `translate(${x} ${y}) scale(${m})` }, ...teile.map((t, i) => brettchen(...t, i))), BANKORT = [66, 246, .74], TISCHORT = [4, 212, .74];
  const fliegen = (teile, [ox, oy, m], von, t, ab, je) => gruppe({}, ...teile.map((z, i) => { const u = weich(t, ab + i * je, 650), a = [SX + (von + teile.length - 1 - i) * BB, DECK, BB - .8, BB * .6], n = [ox + z[0] * m, oy + z[1] * m, z[2] * m, z[3] * m], r = a.map((v, k) => zw(v, n[k], u)); return brettchen(r[0], r[1] - 70 * Math.sin(u * Math.PI), r[2], r[3], i); }));
  const schild = (x, y, t, f) => gruppe({}, el("circle", { cx: x, cy: y, r: 11, fill: f, stroke: TINTE, "stroke-width": 1.8 }), wort(x, y + .5, t, 16)), S_BANK = () => schild(94, 180, "8", ROSA), S_TISCH = () => schild(31, 158, "5", ORA);
  const hammer = (x, y, w = 0, m = 1) => gruppe({ transform: `translate(${x} ${y}) rotate(${w}) scale(${m})` }, zug("M0 8V-22", "#a86b32", 5), kasten(-13, -31, 24, 11, "#7e8894", { rx: 2, stroke: TINTE, "stroke-width": 1.6 }));
  function badeente({ x, y, m = 1, spiegel = false, blick = [-.4, 0], lid = .35, spur = false }) {
    const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, stroke: "#6b4a08", "stroke-width": 1.8, "stroke-linejoin": "round", "stroke-linecap": "round" });
    g.append(flaeche("M-24-14Q-28 5-8 6H12Q30 4 30-24Q20-14 8-18Q-8-24-24-14Z", "#f7c600"), flaeche("M-2-10Q10-16 19-10Q14 0 4-1Q-2-3-2-10Z", "#e8ae00"), el("circle", { cx: -13, cy: -29, r: 15.5, fill: "#f7c600" }), zug("M-14-44q-3-7 3-9M-11-44q3-5 8-4", "#6b4a08", 2), flaeche("M-26-27Q-40-30-42-24Q-36-22-28-22Q-36-20-37-17Q-28-15-23-21Z", "#e8730c"));
    for (const ex of [-20, -9]) { g.append(el("ellipse", { cx: ex, cy: -34, rx: 5, ry: 6, fill: "#fff" }), el("circle", { cx: ex + blick[0] * 2.4, cy: -34 + blick[1] * 3, r: 2.3, fill: "#1d1a19", stroke: "none" })); if (lid) g.append(flaeche(`M${ex - 5.4}-34Q${ex - 5}-40.6 ${ex}-40.6Q${ex + 5}-40.6 ${ex + 5.4}-34L${ex + 5.4} ${-40.4 + 11 * lid}H${ex - 5.4}Z`, "#e8ae00", { "stroke-width": 1.2 })); }
    if (spur) g.append(zug("M36 2h12M38 7h18", "#fff", 2)); return g;
  }
  const spritzer = (x, y, m = 1) => gruppe({}, ...[[-46, -8, 5], [-38, -30, 7], [-22, -46, 5], [24, -48, 6], [40, -30, 7], [50, -8, 5]].map(([a, b, r]) => flaeche(`M0 ${-r * 1.7}Q${r} 0 ${r} ${r * .5}A${r} ${r} 0 0 1 ${-r} ${r * .5}Q${-r} 0 0 ${-r * 1.7}Z`, "#e8f5fc", { stroke: "#4a9ad0", "stroke-width": 1.5, transform: `translate(${x + a * m} ${y + b * m}) rotate(${a * .9}) scale(${m})` })));
  function ufer(b, { n = 20, leer = [], sonne = 350, x = SX, y = DECK, bb = BB, hor = 0, nah = false, h }) {
    b(kasten(0, 0, 390, 260, "#cdeafc")); b(el("circle", { cx: sonne, cy: 30, r: 15, fill: "#ffd23f" })); b(flaeche("M60 176Q180 148 280 168T400 160V200H60Z", "#9ccf84", { transform: `translate(0 ${hor})` })); b(kasten(0, 176 + hor, 390, 90, "#8cc4e2"));
    b(bretter({ x, y, b: bb, n, leer, h })); b(flaeche(`M-300 ${y}H${x - 1}Q${x + 6} ${y + 40} ${x + 22} 264H-300Z`, "#8cc36c")); b(wasser(x + 8, y + 34 + hor * .3, 560));
    for (const [i, u, m] of nah ? [[5.9, 46, 1.1], [4.4, 52, .82], [7.1, 50, 1.32], [8.1, 50, 1.2], [8.95, 50, 1.15]] : [[4.7, 50, .72], [7.5, 47, .95], [5.9, 48, 1.05], [8.8, 49, .6]]) b(schilf(x + bb * i, y + u, m));
  }
  function rechentafel(b, breit, teile, gr = 32) { b(zug(`M22 60V${DECK + 8}M100 60V${DECK + 8}`, "#7a4b2a", 6)); b(kasten(6, 10, breit, 52, "#2c5446", { rx: 5, stroke: "#8a5a32", "stroke-width": 6 })); const t = wort(18, 37, null, gr); t.setAttribute("text-anchor", "start"); teile.forEach(([s, f]) => { const e = el("tspan", {}, s); e.style.fill = f || "#fff"; t.append(e); }); b(t); }
  const BILDER = [
    [2900, (b, t) => {
      ufer(b, { sonne: 160 }); rechentafel(b, 112, [["20"]], 34); b(kind({ x: 42, y: 238, gr: 84, hemd: "#3f8fd2", haar: "#8b3a1c", zeigt: true })); b(kind({ x: 92, y: 244, gr: 78, hemd: "#e8730c", haar: "#6d431a" }));
      const da = lauf(t, 1300, 250); b(professor({ x: 176, y: DECK + 1, gr: 112, gesicht: da ? "augenhoch" : "freundlich", spiegel: !!da })); b(badeente({ x: 342 - 12 * lauf(t, 0, 2900), y: 230, m: .72 }));
      b(denkblase({ x: 2, y: 72, b: 116, h: 70, kopf: [66, 154], op: lauf(t, 200, 250) }, moebel(teileBank, 18, 122, .44), wort(60, 106, "+", 18), moebel(teileTisch, 70, 122, .44)));
      if (da) b(denkblase({ x: 196, y: 6, b: 176, h: 92, kopf: [196, 86], op: da }, zug("M240 58V78M284 58V78M328 58V78", "#7d5a35", 5), kasten(232, 32, 104, 30, "#fff", { rx: 3, stroke: LILA, "stroke-width": 2.5, "stroke-dasharray": "6 4" }), wort(284, 48, "?", 26, LILA)));
    }],
    [2500, (b, t) => {
      const da = t > 1750, schlag = 10 * Math.sin(t / 60) * (t > 300 && !da ? 1 : 0);
      ufer(b, { n: t < 250 ? 20 : 12, leer: t < 250 ? [] : [PLATZ_B] }); rechentafel(b, da ? 142 : 112, da ? [["20" + NB + "−" + NB], ["8", ROSA]] : [["20"]], 34);
      if (t >= 250) b(fliegen(teileBank, BANKORT, 12, t, 250, 110)); if (da) b(S_BANK()); b(professor({ x: 172, y: DECK + 1, gr: 108, greift: [134, 130] })); b(hammer(133, 126, -28 + schlag, .95)); b(badeente({ x: 338, y: 230, m: .72, blick: [-.6, -.8] }));
    }],
    [3000, (b, t) => {
      const los = t >= 200, plus = t > 1350, fertig = t > 1850, an = [["20" + NB + "−" + NB], ["8", ROSA]];
      ufer(b, { n: los ? 7 : 12, leer: los ? [PLATZ_T, PLATZ_B] : [PLATZ_B] }); if (plus) an.push([NB + "+" + NB], ["5", ORA]); if (fertig) an.push([NB + "=" + NB + "17"]); rechentafel(b, fertig ? 262 : plus ? 194 : 142, an);
      b(moebel(teileBank, ...BANKORT)); b(S_BANK()); if (los) b(fliegen(teileTisch, TISCHORT, 7, t, 200, 110)); if (plus) b(S_TISCH());
      b(professor({ x: 158, y: DECK + 1, gr: 104, ...(fertig ? { wie: "stolz", spiegel: true } : { greift: plus ? [140, 78] : [122, 132] }) })); b(badeente({ x: 300, y: 230, m: .78, blick: [-.7, -.9], lid: .5 }));
    }],
    [4000, (b, t) => {
      const x0 = -93, bb = 26, u = lauf(t, 0, 3000), x = zw(30, 336, u), da = u === 1, platz = Math.floor((x + 8 - x0) / bb), op = lauf(t, 100, 200) * (1 - lauf(t, 1700, 200));
      ufer(b, { n: 7, leer: [PLATZ_T, PLATZ_B], x: x0, bb, y: 182, h: 23, sonne: 40, hor: 36, nah: true }); for (let i = 10; i <= Math.min(platz, 16); i++) b(wort(x0 + (i + .5) * bb - .5, 194, i + 1, 16.5));
      b(badeente({ x: 330 - 116 * lauf(t, 0, 4000), y: 250, m: .85, blick: [-.4 + u, -.9], lid: .2, spur: true }));
      b(professor({ x, y: 180, gr: 144, gesicht: "stolz", spiegel: !da, ...(da ? { greift: [308 + 7 * Math.sin(t / 70), 40] } : { schritt: u * 11 * Math.PI, arm: [18 * Math.sin(u * 34), 24], arm2: [-18 * Math.sin(u * 34), -6] }) }));
      if (op) b(denkblase({ x: x + 32, y: 2, b: 112, h: 66, kopf: [x + 25, 64], op }, wort(x + 88, 35, "17", 34)));
    }],
    [2900, (b, t) => {
      const winkt = 1 - lauf(t, 600, 300), ex = zw(330, 132, lauf(t, 0, 2900)), unten = weich(t, 1250, 450);
      b(kasten(0, 0, 390, 260, "#cdeafc")); b(kasten(0, 206, 390, 60, "#8cc4e2")); b(wort(300, 112, "17", 46)); b(professor({ x: 190, y: 186, gr: 184, augen: gefroren(unten, t > 1900), greift: [128 + 10 * Math.sin(t / 70) * winkt, 30] }));
      b(wasser(-24, 224, 430)); b(badeente({ x: ex, y: 249, m: .95, blick: [-.4 + .5 * lauf(t, 900, 300), -weich(t, 800, 300)], lid: .3, spur: true }));
    }],
    [1500, (b, t) => ende(b, t)]
  ];
  function ende(b, t = 1e5) {
    const u = lauf(t, 0, 330), s = lauf(t, 330, 450), y = zw(130, 240, u * u);
    ufer(b, { n: 7 }); rechentafel(b, 262, [["20" + NB + "−" + NB + "("], ["8", ROSA], [NB + "+" + NB], ["5", ORA], [")" + NB + "=" + NB], ["?", GELB]]); b(moebel(teileTisch, ...TISCHORT)); b(S_TISCH()); b(moebel(teileBank, ...BANKORT)); b(S_BANK());
    b(professor({ x: 316, y, gr: 140, ...(u < 1 ? { wie: "erschrickt" } : { wie: "sitzt", gesicht: "verlegen" }) })); b(flaeche("M144 226" + "q7-4 14 0".repeat(18) + "V262H144Z", "#4a9ad0", { "fill-opacity": .6 }));
    if (u === 1) { b(badeente({ x: 316, y: 143 - 46 * Math.sin(s * Math.PI), m: .8, lid: .6, blick: [-.5, .2] })); b(spritzer(314, 214 + 6 * s, zw(.6, 1.25, s))); } else b(badeente({ x: 250, y: 240, m: .8, blick: [.8, -.9], lid: 0 }));
  }
  const TEXT = "A pier with 20 boards. Two children would like a bench and a table. Professor Thumb wonders how long the pier will be then. 8 boards become the bench, 5 boards become the table. He writes: 20 − 8 + 5 = 17. Then he starts walking. He walks past the end of the pier into thin air, counts to 17 and waves. A rubber duck swims by underneath him. He looks down and falls into the water. The duck lands on his head. The calculation 20 − 8 + 5 = 17 is crossed out in red: it is wrong. The professor wonders again how many boards the pier still has.";
  async function szene(ziel, blase, fertig = () => {}) {
    const lauf = ++filmLauf, alt = () => lauf !== filmLauf; blase.hidden = true; ziel.innerHTML = `<svg class="hell" viewBox="0 0 390 260" role="img" aria-label="${TEXT}"></svg>`;
    const svg = ziel.firstChild, male = (f, t) => { svg.replaceChildren(); f(e => e && svg.append(e), t); };
    if (ruhig) { male(ende); return fertig(); }
    for (const [ms, f] of BILDER) { await new Promise(g => { let t = 0, vor = null; male(f, 0); requestAnimationFrame(function s(jetzt) { if (alt()) return g(); if (vor !== null) t += Math.min(jetzt - vor, 100); vor = jetzt; male(f, Math.min(t, ms)); t < ms ? requestAnimationFrame(s) : g(); }); }); if (alt()) return; }
    fertig();
  }
  return { szene, badeente, TEXT };
})();
const S1 = $("b-steg-1"), GRAU = "#4f4a43", LILA = "#8a1660", ORANGE = "#b84a00";
function abbauen(t) {
  const vor = t < 0, b = vor ? 0 : weich(t, 0, 300), n = vor ? 20 : t < 2800 ? 12 : 7, extra = vor ? [] : [...wandern(12, BANK, t, 400), ...(n === 7 ? wandern(7, TISCH, t, 2800) : [])], add = see(S1, { n, extra, oben: 40, sonne: 430 });
  const strich = { fill: "#ffffff60", stroke: GRAU, "stroke-width": 2.5, "stroke-dasharray": "5 4" };
  if (vor) { for (const r of [...BANK, ...TISCH]) add(kasten(...r, strich)); spanne(add, 0, 20, "20 boards"); }
  for (const [x, w, z, h] of [[121, "Bench", "8", 74], [44, "Table", "5", 56]]) { add(imBild([x, 118], w, 29)); add(imBild([x, 156], z, 38, w === "Bench" ? LILA : ORANGE)); }
  if (!vor && t > 1900) spanne(add, 12, 20, "− 8", LILA, 226, 42); if (!vor && t > 4100) spanne(add, 7, 12, "− 5", ORANGE, 226, 42); if (t > 5000) spanne(add, 0, 7, "7 left");
}
abbauen(-1);
aufgabe($("a-steg-1"), { frage: "How many boards does the pier really still have?", einheit: "boards", wert: 7, dann: () => spiel(S1, 5400, abbauen),
  ok: "8 + 5 = 13 boards are gone, so 20 − 13 = 7. You can also take them away one group at a time: 20 − 8 − 5 = 7. The professor added the 5 for the table instead of subtracting it.",
  fehler: [{ wert: 17, text: "That is how the professor worked it out. But the 5 boards for the table are not added. They are gone too." }, { wert: 13, text: "13 boards are gone. The question asks how many are left." }, { wert: 12, text: "You only subtracted the bench. The table needs boards too." }, { wert: 15, text: "You only subtracted the table. The bench needs boards too." }, { wert: 33, text: "You added everything. But the boards for the bench and the table are taken away." }],
  sonst: "How many boards are gone in all? Subtract that from 20.", hilfen: ["Bench and table together: 8 + 5 = 13 boards.", "20 − 13 = 7."] });
beimZeigen["steg-1"] = einmal(filmBuehne($("steg-1"), szeneFilm("klammern-1", FILM.TEXT)));
const S2 = $("b-steg-2");
function zurueckLegen(t) {
  const vor = t < 0, rueck = t >= 2600, hin = STAPEL.map((z, i) => flug(steg(19 - i), z, weich(t, 300 + i * 150, 900))), wieder = STAPEL.slice(0, 5).map((z, i) => flug(z, steg(12 + i), weich(t, 2800 + (4 - i) * 150, 900)));
  const add = see(S2, { n: vor ? 20 : 12, extra: vor ? [] : rueck ? [...STAPEL.slice(0, 3), ...STAPEL.slice(3).map((z, i) => flug(z, steg(12 + i), weich(t, 2800 + (4 - i) * 150, 900)))] : hin, oben: 40, sonne: 575 });
  if (vor) {
    const pfeil = (p, m, q, f) => { add(el("path", { d: `M${p}Q${m} ${q}`, fill: "none", stroke: f, "stroke-width": 5 })); const w = Math.atan2(q[1] - m[1], q[0] - m[0]), z = v => `${q[0] - 20 * Math.cos(w + v)} ${q[1] - 20 * Math.sin(w + v)}`; add(el("path", { d: `M${z(.5)}L${q}L${z(-.5)}`, fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" })); };
    for (let k = 12; k < 20; k++) add(kasten(...steg(k), { fill: "none", stroke: LILA, "stroke-width": 4 }));
    STAPEL.forEach((z, k) => add(kasten(...z, { fill: "#ffffff80", stroke: k < 3 ? LILA : ORANGE, "stroke-width": 2.5, "stroke-dasharray": "5 4" })));
    pfeil([600, 252], [420, 6], [128, 148], LILA); pfeil([160, 184], [350, 150], [534, 252], ORANGE);
    add(imBild([330, 72], "8 off", 36, LILA)); add(imBild([330, 148], "5 back", 36, ORANGE)); add(imBild([424, 302], "20 boards")); return;
  }
  if (t > 1900 && t < 4300) spanne(add, 12, 20, "− 8", LILA, 226, 42);
  if (t >= 4300) { spanne(add, 12, 17, "+ 5", ORANGE, 226, 42); }
  if (t > 5000) spanne(add, 0, 17, "17 boards", "#24221f", 132);
}
zurueckLegen(-1);
folge($("a-steg-2"), [{ frage: "How many boards does this pier have at the end?", einheit: "boards", wert: 17, ok: "8 − 5 = 3 boards are missing, so 20 − 3 = 17. Or step by step: first take 8 off, then 5 come back: 20 − 8 + 5 = 17. Here that calculation is right, because the 5 boards really are back on the pier.",
  fehler: [{ wert: 7, text: "You subtracted the 5 boards too. But they go back on the pier." }, { wert: 3, text: "3 boards are missing at the end. The question asks how many are on the pier." }, { wert: 12, text: "That is the number while all 8 are off. But 5 of them come back." }, { wert: 25, text: "The 5 were already part of the pier. 8 came off, and 5 of those go back." }, { wert: 33, text: "8 boards come off. Only 5 go back." }],
  sonst: "How many boards are really missing at the end? Subtract that from 20.", hilfen: ["8 come off, and 5 of them go back. So 8 − 5 = 3 are missing.", "20 − 3 = 17."] }], { zeig: i => i && spiel(S2, 5600, zurueckLegen) });
const stift = document.createElement("canvas").getContext("2d"), breit = (t, px) => { stift.font = `600 ${px}px system-ui, sans-serif`; return stift.measureText(t).width; };
function reihe(teile, px, mitteX = 360, luft = px * .24) { const b = teile.map(t => breit(t, px)), g = b.reduce((s, v) => s + v, 0) + luft * (teile.length - 1); let x = mitteX - g / 2; return b.map(v => { const m = x + v / 2; x += v + luft; return m; }); }
function terme(svg, zeilen, { neu = zeilen.length, t = 1e6, px = 50, farbig = false } = {}) {
  const add = neuBild(svg, zeilen.length * 78 + 24), p = Math.min(px, ...zeilen.map(z => 660 / breit(z, 1e2) * 1e2));
  zeilen.forEach((z, i) => { const e = add(zeile([360, 52 + i * 78], z, p, { farbig: farbig && i === zeilen.length - 1 })); if (i >= neu) e.setAttribute("opacity", weich(t, 200 + (i - neu) * 900, 600)); });
  svg.setAttribute("aria-label", zeilen.join(", then below: ").replace(/\?/g, "question mark").replace(/−/g, "minus"));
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
  { frage: "Top line, bench and table: Which sign goes before the 5?", antworten: [["+", false, "Then the pier would be 17 boards long at the end. That is how the professor fell into the water."], ["−", true, "20 − (8 + 5) = 20 − 8 − 5. Both numbers are taken away."]] },
  { frage: "Bottom line, 5 boards back: Which sign goes before the 5 here?", antworten: [["+", true, `20 − (8 − 5) = 20 − 8 + 5. What was subtracted inside the parentheses gets added back.<br>In both lines, the sign before the 5 flipped: + became −, and − became +. A sign is the plus or minus in front of a number.`], ["−", false, "Then only 7 boards would be there at the end. But the 5 boards are back on the pier."]] }],
  { zeig: i => i === 0 ? zweiZeilen("", "") : i === 1 ? zweiZeilen("−", "") : spiel(S3, 1300, t => zweiZeilen("−", "+", t, 1)) });
{ const svg = $("b-plus"), Z = ["4x + (3x − 5)", "4x + 3x − 5", "7x − 5"];
folge($("a-plus"), [{ frage: "Write 4x + (3x − 5) without parentheses and simplify. The keys above the box type x, + and − for you.", term: "7x-5", ok: "The parentheses drop away: 4x + 3x − 5. Then 4x + 3x = 7x. The 5 has no x, so it stays separate.",
  fehler: [["12x-5", "You worked out 4 times 3. But there is a plus between 4x and the parentheses."], ["x-5", "There is a plus before the parentheses. The 3x is added."], ["x+5", "There is a plus before the parentheses. So no sign flips."]], sonst: "Drop the parentheses. Then add only the terms with x.", hilfen: ["There is a plus before the parentheses. Just drop them: 4x + 3x − 5.", "4x + 3x = 7x. The − 5 stays.", "The answer is 7x − 5."] }],
  { zeig: i => i ? spiel(svg, 1900, t => terme(svg, Z, { neu: 1, t, farbig: true })) : terme(svg, [Z[0], "= ?"]) }); }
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
  { frage: "Which sign goes before the 4?", antworten: [["+", false, "Then you only subtract 3x and you add 4. But 3x and 4 are inside the parentheses together, so both should be taken away."], ["−", true, "Both signs flip: 10x − 3x − 4."]] },
  { frage: "Simplify 10x − 3x − 4.", term: "7x-4", ok: "10x − 3x = 7x. The 4 stays separate. So 10x − (3x + 4) = 7x − 4.", fehler: [["13x-4", "There is a minus before 3x. So 3x is taken away."], ["7x+4", "Almost. There is a minus before the 4, and it stays."]], sonst: "Only work with the terms that have an x. The 4 stays separate.", hilfen: ["10x and 3x both have an x: 10x − 3x = 7x.", "The − 4 stays: 7x − 4."] }],
  { zeig: i => i === 0 ? drehen(svg, 2000, D, true) : ($("regel-minus").hidden = false, i === 1) ? spiel(svg, 3200, t => drehen(svg, t, D)) : (() => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); spiel(svg, 2000, t => terme(svg, [Z, "10x − 3x − 4", "7x − 4"], { neu: 2, t, farbig: true })); })() }); }
{ const svg = $("b-heft-minus"), D = { vor: "8x", glieder: [["+", "2x"], ["−", "5"]], nach: "+ 1" }; drehen(svg, 1e6, D); beimZeigen["heft-minus"] = einmal(() => spiel(svg, 3200, t => drehen(svg, t, D))); }
$("heft-1").innerHTML = heftSchritte([
  ["Copy the problem. Look at what is in front of the parentheses: a minus.", "8x − (2x − 5) + 1"],
  ["Drop the minus and the parentheses, and flip every sign inside. 2x becomes − 2x, and − 5 becomes + 5. The 1 is not inside the parentheses, so its plus stays.", "= 8x − 2x + 5 + 1"],
  ["Combine like terms: 8x − 2x = 6x and 5 + 1 = 6.", `= ${bunt("6x + 6")}`],
  ["Check your work. Plug in a number for x, for example 4. In the problem: 32 − (8 − 5) + 1 = 30. In the answer: 24 + 6 = 30.", "30 = 30"]]);
{ const svg = $("b-minus-2"), Z = ["9 − (2x − 4)", "9 − 2x + 4", "13 − 2x"];
folge($("a-minus-2"), [{ frage: "What is the answer?", term: "13-2x", ok: "2x becomes − 2x, and − 4 becomes + 4: 9 − 2x + 4. Then 9 + 4 = 13. You may also write −2x + 13. It is the same.",
  fehler: [["5-2x", "You only flipped the first sign. The minus before the 4 flips too and becomes a plus."], ["5+2x", "There is a minus before the parentheses. So every sign inside flips."], ["7x+4", "9 has no x, but 2x does. You can’t combine those two."], ["7x-4", "9 has no x, but 2x does. You can’t combine those two."], ["11x", "Numbers without x and terms with x stay separate."]],
  sonst: "Drop the minus and the parentheses, and flip both signs that were inside. Then add the numbers without x.", hilfen: ["Both signs flip: 9 − 2x + 4.", "The numbers without x: 9 + 4 = 13. The − 2x stays separate.", "The answer is 13 − 2x."] }],
  { zeig: i => i ? spiel(svg, 1900, t => terme(svg, Z, { neu: 1, t, farbig: true })) : terme(svg, [Z[0], "= ?"]) }); }
const schachtel = (add, x, y) => { add(kasten(x, y, 78, 56, { rx: 5, fill: "#c99a5b", stroke: "#6b4720", "stroke-width": 3 })); add(kasten(x + 8, y + 8, 62, 40, { rx: 3, fill: "#fff" })); const t = gr(schrift([x + 39, y + 29], "x"), 34); t.style.fill = "#1259a8"; t.style.stroke = "none"; add(t); };
const schraube = (add, x, y) => { const g = add(el("g", { transform: `translate(${x} ${y})`, stroke: "#4c525c", "stroke-width": 2, "stroke-linejoin": "round" })); g.append(el("path", { d: "M-5 8H5V36L0 46L-5 36Z", fill: "#b9c0ca" }), el("path", { d: "M-6 15L6 19M-6 23L6 27M-6 31L6 35", fill: "none" }), kasten(-11, 0, 22, 9, { rx: 3, fill: "#8d95a1" })); };
function paeckchen(svg, t) {
  const add = neuBild(svg, 330), vor = t < 0, X = [18, 214, 410], b = 186;
  X.forEach(x => { add(kasten(x, 20, b, 116, { rx: 10, fill: "#efdfbd", stroke: "#8a6a3e", "stroke-width": 3 })); add(gr(schrift([x + b / 2, 170], "x + 2"), 38)); });
  X.forEach((x, i) => { const u = vor ? 0 : weich(t, 300 + i * 350, 900); schachtel(add, ...misch([x + 20, 50], [60 + i * 88, 212], u)); for (let j = 0; j < 2; j++) schraube(add, ...misch([x + 120 + j * 36, 54], [414 + (i * 2 + j) * 44, 218], vor ? 0 : weich(t, 1700 + i * 350 + j * 120, 900))); });
  if (vor) return add(gr(schrift([360, 262], "in all ?"), 44));
  const o = [[186, "3x", 1500, "t-gross"], [360, "+", 3400, ""], [524, "6", 3400, "t-z"]]; for (const [x, w, ab, k] of o) add(gr(schrift([x, 302], w, k), 48)).setAttribute("opacity", weich(t, ab, 400));
}
{ const svg = $("b-mal-1"); folge($("a-mal-1"), [{ frage: "Write 3 · (x + 2) without parentheses and simplify. The picture can help you.", term: "3x+6", lang: "Yes, you wrote down all three packages. Now combine the x’s, and then the numbers.", ok: "3 boxes are 3x, and there were 3 · 2 = 6 screws next to them. So 3 · (x + 2) = 3x + 6.",
  fehler: [["3x+2", "Every package has 2 loose screws, not just one of them."], ["x+6", "You only multiplied the loose screws by 3. But every package also has a box."], ["x+2", "That is how many are in one package. But there are three."], ["3x+5", "You worked out 3 + 2. There are three groups of 2 loose screws."]], sonst: "Count the boxes and the loose screws separately.", hilfen: ["There are 3 boxes with x screws in each. That is 3x in all.", "There are 3 · 2 = 6 loose screws.", "All together: 3x + 6."] }],
  { zeig: i => i ? spiel(svg, 4000, t => paeckchen(svg, t)) : paeckchen(svg, -1) }); }
function mass(add, p, q, t, { ueber = false, px = 36 } = {}) {
  if (!t) return null; const w = p[1] === q[1], s = { stroke: "var(--leise)", "stroke-width": 3 }; add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 8], [r[0], r[1] + 8], s) : linie([r[0] - 8, r[1]], [r[0] + 8, r[1]], s));
  return add(zeile(w ? [(p[0] + q[0]) / 2, p[1] + (ueber ? -26 : 32)] : [p[0] - 16, (p[1] + q[1]) / 2], t, px, { anker: w ? "middle" : "end", farbig: false }));
}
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
const hinein = (g, t, folge, ab = 300, ms = 900) => folge.forEach((n, i) => nameFliegt(g.s[n], t, ab + i * ms, [g.x - 60, g.y + g.H / 2], [g.r[n]]));
{ const svg = $("b-mal-2"), M = { w: [280, 188], h: [150], unten: ["x", "5"], links: ["4"] }, zeig = (a, b, t = 1e6, neu = []) => hinein(flaeche(svg, { ...M, f: [[a, a === "?" ? "" : "x"], [b, b && b !== "?" ? "z" : ""]] }), t, neu);
folge($("a-mal-2"), [
  { frage: "What is the area of the left part?", term: "4x", ok: "x long and 4 high: 4 · x = 4x.", fehler: [["x+4", "You added. Area is length times height."], ["x", "x is only the length. Area is length times height."], ["4x+5", "The x is the length of the left part. The 5 belongs to the right part."]], sonst: "The left part is x long and 4 high. Area is length times height.", hilfen: ["The left part is x long and 4 high.", "The short way to write 4 · x is 4x."] },
  { frage: "What is the area of the right part?", term: "20", ok: "5 long and 4 high: 4 · 5 = 20. Both parts together: 4 · (x + 5) = 4x + 20. The 4 multiplies every term inside the parentheses, the x and the 5.", fehler: [["5", "5 is only the length. The right part is also 4 high."], ["9", "You worked out 5 + 4. Area is length times height."]], sonst: "The right part is 5 long and 4 high.", hilfen: ["The right part is 5 long and 4 high.", "4 · 5 = 20."] }],
  { ende: "4x+20", zeig: i => i === 0 ? zeig("?", "") : i === 1 ? zeig("4x", "?") : spiel(svg, 2300, t => zeig("4x", "20", t, [0, 1])) }); }
{ const svg = $("b-schreib"), M = { w: [150, 80], h: [122], x: 300, unten: ["x", "3"], links: ["5"], f: [["5x", "x"], ["15", "z"]] };
  const Z = [["(x + 3) · 5", true, "Here only the order is switched: parentheses first, then the 5."], ["5x + 15", true, "5 · x = 5x and 5 · 3 = 15."], ["5x + 3", false, "Here only the x was multiplied by 5. The 3 has to be multiplied by 5 too, which gives 15."]];
  flaeche(svg, { ...M, f: [], x: 220, w: [195, 90], h: [150] }); let offen = Z.length; const aus = $("a-schreib");
  $("p-schreib").insertAdjacentHTML("beforebegin", '<p class="kern">Tap an answer in each row: Is it the same as 5(x + 3), or something different?</p>');
  Z.forEach(([t, ja, grund]) => { const li = document.createElement("li"); li.innerHTML = `<b>${t}</b><span></span>`;
    for (const [w, a] of [["the same", true], ["different", false]]) { const b = document.createElement("button"); b.type = "button"; b.textContent = w; b.setAttribute("aria-label", `${t}: ${w}`); li.lastChild.append(b);
      b.onclick = () => { if (li.classList.contains("gut")) return; const gut = a === ja; aus.className = "antwort " + (gut ? "ok" : "hinweis");
        aus.innerHTML = `<p>${gut ? "<strong>Correct.</strong> " + grund : ja ? "Check again. The rectangle in the picture has two parts: 5 · x and 5 · 3." : "Look at the right part in the picture. It is 3 long and 5 high. What is its area?"}</p>`;
        if (gut) { li.classList.add("gut"); b.classList.add("an"); li.querySelectorAll("button").forEach(x => { if (x !== b) x.hidden = true; }); if (!--offen) { aus.querySelector("p").insertAdjacentHTML("beforeend", " You can see it in the picture: turned on its side, the rectangle is just as big."); geloest(aus, aus); spiel(svg, 2300, kippen); } } inSicht(aus); }; }
    $("p-schreib").append(li); });
  function kippen(t) {
    const u = weich(t, 500, 1300), add = neuBild(svg, 330), [a, b, h] = [156, 78, 130], g = add(el("g", { transform: `translate(360 145) rotate(${-90 * u})` }));
    for (const [x, w, art] of [[-120, a, "x"], [36, b, "z"]]) g.append(kasten(x, -h / 2, w, h, { fill: FARBE[art], "fill-opacity": .2, stroke: FARBE[art], "stroke-width": 3 }));
    const w = -90 * u * Math.PI / 180, dreh = x => [360 + x * Math.cos(w), 145 + x * Math.sin(w)]; add(gr(schrift(dreh(-42), "5x", "t-gross"), 38)); add(gr(schrift(dreh(75), "15", "t-z"), 38));
    if (u === 0) { mass(add, [240, 226], [395, 226], "x"); mass(add, [397, 226], [474, 226], "3"); mass(add, [224, 81], [224, 209], "5"); }
    if (u === 1) { mass(add, [296, 281], [424, 281], "5"); mass(add, [280, 109], [280, 264], "x"); mass(add, [280, 32], [280, 107], "3"); }
  } }
function streifenWeg(svg, t, { n, m, rest = "", weg = "", lang = "x" }) {
  const e = Math.min(170 / n, 150 / m), S = m * e, H = n * e, W = 350, K = W - S, x = 110, y = 66 + (170 - H) / 2, u = t < 0 ? 0 : weich(t, 500, 900), d = (S + 12) * u, add = neuBild(svg, y + H + 68);
  const amStreifen = (w, px) => S >= 56 + px / 4 ? add(gr(schrift([x + K + d + S / 2, y + H / 2], w, "t-z"), px)) : add(gr(schrift([x + W + d + 12, y + H / 2], w, "t-z", "start"), px));
  add(kasten(x, y, K, H, { fill: "var(--text)", "fill-opacity": .09, stroke: "var(--text)", "stroke-width": 3 }));
  add(kasten(x + K + d, y, S, H, { fill: FZ, "fill-opacity": .2, stroke: FZ, "stroke-width": 3, "stroke-dasharray": "9 7" }));
  if (u) add(kasten(x + K, y, S, H, { fill: "none", stroke: "var(--leise)", "stroke-width": 2, "stroke-dasharray": "4 8" }));
  mass(add, [x, y - 16], [x + W, y - 16], lang, { ueber: true }); mass(add, [x - 16, y], [x - 16, y + H], n + ""); mass(add, [x + 1, y + H + 16], [x + K - 1, y + H + 16], `${lang} − ${m}`); mass(add, [x + K + d + 1, y + H + 16], [x + K + S + d - 1, y + H + 16], m + "");
  if (t < 0) { add(gr(schrift([x + K / 2, y + H / 2], "?", "t-klein"), Math.min(60, H * .8))); amStreifen("gone", 34); }
  else { const a = add(zeile([x + K / 2, y + H / 2], rest, Math.min(40, 180 / breit(rest, 100) * 100))); a.setAttribute("opacity", weich(t, 1700, 400)); if (u === 1) amStreifen(weg, 38); }
}
{ const svg = $("b-mal-minus"), M = { n: 6, m: 2 }; folge($("a-mal-minus"), [{ frage: "Write 6(x − 2) without parentheses.", term: "6x-12", ok: "The whole rectangle had an area of 6x. The strip with 6 · 2 = 12 is gone. So 6(x − 2) = 6x − 12.",
  fehler: [["6x-2", "You only multiplied the x by 6. The strip is 2 wide and 6 high, so its area is 12."], ["6x-8", "You worked out 6 + 2. The number in front of the parentheses means times."], ["6x+12", "The strip is cut off. The minus stays."], ["4x", "Terms with x and numbers without x stay separate."], ["x-12", "The x gets multiplied by 6 too."]], sonst: "How big was the whole rectangle? How big is the strip that gets cut off?", hilfen: ["The whole rectangle was x long and 6 high: 6x.", "The strip is 2 wide and 6 high: 6 · 2 = 12. It goes away.", "That leaves 6x − 12."] }],
  { zeig: i => i ? spiel(svg, 2300, t => streifenWeg(svg, t, { ...M, rest: "6x − 12", weg: "12" })) : streifenWeg(svg, -1, M) }); }
function probe(svg, l, r, t = 1e6) {
  const da = l && r && r !== "?", add = neuBild(svg, 270); if (!da) { svg.setAttribute("viewBox", "0 -44 720 314"); add(gr(schrift([360, -8], "?", "t-klein"), 50)); } [[180, "4(x + 3)", l], [540, "4x + 3", r]].forEach(([x, o, u]) => { add(zeile([x, 46], o, 46, { farbig: false })); add(gr(schrift([x, 112], "x = 2", "t-gross"), 36)); add(linie([x, 136], [x, 164], { stroke: FX, "stroke-width": 4 })); add(el("path", { d: `M${x - 9} 154L${x} 166L${x + 9} 154`, fill: "none", stroke: FX, "stroke-width": 4 })); if (u) add(gr(schrift([x, 212], u, u === "?" ? "t-klein" : ""), 56)); });
  add(gr(schrift([360, 46], "="), 46)); if (da) { const e = add(gr(schrift([360, 212], "≠", "t-klein"), 60)); e.setAttribute("opacity", weich(t, 300, 400)); }
}
{ const svg = $("b-probe"); folge($("a-probe"), [
  { frage: "What is 4(x + 3) when x = 2?", zahl: true, term: "20", ok: "4 · (2 + 3) = 4 · 5 = 20.", fehler: [["11", "You worked out 4 · 2 + 3. Do the parentheses first: 2 + 3."], ["9", "The number in front of parentheses means times, even when the dot is left out."], ["45", "4(5) means 4 times 5."]], sonst: "Work out the parentheses first, then multiply by 4.", hilfen: ["Inside the parentheses you get 2 + 3 = 5.", "4 · 5 = 20."] },
  { frage: "What is 4x + 3 when x = 2?", zahl: true, term: "11", ok: "4 · 2 + 3 = 11. The left side gives 20, the right side gives 11. The sign ≠ means “is not equal to”: the professor’s work is wrong. The correct version is 4x + 12, because 4 · 2 + 12 = 20.<br>If both sides ever come out the same, try a second number to be sure.", fehler: [["20", "There are no parentheses here. Work out 4 · 2 first, then add 3."], ["9", "4x means 4 times x, not 4 plus x."], ["45", "4x means 4 times x. With x = 2 that is 4 · 2, not 42."]], sonst: "4x means 4 · x. Plug in 2 for x.", hilfen: ["4x means 4 · 2 = 8.", "8 + 3 = 11."] }],
  { ende: false, zeig: i => i === 0 ? probe(svg, "?", "") : i === 1 ? probe(svg, "20", "?") : probe(svg, "20", "11") }); }
function boegen(svg, { vorn, g1, z2, g2, a, b, neu = 0, t = 1e6 }) {
  const add = neuBild(svg, 290), px = 54, T = [vorn, "(", g1, z2, g2, ")"], x = reihe(T, px), y = 130, fuss = y - 34;
  T.forEach((w, i) => add(zeile([x[i], y], w, px, { farbig: false })));
  const bogen = (n, hoch, f, u) => { if (!u) return; const p = [x[0] + 10, fuss], q = [n === 1 ? x[2] : (x[3] + x[4]) / 2, fuss], L = 700, e = add(el("path", { d: `M${p[0]} ${p[1]}Q${(p[0] + q[0]) / 2} ${p[1] - hoch} ${q[0]} ${q[1]}`, fill: "none", stroke: f, "stroke-width": 5 })); if (u < 1) { e.setAttribute("stroke-dasharray", L); e.setAttribute("stroke-dashoffset", L * (1 - u)); } else add(el("path", { d: `M${q[0] - 17} ${q[1] - 14}L${q[0]} ${q[1]}L${q[0] + 3} ${q[1] - 20}`, fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round" })); };
  bogen(1, 90, FX, a ? 1 : 0); bogen(2, 170, FZ, neu === 2 ? weich(t, 200, 700) : 1);
  const e1 = add(gr(schrift([x[2] - 20, 236], a, a === "?" ? "t-klein" : "t-gross"), px)), e2 = b && add(gr(schrift([(x[3] + x[4]) / 2 + 20, 236], b, b === "?" ? "t-klein" : "t-z"), px)); if (neu === 2 && e2) nameFliegt(e2, t, 900, [x[4], y]);
}
{ const svg = $("b-neg"), M = { vorn: "−2", g1: "x", z2: "−", g2: "4" }; folge($("a-neg"), [
  { frage: "What is −2 · x?", term: "-2x", ok: "−2 · x = −2x.", fehler: [["2x", "The number in front of the parentheses is −2. The minus belongs to it."]], sonst: "You multiply x by −2.", hilfen: ["The short way to write −2 · x has no dot.", "It is −2x."] },
  { frage: "What is −2 · (−4)?", term: "8", ok: "A negative times a negative is positive: −2 · (−4) = 8. So −2(x − 4) = −2x + 8. Here, too, the sign that was inside the parentheses flipped.", fehler: [["-8", "Both numbers are negative. A negative times a negative is positive."], ["-6", "Between −2 and the parentheses you multiply, not add."], ["6", "You worked out 2 + 4. This is multiplication."]], sonst: "Work out 2 · 4, and then think about which sign the answer gets.", hilfen: ["2 · 4 = 8.", "A negative times a negative is positive. So it is 8."] }],
  { ende: "-2x+8", zeig: i => i === 0 ? boegen(svg, { ...M, a: "?", b: "" }) : i === 1 ? boegen(svg, { ...M, a: "−2x", b: "?" }) : spiel(svg, 2200, t => boegen(svg, { ...M, a: "−2x", b: "+ 8", neu: 2, t })) }); }
{ const svg = $("b-x-mal"), M = { w: [220, 72], h: [220], x: 200, unten: ["x", "3"], links: ["x"] }; folge($("a-x-mal"), [{ frage: "Write x(x + 3) without parentheses.", term: "x²+3x", ok: "On the left is a square: x · x = x². On the right is a strip: x · 3 = 3x. x² and 3x are different kinds of terms and stay separate.",
  fehler: [["x²+3", "You only multiplied the first term by x. The right part is 3 long and x high."], ["2x+3", "x · x is x², not 2x. And the 3 gets multiplied by x too."], ["5x", "x · x is x², not 2x. x² and 3x stay separate."], ["4x", "x · x is x², not x. x² and 3x stay separate."], ["4x²", "You can’t add x² and 3x. One is a square, the other is a strip."], ["3x²", "Multiply each term by x, one at a time: first x · x, then x · 3."], ["2x+3x²", "Multiply each term by x, one at a time: first x · x, then x · 3."]], sonst: "Multiply both terms by x: first the x, then the 3.", hilfen: ["The left part is x long and x high: x · x = x².", "The right part is 3 long and x high: 3x.", "Together: x² + 3x."] }],
  { zeig: i => i ? spiel(svg, 2300, t => hinein(flaeche(svg, { ...M, f: [["x²", "q"], ["3x", "x"]] }), t, [0, 1])) : flaeche(svg, { ...M, f: [["?"], ["?"]] }) }); }
{ const svg = $("b-kk-1"), M = { w: [210, 150], h: [210, 60], unten: ["x", "5"], links: ["x", "2"] }, zeig = (r, o, holz = [0, 3]) => flaeche(svg, { ...M, holz, f: [["x²", "q"], [r, r && r !== "?" ? "x" : ""], [o, o && o !== "?" ? "x" : ""], ["10", "z"]] });
folge($("a-kk-1"), [
  { frage: "How many of the four sections did the professor forget?", zahl: true, term: "2", ok: "Two sections are empty. Anyone who steps there falls through.", fehler: [["4", "Four is the total number of sections. How many of them have no boards?"]], sonst: "How many sections in the picture have no boards?", hilfen: ["There are boards at the bottom left and the top right.", "The bottom right section and the top left section are empty, so that is 2."] },
  { frage: "What is the area of the bottom right section?", term: "5x", ok: "5 long and x wide: 5x.", fehler: [["5x+2", "The 2 belongs to the top row. The bottom section is x high."], ["x+5", "You added. Area is length times width."], ["10", "10 is the top right section. The question asks for the one below it."]], sonst: "Read the lengths of the two sides along the bottom and on the left.", hilfen: ["It says 5 along the bottom and x on the left.", "5 · x = 5x."] },
  { frage: "What is the area of the top left section?", term: "2x", ok: "x long and 2 wide: 2x.", fehler: [["x+2", "You added. Area is length times width."], ["x²", "x² is the section below. The top one is only 2 wide."]], sonst: "Read the lengths of the two sides along the bottom and on the left.", hilfen: ["It says x along the bottom and 2 on the left.", "2 · x = 2x."] },
  { frage: "Add up all four sections. What is the area of the whole deck?", term: "x²+7x+10", ok: "x² + 5x + 2x + 10 = x² + 7x + 10. When each set of parentheses has two terms, you always get four parts first.", fehler: [["x²+10", "That is how the professor worked it out. The two sections 5x and 2x are missing."], ["x²+10x+10", "Add 5x and 2x, don’t multiply them."], ["8x+10", "x² is not the same kind of term as x. It stays separate."]], sonst: "Add x², 5x, 2x and 10. Only the terms with x can be combined with each other.", hilfen: ["The four sections: x² + 5x + 2x + 10.", "5x + 2x = 7x.", "Together: x² + 7x + 10."] }],
  { zeig: i => i === 0 ? zeig("", "") : i === 1 ? zeig("?", "") : i === 2 ? zeig("5x", "?") : i === 3 ? zeig("5x", "2x") : spiel(svg, 2600, t => { const g = zeig("5x", "2x", [0, 3, ...(t > 700 ? [1] : []), ...(t > 1500 ? [2] : [])]); blinkt(g.r[1], t, 700); blinkt(g.r[2], t, 1500); }) }); }
{ const svg = $("b-heft-kk"), M = { w: [230, 150], h: [230, 75], unten: ["x", "6"], links: ["x", "3"], f: [["x²", "q"], ["6x", "x"], ["3x", "x"], ["18", "z"]] }; flaeche(svg, M); beimZeigen["heft-kk"] = einmal(() => spiel(svg, 4200, t => hinein(flaeche(svg, M), t, [0, 1, 2, 3]))); }
$("heft-2").innerHTML = heftSchritte([
  ["Copy the problem.", "(x + 3)(x + 6)"],
  ["Multiply the x from the first parentheses by both terms in the second: x · x and x · 6.", `= ${bunt("x² + 6x")} …`],
  ["Now multiply the 3 from the first parentheses by both terms too: 3 · x and 3 · 6. Add those on.", `= ${bunt("x² + 6x + 3x + 18")}`],
  ["Combine like terms: 6x + 3x = 9x. The rest stays.", `= ${bunt("x² + 9x + 18")}`],
  ["Check your work, for example with x = 1. In the problem: 4 · 7 = 28. In the answer: 1 + 9 + 18 = 28.", "28 = 28"]]);
function tabelle(svg, oben, links, f, { neu = [], t = 1e6 } = {}) {
  const add = neuBild(svg, 300), X = [70, 220, 450, 680], Y = [12, 84, 188, 292], m = (a, i) => (a[i] + a[i + 1]) / 2, stil = { fill: "none", stroke: "var(--leise)", "stroke-width": 3 };
  oben.forEach((w, i) => { add(kasten(X[i + 1], Y[0], 230, 72, { ...stil, fill: "var(--linie)", "fill-opacity": .5 })); add(zeile([m(X, i + 1), m(Y, 0)], w, 42, { farbig: false })); });
  links.forEach((w, j) => { add(kasten(X[0], Y[j + 1], 150, 104, { ...stil, fill: "var(--linie)", "fill-opacity": .5 })); add(zeile([m(X, 0), m(Y, j + 1)], w, 42, { farbig: false }));
    oben.forEach((_, i) => { const n = j * 2 + i, r = add(kasten(X[i + 1], Y[j + 1], 230, 104, stil)), a = artVon((f[n] || "").replace(/^[−+]\s?/, "")); if (a) { r.setAttribute("fill", FARBE[a]); r.setAttribute("fill-opacity", .16); } if (f[n]) { const e = add(gr(schrift([m(X, i + 1), m(Y, j + 1)], f[n], f[n] === "?" ? "t-klein" : TON[a]), 46)); if (neu.includes(n)) nameFliegt(e, t, 200, [m(X, 0), m(Y, j + 1)], [r]); } }); });
  const e = add(gr(schrift([m(X, 0), m(Y, 0)], "·"), 50)); return e;
}
{ const svg = $("b-kk-minus"), F = ["x²", "−2x", "+5x", "−10"], T = (n, o) => tabelle(svg, ["x", "−2"], ["x", "+5"], F.map((w, i) => i < n ? w : i === n ? "?" : ""), o);
folge($("a-kk-minus"), [
  { frage: "What is x · (−2)?", term: "-2x", ok: "x · (−2) = −2x.", fehler: [["2x", "The minus belongs to the 2. A positive times a negative is negative."], ["x-2", "This is multiplication, not subtraction."]], sonst: "Multiply x by −2.", hilfen: ["2 · x = 2x. The minus from the 2 goes in front: −2x.", "x · (−2) = −2x."] },
  { frage: "The bottom row already shows 5 · x = 5x. What is 5 · (−2)?", term: "-10", ok: "5 · (−2) = −10.", fehler: [["10", "A positive times a negative is negative."], ["3", "This is multiplication, not subtraction."], ["-7", "This is multiplication, not addition."]], sonst: "Multiply 5 by −2.", hilfen: ["5 · 2 = 10.", "A positive times a negative is negative: −10."] },
  { frage: "Add up all four cells. What is (x + 5)(x − 2)?", term: "x²+3x-10", ok: "x² − 2x + 5x − 10. −2x + 5x = 3x. So (x + 5)(x − 2) = x² + 3x − 10.", fehler: [["x²-3x-10", "You worked out 2 − 5. The terms are −2x and +5x: take 2x away from 5x."], ["x²+7x-10", "You added 5x and 2x. But there is a minus before 2x."], ["x²-7x-10", "There is a plus before 5x. Work out −2x + 5x."], ["x²-10", "The cells −2x and +5x are missing."]], sonst: "Add x², −2x, 5x and −10. Only −2x and 5x can be combined.", hilfen: ["The four cells: x² − 2x + 5x − 10.", "−2x + 5x = 3x.", "Together: x² + 3x − 10."] }],
  { zeig: i => i === 0 ? T(1) : i === 1 ? T(3) : i === 2 ? T(4) : spiel(svg, 1700, t => { T(4); const e = [...svg.querySelectorAll("rect")]; blinkt(e[3], t, 500); blinkt(e[5], t, 500); }) }); }
{ const svg = $("b-aus-1"), M = { w: [250, 114], h: [152], f: [["8x", "x"], ["12", "z"]] }, zeig = (l, u, ges = "", t = 1e6) => { const g = flaeche(svg, { ...M, links: [l], unten: u, gesamt: ges }); return g; };
folge($("a-aus-1"), [
  { frage: "The area of the rectangle is 8x + 12. What is the largest whole number that goes into both 8 and 12? We’ll use that number as the height.", zahl: true, term: "4", ok: "8 ÷ 4 = 2 and 12 ÷ 4 = 3. The 4 goes in front of the parentheses.", fehler: [["2", "2 works, but there is a larger number that goes into both."], ["1", "1 always works. Look for a larger number."], ["8", "8 goes into 8, but not into 12."], ["12", "12 goes into 12, but not into 8."], ["6", "6 goes into 12, but not into 8."], ["3", "3 goes into 12, but not into 8."], ["4x", "The 4 is right. But x is only in 8x, not in 12."], ["24", "24 is a multiple of both. We want a number that goes into both."], ["20", "You worked out 8 + 12. We want a number that goes into both."]], sonst: "Divide 8 by your number, and 12 by your number. Both must come out even.", hilfen: ["You can divide 8 by 1, 2, 4 and 8.", "You can divide 12 by 1, 2, 3, 4, 6 and 12.", "The largest number on both lists is 4."] },
  { frage: "8x + 12 = 4 · ( … ). What goes inside the parentheses?", term: "2x+3", ok: "4 · 2x = 8x and 4 · 3 = 12. So 8x + 12 = 4(2x + 3).", fehler: [["2x+12", "Divide the 12 by 4 too."], ["8x+3", "Divide 8x by 4 too."], ["8x+12", "That would multiply by 4 all over again. Divide both terms by 4."], ["x+3", "4 · x is only 4x. You need 8x."], ["4x+8", "You subtracted 4. You need to divide by 4."]], sonst: "Divide 8x by 4 and divide 12 by 4.", hilfen: ["4 times what is 8x? 2x.", "4 times what is 12? 3.", "Inside the parentheses you get 2x + 3."] }],
  { faktor: "4", zeig: i => i === 0 ? zeig("?", []) : i === 1 ? zeig("4", ["?", "?"]) : zeig("4", ["2x", "3"], "2x + 3") }); }
{ const svg = $("b-aus-2"), M = { w: [300, 40], h: [200], links: ["5"], f: [["5x", "x"], ["5", "z"]] };
folge($("a-aus-2"), [{ frage: "What goes inside the parentheses?", term: "x+1", ok: "5 · x = 5x and 5 · 1 = 5. So 5x + 5 = 5(x + 1). Don’t leave out the 1: 5(x) would only be 5x.", fehler: [["x", "Check it: 5 · x is only 5x. Where does the + 5 come from? 5 times what is 5?"], ["x+0", "Check it: 5 · 0 = 0. 5 times what is 5?"], ["x+5", "Check it: 5 · 5 = 25. 5 times what is 5?"], ["5x+1", "Divide 5x by 5 too."], ["5x+5", "Divide both terms by 5."]], sonst: "Divide both terms by 5.", hilfen: ["5 times what is 5x? x.", "5 times what is 5? 1.", "Inside the parentheses you get x + 1."] }],
  { faktor: "5", zeig: i => i ? spiel(svg, 1800, t => { const g = flaeche(svg, { ...M, unten: ["x", "1"], gesamt: "x + 1" }); blinkt(g.r[1], t, 500); }) : flaeche(svg, { ...M, gesamt: "?" }) }); }
const SU = $("b-ueben"), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ggt = (a, b) => b ? ggt(b, a % b) : a;
const aufBlatt = (z, neu) => i => i ? spiel(SU, 300 + (z.length - 1) * 900, t => terme(SU, z, { neu: 1, t, farbig: true })) : terme(SU, [z[0], "= ?"]);
const ARTEN = {
  mal() {
    const n = zw(3, 9), m = wuerfel([2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== n && !(n === 4 && v === 5) && !(n === 5 && v === 3) && !(n === 3 && v === 2))), e = Math.min(150 / n, 220 / m), M = { w: [250, m * e], h: [n * e], unten: ["x", m + ""], links: [n + ""] }, z = (a, b) => flaeche(SU, { ...M, f: [[a, a === "?" ? "" : "x"], [b, b && b !== "?" ? "z" : ""]] });
    return { was: `In the end, you’ll write ${n}(x + ${m}) without parentheses. First, just look at the left part. In the picture, x stands for any length.`, ende: `${n}x+${n * m}`, zeig: i => i === 0 ? z("?", "") : i === 1 ? z(n + "x", "?") : z(n + "x", n * m + ""), schritte: [
      { frage: "What is the area of the left part?", term: `${n}x`, ok: `${n} · x = ${n}x.`, fehler: [[`x+${n}`, "Area is length times height, not plus."]], sonst: `The left part is x long and ${n} high.`, hilfen: [`The left part is x long and ${n} high.`, `${n} · x = ${n}x.`] },
      { frage: "What is the area of the right part?", term: `${n * m}`, ok: `${n} · ${m} = ${n * m}. So ${n}(x + ${m}) = ${n}x + ${n * m}.`, fehler: [[`${m}`, `${m} is only the length. Multiply it by ${n} too.`], [`${n + m}`, "Area is length times height, not plus."]], sonst: `The right part is ${m} long and ${n} high.`, hilfen: [`The right part is ${m} long and ${n} high.`, `${n} · ${m} = ${n * m}.`] }] };
  },
  minus() {
    let b, a, c; do { b = zw(2, 6); a = b + zw(2, 6); c = zw(2, 9); } while ((a === 8 && b === 2) || (a === 10 && b === 3)); const v = wuerfel([1, -1]), z = v > 0 ? "+" : "−", um = v > 0 ? "−" : "+", T = `${a}x − (${b}x ${z} ${c})`, e = term([-v * c, a - b, 0]);
    return { was: "Write it without parentheses and simplify.", zeig: aufBlatt([T, `${a}x − ${b}x ${um} ${c}`, e]), schritte: [{ frage: `What is ${T}?`, term: e, ok: `Both signs flip: ${a}x − ${b}x ${um} ${c} = ${e}.`, fehler: [[term([v * c, a - b, 0]), `You only flipped the first sign. The sign before ${c} flips too.`], [term([-v * c, a + b, 0]), `There is a minus before the parentheses. So ${b}x is taken away.`], [term([v * c, a + b, 0]), "That would be right with a plus before the parentheses. Here there is a minus."]], sonst: "Drop the minus and the parentheses, and flip both signs that were inside.", hilfen: [`Both signs flip: ${a}x − ${b}x ${um} ${c}.`, `${a}x − ${b}x = ${glied(a - b, 1)}. The ${c} stays separate: ${e}.`] }] };
  },
  rueck() {
    let g, a, b; do { g = zw(2, 9); a = zw(1, 5); b = wuerfel([1, 1, 2, 3, 4, 5, 7]); } while (ggt(a, b) > 1 || (b === 1 && g > 5) || (g === 4 && a === 2 && b === 3) || (g === 5 && a === 1 && b === 1) || (g === 3 && a === 2 && b === 5)); const A = g * a, B = g * b, k = glied(a, 1), e = Math.min(150 / g, 200 / b), M = { w: [250, b * e], h: [g * e], f: [[A + "x", "x"], [B + "", "z"]] };
    return { was: `Go backward: factor ${A}x + ${B}. Pull out the largest number that goes into both terms.`, faktor: g + "", zeig: i => flaeche(SU, { ...M, links: [i ? g + "" : "?"], unten: i === 0 ? [] : i === 1 ? ["?", "?"] : [k, b + ""] }), schritte: [
      { frage: `What is the largest whole number that goes into both ${A} and ${B}?`, zahl: true, term: `${g}`, ok: `The ${g} goes in front of the parentheses.`, fehler: [[`${g}x`, `The ${g} is right. But there is no x in ${B}.`]], sonst: k => !k[1] && !k[2] && k[0] > 0 && g % k[0] === 0 ? `${k[0]} works, but there is a larger number.` : `Divide ${A} and ${B} by your number. Both must come out even.`, hilfen: [`Look for a number that goes into ${A} and also into ${B}.`, `${A} ÷ ${g} = ${a} and ${B} ÷ ${g} = ${b}. The number is ${g}.`] },
      { frage: `${A}x + ${B} = ${g} · ( … ). What goes inside the parentheses?`, term: `${k}+${b}`, ok: `${g} · ${k} = ${A}x and ${g} · ${b} = ${B}. So ${A}x + ${B} = ${g}(${k} + ${b}).`, fehler: [...(b === 1 ? [[k, `Check it: ${g} · ${k} is only ${A}x. ${g} times what is ${B}?`]] : []), [`${k}+${B}`, `Divide the ${B} by ${g} too.`], [`${A}x+${b}`, `Divide ${A}x by ${g} too.`]], sonst: `Divide ${A}x and ${B} by ${g}.`, hilfen: [`${g} times what is ${A}x? ${k}.`, `${g} times what is ${B}? ${b}. Inside the parentheses you get ${k} + ${b}.`] }] };
  },
  malminus() {
    const n = zw(3, 9), m = wuerfel([2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== n && !(n === 6 && v === 2))), h = Math.random() < .5, T = h ? `(x − ${m}) · ${n}` : `${n}(x − ${m})`, e = `${n}x − ${n * m}`, M = { n, m };
    return { was: `Write ${T} without parentheses. A strip is cut off the rectangle, and x stands for any length.`, zeig: i => i ? spiel(SU, 2300, t => streifenWeg(SU, t, { ...M, rest: e, weg: n * m + "" })) : streifenWeg(SU, -1, M), schritte: [{ frage: `What is ${T}?`, term: e, ok: `${n} · x = ${n}x and ${n} · ${m} = ${n * m}. The minus stays.`, fehler: [[`${n}x-${m}`, `You only multiplied the x by ${n}. The ${m} gets multiplied by ${n} too.`], [`x-${n * m}`, `The x gets multiplied by ${n} too.`], [`${n}x-${n + m}`, `You worked out ${n} + ${m}. It is times, not plus.`]], sonst: `Multiply both terms in the parentheses by ${n}.`, hilfen: [`${n} · x = ${n}x.`, `${n} · ${m} = ${n * m}. The minus stays: ${e}.`] }] };
  },
  kk() {
    const a = zw(2, 9); let b = wuerfel([2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== a && !(a + v === 7 && a * v === 10) && !(a + v === 9 && a * v === 18))); if (kkZahl++ % 2) b = -b; if (a === 5 && b === -2) b = -3;
    const T = `(x + ${a})(x ${pm(b)})`, e = term([a * b, a + b, 1]), plus = b > 0, M = { w: [200, 20 * Math.abs(b)], h: [200, 20 * a], unten: ["x", b + ""], links: ["x", a + ""] }, V = v => (v < 0 ? "−" : "+") + Math.abs(v), F = ["x²", V(b) + "x", V(a) + "x", V(a * b)];
    return { was: `Write ${T} without parentheses and simplify.${plus ? " In the picture, x stands for any length." : ""}`, zeig: i => plus ? i ? spiel(SU, 4200, t => hinein(flaeche(SU, { ...M, f: [["x²", "q"], [b + "x", "x"], [a + "x", "x"], [a * b + "", "z"]] }), t, [0, 1, 2, 3])) : flaeche(SU, { ...M, f: [["?"], ["?"], ["?"], ["?"]] }) : tabelle(SU, ["x", V(b)], ["x", V(a)], i ? F : ["?", "?", "?", "?"]), schritte: [{ frage: `What is ${T}?`, term: e, ok: `Four parts: x² ${pm(b)}x ${pm(a)}x ${pm(a * b)} = ${e}.`,
      fehler: [[term([a * b, 0, 1]), "Those are only two of the four parts. Multiply each term in the first parentheses by each term in the second."], [term([a + b, a + b, 1]), `You get the last number by multiplying: ${a} · ${b < 0 ? `(−${-b})` : b}.`], [term([a * b, a * b, 1]), `The number in front of x comes from adding: ${pm(b)}x and ${pm(a)}x.`], ...(plus ? [] : [[term([a * b, a - b, 1]), `There is a minus before ${-b}x. Work out ${a}x − ${-b}x.`]])], sonst: "There are four parts. Write them down one by one first.", hilfen: [`x · x = x² and x · ${b < 0 ? `(−${-b})` : b} = ${zahl(b)}x.`, `${a} · x = ${a}x and ${a} · ${b < 0 ? `(−${-b})` : b} = ${zahl(a * b)}.`, `Together: x² ${pm(b)}x ${pm(a)}x ${pm(a * b)} = ${e}.`] }] };
  },
  xmal() {
    const n = wuerfel([2, 4, 5, 6, 7, 8, 9]), h = Math.random() < .5, T = h ? `(x + ${n}) · x` : `x(x + ${n})`, M = { w: [220, 21 * n], h: [220], x: 180, unten: ["x", n + ""], links: ["x"] };
    return { was: `Write ${T} without parentheses. In the picture, x stands for any length.`, zeig: i => i ? spiel(SU, 2300, t => hinein(flaeche(SU, { ...M, f: [["x²", "q"], [n + "x", "x"]] }), t, [0, 1])) : flaeche(SU, { ...M, f: [["?"], ["?"]] }), schritte: [{ frage: `What is ${T}?`, term: `x²+${n}x`, ok: `x · x = x² and x · ${n} = ${n}x.`, fehler: [[`x²+${n}`, `The ${n} gets multiplied by x too.`], [`2x+${n}`, "x · x is x², not 2x. And the number gets multiplied by x too."], [`${n + 2}x`, "x · x is x², not 2x."], [`${n + 1}x²`, `x² and ${n}x stay separate.`], [`${n}x²`, `Multiply each term by x, one at a time: x · x and x · ${n}.`]], sonst: `Multiply both terms by x: the x and the ${n}.`, hilfen: ["x · x = x².", `x · ${n} = ${n}x. Together: x² + ${n}x.`] }] };
  },
  minusmal() {
    const n = zw(2, 6), m = wuerfel([2, 3, 4, 5, 6].filter(v => !(n === 2 && v === 4))), c = wuerfel([10, 15, 20, 30, 40]), v = wuerfel([1, -1]), z = v > 0 ? "+" : "−", um = v > 0 ? "−" : "+", T = `${c} − ${n}(x ${z} ${m})`, k = [c - v * n * m, -n, 0], e = k[0] ? `${zahl(k[0])} − ${n}x` : `−${n}x`;
    return { was: "Write it without parentheses and simplify. Multiply first, then subtract.", zeig: aufBlatt([T, `${c} − ${n}x ${um} ${n * m}`, e]), schritte: [{ frage: `What is ${T}?`, term: e, ok: `−${n} · x = −${n}x and −${n} · ${v > 0 ? m : `(−${m})`} = ${v > 0 ? "−" : "+"}${n * m}. Then ${c} ${um} ${n * m} = ${zahl(k[0])}.`,
      fehler: [[term([c + v * n * m, -n, 0]), `The sign before ${m} flips too. Work out ${c} ${um} ${n * m}.`], [term([c - v * m, -n, 0]), `The ${m} gets multiplied by ${n} too.`], [term([c + v * m, -n, 0]), `The ${m} gets multiplied by ${n} too, and its sign flips.`], [term([(c - n) * m * v, c - n, 0]), `You worked out ${c} − ${n} first. Multiplication comes before subtraction.`]], sonst: `Multiply both terms in the parentheses by −${n}. Then combine the numbers without x.`, hilfen: [`−${n} · x = −${n}x and −${n} · ${v > 0 ? m : `(−${m})`} = ${v > 0 ? "−" : "+"}${n * m}.`, `So ${c} − ${n}x ${um} ${n * m}.`, `${c} ${um} ${n * m} = ${zahl(k[0])}. The answer is ${e}.`] }] };
  },
  plus() {
    const a = zw(2, 9), b = zw(2, 9), c = zw(2, 9), T = `${a}x + (${b}x − ${c})`, e = `${a + b}x − ${c}`;
    return { was: "Write it without parentheses and simplify.", zeig: aufBlatt([T, `${a}x + ${b}x − ${c}`, e]), schritte: [{ frage: `What is ${T}?`, term: e, ok: `After the plus, you just drop the parentheses: ${a}x + ${b}x − ${c}.`, fehler: [[`${a + b}x+${c}`, "There is a plus before the parentheses. So no sign flips."], [`${a * b}x-${c}`, "There is a plus between the two, not times."]], sonst: "Drop the parentheses and add the terms with x.", hilfen: [`There is a plus before the parentheses. Just drop them: ${a}x + ${b}x − ${c}.`, `${a}x + ${b}x = ${a + b}x. The answer is ${e}.`] }] };
  }
};
let kkZahl = 0, nr = 0, akt = null, soll = "";
const PLAN = ["mal"], UEBEN = sortenZiel({ minus: "A minus before the parentheses", malminus: "A number in front of parentheses", kk: "Multiplying binomials", rueck: "Backward" }, { warm: 1 }), MOEGLICH = ["mal", "minus", "rueck", "malminus", "kk", "xmal", "minusmal", "plus"];
function ueben() {
  const art = PLAN[nr] || UEBEN.naechste() || wuerfel(MOEGLICH), gefuehrt = !nr; let a; do a = ARTEN[art](); while (akt && a.schritte[0].frage + a.was === akt.schritte[0].frage + akt.was); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; laeufe.set(SU, (laeufe.get(SU) || 0) + 1); SU.closest(".rahmen").classList.remove("klebt"); SU.closest(".rahmen").querySelector(".ecke")?.remove();
  const schritte = a.schritte.map(s => ({ ...s, fehler: (s.fehler || []).filter(f => !gleich(wertVon(f[0]), wertVon(s.term))) }));
  folge($("a-ueben"), schritte, { offen: true, ende: a.ende, faktor: a.faktor, zeig: i => { if (i < schritte.length) soll = schritte[i].term; a.zeig(i); SU.setAttribute("aria-label", "Drawing for the problem: " + a.was); }, dann: verraten => {
    UEBEN.erledigt(art, { gefuehrt });
  } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { probeTerm = String(soll); return KENNZAHL; };
terme($("b-erwisch-1"), ["10x − 2(3x − 4)"]);
erwisch([["First multiply by 2: 2 · (3x − 4) = 6x − 8.", "This line is right. Both terms are multiplied by 2."], ["All of that gets subtracted: 10x − (6x − 8).", "This line is right. The parentheses are still there, so the minus applies to everything inside."], ["Drop the parentheses: 10x − 6x − 8.", null], ["Combine like terms: 4x − 8.", "That is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "Drop the parentheses: 10x − 6x + 8.", 4: "" }, tipp: "There is a minus before the parentheses. Look at both signs inside.", ok: "He only flipped the first sign. That same mistake is what sent him into the water." });
{ const svg = $("b-erwisch-2"), Z = ["10x − 2(3x − 4)", "10x − 6x + 8", "4x + 8"]; folge($("a-erwisch-2"), [{ frage: "What is 10x − 2(3x − 4)?", term: "4x+8", ok: "The − 8 inside the parentheses becomes + 8: 10x − 6x + 8 = 4x + 8. Check with x = 1: 10 − 2 · (3 − 4) = 10 + 2 = 12 and 4 + 8 = 12.",
  fehler: [["4x-8", "That is his answer. The − 8 inside the parentheses becomes + 8."], ["4x-4", "The 4 gets multiplied by 2 too, and its sign flips."], ["4x+4", "The sign is right. But the 4 gets multiplied by 2 too."], ["16x-8", "There is a −2 before the parentheses. So the 6x is taken away."], ["16x+8", "There is a −2 before the parentheses. So the 6x is taken away."], ["24x-32", "You worked out 10 − 2 first. Multiplication comes before subtraction."], ["7x+8", "The 3x gets multiplied by 2 too."], ["7x-8", "Multiply 3x by 2 too, and flip both signs."]], sonst: "Multiply both terms by 2, and then flip both signs.", hilfen: ["2 · 3x = 6x and 2 · 4 = 8: 10x − (6x − 8).", "Both signs flip: 10x − 6x + 8.", "10x − 6x = 4x. The answer is 4x + 8."] }],
  { zeig: i => i ? spiel(svg, 1900, t => terme(svg, Z, { neu: 1, t, farbig: true })) : terme(svg, [Z[0], "= ?"]) }); }
const S4 = $("b-steg-4");
function zuviel(t) {
  const add = see(S4, { n: 7, extra: [...BANK, ...TISCH], oben: 0 }), st = { fill: "#ffffff70", "stroke-width": 3, "stroke-dasharray": "8 6" }, x = SX + 7 * BB, L = 10 * BB, u = t < 0 ? 0 : weich(t, 500, 700);
  spanne(add, 0, 7, "7 left"); spanne(add, 0, 17, "17 by his math", GRAU, 122);
  if (!u) { add(kasten(x, DECK, L, 14, { ...st, stroke: GRAU })); spanne(add, 7, 17, "?", ORANGE, 226, 48); return; }
  if (t < 1200) spanne(add, 7, 17, "10", ORANGE, 226, 42);
  if (t < 1200) add(kasten(x, DECK, L, 14, { ...st, stroke: GRAU }));
  else { add(kasten(x, DECK, L / 2 - 3, 14, { ...st, stroke: LILA })); add(kasten(x + L / 2 + 3, DECK, L / 2 - 3, 14, { ...st, stroke: ORANGE })); spanne(add, 7, 12, "5", LILA, 226, 42); spanne(add, 12, 17, "+ 5", ORANGE, 226, 42);
    for (const [m, a, b, f] of [[9.4, "not", "subtracted", LILA], [14.7, "added", "instead", ORANGE]]) { add(imBild([SX + m * BB, 326], a, 26, f)); add(imBild([SX + m * BB, 356], b, 26, f)); } }
}
folge($("a-steg-4"), [
  { frage: "By how many boards is the professor’s answer too big?", einheit: "boards", wert: 10, ok: "17 − 7 = 10. He thought there were 10 more boards to come.", fehler: [{ wert: 5, text: "This is about the 5 from the table. But count again: from 7 to 17 is more than that." }, { wert: 24, text: "You added. The question asks for the difference between 17 and 7." }, { wert: 13, text: "He used up 13 boards. The question asks how far 17 is from 7." }, { wert: 17, text: "17 is his answer. How many of those boards don’t exist?" }], sonst: "He gets 17, but only 7 are really there.", hilfen: ["His answer is 17. The right answer is 7.", "17 − 7 = 10."] },
  { frage: "There are 5 boards in the table. Why is his answer too big by 10?", antworten: [
    ["He didn’t subtract the 5, and on top of that he added it.", true, "Without the table he would get 20 − 8 = 12. The right answer is 5 less, so 7. He has 5 more, so 17. Being off by 5 twice makes 10. So flip the sign of every term inside the parentheses."],
    ["He forgot to subtract the 8 for the bench.", false, "He did subtract the 8: 20 − 8 + 5. Look at what he did with the 5."],
    ["He just left out the 5.", false, "Then he would have gotten 20 − 8 = 12, which is 5 too many. But he is off by 10."]] }],
  { zeig: i => i < 1 ? zuviel(-1) : i === 1 ? zuviel(600) : spiel(S4, 2200, zuviel) });
let endeLauf = 0;
async function szeneSieben() {
  const ziel = $("szene-ende"), blase = $("blase-ende"), lauf = ++endeLauf, alt = () => lauf !== endeLauf || !ziel.offsetHeight; ziel.innerHTML = '<svg role="img" aria-label="Professor Thumb stands on board 7, the last board of the pier. The bench and the table are on the shore. A yellow rubber duck swims in front of him."></svg>';
  const svg = ziel.firstChild, zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  const bild = (i, wie, u) => { const x = SX + (i - .5) * BB, add = see(svg, { n: 7, extra: [...BANK, ...TISCH], prof: { x, y: DECK, wie } }); add(imBild([x - 6, 100], Math.min(7, Math.floor(i + .5)) + "", 54)); add(FILM.badeente({ x: 640 - 170 * u, y: 344, m: 1.6, blick: [-.8, -.7], lid: .3 })); };
  blase.hidden = true;
  if (!ruhig) { await zeit(3600, u => bild(1 + 5.8 * u, ["steht", { schritt: u * 6 * Math.PI }], u)); if (alt()) return; }
  bild(6.8, "stolz", 1); blase.textContent = "Professor Thumb: “7. I’m stopping right here.”"; blase.hidden = false;
}
beimZeigen.ende = szeneSieben;
nachAntwort("a-mal-1", { gesicht: "verlegen", satz: "“I packed 3 boxes and 2 screws. The pier is wobbly.”" });
nachHilfe("a-neg", { seite: "links" });
nachAntwort("a-kk-1", { satz: "“I found the two empty sections. With my left leg.”" });
starten();
