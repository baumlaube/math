"use strict";
/* Lektion Wurzelgleichungen. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js. Grundbausteine wie in wurzeln-rechnen.js.
   Farben: Blau = linke Seite, Wurzelkurve. Orange = rechte Seite, Gerade. Lila = gesucht. In den Texten steht √(x + 3), am Bildschirm wird daraus ein Wurzelzeichen mit Dach. */
const GR = "var(--gross)", KL = "var(--klein)", ZZ = "var(--z)", LEISE = "var(--leise)", TX = "var(--text)", RAND = "#3b2c21";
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
const FEST = "\u00a0", festMachen = t => t.replace(/ ([+−·:=≈≠≥≤]) (?=[\d√?(xabs−…])/g, " $1" + FEST).replace(/([\dxab)?²]) (?=[+−·:][ \u00a0])/g, "$1" + FEST).replace(/(\d) (?=m²|m\b|Stangen)/g, "$1" + FEST);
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
    if (s.minus) minusTaste(ziel);
  };
  los(0);
}
function huelle(ziel, frage, innen) { ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p>${innen}<div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort"); return { box, aus, sag: (gut, t) => { aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Richtig.</strong> " : ""}${t}</p>`; inSicht(aus); } }; }
function wahl(ziel, { frage, antworten, hilfen = null, fertig }) {
  const { box, aus, sag } = huelle(ziel, frage, `<div class="auswahl"></div>${hilfen ? `<div class="fuss-knoepfe">${HILFE}</div>` : ""}`), stufe = hilfen ? hilfeKnopf(box.querySelector(".hilfe"), aus, hilfen) : () => 0;
  antworten.forEach(([t, stimmt, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; sag(stimmt, rueck); if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; box.querySelector(".fuss-knoepfe")?.remove(); fertig(aus, stufe()); } }; });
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
const gruppe = (add, html, attr = {}) => { const g = add(el("g", attr)); g.innerHTML = html; return g; };
/* ---------- Der Liegestuhl im Schnee (Film und Schluss), 780 × 520 ----------
   innen: Tafel, Fenster mit Thermometer. aussen: Garten mit Schnee. Die Werte in z beschreiben ein einzelnes Bild. */
const FR = "#3b2c21", FLILA = "#8a1660";
PROFFIGUR.GESICHT.sonne = PROFFIGUR.strich("M-15-119.6H9.4M8-118L16-116", "#1d1a19", 2.2) + `<path d="M-15.4-119.6h9.6q.6 8.4-4.6 8.4T-15.4-119.6ZM-1.6-119.6h10.4q.4 8.6-5 8.6T-1.6-119.6Z" fill="#1d1a19"/>` + PROFFIGUR.strich("M-9-99.6Q-2.4-93.4 6-101", "#3b2c21", 1.8);
const fText = (x, y, t, px, f = "#fff", mehr = "") => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" style="font-size:${px}px;font-weight:700;fill:${f};stroke:none" ${mehr}>${t}</text>`;
/* Thermometer, y = Mitte (0 Grad), 2,4 Punkte je Grad */
const thermo = (x, y, grad, m = 1) => `<g transform="translate(${x} ${y}) scale(${m})"><rect x="-46" y="-92" width="124" height="196" rx="14" fill="#fffdf6" stroke="${FR}" stroke-width="3"/>${[20, 0, -20].map(g => `<path d="M-14 ${-g * 2.4}h-12" stroke="${FR}" stroke-width="3"/>`).join("")}<rect x="-9" y="-78" width="18" height="150" rx="9" fill="#e9e4d8" stroke="${FR}" stroke-width="2.5"/><text x="40" y="-76" text-anchor="middle" dominant-baseline="central" style="font-size:20px;stroke:none;fill:#24221f">°C</text><circle cy="80" r="16" fill="${grad < 0 ? "#2f7fd0" : "#d6402b"}" stroke="${FR}" stroke-width="2.5"/><rect x="-5" y="${-grad * 2.4}" width="10" height="${74 + grad * 2.4}" fill="${grad < 0 ? "#2f7fd0" : "#d6402b"}"/>${[[20, "20"], [0, "0"], [-20, "−20"]].map(([g, t]) => `<text x="14" y="${-g * 2.4 + 1}" dominant-baseline="central" style="stroke:none;font-size:${g === grad ? 30 : 20}px;font-weight:${g === grad ? 800 : 500};fill:${g === grad ? (g < 0 ? "#1259a8" : "#b02a18") : "#8a857b"}">${t}</text>`).join("")}</g>`;
const liege = (x, y, m = 1, zu = false) => `<g transform="translate(${x} ${y}) scale(${m})" stroke-linecap="round" stroke-linejoin="round">${zu ? `<path d="M-14 0L10-150M14 0L-6-150" stroke="#a86b32" stroke-width="8"/><path d="M-3-20L7-140" stroke="#e2453b" stroke-width="16"/>` : `<path d="M66 0L-22-50M-62 0L72-108M-62 0V-22" stroke="#7d4c20" stroke-width="8" fill="none"/><path d="M-78-24Q0 14 80-120" fill="none" stroke="${FR}" stroke-width="19"/><path d="M-78-24Q0 14 80-120" fill="none" stroke="#fff3df" stroke-width="15"/><path d="M-78-24Q0 14 80-120" fill="none" stroke="#e2453b" stroke-width="15" stroke-dasharray="15 15"/>`}</g>`;
const schirm = (x, y, m = 1, schnee = 0, kipp = 0) => `<g transform="translate(${x} ${y}) rotate(${kipp}) scale(${m})" stroke-linejoin="round"><path d="M0 0V-250" stroke="#a86b32" stroke-width="9"/><path d="M-120-226Q-104-306 0-312Q104-306 120-226Q90-242 60-226Q30-242 0-226Q-30-242-60-226Q-90-242-120-226Z" fill="#ffd23f" stroke="${FR}" stroke-width="3.5"/><path d="M-60-226Q-50-290 0-312Q50-290 60-226Q30-242 0-226Q-30-242-60-226Z" fill="#3f8fd2" stroke="${FR}" stroke-width="3"/>${schnee > .03 ? `<path d="M-116-240Q-112-${300 + 46 * schnee} -40-${312 + 40 * schnee}Q30-${318 + 52 * schnee} 70-${300 + 46 * schnee}Q108-${280 + 30 * schnee} 116-240Q104-290 0-306Q-104-290-116-240Z" fill="#fff" stroke="#b9cbdc" stroke-width="3"/>` : ""}</g>`;
const sonne = (x, y, r) => `<g stroke="#e8a400" stroke-width="${r * .22}" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(w => `<path d="M${x + Math.cos(w * Math.PI / 180) * r * 1.35} ${y + Math.sin(w * Math.PI / 180) * r * 1.35}L${x + Math.cos(w * Math.PI / 180) * r * 1.8} ${y + Math.sin(w * Math.PI / 180) * r * 1.8}"/>`).join("")}<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f"/></g>`;
const flocken = (t, n, x0, y0, b, h, r = 5) => Array.from({ length: n }, (_, i) => { const s = Math.abs(Math.sin(i * 12.99) * 43758.5) % 1, v = Math.abs(Math.sin(i * 78.2) * 9631.7) % 1; return `<circle cx="${(x0 + s * b + Math.sin(t / 500 + i) * 6).toFixed(1)}" cy="${(y0 + (v * h + t * (.05 + .03 * s)) % h).toFixed(1)}" r="${r * (.6 + .6 * v)}" fill="#fff"/>`; }).join("");
const fFigur = (x, y, s, wie, rechts = false) => `<g transform="translate(${x} ${y}) scale(${rechts ? -s : s} ${s})" stroke-linecap="round" stroke-linejoin="round">${profBild(wie)}</g>`;
/* Schneehaube und Eiszapfen an der Nase, x, y = Scheitel */
const eis = (x, y) => `<path d="M${x - 44} ${y - 28}Q${x - 40} ${y - 66} ${x + 4} ${y - 68}Q${x + 46} ${y - 64} ${x + 50} ${y - 24}Q${x + 30} ${y - 38} ${x + 6} ${y - 30}Q${x - 22} ${y - 22} ${x - 44} ${y - 28}Z" fill="#fff" stroke="#b9cbdc" stroke-width="4"/>`;
function stuhlFilm(add, z) {
  const g = add(el("g")); g.setAttribute("stroke-linecap", "round"); let h = "";
  const { ort = "innen", t = 0, tafel = 0, minus = 0, prof = null, schnee = 0, traegt = false, blase = "", op = 1, grad = -20, last = 0, kipp = 0, klotz = -1 } = z;
  if (ort === "innen") {
    h += `<rect width="780" height="520" fill="#f3e6cf"/><rect y="440" width="780" height="80" fill="#b98a5a"/>`;
    h += `<rect x="28" y="36" width="206" height="256" fill="#a9c3da" stroke="#7a4b2a" stroke-width="12"/><path d="M34 256Q90 236 134 252T228 246V286H34Z" fill="#fff"/>${flocken(t, 14, 40, 42, 182, 240, 4)}${thermo(118, 158, grad, 1.15)}`;
    if (!blase || op < 1 || tafel) h += `<rect x="272" y="36" width="484" height="150" rx="8" fill="#2c5446" stroke="#8a5a32" stroke-width="10"/>`;
    const Y = 112;
    if (tafel === 1) h += fText(404, Y, "−20", 76, "#a9d6ff") + fText(516, Y, "=", 76) + fText(610, Y, "20", 76, "#ffb98a");
    if (tafel === 2) h += fText(404, Y, "−20", 76, "#a9d6ff") + fText(516, Y, "=", 76) + fText(610, Y, "20", 76, "#ffb98a") + `<path d="M498 ${Y + 40}L536 ${Y - 40}" stroke="#ff6b57" stroke-width="10"/>`;
    if (tafel === 3) h += fText(316, Y, "(", 72, "#a9d6ff") + (minus ? `<rect x="326" y="${Y - 10}" width="44" height="20" rx="4" fill="none" stroke="#a9d6ff" stroke-width="3" stroke-dasharray="6 5"/>` : fText(348, Y, "−", 72, "#a9d6ff")) + fText(414, Y, "20", 72, "#a9d6ff") + fText(468, Y, ")", 72, "#a9d6ff") + fText(504, Y - 26, "2", 46, "#ffd84a") + fText(560, Y, "=", 72) + fText(642, Y, "20", 72, "#ffb98a") + fText(700, Y - 26, "2", 46, "#ffd84a");
    if (tafel >= 4) h += fText(370, Y, "400", 76) + fText(482, Y, "=", 76) + fText(594, Y, "400", 76);
    if (tafel === 5) h += `<path d="M680 ${Y - 2}l14 22l28-52" fill="none" stroke="#7fe08a" stroke-width="10" stroke-linejoin="round"/>`;
    if (minus && minus < 1) h += fText(0, 0, "−", 100, "#1259a8", `transform="translate(${350 + 90 * minus} ${Y + 330 * minus * minus}) rotate(${minus * 40})" opacity="${Math.min(1, (1 - minus) * 5)}"`).replace("fill:#1259a8", `fill:${minus < .36 ? "#a9d6ff" : "#1259a8"}`);
    if (!traegt) h += liege(330, 478, 1.1);
  } else {
    h += `<rect width="780" height="520" fill="#8fa9c2"/><path d="M0 410Q200 380 400 404T780 396V520H0Z" fill="#f4f8fc"/>`;
    h += `<g transform="translate(110 236)"><path d="M0 0V210" stroke="#7a4b2a" stroke-width="12"/></g>${thermo(110, 180, grad, 1.25)}`;
    h += schirm(640, 470, 1.12, last, kipp) + liege(520, 470, 1.5);
  }
  if (prof) { const wie = prof.wie || "steht"; h += fFigur(prof.x, prof.y || 492, prof.s || 1.75, wie, prof.rechts); if (traegt) h += `<g transform="translate(${prof.x + (prof.rechts ? 46 : -46)} ${(prof.y || 492) - 74}) rotate(${prof.rechts ? 82 : -82})">${liege(0, 82, 1.1, true)}</g>`; }
  if (ort === "aussen") {
    if (schnee > 0) { const y = v => 476 - v * schnee;
      h += `<path d="M326 490Q356 ${y(60)} 392 ${y(104)}Q440 ${y(136)} 484 ${y(108)}Q540 ${y(84)} 590 ${y(112)}Q640 ${y(110)} 660 ${y(60)}Q700 ${y(20)} 716 490Z" fill="#fff" stroke="#b9cbdc" stroke-width="4"/>`; }
    if (schnee > .8) h += eis(527, 312);
    if (klotz >= 0 && klotz < 1) h += `<path d="M-120 20Q-128-34-60-42Q-10-70 50-46Q118-44 116 16Q60 42 0 30Q-70 44-120 20Z" fill="#fff" stroke="#b9cbdc" stroke-width="4" transform="translate(${586 - 50 * klotz} ${150 + 190 * klotz * klotz}) rotate(${-14 * klotz})"/>`;
    h += flocken(t, 28, 196, 0, 584, 520, 6);
  }
  g.innerHTML = h;
  if (blase) { const G = gedankenblase(e => g.append(e), blase === "warm" ? { x: 262, y: 14, b: 330, h: 236, kopf: [598, 254], op } : { x: 196, y: 8, b: 330, h: 224, kopf: z.kopf || [520, 236], op }), i = el("g"); G.append(i);
    i.innerHTML = blase === "warm" ? sonne(346, 84, 24) + thermo(496, 126, 20, .85) + liege(372, 190, .72) + fText(436, 74, "?", 60, FLILA)
      : fText(346, 82, "400 = 400", 46, "#24221f") + `<path d="M466 82l9 13l17-33" fill="none" stroke="#1d7a33" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>` + fText(334, 152, "−20 = 20", 46, "#24221f") + fText(456, 152, "?", 60, FLILA); }
}
const zeitlauf = alt => (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = kleinst((t - t0) / ms, 0, 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
/* Am iPhone fehlt der Zahlentastatur das Minus. Diese Taste setzt es davor oder nimmt es weg. */
function minusTaste(ziel) {
  const feld = ziel.querySelector("input"); if (!feld || ziel.querySelector(".taste")) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "taste"; b.textContent = "−"; b.setAttribute("aria-label", "Minus davor setzen oder wegnehmen"); feld.after(b);
  b.onclick = () => { if (feld.readOnly) return; feld.value = /^\s*[-−–]/.test(feld.value) ? feld.value.replace(/^\s*[-−–]\s*/, "") : "−" + feld.value; feld.focus({ preventScroll: true }); };
}
const mz = n => String(n).replace("-", "−"), klm = n => n < 0 ? `(${mz(n)})` : `${n}`; // 5 → 5, −5 → (−5)
const plus = (n, davor = "x") => n ? `${davor} ${n < 0 ? "−" : "+"} ${Math.abs(n)}` : davor; // x + 3
/* Rechnungen untereinander: [Text, Farbe, Schriftgröße]. da: so viele Zeilen sind zu sehen */
function zeilen(svg, l, da = l.length) { const add = neuBild(svg, 34 + l.length * 70); l.forEach(([t, kl = "", px = 46], i) => { const u = kleinst(da - i, 0, 1); if (!u) return; const e = text(add, 360, 52 + i * 70, t, px, kl || (/\?/.test(t) ? "t-z" : "")); e.setAttribute("opacity", u); }); name(svg, l.slice(0, Math.ceil(da)).map(z => z[0]).join("; ")); return add; }
/* Zeilen der Reihe nach einblenden, die ersten n stehen schon da */
const zeilenLauf = (svg, l, n = 1) => spiel(svg, (l.length - n) * 800 + 300, t => zeilen(svg, l, kleinst(n + Math.max(t - 200, 0) / 800, n, l.length)));

/* ---------- Der Film ---------- */
const sitz = g => ({ x: 540, y: 444, s: 1.6, wie: ["sitzt", { gesicht: g }] });
const FILMTEXT = "Draußen sind es −20 °C. Professor Daumen will bei 20 °C im Liegestuhl liegen. An der Tafel steht −20 = 20, das ist falsch. Er quadriert beide Seiten, das Minus fällt herunter, und da steht 400 = 400. Er setzt sich zufrieden hinaus. Der Schnee rutscht vom Sonnenschirm und begräbt ihn.";
async function szeneSchnee(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, zeit = zeitlauf(alt); blase.hidden = true;
  ziel.innerHTML = `<svg viewBox="0 0 780 520" role="img" aria-label="${FILMTEXT}"></svg>`; const svg = ziel.firstChild, bild = z => { svg.replaceChildren(); stuhlFilm(e => (svg.append(e), e), { t: performance.now(), ...z }); };
  const lang = (ms, z) => zeit(ms, u => bild(typeof z === "function" ? z(u) : z)), ende = op => ({ ort: "aussen", schnee: 1, kipp: 6, blase: "ende", op, prof: sitz("erschrocken") });
  if (ruhig) { bild(ende(1)); return fertig(); }
  const da = { x: 640 }, S = [
    [700, { prof: da, tafel: 0 }], [300, u => ({ prof: da, blase: "warm", op: u })], [2800, { prof: da, blase: "warm" }], [250, u => ({ prof: da, blase: "warm", op: 1 - u })],
    [500, u => ({ tafel: 1, prof: { x: 640 + 50 * u } })], [900, { tafel: 1, prof: { x: 690, wie: ["steht", { arm: [150, 165, 1.1] }] } }], [1300, { tafel: 2, prof: { x: 690, wie: "verlegen" } }],
    [1400, { tafel: 3, prof: { x: 690, wie: ["steht", { arm: [150, 165, 1.1] }] } }], [1100, u => ({ tafel: 3, minus: kleinst(u * 1.25, .001, 1.01), prof: { x: 690 } })], [1700, { tafel: 5, prof: { x: 690, wie: "stolz" } }],
    [2000, u => ({ ort: "aussen", schnee: .05 + .15 * u, last: .5 * u, prof: sitz("sonne") })], [1700, u => ({ ort: "aussen", schnee: .2 + .1 * u, last: .5 + .8 * u, kipp: -6 * u * u, prof: sitz("sonne") })],
    [450, u => ({ ort: "aussen", schnee: .3, kipp: -6 + 12 * u, klotz: u, prof: sitz("sonne") })], [250, u => ({ ort: "aussen", schnee: .3 + .7 * u, kipp: 6, prof: sitz("erschrocken") })], [700, { ort: "aussen", schnee: 1, kipp: 6, prof: sitz("erschrocken") }], [300, u => ende(u)], [900, ende(1)]];
  for (const [ms, z] of S) { await lang(ms, z); if (alt()) return; }
  bild(ende(1)); fertig();
}

/* ---------- Zahlenstrahl mit zwei Pfeilen, darunter ihre Quadrate ----------
   a, b: Werte. la, lb: Beschriftung. q: 0 = nur Pfeile, 1 = Quadrate sind da */
function pfeile(svg, a, b, la, lb, { n = 4, q = 0, unten = "" } = {}) {
  const k = 320 / n, s = Math.max(Math.abs(a), Math.abs(b)) * k, Y = 112, add = neuBild(svg, 190 + (q ? (s + 76) * q : 0)), X = v => 360 + v * k;
  add(linie([26, Y], [694, Y], { stroke: TX, "stroke-width": 3 }));
  for (let i = -n; i <= n; i++) if (n < 9 || i % 5 === 0) { add(linie([X(i), Y - 9], [X(i), Y + 9], { stroke: TX, "stroke-width": 3 })); if (n < 9 || i % 10 === 0) text(add, X(i), Y + 38, mz(i), 30, i === a && la ? "t-gross" : i === b && lb ? "t-klein" : ""); }
  const dicht = a === b; [[a, la, GR, "t-gross"], [b, lb, KL, "t-klein"]].forEach(([v, t, f, kl], i) => { if (t === "") return; const y = Y - 26 - (dicht && i ? 16 : 0), r = Math.sign(v); add(linie([360, y], [X(v) - r * 14, y], { stroke: f, "stroke-width": 9, "stroke-linecap": "butt" })); add(el("path", { d: `M${X(v)} ${y}l${-r * 22} -13v26z`, fill: f })); text(add, X(v / 2), y - 36, t, 34, kl);
    if (q) { const S = Math.abs(v) * k; add(kasten(Math.min(360, X(v)), Y + 66, S, S * q, { fill: f, "fill-opacity": .16, stroke: f, "stroke-width": 4 })); if (q === 1) text(add, X(v / 2), Y + 66 + S / 2, `${klm(v)}² = ${v * v}`, S < 150 ? 28 : 36, kl); } });
  if (q === 1 && unten) text(add, 360, Y + 66 + s + 42, unten, 44, "");
  name(svg, `Zahlenstrahl. ${la ? `Ein Pfeil geht von 0 bis ${mz(a)}. ` : ""}${lb ? `Ein Pfeil geht von 0 bis ${mz(b)}. ` : ""}${q ? `Über beiden Pfeilen liegt ein Quadrat mit der Fläche ${a * a}.` : ""}`);
}
/* Zahlenstrahl mit erlaubtem Bereich. von, bis: Grenze, u: so weit ist die Farbe gelaufen */
function bereich(svg, oben, { n0 = 0, n1 = 8, von = null, bis = null, u = 0, marke = null, unten = "" }) {
  const add = neuBild(svg, 236), k = 600 / (n1 - n0), X = v => 60 + (v - n0) * k, Y = 146; text(add, 360, 44, oben, 50);
  const g = von ?? bis; if (u && g !== null) { const e = von !== null ? X(g) + (690 - X(g)) * u : X(g) - (X(g) - 30) * u; add(linie([X(g), Y], [e, Y], { stroke: "#2c8a3c", "stroke-width": 20, opacity: .55, "stroke-linecap": "butt" })); }
  add(linie([26, Y], [694, Y], { stroke: TX, "stroke-width": 3 })); for (let i = n0; i <= n1; i++) { add(linie([X(i), Y - 9], [X(i), Y + 9], { stroke: TX, "stroke-width": 3 })); text(add, X(i), Y + 38, mz(i), 30); }
  if (u && g !== null) add(el("circle", { cx: X(g), cy: Y, r: 12, fill: "#2c8a3c" })); if (marke !== null) { add(el("path", { d: `M${X(marke)} ${Y - 14}l-11 -20h22z`, fill: ZZ })); }
  text(add, 700, Y - 34, "x", 32, "", "end"); if (unten) text(add, 360, Y + 76, unten, 36, "t-z"); name(svg, `${oben}. Zahlenstrahl von ${mz(n0)} bis ${n1}.${u && g !== null ? ` Erlaubt ist alles ${von !== null ? "ab" : "bis"} ${g}.` : ""}`);
}
/* Koordinatensystem mit Wurzelkurve y = √(m·x + a) und Gerade y = k·x + b. unter: 0 bis 1, untere Hälfte. p: Punkte [x, y, Text, Farbe, dx, dy] */
function graph(svg, { m = 1, a, k, b, x0 = -8, x1 = 6, y0 = -4, y1 = 5, unter = 0, p = [], kurve = "", gerade = "", kx = [0, 0], gx = [0, 0], lot = null, ohneX = [], ohneY = [], titel = "" }) {
  const e = 680 / (x1 - x0), add = neuBild(svg, (y1 - y0) * e + (titel ? 76 : 20)), X = v => 20 + (v - x0) * e, Y = v => 10 + (y1 - v) * e;
  for (let i = x0; i <= x1; i++) add(linie([X(i), Y(y0)], [X(i), Y(y1)], { stroke: "var(--linie)", "stroke-width": 1.5 })); for (let i = y0; i <= y1; i++) add(linie([X(x0), Y(i)], [X(x1), Y(i)], { stroke: "var(--linie)", "stroke-width": 1.5 }));
  add(linie([X(x0), Y(0)], [X(x1), Y(0)], { stroke: TX, "stroke-width": 3 })); add(linie([X(0), Y(y0)], [X(0), Y(y1)], { stroke: TX, "stroke-width": 3 }));
  const st = x1 - x0 > 9 ? 2 : 1; for (let i = x0 + (x0 % 2 ? 1 : 0); i < x1; i += st) if (i && !ohneX.includes(i)) text(add, X(i), Y(0) + 26, mz(i), 28); for (let i = y0 + 1; i < y1; i++) if (i && i % st === 0 && !ohneY.includes(i)) text(add, X(0) - 10, Y(i), mz(i), 28, "", "end"); text(add, X(x1) - 6, Y(0) - 24, "x", 30, "", "end"); text(add, X(0) + 14, Y(y1) + 18, "y", 30, "", "start");
  const s0 = -a / m, bahn = (v, u) => "M" + reihe(81).map(i => { const w = Math.sqrt(m * (x1 - s0)) * u * i / 80; return `${X(s0 + w * w / m).toFixed(1)} ${Y(v * w).toFixed(1)}`; }).join("L");
  if (lot !== null) add(linie([X(lot), Y(y0)], [X(lot), Y(y1)], { stroke: ZZ, "stroke-width": 3, "stroke-dasharray": "8 8" }));
  add(el("path", { d: bahn(1, 1), fill: "none", stroke: GR, "stroke-width": 6 })); if (unter) add(el("path", { d: bahn(-1, unter), fill: "none", stroke: LEISE, "stroke-width": 5, "stroke-dasharray": "12 10" }));
  const xs = [x0, x1].map(v => k ? kleinst(v, Math.min((y0 - b) / k, (y1 - b) / k), Math.max((y0 - b) / k, (y1 - b) / k)) : v); add(linie(...xs.map(v => [X(v), Y(k * v + b)]), { stroke: KL, "stroke-width": 6 }));
  if (kurve) text(add, X(kx[0]), Y(kx[1]), kurve, 34, "t-gross"); if (gerade) text(add, X(gx[0]), Y(gx[1]), gerade, 34, "t-klein");
  if (titel) text(add, 360, (y1 - y0) * e + 48, titel, 34);
  for (const [x, y, t, f = ZZ, dx = 0, dy = -34] of p) { add(el("circle", { cx: X(x), cy: Y(y), r: 12, fill: f, stroke: "var(--papier)", "stroke-width": 3 })); if (t) text(add, X(x) + dx, Y(y) + dy, t, 32, "t-z"); }
  name(svg, `Wurzelkurve y = √(${m === 1 ? "" : m}x ${a < 0 ? "−" : "+"} ${Math.abs(a)}) und Gerade ${k ? `y = ${plus(b)}` : `y = ${mz(b)}`} im Koordinatensystem.${p.length ? " Markiert: " + p.map(q => `(${mz(q[0])} | ${mz(q[1])})`).join(", ") + "." : ""}${unter ? " Gestrichelt darunter die gespiegelte Kurve mit Minus." : ""}`);
}

/* ---------- 1 Der Liegestuhl ---------- */
const S1 = $("b-schnee-1"), tafelBild = (l, da) => zeilen(S1, l, da);
folge($("a-schnee-1"), [
  { frage: "Rechne die linke Seite aus. Wie viel ist (−20)², also (−20) · (−20)?", minus: 1, wert: 400, ok: "Minus mal minus ergibt plus: (−20) · (−20) = 400. Rechts steht 20 · 20, das ist auch 400.", fehler: [[-400, "Achte auf das Vorzeichen: Minus mal minus ergibt plus."], [40, "Hoch 2 heißt mal sich selbst, nicht mal 2."], [-40, "Hoch 2 heißt mal sich selbst, nicht mal 2."], [4e3, "Eine Null zu viel. 2 · 2 = 4, dazu zwei Nullen."], [40000, "Zu viele Nullen. 2 · 2 = 4, dazu zwei Nullen."]], sonst: "Rechne erst 20 · 20. Überleg dann das Vorzeichen.", hilfen: ["20 · 20 = 400.", "Minus mal minus ergibt plus. Also 400."] },
  { frage: "Welche Zeile an der Tafel ist falsch?", antworten: [["−20 = 20", true, "−20 und 20 sind verschiedene Zahlen. Beim Quadrieren ist das Minus verschwunden. Darum stimmt 400 = 400, obwohl die erste Zeile falsch war."], ["(−20)² = 20²", false, "Diese Zeile stimmt: Links und rechts kommt 400 heraus."], ["400 = 400", false, "Diese Zeile stimmt. 400 ist 400."]] }],
  { zeig: i => zeilen(S1, i ? [["−20 = 20"], ["(−20)² = 20²"], ["400 = 400"]] : [["−20 = 20"], ["(−20)² = 20²"], ["? = 400"]]) });
beimZeigen["schnee-1"] = einmal(filmBuehne($("schnee-1"), szeneSchnee));

const S2 = $("b-schnee-2"), tage = (l, q = 0) => pfeile(S2, 20, -20, "20", l, { n: 25, q, unten: "400 = 400" });
folge($("a-schnee-2"), [
  { frage: "Eine Lösung von x² = 400 ist 20. Wie heißt die andere?", minus: 1, wert: -20, ok: "(−20)² = 400. Auch −20 passt zu x² = 400.", fehler: [[20, "20 kennst du schon. Welche andere Zahl ergibt mal sich selbst auch 400?"], [200, "200 ist die Hälfte von 400. Gesucht ist eine Zahl, die mal sich selbst 400 ergibt."], [-400, "(−400)² ist viel größer als 400."]], sonst: "Welche Zahl ergibt mal sich selbst auch 400?", hilfen: ["Denk an die Tafel: Welche Zahl stand dort links?", "(−20) · (−20) = 400. Die andere Lösung ist −20."] },
  { frage: "Der Professor hat am Anfang x = 20 verlangt. Was gilt für −20?", antworten: [["−20 passt zu x² = 400, aber nicht zu x = 20.", true, "−20 ist erst durch das Quadrieren dazugekommen. So eine Zahl heißt Scheinlösung: Sie passt zur quadrierten Gleichung, aber nicht zur ersten."], ["−20 passt zu beiden Gleichungen.", false, "Setz −20 in x = 20 ein: −20 = 20. Stimmt das?"], ["−20 passt zu keiner Gleichung.", false, "Setz −20 in x² = 400 ein: (−20)² = 400. Das stimmt."]] }],
  { zeig: i => i === 2 ? spiel(S2, 1500, t => tage("−20", Math.max(weich(t, 300, 1000), .01))) : tage(i ? "−20" : "") });

const S3 = $("b-schnee-3");
folge($("a-schnee-3"), [
  { frage: "Ist 3 = −3 wahr oder falsch?", antworten: [["wahr", false, "Schau auf den Zahlenstrahl: Die Pfeile zeigen in verschiedene Richtungen."], ["falsch", true, "3 und −3 sind verschiedene Zahlen. Nun quadrieren wir beide Seiten."]] },
  { frage: "Links steht dann 3² = 9. Was steht rechts? (−3)² = ?", minus: 1, wert: 9, ok: "Aus 3 = −3 ist 9 = 9 geworden. Beide Quadrate sind gleich groß.", fehler: [[-9, "Minus mal minus ergibt plus."], [6, "Hoch 2 heißt mal sich selbst, nicht mal 2."], [-6, "Hoch 2 heißt mal sich selbst, nicht mal 2."]], sonst: "Rechne (−3) · (−3).", hilfen: ["(−3)² heißt (−3) · (−3).", "Minus mal minus ergibt plus: 9."] },
  { frage: "Du siehst nur noch 9 = 9. Weißt du damit sicher, dass vorher auf beiden Seiten dieselbe Zahl stand?", antworten: [["Ja", false, "Genau so war es bei 3 und −3 nicht. Trotzdem steht am Ende 9 = 9."], ["Nein", true, "Es können dieselben Zahlen gewesen sein oder eine Zahl und ihre Gegenzahl. Das Quadrat verrät das nicht."]] }],
  { zeig: i => { if (i === 2) spiel(S3, 1500, t => pfeile(S3, 3, -3, "3", "−3", { q: Math.max(weich(t, 300, 1000), .01), unten: "9 = 9" })); else if (i < 2) pfeile(S3, 3, -3, "3", "−3"); $("regel-quadrieren").hidden = i < 3; } });

/* ---------- 2 Die Wurzel wegbekommen ---------- */
zeilen($("b-was"), [["√(x + 5) = 8", "", 64]]);
folge($("a-was"), [{ frage: "Ist das eine Wurzelgleichung?", bau: sortiere, arten: [["ja", "ja"], ["nein", "nein"]], tipp: "Such das x. Steht es unter dem Wurzelzeichen?", karten: [
  { t: "√(x + 3) = 4", art: "ja", ok: "x steht unter der Wurzel.", sonst: "Such das x. Hier steht es unter der Wurzel." },
  { t: "√5 · x = 10", art: "nein", ok: "Unter der Wurzel steht nur die 5. Das x steht daneben.", sonst: "Eine Wurzel gibt es. Aber steht das x darunter?" },
  { t: "x² = 49", art: "nein", ok: "Hier gibt es kein Wurzelzeichen. Das ist eine quadratische Gleichung.", sonst: "Zum Lösen nimmst du eine Wurzel. In der Gleichung steht aber keine." },
  { t: "√(2x) + 1 = x", art: "ja", ok: "Ein x steht unter der Wurzel. Dass noch ein zweites draußen steht, stört nicht.", sonst: "Ein x steht draußen. Schau auch unter die Wurzel." }], ok: "" }]);

const S5 = $("b-beet");
function beet(t, stufe) { // Quadrat mit 4 m Seite, geteilt in x m² und 3 m² (3 von 16 der Höhe). 62 Punkte je Meter
  const k = 62, add = neuBild(S5, 370), da = stufe === 2, u = da ? weich(t, 300, 900) : 0, X = 150, Y = 24, s = 4 * k, h = 3.25 * k, f = { "stroke-width": 4 };
  add(kasten(X, Y, s, h, { fill: GR, "fill-opacity": .14 + .16 * u, stroke: GR, ...f })); const e = text(add, X + s / 2, Y + h / 2, da ? "13 m²" : "x m²", 42, "t-gross"); if (da) nameFliegt(e, t, 300, [X + s + 150, Y + s / 2]);
  add(kasten(X, Y + h, s, s - h, { fill: "#2c8a3c", "fill-opacity": .25, stroke: "#2c8a3c", ...f })); text(add, X + s / 2, Y + h + (s - h) / 2, "3 m²", 32);
  const m = { stroke: KL, "stroke-width": 4 }, y = Y + s + 44; add(linie([X, y], [X + s, y], m)); for (const q of [X, X + s]) add(linie([q, y - 9], [q, y + 9], m)); text(add, X + s / 2, y + 28, "4 m", 34, "t-klein");
  const x = X + s + 24; add(el("path", { d: `M${x} ${Y}h14v${s}h-14`, fill: "none", stroke: stufe ? TX : ZZ, "stroke-width": 4 })); text(add, x + 34, Y + s / 2 - 22, "zusammen", 34, "", "start"); text(add, x + 34, Y + s / 2 + 24, stufe ? "16 m²" : "? m²", 42, stufe ? "" : "t-z", "start");
  name(S5, `Quadrat mit 4 m Seite. Es ist geteilt in ${da ? "13" : "x"} m² und 3 m². Zusammen sind das ${stufe ? "16" : "?"} m².`);
}
folge($("a-beet"), [
  { frage: "Die Seite ist 4 m lang. Wie groß ist das ganze Quadrat?", einheit: "m²", wert: 16, ok: "4 · 4 = 16. Aus √(x + 3) = 4 wird also x + 3 = 16. Durch das Quadrieren ist die Wurzel weg.", fehler: [[8, "Du hast 4 + 4 gerechnet. Für die Fläche rechnest du Seite mal Seite."], [2, "Du hast die Wurzel gezogen. 4 m ist schon die Seite, gesucht ist die Fläche."], [12, "Du hast 4 · 3 gerechnet. Rechne Seite mal Seite."]], sonst: "Rechne Seite mal Seite.", hilfen: ["Fläche vom Quadrat: Seite mal Seite.", "4 · 4 = 16."] },
  { frage: "x + 3 = 16. Wie groß ist x?", einheit: "m²", wert: 13, ok: "Mach die Probe, das heißt: Setz 13 in die Gleichung ein. √(13 + 3) = √16 = 4. Das stimmt.", fehler: [[19, "Du hast 3 dazugetan. Zieh auf beiden Seiten 3 ab."], [1, "Du hast 4 − 3 gerechnet. Rechts steht jetzt aber 16."]], sonst: "Zieh auf beiden Seiten 3 ab.", hilfen: ["Zieh auf beiden Seiten 3 ab.", "16 − 3 = 13."] }],
  { ende: 13, zeig: i => i === 2 ? spiel(S5, 1500, t => beet(t, 2)) : beet(0, i) });

const S6 = $("b-allein"), A6 = [["√(x + 1) + 2 = 5"], ["√(x + 1) = 3"], ["x + 1 = 9"], ["x = 8"], ["Probe: √(8 + 1) + 2 = 5", "t-gross", 40]];
folge($("a-allein"), [
  { frage: "Was tust du zuerst, damit die Wurzel allein auf einer Seite steht?", antworten: [["Auf beiden Seiten 2 abziehen", true, "Dann steht da: √(x + 1) = 3. Quadrieren hilft erst, wenn die Wurzel allein steht."], ["Auf beiden Seiten 1 abziehen", false, "Die 1 steht unter der Wurzel. Dort kommst du noch nicht heran."], ["Sofort beide Seiten quadrieren", false, "Das ist erlaubt, aber die Wurzel wird man so nicht los. Links müsstest du eine ganze Klammer quadrieren: (√(x + 1) + 2)². Darin bleibt eine Wurzel übrig."]] },
  { frage: "√(x + 1) = 3. Jetzt quadrierst du beide Seiten. Welche Zahl steht dann rechts? x + 1 = ?", wert: 9, ok: "3² = 9, also x + 1 = 9.", fehler: [[6, "Hoch 2 heißt mal sich selbst, nicht mal 2."], [3, "Auch die rechte Seite wird quadriert."], [25, "Du hast die 5 quadriert. Rechts steht jetzt 3."]], sonst: "Rechne 3 · 3.", hilfen: ["Rechts steht 3. Nimm sie mal sich selbst.", "3 · 3 = 9."] },
  { frage: "x + 1 = 9. Wie groß ist x?", wert: 8, ok: "Probe: √(8 + 1) + 2 = 3 + 2 = 5. Das stimmt.", fehler: [[10, "Zieh 1 ab, nicht dazu."]], sonst: "Zieh auf beiden Seiten 1 ab.", hilfen: ["Zieh auf beiden Seiten 1 ab.", "9 − 1 = 8."] }],
  { zeig: i => i === 3 ? zeilenLauf(S6, A6, 3) : zeilen(S6, A6.slice(0, i + 1)) });

zeilen($("b-heft-1"), [["√(2x + 1) − 2 = 3", "", 56]]);
$("heft-1-text").innerHTML = heftSchritte([["Die Wurzel soll allein stehen. Rechne auf beiden Seiten + 2.", "√(2x + 1) = 5"], ["Quadriere beide Seiten.", "2x + 1 = 25"], ["Rechne auf beiden Seiten − 1.", "2x = 24"], ["Teile beide Seiten durch 2.", "x = 12"], ["Probe: Setz 12 in die Ausgangsgleichung ein.", "√(2 · 12 + 1) − 2 = √25 − 2 = 3 ✓"], ["Die Probe stimmt. Schreib die Lösungsmenge auf.", "L = {12}"]]);

const S8 = $("b-du-1"), DU = [["√(x − 4) + 3 = 7", "√(20 − 4) + 3 = 4 + 3 = 7"], ["√(3x + 4) − 1 = 4", "√(3 · 7 + 4) − 1 = 5 − 1 = 4"], ["2 · √x = 12", "2 · √36 = 2 · 6 = 12"]];
folge($("a-du-1"), [
  { frage: "Löse √(x − 4) + 3 = 7. x = ?", wert: 20, ok: "√(x − 4) = 4, dann x − 4 = 16, also x = 20. Probe: √16 + 3 = 7.", fehler: [[8, "Du hast das Quadrieren vergessen: Aus √(x − 4) = 4 wird x − 4 = 16."], [12, "Zum Schluss rechnest du + 4: x − 4 = 16."], [44, "Du hast zuerst quadriert. Zieh vorher auf beiden Seiten 3 ab."], [104, "Du hast 7 + 3 gerechnet. Zieh auf beiden Seiten 3 ab."], [16, "Fast. 16 ist x − 4. Rechne noch + 4."]], sonst: "Zieh zuerst 3 ab. Quadriere dann.", hilfen: ["Zieh auf beiden Seiten 3 ab: √(x − 4) = 4.", "Quadriere: x − 4 = 16.", "x = 16 + 4 = 20."] },
  { frage: "Löse √(3x + 4) − 1 = 4. x = ?", wert: 7, ok: "√(3x + 4) = 5, dann 3x + 4 = 25, also 3x = 21 und x = 7.", fehler: [[21, "21 ist 3x. Teile noch durch 3."], [5 / 3, "Du hast rechts 3² gerechnet. Auf beiden Seiten kommt aber 1 dazu: 4 + 1 = 5."], [1 / 3, "Du hast das Quadrieren vergessen: Aus √(3x + 4) = 5 wird 3x + 4 = 25."], [29 / 3, "Zieh 4 ab: 25 − 4 = 21."]], sonst: "Rechne zuerst auf beiden Seiten + 1. Quadriere dann.", hilfen: ["Rechne auf beiden Seiten + 1: √(3x + 4) = 5.", "Quadriere: 3x + 4 = 25.", "3x = 21, also x = 7."] },
  { frage: "Löse 2 · √x = 12. x = ?", wert: 36, ok: "Teile durch 2: √x = 6. Quadriere: x = 36.", fehler: [[6, "6 ist √x. Quadriere noch."], [72, "Du hast 144 durch 2 geteilt. Beim Quadrieren wird aber auch die 2 quadriert: 4x = 144. Leichter geht es, wenn du zuerst durch 2 teilst."], [144, "Teile zuerst beide Seiten durch 2."], [100, "Zwischen 2 und √x steht mal. Teile durch 2, statt 2 abzuziehen."], [3, "Du hast noch einmal halbiert. √x = 6, also ist x = 6 · 6."]], sonst: "Vor der Wurzel steht mal 2. Teile zuerst beide Seiten durch 2.", hilfen: ["Teile beide Seiten durch 2: √x = 6.", "Quadriere: x = 36."] }],
  { zeig: i => i < 3 ? zeilen(S8, [[DU[i][0], "", 56]]) : zeilenLauf(S8, DU.flatMap(([a, b]) => [[a], [b, "t-gross", 38]]), 1) });

/* ---------- 3 Was darf x sein? ---------- */
const S9 = $("b-darf-1");
folge($("a-darf-1"), [
  { frage: "Setz x = 1 ein. Welche Zahl steht dann unter der Wurzel? 1 − 3 = ?", minus: 1, wert: -2, ok: "√(−2) gibt es nicht: Keine Zahl ergibt mal sich selbst −2. Also darfst du 1 nicht einsetzen.", fehler: [[2, "Achte auf das Vorzeichen: 1 ist kleiner als 3."], [4, "Es heißt 1 minus 3."]], sonst: "Rechne 1 − 3.", hilfen: ["Geh auf dem Zahlenstrahl von 1 drei nach links.", "1 − 3 = −2."] },
  { frage: "Welche ist die kleinste Zahl, die du für x einsetzen darfst?", wert: 3, ok: "3 − 3 = 0 und √0 = 0, das geht. Alle größeren Zahlen gehen auch. Alle kleineren nicht.", fehler: [[4, "4 geht, aber es gibt eine kleinere. Unter der Wurzel darf auch 0 stehen."], [0, "Bei x = 0 steht −3 unter der Wurzel."], [-3, "Bei x = −3 steht −6 unter der Wurzel."], [2, "Bei x = 2 steht −1 unter der Wurzel."], [3.1, "Das geht, aber es gibt eine kleinere Zahl."]], sonst: n => n > 3 ? "Diese Zahl geht. Es gibt aber eine kleinere, die auch geht." : "Dann steht unter der Wurzel eine negative Zahl.", hilfen: ["Unter der Wurzel darf 0 oder eine positive Zahl stehen.", "x − 3 ist genau 0, wenn x = 3 ist."] }],
  { zeig: i => { $("regel-darf").hidden = i < 2; if (i === 2) return spiel(S9, 1700, t => bereich(S9, "√(x − 3)", { von: 3, u: weich(t, 300, 1200) })); bereich(S9, i ? "√(x − 3)" : "x = 1: √(1 − 3)", { marke: i ? null : 1 }); } });
const S10 = $("b-darf-2");
folge($("a-darf-2"), [
  { frage: "Welche ist die größte Zahl, die du für x einsetzen darfst?", wert: 5, ok: "Bei x = 5 steht 10 − 10 = 0 unter der Wurzel. Bei x = 6 wäre es −2.", fehler: [[4, "4 geht, aber es gibt eine größere. Unter der Wurzel darf auch 0 stehen."], [10, "Bei x = 10 steht 10 − 20 = −10 unter der Wurzel. Vor dem x steht noch eine 2."], [0, "0 geht. Es gibt aber viel größere Zahlen, die auch gehen."], [8, "Es heißt 2 mal x, nicht 2 plus x."]], sonst: n => n < 5 ? "Diese Zahl geht. Es gibt aber eine größere, die auch geht." : "Rechne nach: Dann steht unter der Wurzel eine negative Zahl.", hilfen: ["Probier Zahlen aus: Bei x = 4 steht 10 − 8 = 2 unter der Wurzel.", "Bei x = 5 steht 0 unter der Wurzel, bei x = 6 schon −2. Also 5."] },
  { frage: "Wie heißt der Definitionsbereich, also welche x sind erlaubt?", antworten: [["x ≥ 5", false, "Prüf mit x = 6: 10 − 12 = −2. Das geht nicht."], ["x ≤ 5", true, "x ist höchstens 5. So rechnest du es aus: 10 − 2x ≥ 0, dann 10 ≥ 2x, dann 5 ≥ x."], ["x ≥ 0", false, "Nicht x selbst muss mindestens 0 sein, sondern das, was unter der Wurzel steht. Bei x = −3 steht dort 16."]] }],
  { zeig: i => i === 2 ? spiel(S10, 1700, t => bereich(S10, "√(10 − 2x)", { bis: 5, u: weich(t, 300, 1200) })) : bereich(S10, "√(10 − 2x)", {}) });

/* ---------- 4 Die Scheinlösung ---------- */
const S11 = $("b-klammer");
function klammerBild(da, t = 9e3) {
  const add = neuBild(S11, 400), X = 232, Y = 60, a = 210, b = 72, u = da ? weich(t, 300, 900) : 0, f = { "stroke-width": 4 };
  add(kasten(X, Y + b, a, a, { fill: GR, "fill-opacity": .16, stroke: GR, ...f })); text(add, X + a / 2, Y + b + a / 2, "x²", 48, "t-gross");
  [[X, Y, a, b], [X + a, Y + b, b, a]].forEach(([x, y, w, h]) => { add(kasten(x, y, w, h, { fill: KL, "fill-opacity": .12 + .25 * u, stroke: KL, ...f })); text(add, x + w / 2, y + h / 2, da ? "x" : "?", 40, da ? "t-klein" : "t-z"); });
  add(kasten(X + a, Y, b, b, { fill: "none", stroke: TX, ...f })); text(add, X + a + b / 2, Y + b / 2, "1 · 1", 28); text(add, X + a / 2, 30, "x", 36); text(add, X + a + b / 2, 30, "1", 34); text(add, X - 26, Y + b + a / 2, "x", 36); text(add, X - 26, Y + b / 2, "1", 34); text(add, 360, 372, da ? "(x + 1)² = x² + 2x + 1" : "Ganze Fläche: (x + 1)²", 42);
  name(S11, `Quadrat mit der Seite x + 1. Es besteht aus einem Quadrat x², zwei Rechtecken ${da ? "mit je x" : "am Rand"} und einem kleinen Quadrat 1.`);
}
folge($("a-klammer"), [
  { frage: "Das ganze Quadrat hat die Seite x + 1. Welche Zahl fehlt? <span class='gl'>(x + 1)² = x² + <span class='leer'><span class='nur-vorlesen'>Lücke</span></span> · x + 1</span>", wert: 2, ok: "Zwei Rechtecke, jedes 1 breit und x lang. Zusammen 2x.", fehler: [[0, "Dann würden die beiden Rechtecke am Rand fehlen."], [1, "Schau noch einmal: Wie viele Rechtecke mit x liegen am Rand?"]], sonst: "Zähl die Rechtecke, die 1 breit und x lang sind.", hilfen: ["Such im Bild die Rechtecke, die 1 breit und x lang sind.", "Eines liegt oben, eines rechts. Also 2x."] },
  { frage: "Welche Zahl fehlt bei minus? <span class='gl'>(x − 3)² = x² − <span class='leer'><span class='nur-vorlesen'>Lücke</span></span> · x + 9</span>", wert: 6, ok: "2 · x · 3 = 6x. Also (x − 3)² = x² − 6x + 9.", fehler: [[3, "Es sind zwei davon: 2 · 3."], [9, "9 ist 3². Gesucht ist die Zahl vor dem x: 2 · 3."], [-6, "Das Minus steht schon da. Es fehlt nur die Zahl."]], sonst: "Rechne 2 · 3.", hilfen: ["(x − 3)² = (x − 3) · (x − 3). Dabei entsteht zweimal −3x.", "3x + 3x = 6x. Also 6."] }],
  { zeig: i => { $("regel-klammer").hidden = i < 2; if (i === 1) spiel(S11, 1400, t => klammerBild(1, t)); else if (!i) klammerBild(0); else { still(S11); zeilen(S11, [["(x + 1)² = x² + 2x + 1", "", 42], ["(x − 3)² = x² − 6x + 9", "", 42]]); } } });

const S12 = $("b-schein-1"), A12 = [["√(x + 7) = x + 1"], ["x + 7 = x² + 2x + 1"], ["0 = x² + x − 6"], ["x₁ = 2 und x₂ = −3"]];
folge($("a-schein-1"), [
  { frage: "Die Wurzel steht schon allein. Quadriere beide Seiten. Was steht dann da?", antworten: [["x + 7 = x² + 1", false, "Rechts fehlt das 2x. Denk an die zwei Rechtecke: (x + 1)² = x² + 2x + 1."], ["x + 7 = x² + 2x + 1", true, "Links ist die Wurzel weg, rechts steht (x + 1)² ausgerechnet."], ["√(x + 7) = x² + 2x + 1", false, "Auch die linke Seite wird quadriert. Dann ist die Wurzel weg."]] },
  { frage: "Bring alles auf eine Seite: Zieh auf beiden Seiten x und 7 ab. Welche Zahl fehlt? <span class='gl'>0 = x² + x − ?</span>", wert: 6, ok: "1 − 7 = −6. Und 2x − x = x. Also 0 = x² + x − 6.", fehler: [[8, "Du hast 1 + 7 gerechnet. Die 7 wird abgezogen: 1 − 7."], [-6, "Das Minus steht schon da. Es fehlt nur die Zahl."], [7, "Rechts steht noch + 1. Rechne 1 − 7."]], sonst: "Rechne 1 − 7.", hilfen: ["Ohne x steht rechts 1. Davon ziehst du 7 ab.", "1 − 7 = −6. Es fehlt die 6."] },
  { frage: "Löse x² + x − 6 = 0 mit der Lösungsformel. Eine Lösung ist −3. Wie heißt die andere?", minus: 1, wert: 2, ok: "x₁ = 2 und x₂ = −3. Aber welche davon passt zur Wurzelgleichung? Das klärt die nächste Seite.", fehler: [[-2, "Achte auf das Vorzeichen: (−1 + 5) : 2."], [3, "Prüf nach: 3² + 3 − 6 = 6, nicht 0."], [4, "Du hast noch nicht durch 2 geteilt."], [-3, "Die −3 kennst du schon. In der Formel steht ±."]], sonst: "Setz ein: a = 1, b = 1, c = −6. Unter der Wurzel steht 1 + 24 = 25.", hilfen: ["Unter der Wurzel der Formel steht 1² − 4 · 1 · (−6) = 25, und √25 = 5.", "x₁ = (−1 + 5) : 2 = 2."] }],
  { zeig: i => zeilen(S12, i > 2 ? A12 : A12.slice(0, i + 1)) });

const S13 = $("b-probe"), probe = (l, r, o = {}) => pfeile(S13, 2, -2, l, r, { n: 3, ...o });
folge($("a-probe"), [
  { frage: "Setz x = −3 in die linke Seite ein: √(x + 7) = √(−3 + 7) = ?", minus: 1, wert: 2, ok: "√4 = 2. Eine Wurzel ist nie negativ.", fehler: [[-2, "Eine Wurzel ist nie negativ. √4 ist 2."], [4, "4 steht noch unter der Wurzel. Zieh sie."], [3.16, "Du hast 3 + 7 gerechnet. Es heißt −3 + 7."]], sonst: "Rechne zuerst −3 + 7. Zieh dann die Wurzel.", hilfen: ["−3 + 7 = 4.", "√4 = 2."] },
  { frage: "Setz x = −3 in die rechte Seite ein: x + 1 = −3 + 1 = ?", minus: 1, wert: -2, ok: "Links kommt 2 heraus, rechts −2.", fehler: [[2, "Achte auf das Vorzeichen: Von −3 eins nach rechts."], [-4, "Es heißt plus 1, nicht minus 1."], [4, "Es heißt −3 + 1."]], sonst: "Geh auf dem Zahlenstrahl von −3 eins nach rechts.", hilfen: ["Starte bei −3 und geh eins nach rechts.", "−3 + 1 = −2."] },
  { frage: "Ist −3 eine Lösung von √(x + 7) = x + 1?", antworten: [["Ja, −3 kam doch aus der Lösungsformel.", false, "Die Lösungsformel löst die quadrierte Gleichung. Eingesetzt in die Wurzelgleichung steht da aber 2 = −2."], ["Nein, denn 2 ist nicht −2.", true, "−3 ist eine Scheinlösung. Erst nach dem Quadrieren passt sie, denn 2² = (−2)². Genau wie bei −20 und 20. Es bleibt nur x = 2."]] }],
  { zeig: i => { $("regel-probe").hidden = i < 3; if (i === 3) return void spiel(S13, 1500, t => probe("links: 2", "rechts: −2", { q: Math.max(weich(t, 300, 1000), .01), unten: "4 = 4" })); if (!i) return void zeilen(S13, [["√(x + 7) = x + 1"], ["Probe mit x = −3", "t-z", 40]]); probe("links: 2", i > 1 ? "rechts: −2" : ""); } });

zeilen($("b-heft-2"), [["√(x + 13) = x + 1", "", 56]]);
$("heft-2-text").innerHTML = heftSchritte([["Definitionsbereich: Unter der Wurzel darf nichts Negatives stehen. x + 13 ≥ 0.", "x ≥ −13"], ["Die Wurzel steht schon allein. Quadriere beide Seiten.", "x + 13 = (x + 1)²"], ["Rechne die Klammer aus. Vergiss 2x nicht.", "x + 13 = x² + 2x + 1"], ["Zieh auf beiden Seiten x und 13 ab.", "0 = x² + x − 12"], ["Setz in die Lösungsformel ein: a = 1, b = 1, c = −12.", `x₁,₂ = ${bruch("−1 ± √49", "2")}`], ["√49 = 7. Rechne einmal mit + und einmal mit −.", "x₁ = 3 und x₂ = −4"], ["Probe mit 3: Links steht √(3 + 13), rechts 3 + 1.", "√16 = 4 und 3 + 1 = 4 ✓"], ["Probe mit −4: Links steht √(−4 + 13), rechts −4 + 1.", "√9 = 3, aber −4 + 1 = −3 ✗"], ["Nur 3 besteht die Probe.", "L = {3}"]]);

const S15 = $("b-du-2"), A15 = [["√(2x + 3) = x"], ["2x + 3 = x²"], ["0 = x² − 2x − 3"], ["x₁ = 3 und x₂ = −1"], ["Probe 3: √9 = 3 ✓", "t-gross", 40], ["Probe −1: √1 = 1, nicht −1 ✗", "t-klein", 40]];
folge($("a-du-2"), [
  { frage: "Quadriere beide Seiten, bring alles auf eine Seite und nimm die Lösungsformel. Eine Zahl, die herauskommt, ist −1. Wie heißt die andere?", minus: 1, wert: 3, ok: "2x + 3 = x² führt zu x² − 2x − 3 = 0. Die Formel liefert 3 und −1.", fehler: [[-3, "Achte auf das Vorzeichen von b: b = −2, also −b = 2."], [6, "Du hast noch nicht durch 2 geteilt."], [1, "Achte auf das Vorzeichen. Prüf nach: 1 − 2 − 3 ist nicht 0."], [-1, "Die −1 kennst du schon. In der Formel steht ±."]], sonst: "Geordnet heißt die Gleichung x² − 2x − 3 = 0. Setz a = 1, b = −2 und c = −3 ein.", hilfen: ["Quadriert: 2x + 3 = x². Geordnet: x² − 2x − 3 = 0.", "Lösungsformel: (2 ± √(4 + 12)) : 2 = (2 ± 4) : 2.", "(2 + 4) : 2 = 3."] },
  { frage: "Mach die Probe mit 3 und mit −1. Welche Lösungsmenge hat √(2x + 3) = x?", antworten: [["L = {−1; 3}", false, "Setz −1 ein: Links steht √1 = 1, rechts −1."], ["L = {3}", true, "Bei 3 steht links √9 = 3 und rechts 3. Bei −1 steht links 1 und rechts −1. −1 ist eine Scheinlösung."], ["L = {−1}", false, "Setz −1 ein: Links steht √1 = 1, rechts −1."], ["L = { }, also keine Lösung", false, "Setz 3 ein: √(2 · 3 + 3) = √9 = 3. Rechts steht auch 3."]] }],
  { zeig: i => i === 2 ? zeilenLauf(S15, A15, 1) : zeilen(S15, [A15[0]]) });

/* ---------- 5 Am Graphen ---------- */
const S16 = $("b-graph"), G16 = { a: 7, k: 1, b: 1, kurve: "y = √(x + 7)", kx: [-5.7, 3.4], ohneX: [-2], gerade: "y = x + 1", gx: [3.6, 2.4] };
folge($("a-graph"), [
  { frage: "Bei welchem x treffen sich Kurve und Gerade?", minus: 1, wert: 2, ok: "Der Punkt liegt bei (2 | 3). Bei x = 2 haben beide den Wert 3. Das ist die echte Lösung.", fehler: [[3, "3 ist die Höhe, also y. Lies unten auf der x-Achse ab."], [-1, "Dort trifft die Gerade die x-Achse. Gesucht ist der Punkt mit der Kurve."], [-7, "Dort beginnt die Kurve. Gesucht ist der Punkt, an dem sie die Gerade trifft."], [-3, "Bei −3 liegt die Kurve weit über der Geraden. Sie treffen sich dort nicht."]], sonst: "Such den Punkt, an dem sich die blaue Kurve und die orange Gerade treffen. Geh dann senkrecht zur x-Achse.", hilfen: ["Der Treffpunkt liegt rechts von der y-Achse.", "Geh von dort senkrecht nach unten zur x-Achse: x = 2."] },
  { frage: "Die Rechnung hat auch −3 geliefert. Schau auf die gestrichelte Linie. Was passiert bei x = −3?", antworten: [["Die Gerade liegt unter der x-Achse, die Kurve darüber.", true, "Die Gerade ist bei −2, die Kurve bei 2. Quadriert ist beides 4. Zum Treffen müsste die Kurve unten bei −2 liegen. Diese untere Hälfte gibt es nicht, denn eine Wurzel ist nie negativ."], ["Kurve und Gerade treffen sich.", false, "Folge der gestrichelten Linie: Kurve und Gerade liegen dort weit auseinander."], ["Die Kurve gibt es dort nicht.", false, "Die Kurve beginnt schon bei −7. Bei −3 ist sie da, und zwar bei y = 2."]] }],
  { zeig: i => { const p = [[2, 3, "x = 2", ZZ, -18, -50]]; if (!i) return graph(S16, G16); if (i === 1) return graph(S16, { ...G16, p, lot: -3 }); spiel(S16, 2300, t => graph(S16, { ...G16, lot: -3, unter: Math.max(weich(t, 300, 1200), .01), p: t > 1500 ? [...p, [-3, 2, "", GR], [-3, -2, "Scheinlösung", KL, -156, 14]] : p })); } });

const S17 = $("b-zwei"), G17 = { m: 4, a: -3, k: 1, b: 0, x0: -1, x1: 6, y0: -1, y1: 5, kurve: "y = √(4x − 3)", kx: [1.9, 4.1], gerade: "y = x", gx: [2.7, 1.5] };
folge($("a-zwei"), [
  { frage: "Quadriert und geordnet heißt es x² − 4x + 3 = 0. Die Formel liefert 1 und 3. Mach beide Proben. Wie viele davon sind Lösungen der Wurzelgleichung?", wert: 2, ok: "Bei 1: √(4 − 3) = 1. Bei 3: √(12 − 3) = √9 = 3. Beide Proben stimmen, L = {1; 3}.", fehler: [[1, "Setz beide Zahlen ein: √(4 · 1 − 3) und √(4 · 3 − 3)."], [0, "Setz 1 ein: √(4 · 1 − 3) = √1 = 1. Rechts steht x, also auch 1."], [3, "3 ist eine der Zahlen. Gefragt ist, wie viele die Probe bestehen."]], sonst: "Gefragt ist die Anzahl: 0, 1 oder 2.", hilfen: ["Probe mit 1: √(4 · 1 − 3) = √1 = 1. Rechts steht 1.", "Probe mit 3: √(4 · 3 − 3) = √9 = 3. Rechts steht 3. Also sind es 2."] }],
  { zeig: i => i ? graph(S17, { ...G17, p: [[1, 1, "x = 1", ZZ, 66, 34], [3, 3, "x = 3", ZZ, -58, -20]] }) : zeilen(S17, [["√(4x − 3) = x", "", 56], ["x² − 4x + 3 = 0"], ["x₁ = 1 und x₂ = 3"]]) });

const S18 = $("b-keine"), G18 = { a: 4, k: 0, b: -3, x0: -5, x1: 6, y0: -4, y1: 4, kurve: "y = √(x + 4)", kx: [-2.6, 2.7], ohneY: [2], titel: "√(x + 4) = −3: kein Treffpunkt", gerade: "y = −3", gx: [3.6, -2.4] };
folge($("a-keine"), [
  { frage: "Wie viele Lösungen hat √(x + 4) = −3?", hilfen: ["Eine Wurzel ist nie negativ. Sie ist 0 oder positiv.", "Rechts steht −3. Das kann links nie herauskommen. Tipp auf 0."], antworten: [["0", true, "Links steht eine Wurzel, und die ist nie negativ. Sie kann nicht −3 sein. Wer trotzdem quadriert, bekommt x = 5. Die Probe zeigt: √9 = 3, nicht −3."], ["1", false, "Du hast wohl x = 5 ausgerechnet. Mach die Probe: √(5 + 4) = 3. Rechts steht aber −3."], ["2", false, "Mach die Probe mit deinen Zahlen. Kann links jemals −3 herauskommen?"]] },
  { frage: "Jetzt kommen drei andere Gleichungen. Stell die Wurzel in Gedanken allein. Hat die Gleichung auf der Karte eine Lösung?", bau: sortiere, arten: [["ja", "eine Lösung"], ["nein", "keine Lösung"]], tipp: "Eine Wurzel ist nie negativ. Nimm die Zahl neben der Wurzel auf beiden Seiten weg. Steht dann rechts etwas Negatives, gibt es keine Lösung.", karten: [
    { t: "√x + 5 = 2", art: "nein", ok: "√x = −3. Eine Wurzel ist nie negativ.", sonst: "Zieh auf beiden Seiten 5 ab. Was steht dann rechts?" },
    { t: "√x − 5 = −2", art: "ja", ok: "√x = 3, also x = 9. Das Minus in der Gleichung hat nur so ausgesehen.", sonst: "Rechne auf beiden Seiten + 5. Was steht dann rechts?" },
    { t: "√(x − 1) = 0", art: "ja", ok: "x − 1 = 0, also x = 1. √0 = 0 ist erlaubt.", sonst: "√0 = 0. Eine Wurzel darf 0 sein." }], ok: "" }],
  { zeig: i => i ? graph(S18, G18) : zeilen(S18, [["√(x + 4) = −3", "", 60]]) });

/* ---------- 6 Im Alltag ---------- */
const S19 = $("b-bremsen");
function bremsBild(t, da) { // Spur und Maßlinie enden am Hinterrad
  const add = neuBild(S19, 320), u = da ? weich(t, 300, 1500) : 1, x = 60 + 440 * u, A = 96, E = 536, rad = x + 36, y = 134; add(kasten(0, 44, 720, 126, { fill: "#8a8d92" })); for (let i = 0; i < 9; i++) add(kasten(10 + i * 84, 58, 44, 7, { fill: "#fff" }));
  add(kasten(A, y + 12, Math.max(rad - A, 0), 8, { fill: "#2b2b2b" }));
  gruppe(add, `<g transform="translate(${x} ${y - 42})"><path d="M6 40V20Q8 12 22 10L38-12Q42-18 52-18H92Q100-18 106-10L122 10Q136 12 136 24V40Z" fill="#d6402b" stroke="${RAND}" stroke-width="4"/><path d="M46-6H66V10H34ZM74-6H92L106 10H74Z" fill="#cfe3f2" stroke="${RAND}" stroke-width="3"/><circle cx="36" cy="42" r="14" fill="#24221f"/><circle cx="108" cy="42" r="14" fill="#24221f"/><circle cx="36" cy="42" r="6" fill="#cfcfcf"/><circle cx="108" cy="42" r="6" fill="#cfcfcf"/></g>`);
  const f = { stroke: da ? KL : ZZ, "stroke-width": 4 }; add(linie([A, 206], [E, 206], f)); for (const q of [A, E]) add(linie([q, 196], [q, 216], f)); text(add, (A + E) / 2, 244, da ? "s = 25 m Bremsspur" : "s = ? m Bremsspur", 38, da ? "t-klein" : "t-z"); text(add, 360, 22, "vor dem Bremsen: 70 km/h", 32); text(add, 360, 294, "Skizze", 28, "t-leer"); name(S19, `Skizze: Ein Auto macht aus 70 km/h eine Vollbremsung. Die Bremsspur ist ${da ? "25" : "?"} m lang.`);
}
folge($("a-bremsen"), [
  { frage: "Das Auto fährt 70 km/h. Welche Gleichung passt?", antworten: [["14 · √70 = s", false, "70 ist die Geschwindigkeit. Unter der Wurzel steht aber die Länge der Spur."], ["14 · √s = 70", true, "Die Geschwindigkeit v ist 70, die Länge s kennen wir noch nicht."], ["√(14 · s) = 70", false, "Die 14 steht vor der Wurzel, nicht darunter."]] },
  { frage: "Löse 14 · √s = 70. Wie lang wird die Bremsspur?", einheit: "m", wert: 25, ok: "√s = 5, also s = 25. Probe: 14 · √25 = 14 · 5 = 70.", fehler: [[5, "5 ist √s. Quadriere noch."], [10, "Hoch 2 heißt mal sich selbst: 5 · 5."], [350, "Du hast 70² durch 14 geteilt. Beim Quadrieren wird auch die 14 quadriert. Leichter: Teile zuerst durch 14."], [4900, "Teile zuerst beide Seiten durch 14."], [3136, "Zwischen 14 und √s steht mal. Teile durch 14, statt 14 abzuziehen."]], sonst: "Teile zuerst beide Seiten durch 14.", hilfen: ["Teile beide Seiten durch 14: √s = 5.", "Quadriere: s = 5 · 5 = 25."] }],
  { zeig: i => i === 2 ? spiel(S19, 2000, t => bremsBild(t, 1)) : bremsBild(0, 0) });

const S20 = $("b-wiese");
function wiese(t, da) {
  const add = neuBild(S20, 400), A = [130, 44], B = [130, 290], C = [560, 290], u = da ? weich(t, 300, 1600) : 0; add(kasten(130, 40, 430, 250, { fill: "#8cc36c", "fill-opacity": .4 }));
  add(linie(A, B, { stroke: KL, "stroke-width": 9 })); add(linie(B, C, { stroke: KL, "stroke-width": 9 })); add(linie(A, C, { stroke: GR, "stroke-width": 7, "stroke-dasharray": "16 11" })); add(el("path", { d: "M130 262h28v28", fill: "none", stroke: TX, "stroke-width": 3 }));
  text(add, 112, 165, "12 m", 34, "t-klein", "end"); text(add, 345, 324, da ? "16 m" : "x m", 36, "t-klein"); text(add, 372, 128, da ? "20 m" : "Abkürzung", 34, "t-gross", "start"); text(add, A[0], 21, "Start", 30); text(add, C[0] + 24, 290, "Ziel", 30, "", "start");
  text(add, 345, 374, da ? "zwei Seiten: 28 m, Abkürzung: 20 m" : "Skizze, die Längen stimmen nicht genau", da ? 34 : 28, da ? "" : "t-leer"); if (da) add(el("circle", { cx: A[0] + (C[0] - A[0]) * u, cy: A[1] + (C[1] - A[1]) * u, r: 13, fill: ZZ })); name(S20, `Rechteckige Wiese, eine Seite 12 m, die andere ${da ? "16" : "x"} m. Die Abkürzung geht schräg darüber${da ? ", 20 m lang" : ""}.`);
}
folge($("a-wiese"), [
  { frage: "Entlang der zwei Seiten sind es x + 12 Meter. Die Abkürzung ist 8 m kürzer. Welche Zahl fehlt? <span class='gl'>Abkürzung = x + ?</span>", wert: 4, ok: "12 − 8 = 4. Die Abkürzung ist x + 4 Meter lang.", fehler: [[20, "Die Abkürzung ist kürzer. Zieh 8 ab."], [-8, "Entlang der zwei Seiten sind es x + 12. Davon ziehst du 8 ab."], [8, "Entlang der zwei Seiten sind es x + 12. Davon ziehst du 8 ab."], [12, "12 gehört zum Weg entlang der zwei Seiten. Zieh noch 8 ab."]], sonst: "Rechne 12 − 8.", hilfen: ["x + 12 − 8.", "12 − 8 = 4."] },
  { frage: "Nach Pythagoras ist die Abkürzung √(x² + 144) lang. Also: √(x² + 144) = x + 4. Quadriere beide Seiten. Welche Zahl fehlt? <span class='gl'>x² + 144 = x² + <span class='leer'><span class='nur-vorlesen'>Lücke</span></span> · x + 16</span>", wert: 8, ok: "(x + 4)² = x² + 8x + 16. Auf beiden Seiten steht x², das fällt weg.", fehler: [[4, "Es sind zwei Rechtecke mit 4x: 2 · 4."], [16, "16 ist 4². Gesucht ist die Zahl vor dem x: 2 · 4."], [0, "Denk an die zwei Rechtecke bei (x + 4)²."]], sonst: "Rechne 2 · 4.", hilfen: ["(x + 4)² = x² + 4x + 4x + 16.", "4x + 4x = 8x. Also 8."] },
  { frage: "144 = 8x + 16. Wie lang ist die Seite x?", einheit: "m", wert: 16, ok: "8x = 128, also x = 16. Probe: √(256 + 144) = √400 = 20, und 16 + 4 = 20.", fehler: [[20, "20 m ist die Abkürzung, wenn du richtig weiterrechnest. Gefragt ist x: Zieh 16 ab, teile durch 8."], [128, "128 ist 8x. Teile noch durch 8."], [18, "Zieh zuerst 16 ab, teile dann durch 8."]], sonst: "Zieh zuerst 16 ab. Teile dann durch 8.", hilfen: ["Zieh auf beiden Seiten 16 ab: 128 = 8x.", "128 : 8 = 16."] }],
  { zeig: i => i === 3 ? spiel(S20, 2100, t => wiese(t, 1)) : wiese(0, 0) });

const S21 = $("b-raetsel"), A21 = [["√x = x − 6"], ["x = x² − 12x + 36"], ["0 = x² − 13x + 36"], ["x₁ = 9 und x₂ = 4"], ["Probe 9: √9 = 3 und 9 − 6 = 3 ✓", "t-gross", 36], ["Probe 4: √4 = 2, aber 4 − 6 = −2 ✗", "t-klein", 36]];
folge($("a-raetsel"), [
  { frage: "Welche Gleichung passt zu Mias Rätsel?", hilfen: ["In Worten: Wurzel aus der Zahl = Zahl − 6.", "Schreib x für die Zahl: √x = x − 6."], antworten: [["√x = x − 6", true, "Die Wurzel aus x ist 6 kleiner als x."], ["√x = x + 6", false, "Dann wäre die Wurzel um 6 größer als die Zahl."], ["√(x − 6) = x", false, "Mia zieht die Wurzel aus der Zahl selbst, nicht aus x − 6."]] },
  { frage: "Quadriert und geordnet: x² − 13x + 36 = 0. An welche Zahl denkt Mia?", wert: 9, ok: "Die Formel liefert 9 und 4. Bei 9 stimmt es: √9 = 3 und 9 − 6 = 3. Bei 4 steht links 2 und rechts −2. Eine Scheinlösung kann also auch positiv sein.", fehler: [[4, "4 kommt aus der Lösungsformel. Mach die Probe: √4 = 2, aber 4 − 6 = −2."], [18, "Du hast noch nicht durch 2 geteilt."], [8, "Du hast noch nicht durch 2 geteilt."], [3, "3 ist die Wurzel. Gesucht ist die Zahl selbst."], [-9, "Achte auf das Vorzeichen: b = −13, also −b = 13."]], sonst: "Nimm die Lösungsformel mit a = 1, b = −13, c = 36. Mach dann mit beiden Zahlen die Probe.", hilfen: ["Lösungsformel: (13 ± √(169 − 144)) : 2 = (13 ± 5) : 2. Das sind 9 und 4.", "Probe mit 4: √4 = 2, aber 4 − 6 = −2. Das passt nicht.", "Probe mit 9: √9 = 3 und 9 − 6 = 3. Es ist die 9."] }],
  { zeig: i => i === 2 ? zeilenLauf(S21, A21, 1) : zeilen(S21, i ? [A21[0], [A21[2][0]]] : [["gesuchte Zahl: x", "t-z", 46]]) });

/* ---------- 7 Üben ---------- */
const SU = $("b-ueben"), WEG = ["7,1", "13,1", "3,-3", "0,-6", "3,0"];
const ARTEN = {
  einfach() { const w = zw(2, 9), b = wuerfel([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), a = wuerfel([-7, -5, -3, -2, 2, 3, 5, 6, 7]), x = w * w - a, c = w + b; if (c < 1 || x < 1 || ["4,3,-4", "3,2,1"].includes(`${w},${b},${a}`)) return this.einfach(); const W = `√(${plus(a)})`;
    return { was: "Löse die Gleichung.", oben: `${plus(b, W)} = ${c}`, unten: [`${W} = ${w}`, `${plus(a)} = ${w * w}`, `x = ${x}`], ende: x, schritte: [
      { frage: `Stell die Wurzel allein. ${W} = ?`, wert: w, ok: `${c} ${b < 0 ? "+" : "−"} ${Math.abs(b)} = ${w}.`, fehler: [[c + b, `Vor der ${Math.abs(b)} steht ${b < 0 ? "minus. Rechne auf beiden Seiten plus" : "plus. Zieh auf beiden Seiten ab"}: ${Math.abs(b)}.`], [c, `Die ${Math.abs(b)} neben der Wurzel muss noch weg.`]], sonst: `Rechne auf beiden Seiten ${b < 0 ? "+" : "−"} ${Math.abs(b)}, dann steht die Wurzel allein.`, hilfen: [`Rechne auf beiden Seiten ${b < 0 ? "+" : "−"} ${Math.abs(b)}.`, `${c} ${b < 0 ? "+" : "−"} ${Math.abs(b)} = ${w}.`] },
      { frage: `${W} = ${w}. Quadriere und löse. x = ?`, minus: x < 0, wert: x, ok: `${plus(a)} = ${w * w}, also x = ${x}. Probe: √${w * w} = ${w}.`, fehler: [[w - a, `Du hast das Quadrieren vergessen. Rechts steht dann ${w}² = ${w * w}.`], [w * w + a, `Bei der ${Math.abs(a)} ist das Vorzeichen vertauscht: ${plus(a)} = ${w * w}.`], [w * w, `Das ist ${plus(a)}. Rechne noch x aus.`], [2 * w - a, "Hoch 2 heißt mal sich selbst, nicht mal 2."]], sonst: `Quadriert steht da: ${plus(a)} = ${w * w}.`, hilfen: [`Quadriere: ${plus(a)} = ${w * w}.`, `x = ${x}.`] }] }; },
  koeff() { const m = zw(2, 5), x = zw(2, 12), w = zw(3, 9), a = w * w - m * x; if (!a || Math.abs(a) > 20) return this.koeff(); const T = plus(a, `${m}x`);
    return { was: "Löse die Gleichung.", oben: `√(${T}) = ${w}`, unten: [`${T} = ${w * w}`, `${m}x = ${m * x}`, `x = ${x}`], schritte: [{ frage: `√(${T}) = ${w}. x = ?`, wert: x, ok: `${T} = ${w * w}, also ${m}x = ${m * x} und x = ${x}.`, fehler: [[m * x, `Das ist ${m}x. Teile noch durch ${m}.`], [(w - a) / m, `Du hast das Quadrieren vergessen. Rechts steht dann ${w * w}.`], [(w * w + a) / m, `Bei der ${Math.abs(a)} ist das Vorzeichen vertauscht.`]], sonst: `Quadriert steht da: ${T} = ${w * w}.`, hilfen: [`Quadriere: ${T} = ${w * w}.`, `${m}x = ${m * x}.`, `x = ${x}.`] }] }; },
  rueck() { const w = zw(3, 9), x = zw(2, w * w - 2), a = w * w - x; if (x === a || x === w - a) return this.rueck();
    return { was: `Rückwärts: x = ${x} soll die Lösung sein. Welche Zahl fehlt unter der Wurzel?`, oben: `√(x + ?) = ${w}`, voll: `√(x + ${a}) = ${w}`, unten: [`x + ${a} = ${w * w}`, `x = ${x}`], schritte: [{ frage: `Welche Zahl gehört an die Stelle vom Fragezeichen?`, wert: a, ok: `√(${x} + ${a}) = √${w * w} = ${w}.`, fehler: [[w * w, `Unter der Wurzel steht zusammen ${w * w}. Davon ist ${x} schon da.`], [w * w + x, `Unter der Wurzel steht zusammen ${w * w}. Zieh ${x} ab.`], [w, `Setz ein: √(${x} + ${w}) ist nicht ${w}.`]], sonst: `Setz x = ${x} ein. Unter der Wurzel muss zusammen ${w * w} stehen.`, hilfen: [`Die Wurzel soll ${w} sein. Also steht darunter ${w * w}.`, `${w * w} − ${x} = ${a}.`] }] }; },
  schein() { // √(x + a) = x + b oder = b − x: genau eine der beiden Zahlen besteht die Probe
    const w = zw(2, 7), um = Math.random() < .35, b = um ? zw(2, 9) : wuerfel([-6, -5, -4, -3, -2, 1, 2, 3, 4, 5]), r = um ? b - w : w - b, s = um ? b + w + 1 : 1 - w - b, a = w * w - r, v = um ? w + 1 : w - 1; if (Math.abs(a) > 40 || r === s || WEG.includes(`${a},${b}`) || a === 0) return this.schein();
    const R = um ? `${b} − x` : plus(b), W = `√(${plus(a)})`, B = Math.abs(b), q = b * b - a, p = um ? -2 * b - 1 : 2 * b - 1, ord = `x² ${p < 0 ? "−" : "+"} ${Math.abs(p) === 1 ? "" : Math.abs(p)}x${q ? ` ${q < 0 ? "−" : "+"} ${Math.abs(q)}` : ""} = 0`, [e, f] = Math.random() < .5 ? [r, s] : [s, r];
    return { was: "Löse die Gleichung. Vergiss die Probe nicht.", oben: `${W} = ${R}`, klein: 1, pr: [r, s, w, -v], ord, unten: [`Probe ${mz(r)}: √${w * w} = ${w} ✓`, `Probe ${mz(s)}: √${v * v} = ${v}, nicht −${v} ✗`], schritte: [
      { frage: `Quadriere beide Seiten. Welche Zahl fehlt? <span class='gl'>${plus(a)} = x² ${um || b < 0 ? "−" : "+"} <span class='leer'><span class='nur-vorlesen'>Lücke</span></span> · x + ${b * b}</span>`, wert: 2 * B, ok: `(${R})² = x² ${um || b < 0 ? "−" : "+"} ${2 * B}x + ${b * b}.`, fehler: [[B, `${B}x kommt zweimal vor.`], [b * b, `${b * b} ist ${B}². Gesucht ist die Zahl vor dem x.`], [0, `Denk an die zwei Rechtecke bei (${R})².`]], sonst: `Rechne 2 · ${B}.`, hilfen: [`(${R})² = (${R}) · (${R}). Dabei kommt ${B}x zweimal vor.`, `2 · ${B} = ${2 * B}.`] },
      { frage: `Geordnet: ${ord}. Die Lösungsformel liefert ${mz(e)} und ${mz(f)}. Welche Zahl ist wirklich eine Lösung von ${W} = ${R}?`, minus: 1, wert: r, ok: `Bei ${mz(r)} steht links √${w * w} = ${w} und rechts auch ${w}. Bei ${mz(s)} steht links ${v}, aber rechts −${v}. ${mz(s)} ist eine Scheinlösung.`, fehler: [[s, `Setz ${mz(s)} ein: Links steht √${v * v} = ${v}, rechts steht −${v}.`]], sonst: `Setz ${mz(e)} und ${mz(f)} nacheinander in ${W} = ${R} ein.`, hilfen: [`Setz ${mz(s)} ein: Links √${v * v} = ${v}, rechts −${v}. Das passt nicht.`, `Setz ${mz(r)} ein: Links √${w * w} = ${w}, rechts ${w}. Es ist ${mz(r)}.`] }] }; },
  anzahl() { const art = wuerfel([0, 1, 2]); if (!art) { const w = zw(1, 6), a = zw(1, 9), b = zw(w + 1, w + 8), c = b - w;
      return { was: "Wie viele Lösungen hat die Gleichung?", oben: `√(x + ${a}) + ${b} = ${c}`, unten: [`√(x + ${a}) = −${w}`, "keine Lösung"], schritte: [{ frage: "Anzahl der Lösungen:", wert: 0, ok: `√(x + ${a}) = ${c} − ${b} = −${w}. Eine Wurzel ist nie negativ.`, fehler: [[1, `Stell die Wurzel allein: √(x + ${a}) = −${w}. Kann eine Wurzel negativ sein?`], [2, `Stell die Wurzel allein: √(x + ${a}) = −${w}. Kann eine Wurzel negativ sein?`]], sonst: "Gefragt ist die Anzahl: 0, 1 oder 2.", hilfen: [`Stell die Wurzel allein: √(x + ${a}) = ${c} − ${b} = −${w}.`, "Eine Wurzel ist nie negativ. Also 0 Lösungen."] }] }; }
    let r, s; do { r = zw(3, 8); s = art === 2 ? zw(1, r - 1) : -zw(1, r - 1); } while (`${r},${s}` === "3,1" || `${r},${s}` === "3,-1"); const m = r + s, c = -r * s, W = `√(${plus(c, m === 1 ? "x" : m + "x")})`;
    return { was: "Wie viele Lösungen hat die Gleichung?", oben: `${W} = x`, unten: art === 2 ? [`Probe ${r}: √${r * r} = ${r} ✓`, `Probe ${s}: √${s * s} = ${s} ✓`] : [`Probe ${r}: √${r * r} = ${r} ✓`, `Probe ${mz(s)}: √${s * s} = ${-s}, nicht ${mz(s)} ✗`], schritte: [{ frage: `Quadriert und geordnet liefert die Lösungsformel ${r} und ${mz(s)}. Wie viele davon sind Lösungen von ${W} = x?`, wert: art, ok: art === 2 ? "Beide Zahlen bestehen die Probe." : `Nur ${r} besteht die Probe. Bei ${mz(s)} steht links ${-s} und rechts ${mz(s)}.`, fehler: [[3 - art, `Setz beide Zahlen ein: ${r} und ${mz(s)}. Vergleiche links und rechts.`], [0, `Setz ${r} ein: Links steht √${r * r} = ${r}, rechts auch.`]], sonst: "Gefragt ist die Anzahl: 0, 1 oder 2.", hilfen: [`Setz ${r} ein: √${r * r} = ${r}. Das stimmt.`, `Setz ${mz(s)} ein: √${s * s} = ${Math.abs(s)}. Rechts steht ${mz(s)}. Also ${art === 2 ? "2 Lösungen" : "1 Lösung"}.`] }] }; },
  def() { const m = zw(2, 6), g = zw(2, 9), c = m * g, hoch = Math.random() < .5; if (m === 2 && g === 5) return this.def(); const T = hoch ? `${c} − ${m}x` : `${m}x − ${c}`;
    return { was: "Unter der Wurzel darf nichts Negatives stehen.", oben: `√(${T})`, unten: [`${T} ≥ 0`, `x ${hoch ? "≤" : "≥"} ${g}`], schritte: [{ frage: `Welche ist die ${hoch ? "größte" : "kleinste"} Zahl, die du für x einsetzen darfst?`, wert: g, ok: `Bei x = ${g} steht 0 unter der Wurzel. Also x ${hoch ? "≤" : "≥"} ${g}.`, fehler: [[c, `Vor dem x steht noch eine ${m}. Teile durch ${m}.`], [0, hoch ? "0 geht, es gibt aber größere." : `Bei x = 0 steht −${c} unter der Wurzel.`]], sonst: `Bei welchem x steht unter der Wurzel genau 0?`, hilfen: [`Unter der Wurzel steht genau 0, wenn ${m}x = ${c} ist.`, `${c} : ${m} = ${g}.`] }] }; },
  brems() { const w = wuerfel([2, 3, 4, 6, 7, 8, 9]), v = 14 * w; return { was: `Ein Auto macht aus ${v} km/h eine Vollbremsung. Es gilt ungefähr v = 14 · √s. Wie lang ist die Bremsspur s?`, oben: `14 · √s = ${v}`, unten: [`√s = ${w}`, `s = ${w * w}`], schritte: [{ frage: `Löse 14 · √s = ${v}.`, einheit: "m", wert: w * w, ok: `√s = ${w}, also s = ${w * w}.`, fehler: [[w, `${w} ist √s. Quadriere noch.`], [2 * w, "Hoch 2 heißt mal sich selbst, nicht mal 2."], [v * v, "Teile zuerst beide Seiten durch 14."], [v * v / 14, "Beim Quadrieren wird auch die 14 quadriert. Teile lieber zuerst durch 14."]], sonst: "Teile zuerst beide Seiten durch 14.", hilfen: [`Teile durch 14: √s = ${w}.`, `Quadriere: s = ${w * w}.`] }] }; }
};
const PLAN = ["einfach", "rueck", "schein", "koeff", "anzahl", "schein", "def", "brems"];
let richtig = 0, nr = 0, akt = null, soll = 0;
function uebBild(a, i) { if (i < a.schritte.length) return zeilen(SU, a.ord && i ? [[a.oben, "", 50], [a.ord, "", 40]] : [[a.oben, "", 54]]); zeilen(SU, [[a.voll || a.oben, "", 50], ...a.unten.map((t, j) => [t, j === a.unten.length - 1 && !a.klein ? "t-gross" : "", a.klein || /Probe/.test(t) ? 38 : 44])]); }
function ueben() {
  let a; do a = ARTEN[PLAN[nr] || wuerfel(PLAN)](); while (akt && a.oben === akt.oben); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; still(SU); const alt = $("a-ueben"); alt.replaceWith(alt.cloneNode(false));
  folge($("a-ueben"), a.schritte, { offen: true, ende: a.ende ?? null, zeig: i => { uebBild(a, i); if (i < a.schritte.length) soll = a.schritte[i].wert; }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig ? `${richtig} von 3 Aufgaben richtig.` : "Dein Ziel: 3 richtige Aufgaben."}`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
zeilen($("b-erwisch-1"), [["√(x + 3) = x − 3", "", 56]]);
erwisch([["x + 3 = (x − 3)²", "Diese Zeile stimmt. Er hat beide Seiten quadriert."], ["x + 3 = x² − 9", null], ["0 = x² − x − 12", "Aus der Zeile davor folgt das wirklich. Der erste Fehler kommt also früher."], ["x₁ = 4 und x₂ = −3", "Die Lösungsformel hat er richtig benutzt. Der erste Fehler kommt früher."], ["Ich nehme die positive Zahl: x = 4.", "4 ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 2: "x + 3 = x² − 6x + 9", 3: "0 = x² − 7x + 6", 4: "", 5: "" }, tipp: "Rechne (x − 3)² selbst aus.", ok: "(x − 3)² ist nicht x² − 9. Es fehlt −6x, und aus −3 mal −3 wird +9. Eine Probe hätte es gezeigt: Bei x = 4 steht links √7, rechts 1." });

const SE = $("b-ende"), AE = [["√(x + 3) = x − 3"], ["x + 3 = (x − 3)²"], ["x + 3 = x² − 6x + 9"], ["0 = x² − 7x + 6"]];
function sommer(t) {
  SE.setAttribute("viewBox", "0 0 780 520"); SE.replaceChildren(); const g = el("g"); g.setAttribute("stroke-linecap", "round"); SE.append(g); const u = weich(t, 200, 1600), winkt = Math.sin(t / 160) * 12;
  g.innerHTML = `<rect width="780" height="520" fill="#bfe3f7"/><path d="M0 410Q200 380 400 404T780 396V520H0Z" fill="#8cc36c"/>${sonne(330, 80 + 60 * (1 - u), 38)}<path d="M110 236V446" stroke="#7a4b2a" stroke-width="12"/>${thermo(110, 180, Math.round(-20 + 40 * u), 1.25)}${schirm(640, 470, 1.12)}${liege(520, 470, 1.5)}${fFigur(540, 444, 1.6, ["sitzt", { gesicht: "sonne" }])}<g transform="translate(282 474) rotate(${-6 + winkt * .1})"><path d="M0-40V-190M-18-190H18" stroke="#a86b32" stroke-width="10"/><path d="M-32-52H32V-8Q0 12-32-8Z" fill="#9aa3ad" stroke="#3b2c21" stroke-width="4"/></g><path d="M196 482Q230 448 282 456T372 482Z" fill="#fff" stroke="#b9cbdc" stroke-width="4" opacity="${1 - .4 * u}"/>`;
  name(SE, "Sommer. Das Thermometer steigt von −20 auf 20 Grad. Professor Daumen liegt mit Sonnenbrille im Liegestuhl. Neben ihm steckt noch eine Schneeschaufel."); $("blase-ende").hidden = !profAn || t < 1700;
}
folge($("a-ende"), [
  { frage: "Quadriert: x + 3 = (x − 3)². Rechne die Klammer aus. Welche Zahl fehlt? <span class='gl'>(x − 3)² = x² − <span class='leer'><span class='nur-vorlesen'>Lücke</span></span> · x + 9</span>", wert: 6, ok: "2 · 3 = 6. Also x + 3 = x² − 6x + 9.", fehler: [[3, "3x kommt zweimal vor."], [0, "Das war der Fehler vom Professor. 3x kommt zweimal vor."], [9, "9 ist 3². Gesucht ist die Zahl vor dem x."], [-6, "Das Minus steht schon da. Es fehlt nur die Zahl."]], sonst: "Rechne 2 · 3.", hilfen: ["(x − 3)² = (x − 3) · (x − 3). Dabei kommt −3x zweimal vor.", "2 · 3 = 6."] },
  { frage: "Geordnet: x² − 7x + 6 = 0. Eine Zahl aus der Lösungsformel ist 1. Wie heißt die andere?", minus: 1, wert: 6, ok: "(7 ± 5) : 2 ergibt 6 und 1.", fehler: [[12, "Du hast noch nicht durch 2 geteilt."], [-6, "Achte auf das Vorzeichen: b = −7, also −b = 7."], [1, "Die 1 kennst du schon. In der Formel steht ±."]], sonst: "Nimm a = 1, b = −7, c = 6. Unter der Wurzel steht 49 − 24 = 25.", hilfen: ["Unter der Wurzel steht 49 − 24 = 25, und √25 = 5.", "(7 + 5) : 2 = 6."] },
  { frage: "Mach die Probe mit 6 und mit 1. Welche Lösungsmenge hat √(x + 3) = x − 3?", antworten: [["L = {1; 6}", false, "Setz 1 ein: Links steht √4 = 2, rechts 1 − 3 = −2."], ["L = {1}", false, "Setz 1 ein: Links steht √4 = 2, rechts 1 − 3 = −2."], ["L = {6}", true, "Bei 6 steht links √9 = 3 und rechts 6 − 3 = 3. Bei 1 steht links 2 und rechts −2. Die 1 ist eine Scheinlösung, obwohl sie positiv ist."]] }],
  { zeig: i => { if (i < 3) return zeilen(SE, AE.slice(0, i + 2)); $("schluss").hidden = false; $("ende-titel").textContent = "Geschafft. Heute sind es wirklich 20 °C."; $("ende-text").hidden = true; $("blase-ende").textContent = "Professor Daumen: „20 Grad, ohne Minus davor. Die Schaufel bleibt trotzdem hier.“"; spiel(SE, 2400, sommer); } });

/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-probe", { gesicht: "verlegen", satz: "„2 und −2. Im Liegestuhl war es dasselbe, nur mit mehr Schnee.“" });
nachAntwort("a-bremsen", { gesicht: "erschrocken", seite: "links", satz: "„25 m. Meine Garage ist 5 m lang.“" });
nachAntwort("a-raetsel", { satz: "„Ich habe Mia die 4 gesagt. Sie hat nur auf das Minus gezeigt.“" });
starten();
