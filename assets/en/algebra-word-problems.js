/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const LILA = "var(--z)", BLAU = "var(--gross)", ORA = "var(--klein)", GRUEN = "var(--gut)";
const gross = (p, t, kl = "", anker = "middle", px = 36) => { const e = schrift(p, t, kl, anker); e.style.fontSize = px + "px"; return e; };
const leer = (svg, h, hell) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); svg.classList.toggle("hell", !!hell); return e => (svg.append(e), e); };
const um = t => `<span class="um">| ${t}</span>`, X = '<b class="x">x</b>';
const verlauf = (ms, f, alt = () => false) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
function fertigBild(svg, f) { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.querySelector(".ecke")?.remove(); r.classList.add("klebt"); f(); }
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .06 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));
function nacheinander(ziel, liste, { offen = false, dann, weiter } = {}) {
  ziel.replaceChildren(); const n = liste.length; let hilfe = false;
  const fertigBis = (d, i, bis) => {
    for (let k = i; k <= bis; k++) { liste[k].nach?.(); const p = document.createElement("p"); p.className = "war"; p.innerHTML = `<strong>${k > i ? "" : "Correct. "}</strong>${liste[k].ok}`; if (k === i) d.replaceChildren(p); else d.append(p); }
    if (bis === n - 1) { weiter?.(n); fertigMit(ziel.closest(".seite")); return dann?.(hilfe); }
    stell(bis + 1); ziel.lastChild.querySelector("input, .auswahl button").focus({ preventScroll: true }); inSicht(ziel.lastChild);
  };
  const stell = i => {
    weiter?.(i); const s = liste[i], d = document.createElement("div"), letzte = i === n - 1, frage = (n > 1 ? `Step ${i + 1} of ${n}: ` : "") + s.frage; d.id = `${ziel.id}-${i + 1}`; ziel.append(d);
    if (s.antworten) {
      d.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const box = d.firstChild, aus = box.querySelector(".antwort");
      s.antworten.forEach(([t, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => {
        if (box.classList.contains("geloest")) return;
        if (rueck) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${rueck}</p>`; return inSicht(aus); }
        if (!letzte) return fertigBis(d, i, i);
        aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Correct.</strong> ${s.ok}</p>`; box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (!offen) geloest(ziel, aus); s.nach?.(); dann?.(hilfe); inSicht(aus);
      }; box.querySelector(".auswahl").append(b); });
      return;
    }
    const spaeter = liste.slice(i + 1).findIndex(q => q.wert !== undefined && q.wert === s.auch);
    aufgabe(d, { tol: .004, einheit: "", ...s, frage, auch: spaeter < 0 ? s.wert : s.auch, fehler: sauber(s.fehler, s.wert), offen: !letzte || offen,
      dann: (v, stufe) => {
        const w = liesEn(d.querySelector("input").value), sprung = spaeter >= 0 && w === s.auch && w !== s.wert; hilfe ||= stufe >= s.hilfen.length;
        if (letzte) { s.nach?.(); return dann?.(hilfe); }
        fertigBis(d, i, sprung ? i + 1 + spaeter : i);
      } });
    if (!s.einheit) d.querySelector("input").setAttribute("aria-label", "Your answer");
  };
  stell(0);
}
const DING = {
  helm: '<path d="M-24 10Q-24 -20 2 -20Q24 -18 24 8L8 12H-24Z" fill="#d6402b" stroke="#7a1a10" stroke-width="2.5"/><path d="M-14 -4L-4 -14M2 -2L10 -14M14 2L20 -6" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M-10 12L-2 22L8 12" fill="none" stroke="#3a2a1f" stroke-width="3"/>',
  schloss: '<path d="M-12 -2V-10Q-12 -22 0 -22Q12 -22 12 -10V-2" fill="none" stroke="#6d7480" stroke-width="6"/><rect x="-18" y="-3" width="36" height="25" rx="4" fill="#f2b705" stroke="#7a5600" stroke-width="2.5"/><circle cy="8" r="4" fill="#3a2a1f"/>',
  muetze: '<path d="M-20 10Q-20 -18 0 -18Q20 -18 20 10Z" fill="#2f86bd" stroke="#17486b" stroke-width="2.5"/><circle cy="-20" r="6" fill="#fff" stroke="#17486b" stroke-width="2"/><rect x="-23" y="7" width="46" height="13" rx="5" fill="#fff" stroke="#17486b" stroke-width="2.5"/>',
  heft: '<rect x="-17" y="-22" width="34" height="44" rx="3" fill="#7cc08d" stroke="#1d6b34" stroke-width="2.5"/><rect x="-9" y="-14" width="20" height="12" fill="#fff" stroke="#1d6b34" stroke-width="1.5"/>',
  stift: '<path d="M-22 14L10 -18L20 -8L-12 24L-24 26Z" fill="#f2b705" stroke="#7a5600" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 -18L20 -8L25 -13L15 -23Z" fill="#e2557d" stroke="#7a5600" stroke-width="2"/>',
  buch: '<path d="M-20 -20H14Q20 -20 20 -14V20H-14Q-20 20 -20 14Z" fill="#8a1660" stroke="#4c0a34" stroke-width="2.5"/><path d="M-20 14Q-20 9 -14 9H20" fill="none" stroke="#fff" stroke-width="3"/><path d="M-10 -9H10" stroke="#fff" stroke-width="3"/>',
  spiel: '<rect x="-20" y="-20" width="40" height="40" rx="7" fill="#fff" stroke="#24221f" stroke-width="3"/><g fill="#24221f"><circle cx="-9" cy="-9" r="4"/><circle cx="9" cy="-9" r="4"/><circle r="4"/><circle cx="-9" cy="9" r="4"/><circle cx="9" cy="9" r="4"/></g>',
  uhr: '<circle r="21" fill="#fff" stroke="#24221f" stroke-width="3.5"/><path d="M0 -13V0L9 6" fill="none" stroke="#24221f" stroke-width="3.5" stroke-linecap="round"/>',
  karte: '<path d="M-24 -14H24V-5Q18 0 24 5V14H-24V5Q-18 0 -24 -5Z" fill="#f59a23" stroke="#7a4500" stroke-width="2.5"/><path d="M-10 -5H12M-10 4H6" stroke="#fff" stroke-width="3"/>',
  sitz: '<path d="M-14 -22Q-14 -26 -8 -26Q-2 -26 -2 -20L2 2H16Q20 2 20 8V12H-6Q-11 12 -12 6Z" fill="#2f86bd" stroke="#17486b" stroke-width="2.5"/><path d="M-4 12V22M14 12V22" stroke="#17486b" stroke-width="4"/>',
  saft: '<path d="M-6 -24H6V-14Q14 -9 14 0V22H-14V0Q-14 -9 -6 -14Z" fill="#f59a23" stroke="#7a4500" stroke-width="2.5"/><rect x="-14" y="0" width="28" height="12" fill="#fff"/><path d="M-7 -25H7" stroke="#1d6b34" stroke-width="6"/>',
  brot: '<path d="M-24 4Q-26 -14 0 -15Q26 -14 24 4Q24 16 14 16H-14Q-24 16 -24 4Z" fill="#c98a45" stroke="#6b4014" stroke-width="2.5"/><path d="M-12 -8L-7 3M0 -10L4 2M11 -8L15 3" stroke="#6b4014" stroke-width="3" stroke-linecap="round"/>',
  saege: '<path d="M-6 -4L25 -12L25 0L-6 16Z" fill="#cfd4da" stroke="#4c525c" stroke-width="2"/><path d="M-6 16l4 3l3-5l4 3l3-5l4 3l3-5l4 3l3-5l3 2" fill="none" stroke="#4c525c" stroke-width="2.5"/><path d="M-26 -6Q-12 -14 -4 -6V16Q-14 22 -24 14Z" fill="#a5793f" stroke="#5b3a10" stroke-width="2.5"/><ellipse cx="-14" cy="4" rx="5" ry="6" fill="#fff" stroke="#5b3a10" stroke-width="2"/>',
  lack: '<path d="M-17 -10H17V20Q0 26 -17 20Z" fill="#cfd4da" stroke="#4c525c" stroke-width="2.5"/><ellipse cy="-10" rx="17" ry="6" fill="#2f86bd" stroke="#4c525c" stroke-width="2.5"/><path d="M-17 -8Q0 -34 17 -8" fill="none" stroke="#4c525c" stroke-width="2.5"/><rect x="-17" y="0" width="34" height="10" fill="#2f86bd"/>',
  eis: '<path d="M-11 -2L0 26L11 -2Z" fill="#d9a05b" stroke="#7a4b20" stroke-width="2.5"/><circle cy="-10" r="13" fill="#f59ab5" stroke="#a83f63" stroke-width="2.5"/>',
  hose: '<path d="M-15 -22H15L19 22H5L0 -4L-5 22H-19Z" fill="#33589c" stroke="#152a52" stroke-width="2.5"/><path d="M-15 -14H15" stroke="#152a52" stroke-width="2.5"/>',
  shirt: '<path d="M-10 -20L-25 -9L-17 3L-12 0V22H12V0L17 3L25 -9L10 -20Q0 -12 -10 -20Z" fill="#7cc08d" stroke="#1d6b34" stroke-width="2.5"/>',
  rucksack: '<path d="M-17 20V-6Q-17 -22 0 -22Q17 -22 17 -6V20Q0 24 -17 20Z" fill="#c2532d" stroke="#5f2410" stroke-width="2.5"/><rect x="-11" y="3" width="22" height="14" rx="3" fill="#e08a5f" stroke="#5f2410" stroke-width="2"/><path d="M-6 -22Q0 -30 6 -22" fill="none" stroke="#5f2410" stroke-width="3"/>',
  brezel: '<path d="M0 14C-30 14 -28 -18 -10 -16C6 -14 4 8 -10 18M0 14C30 14 28 -18 10 -16C-6 -14 -4 8 10 18" fill="none" stroke="#a4632a" stroke-width="7" stroke-linecap="round"/>',
  ball: '<circle r="10" fill="#d7e53a" stroke="#6c7510" stroke-width="2"/><path d="M-8 -6Q0 0 -8 6M8 -6Q0 0 8 6" fill="none" stroke="#fff" stroke-width="2"/>'
};
const ding = (art, x, y, s = 1) => { const g = el("g", { transform: `translate(${x} ${y}) scale(${s})` }); g.innerHTML = DING[art]; return g; };
const HAARE = ["#3a2a1f", "#a4632a", "#e0b23c", "#24221f", "#8a3b1c"], HAUT = ["#f2c6a0", "#c98f62", "#f2c6a0", "#8d5a38", "#e8b088"];
const PERSON = { Mia: [1, 1], Ben: [0, 0], Tim: [2, 0], Jana: [2, 1], Lea: [4, 1], Dan: [3, 0], Bea: [0, 1], Emil: [1, 0], Cal: [4, 0], Lena: [3, 1], Ali: [0, 0], Eva: [2, 1], Tom: [1, 0], Kim: [3, 1], Nora: [1, 1], Paul: [2, 0], Aylin: [0, 1], Jonas: [4, 0], Sara: [3, 1], Max: [0, 0] };
function kopf(name, x, y, s = 1) {
  const [f, lang] = PERSON[name] || [name.length % 5, 0], g = el("g", { transform: `translate(${x} ${y}) scale(${s})` });
  g.innerHTML = `${lang ? `<path d="M-21 18Q-26 -22 0 -23Q26 -22 21 18Z" fill="${HAARE[f]}"/>` : ""}<circle cy="1" r="18" fill="${HAUT[f]}"/><path d="M-19 -1Q-19 -22 0 -22Q19 -22 19 -1Q10 -11 -3 -11Q-12 -10 -19 -1Z" fill="${HAARE[f]}"/><circle cx="-6" cy="3" r="2.2" fill="#24221f"/><circle cx="6" cy="3" r="2.2" fill="#24221f"/><path d="M-6 10q6 5 12 0" fill="none" stroke="#24221f" stroke-width="2" stroke-linecap="round"/>`; return g;
}
const bildVon = (n, x, y, s) => DING[n] ? ding(n, x, y, s) : kopf(n, x, y, s);
const farbe = t => /x/.test(t) ? "t-z" : /\d/.test(t) ? "t-gross" : /\?/.test(t) ? "t-z" : "";
function bunt(p, t, px = 44, anker = "middle") { const e = gross(p, "", "", anker, px); e.style.fontWeight = 700; t.split(/(x ÷ \d+|\s+|(?=[()])|(?<=[()]))/).forEach(s => { if (s) e.append(el("tspan", { class: farbe(s) }, s.replace(/ /g, "\u00a0"))); }); return e; }
function angaben(svg, zeilen, summe, { titel, extra } = {}) {
  const H = 76, T = titel ? 60 : 0, unten = 24 + T + zeilen.length * H + (summe ? 80 : 0), h = unten + (extra ? H + 20 : 0), add = leer(svg, h);
  if (titel) add(gross([30, 36], titel, "t-klein", "start", 32));
  if (extra) add(el("rect", { x: 10, y: unten, width: 700, height: H + 8, rx: 10, fill: "none", stroke: "var(--linie)", "stroke-width": 3 }));
  [...zeilen, ...(extra ? [extra] : [])].forEach((z, i) => {
    const y = z === extra ? unten + 4 + H / 2 : 14 + T + (i + .5) * H, n = z.stueck || 1, d = n > 1 ? 38 : 0; for (let k = 0; k < n; k++) add(bildVon(z.bild, 52 + k * d, y));
    add(gross([92 + (n - 1) * d, y + 2], z.t, "", "start", 34)); if (z.w) add(gross([690, y + 2], z.w, z.kl || farbe(z.w), "end", 40));
    if (z.weg) add(linie([26, y], [26 + 668 * z.weg, y], { stroke: ORA, "stroke-width": 6 }));
  });
  if (summe) { const y = 14 + T + zeilen.length * H; add(linie([28, y + 4], [692, y + 4], { stroke: "var(--text)", "stroke-width": 3 })); add(gross([30, y + 40], summe[0], "", "start", 34)); add(gross([690, y + 40], summe[1], farbe(summe[1]), "end", 40)); }
  svg.setAttribute("aria-label", (titel ? titel + ": " : "") + [...zeilen, ...(extra ? [extra] : [])].map(z => `${z.t}${z.w ? ": " + z.w : ""}${z.weg ? " (crossed out)" : ""}`).concat(summe ? [summe.join(": ")] : []).join(". ").replaceAll("?", "unknown") + ".");
}
const S0 = 176, SH = 84;
function streifen(svg, { zeilen, summe, gl, neu = 99, glNeu, deko }, t = 1e9) {
  const n = zeilen.length, su = summe ? 66 : 0, gh = gl !== undefined ? 78 : 0, h = 14 + n * SH + su + gh, add = leer(svg, h), Y = i => 14 + (i + .5) * SH; let start = 300;
  zeilen.forEach((z, i) => {
    const y = Y(i), frisch = i === neu; let x = S0;
    if (PERSON[z.n]) { add(kopf(z.n, 34, y)); add(gross([62, y + 2], z.n, "", "start", 32)); } else if (z.bild) { add(ding(z.bild, 34, y)); add(gross([66, y + 2], z.n, "", "start", 30)); } else add(gross([14, y + 2], z.n, "", "start", 32));
    z.t.forEach(([art, text, w], k) => {
      const u = frisch ? weich(t, start, 800) : 1, g = el("g"), q = { x, y: y - 28, width: w, height: 56, rx: 7 }; let sicht = 1;
      if (frisch && start !== undefined) {
        if (art === "x") { g.setAttribute("transform", `translate(${(S0 - x) * (1 - u)} ${(Y(0) - y) * (1 - u)})`); sicht = t > start ? 1 : 0; }
        else if (art === "z") sicht = u;
      }
      if (art === "x") g.append(el("rect", { ...q, fill: "var(--papier)" }), el("rect", { ...q, fill: LILA, "fill-opacity": .2, stroke: LILA, "stroke-width": 3 }));
      if (art === "z") g.append(el("rect", { ...q, fill: "var(--papier)" }), el("rect", { ...q, fill: BLAU, "fill-opacity": .2, stroke: BLAU, "stroke-width": 3 }));
      if (art === "w" || art === "l") { if (frisch && art === "w" && u < 1) g.append(el("rect", { ...q, fill: LILA, "fill-opacity": .2 * (1 - u) })); g.append(el("rect", { ...q, fill: "none", stroke: art === "w" ? ORA : "var(--leise)", "stroke-width": 3, "stroke-dasharray": "8 7" })); if (frisch) sicht = Math.min(1, Math.max(0, (t - start) / 200)); }
      if (art === "o") { g.append(el("path", { d: `M${x + w} ${y - 28}H${x + 7}q-7 0 -7 7v42q0 7 7 7H${x + w}`, fill: "none", stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "8 7" }), gross([x + w + 32, y - 4], "…", "", "middle", 40)); }
      if (text) g.append(gross([x + w / 2, y + 2], text, art === "x" ? "t-z" : art === "w" ? "t-klein" : art === "l" || art === "o" ? "" : "t-gross", "middle", text.length > 6 ? 30 : 36));
      g.setAttribute("opacity", sicht); add(g); x += w + 5; if (frisch) start += art === "l" ? 250 : 700;
    });
    if (z.rechts) { const e = bunt([Math.min(x + 12, 706), y + 2], z.rechts, 36, "start"); if (frisch) e.setAttribute("opacity", weich(t, start - 200, 400)); add(e); }
  });
  if (deko) add(ding(deko, 668, h / 2, 1.5));
  let y = 14 + n * SH; if (summe) { add(linie([14, y + 2], [706, y + 2], { stroke: "var(--text)", "stroke-width": 3 })); add(gross([14, y + 36], summe[0], "", "start", 31)); add(gross([S0 + 16, y + 36], summe[1], "t-gross", "start", 40)); y += su; }
  if (gh) { const e = bunt([360, y + 38], gl, gl.length > 22 ? 40 : 44); add(e); if (glNeu) nameFliegt(e, t, start, [360, Y(0)]); }
  svg.setAttribute("aria-label", zeilen.map(z => `${z.n}: ${z.t.map(([a, s]) => a === "w" ? `a piece taken away (${s})` : s || (a === "o" ? "length unknown" : "empty strip")).join(", ")}${z.rechts ? ", so " + z.rechts : ""}`).join(". ").replaceAll("?", "unknown") + (summe ? `. ${summe.join(": ")}` : "") + (gl ? `. Equation: ${gl}` : "") + ".");
  return start + (glNeu ? 1000 : 300);
}
const OFFEN = [["o", "?", 200]];
const DUMMY = el("svg");
const streifenSpiel = (svg, o) => { const ms = streifen(DUMMY, o); bewegung(svg, ms, t => streifen(svg, o, t), 93); };
const still = (svg, o) => fertigBild(svg, () => streifen(svg, o));
const FELL = "#a35f2c", FELL2 = "#75421d", GELB = "#ffc814", BAENDER = ["#2f7fd0", "#2f9c57", "#7a4fc0", "#e2557d", "#e8730c", "#17a2a2", "#c2322a"], PFOTEN = [17, 30, 58, 71];
const stiefelBild = x => `<path d="M${x - 3.6} -11.5H${x + 3.6}V0H${x - 6.5}Q${x - 8.5} -5.5 ${x - 3.6} -5.8Z" fill="${GELB}" stroke="#6b4a00" stroke-width="1.5" stroke-linejoin="round"/>`;
const dackel = (add, x, y, k, band, stiefel = 0) => { const g = add(el("g", { transform: `translate(${x} ${y}) scale(${k})`, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  g.innerHTML = `<path d="M74-22Q80-28 79-40" fill="none" stroke="${FELL}" stroke-width="4.5"/>` + PFOTEN.map((q, i) => `<path d="M${q}-14V-2.6" stroke="${i % 2 ? FELL2 : FELL}" stroke-width="5.4"/>`).join("")
    + `<path d="M18-28Q46-31 70-28Q78-26 78-19Q77-11 69-11H23Q14-12 14-20Z" fill="${FELL}"/><path d="M-3-31Q-1-36 8-37Q12-46 22-44Q30-41 28-30Q26-20 17-21Q11-25 2-25Q-3-26-3-31Z" fill="${FELL}"/><path d="M19-43Q30-41 30-28Q28-18 22-21Q17-30 19-43Z" fill="${FELL2}"/><circle cx="-.6" cy="-32.6" r="3" fill="#1d1a19"/><circle cx="12" cy="-37" r="3.3" fill="#fff" stroke="#5b3414" stroke-width=".8"/><circle cx="11.3" cy="-36.6" r="1.7" fill="#1d1a19"/><path d="M4-26.6Q8-26 11-28" fill="none" stroke="#5b3414" stroke-width="1.3"/><path d="M19-20.5Q25-16 26-11.5" fill="none" stroke="${band}" stroke-width="4.5"/>`
    + PFOTEN.slice(0, stiefel).map(stiefelBild).join(""); return g; };
const wetter = (add, h, boden) => { add(el("rect", { width: 720, height: h, fill: "#d5e3ea" })); add(el("path", { d: `M0 ${boden - 40}Q60 ${boden - 66} 120 ${boden - 44}T240 ${boden - 44}T360 ${boden - 44}T480 ${boden - 44}T600 ${boden - 44}T720 ${boden - 44}V${boden}H0Z`, fill: "#6ea46a" })); add(el("rect", { y: boden - 6, width: 720, height: h - boden + 6, fill: "#9fcb86" }));
  for (let i = 0; i < 34; i++) { const x = (i * 97 + 20) % 720, y = (i * 61) % (boden - 60); add(linie([x, y], [x - 6, y + 20], { stroke: "#7fa6bd", "stroke-width": 2.5 })); } };
const steher = (add, x, y, k, haltung) => { if (!profAn) return; const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) scale(${-k} ${k})` })); g.innerHTML = profBild(haltung); };
const tafelText = (add, x, y, b, zeilen, px = 34) => { const h = zeilen.length * (px + 10) + 18; add(el("rect", { x: x - 8, y: y + h, width: 16, height: 60, fill: "#8a5a2a", stroke: "#5b3a10", "stroke-width": 2 })); add(el("rect", { x: x - b / 2, y, width: b, height: h, rx: 8, fill: "#fff8e6", stroke: "#5b3a10", "stroke-width": 4 })); zeilen.forEach((t, i) => add(gross([x, y + 14 + px / 2 + i * (px + 10)], t, "", "middle", px))); };
const FILMTEXT = "It’s raining. Four dachshunds are standing on a wall, and Professor Thumb wants to put boots on them. A sign says: 4 times as many boots as dogs. He reads it the wrong way around, as 4 times as many dogs as boots, and brings just one boot. He puts it on the first dachshund. The other three are waiting. He moves the boot to the next paw and then on to the second dachshund. The first one looks at its wet paw. A card shows that “1 boot” is wrong, because every dog needs 4 boots. At the end, the second dachshund is wearing the only boot, and the professor starts thinking again.";
let alleHaben = false;
const hunde = () => { const add = leer($("b1"), 430, true); wetter(add, 430, 300); tafelText(add, 440, 22, 470, ["4 times as many", "boots as dogs"], 38); steher(add, 82, 372, 1.55, ["steht", { gesicht: alleHaben ? "stolz" : "verlegen" }]);
  for (let i = 0; i < 4; i++) dackel(add, 176 + i * 137, 372, 1.5, BAENDER[i], alleHaben ? 4 : i === 1 ? 1 : 0);
  if (alleHaben) for (let i = 0; i < 4; i++) add(gross([242 + i * 137, 404], "4", "t-gross", "middle", 38));
  $("b1").setAttribute("aria-label", "A sign: 4 times as many boots as dogs. Next to it, four dachshunds are standing in the rain. " + (alleHaben ? "Now each one is wearing 4 boots." : "Only the second dachshund is wearing a boot, on one paw.")); };
hunde();
const PROBE = "Test it with one dog: 1 dog has 4 paws. It needs 4 boots.";
nacheinander($("a-hunde"), [
  { frage: "There are 4 times as many boots as dogs. How many boots are needed for 4 dogs?", wert: 16, nach: () => { alleHaben = true; hunde(); }, ok: "4 · 4 = 16. Every dog has 4 paws, so each dog gets 4 boots. There are more boots than dogs.",
    fehler: [{ wert: 1, text: `That is what the professor thought, too. Then there would be 4 times as many dogs as boots. ${PROBE}` }, { wert: 8, text: `You worked out 4 + 4. But “4 times as many” means times 4, not plus 4. ${PROBE}` }, { wert: 4, text: `That is how many boots just one dog needs. There are 4 dogs.` }, { wert: 15, text: "The second dog already has one boot. But the question asks for all the boots for the 4 dogs." }],
    sonst: PROBE + " Now what about 4 dogs?", hilfen: ["1 dog needs 4 boots.", "Count 4 boots for each dog: 4 + 4 + 4 + 4.", "4 · 4 = 16."] },
  { frage: "And how many boots are needed for 10 dogs?", wert: 40, ok: "4 · 10 = 40. Count the dogs, then multiply by 4. This works for any number of dogs. You’re about to learn how to write that with x.",
    fehler: [{ wert: 2.5, text: `You worked out 10 ÷ 4. Then there would be fewer boots than dogs. ${PROBE}` }, { wert: 14, text: `You worked out 10 + 4. But “4 times as many” means times 4, not plus 4. ${PROBE}` }, { wert: 20, text: "Then each dog would have only 2 boots. But it has 4 paws." }, { wert: 16, text: "16 boots were for 4 dogs. Now there are 10 dogs." }, { wert: 26, text: "You worked out 16 + 10. Start over: each of the 10 dogs needs 4 boots." }],
    sonst: "Every dog needs 4 boots. Now there are 10 dogs.", hilfen: ["1 dog needs 4 boots.", "10 dogs need 10 times as many: 4 · 10.", "4 · 10 = 40."] }]);
beimZeigen["hunde-1"] = einmal(filmBuehne($("hunde-1"), szeneFilm("textaufgaben-1", FILMTEXT)));
const helm = w => angaben($("n1"), [{ bild: "helm", t: "Bike helmet", w }, { bild: "schloss", t: "Lock", w: "€15" }], ["total", "€52"]);
helm("?");
auswahl($("a-name"), { frage: "Which sentence says exactly what x stands for?", antworten: [
  ["Let x be the helmet.", false, "You can’t calculate with a helmet. x has to be a number. Which number about the helmet don’t you know?"],
  ["Let x be the price of the lock in euros.", false, "The lock costs €15. The story says so. Use x for the number you don’t know."],
  ["Let x be the price of the helmet in euros.", true, "This sentence says what is measured (the price of the helmet) and in which unit (euros). Now the equation x + 15 = 52 fits."],
  ["Let x be the price of both things in euros.", false, "Together they cost €52. The story says so. Use x for the number you don’t know."]],
  dann: () => bewegung($("n1"), 1800, t => { helm("€x"); const e = [...$("n1").querySelectorAll("text")].find(q => q.textContent === "€x"); nameFliegt(e, t, 200, [360, 200]); }, 64) });
const muetze = (p, b, unter) => { const w5 = 5 * b / (p === "€12" ? 12 : 20); return { deko: "muetze", zeilen: [{ n: "usual", t: [["x", p, b]] }, { n: "Sale", t: [["x", unter, b - w5 - 5], ["w", "€5", w5]] }] }; };
const muetzeText = p => { $("muetze-text").innerHTML = `A hat usually costs <strong>€${p}</strong>. On sale it costs €5 less than usual.`; };
muetzeText("12"); streifen($("m1"), muetze("€12", 300, "?"));
nacheinander($("a-weniger"), [
  { frage: "What is the sale price of the hat?", einheit: "€", wert: 7, ok: "Usually €12, on sale 12 − 5 = €7.", nach: () => { muetzeText("20"); still($("m1"), muetze("€20", 420, "?")); },
    fehler: [{ wert: 17, text: "€17 would be €5 more than usual. On sale, the hat is cheaper." }, { wert: 5, text: "€5 is how much cheaper it is. That is not the new price yet." }], sonst: "Start with the usual price. The sale price is less.", hilfen: ["It usually costs €12.", "€5 less means 12 − 5.", "12 − 5 = 7."] },
  { frage: "Now the hat usually costs €20. What is the sale price?", einheit: "€", wert: 15, ok: "Usually €20, on sale 20 − 5 = €15.", nach: () => { muetzeText(X); still($("m1"), muetze("x", 420, "?")); },
    fehler: [{ wert: 25, text: "€25 would be €5 more than usual. On sale, the hat is cheaper." }, { wert: 7, text: "That was the sale price when it cost €12. Now it usually costs €20." }], sonst: "Do it the same way as before, just with €20.", hilfen: ["Now it usually costs €20.", "20 − 5 = 15."] },
  { frage: "Now the hat usually costs €x. How many euros does it cost on sale?", nach: () => still($("m1"), muetze("x", 420, "x − 5")),
    ok: "12 − 5, 20 − 5, x − 5: you always start with the usual price. The story says the 5 first, but in the calculation it comes last. So never just copy word for word.",
    antworten: [["5 − x", "That is the order the words have in the story. Test it with 12 instead of x: 5 − 12 is less than 0. The hat is not that cheap."], ["x − 5", null], ["x + 5", "That would be €5 more than usual. On sale, the hat is cheaper."]] }]);
{
  const L = 246, D = (L - 10) / 3, KARTEN = ["4 − x", "x + 4", "x ÷ 3", "2x", "x − 4", "x + 2"], reihe = [
    ["Ali has 4 more points than Lena.", "x + 4", { n: "Ali", t: [["x", "x", L], ["z", "4", 62]], rechts: "x + 4" }, { "x − 4": "That would be 4 points fewer. Ali has more than Lena.", "x + 2": "Count how many more points it is.", "4 − x": "Here you would subtract Lena’s points from 4. But Ali has more than Lena." }],
    ["Eva has 4 fewer points than Lena.", "x − 4", { n: "Eva", t: [["x", "", L - 67], ["w", "4", 62]], rechts: "x − 4" }, { "4 − x": "Start with Lena’s points, because Eva is compared with her. If Lena had 10 points, Eva would have 10 − 4.", "x + 4": "That would be 4 points more. Eva has fewer than Lena." }],
    ["Tom has twice as many points as Lena.", "2x", { n: "Tom", t: [["x", "x", L], ["x", "x", L]] }, { "x + 2": "That is only 2 points more. If Lena has 10 points, then Tom has 20, not 12.", "x ÷ 3": "Tom has more points than Lena, not fewer." }],
    ["Kim has one third as many points as Lena.", "x ÷ 3", { n: "Kim", t: [["x", "", D], ["l", "", D], ["l", "", D]], rechts: "x ÷ 3" }, { "x − 4": "One third means: split into 3 equal parts and take one of them.", "2x": "That would be twice as many. Kim has fewer than Lena." }]];
  const da = [{ n: "Lena", t: [["x", "x", L]] }], svg = $("p1"), ziel = $("a-karten"); let i = 0;
  const naechste = () => i < 4 ? [{ n: reihe[i][2].n, t: OFFEN }] : [];
  streifen(svg, { zeilen: [...da, ...naechste()] });
  ziel.innerHTML = `<div class="aufgabe"><p></p><div class="karten"></div><div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.lastChild, satz = box.firstChild, stell = () => { satz.innerHTML = `Sentence ${i + 1} of 4: ${reihe[i][0]} How many points does ${reihe[i][2].n} have?`; }; stell();
  KARTEN.forEach(k => { const b = document.createElement("button"); b.type = "button"; b.textContent = k; box.querySelector(".karten").append(b);
    b.onclick = () => {
      if (box.classList.contains("geloest")) return; const [s, gut, z, falsch] = reihe[i];
      if (k !== gut) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${falsch[k] || "Say Lena had 12 points. What would you calculate then? Find the card that does the same with x."}</p>`; return inSicht(aus); }
      da.push(z); i++; streifenSpiel(svg, { zeilen: [...da, ...naechste()], neu: da.length - 1 }); aus.className = "antwort ok";
      const was = ["More means plus.", "Fewer means minus, and you start with Lena’s points.", "Twice as many means times 2.", "One third means divided by 3."][i - 1];
      aus.innerHTML = `<p><strong>Correct.</strong> “${s}” That is ${gut} points. ${was}</p>`;
      if (i < 4) { stell(); inSicht(aus); return; } box.classList.add("geloest"); satz.textContent = "You have translated all four sentences."; geloest(ziel, aus); inSicht(aus);
    }; });
}
function satzBild(t) {
  const svg = $("g1"), add = leer(svg, t === undefined ? 190 : 270), T = [["4 notebooks", 114, "4x"], ["and", 265, "+"], ["1 pen", 375, "2"], ["cost", 496, "="], ["€14", 630, "14"]];
  for (let k = 0; k < 4; k++) add(ding("heft", 66 + k * 32, 46, .9)); add(ding("stift", 375, 46)); 
  T.forEach(([w, x], i) => { const b = [220, 76, 114, 100, 96][i]; add(el("rect", { x: x - b / 2, y: 96, width: b, height: 62, rx: 8, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 3 })); add(gross([x, 129], w, "", "middle", 34)); });
  if (t !== undefined) T.forEach(([w, x, m], i) => { const e = gross([x, 226], m, farbe(m), "middle", 46); e.style.fontWeight = 700; add(e); nameFliegt(e, t, 200 + i * 500, [x, 129]); });
  svg.setAttribute("aria-label", "4 notebooks and 1 pen cost 14 euros." + (t !== undefined ? " Below it is the equation: 4x + 2 = 14." : ""));
}
satzBild();
auswahl($("a-gleich"), { frage: "“4 notebooks and 1 pen cost €14.” Which word turns into the = in the equation?", antworten: [
  ["and", false, "“and” adds up the prices. It turns into the plus sign."],
  ["cost", true, "The left side says what you buy. The right side says what it costs. Both are the same amount: 4x + 2 = 14. Words like “is,” “are,” “has” and “gives” often turn into =, too."],
  ["notebooks", false, "“4 notebooks” turns into 4x, because each notebook costs x euros."]],
  dann: () => bewegung($("g1"), 3300, satzBild, 93) });
const MB = 165, sticker = (a, b, o = {}) => ({ zeilen: [{ n: "Mia", t: [["x", a, MB]] }, { n: "Ben", t: b }], summe: ["total", "24 stickers"], ...o }), BB = s => [["x", s, MB], ["x", s, MB]];
streifen($("z1"), { zeilen: [{ n: "Mia", t: [["x", "x", MB]] }, { n: "Ben", t: OFFEN }], summe: ["total", "24 stickers"] });
nacheinander($("a-zwei"), [
  { frage: "How do you write the number of Ben’s stickers with x?", ok: "Twice as many as Mia: 2 times x, or 2x for short.", nach: () => streifenSpiel($("z1"), sticker("x", BB("x"), { neu: 1 })),
    antworten: [["x + 2", "That means Ben has 2 more stickers than Mia. But the story says “twice as many.”"], ["2x", null], ["x ÷ 2", "That means Ben has half as many. Then Mia would have more than he does."]] },
  { frage: "Which equation fits the story?", ok: "Mia’s x stickers and Ben’s 2x stickers make 24 together. “Together” means plus.", nach: () => streifenSpiel($("z1"), sticker("x", BB("x"), { gl: "x + 2x = 24", glNeu: true })),
    antworten: [["2x = 24", "Here you count only Ben’s stickers. But 24 is the number for both of them."], ["x + 2x = 24", null], ["2x − x = 24", "That would be the difference between Ben and Mia. But 24 is both of them together."]] }]);
const MIABEN = (a, r, o) => ({ zeilen: [{ n: "Mia", t: [["x", a, MB]] }, { n: "Ben", t: BB(a) }, { n: "both", t: [["x", a, MB], ...BB(a)] }].slice(0, r), summe: ["total", "24 stickers"], ...o });
streifen($("z2"), MIABEN("x", 2));
nacheinander($("a-ben"), [
  { frage: "How many x’s are x + 2x altogether?", einheit: "x", wert: 3, auch: 16, ok: "One x from Mia and two x’s from Ben make three x’s. In short: x + 2x = 3x.", nach: () => streifenSpiel($("z2"), MIABEN("x", 3, { neu: 2, gl: "3x = 24", glNeu: true })),
    fehler: [{ wert: 2, text: "2 x’s belong to Ben. Mia has an x, too." }, { wert: 24, text: "24 is the number of stickers altogether. The question is how many x boxes you see in the picture." }, { wert: 8, text: "8 is already the value of x. First just count the x boxes in the picture." }], sonst: "Count the x boxes in the picture, Mia’s and Ben’s.", hilfen: ["x means one box. 2x means two boxes.", "1 box and 2 boxes make 3 boxes."] },
  { frage: "How many stickers does Ben have?", einheit: "stickers", wert: 16, nach: () => still($("z2"), MIABEN("8", 2, { gl: "8 + 16 = 24" })),
    ok: "From 3x = 24 you get x = 8. That is Mia’s number. Ben has twice as many: 2 · 8 = 16. Check in the story: 8 + 16 = 24.",
    fehler: [{ wert: 8, text: "x = 8 is right. But x is Mia’s number. The question asks how many Ben has." }, { wert: 12, text: "You cut 24 in half. Then both would have the same number. But Ben has twice as many as Mia." }, { wert: 48, text: "You doubled 24. But 24 is already both of them together." }],
    sonst: "Three equal boxes make 24 together. How much is one box?", hilfen: ["3x = 24. Divide both sides by 3: x = 8. That is how many Mia has.", "Ben has twice as many as Mia.", "2 · 8 = 16."] }]);
const TJ = 210, alter = (a, j, o = {}) => ({ zeilen: [{ n: "Tim", t: [["x", a, TJ]] }, { n: "Jana", t: j }], summe: ["total", "30 years"], ...o }), JJ = s => [["x", s, TJ], ["z", "6", TJ / 2]];
streifen($("z3"), alter("x", OFFEN));
nacheinander($("a-alter"), [
  { frage: "How do you write Jana’s age?", ok: "6 years older than Tim: x + 6.", nach: () => streifenSpiel($("z3"), alter("x", JJ("x"), { neu: 1 })),
    antworten: [["6x", "6x means 6 times as old. But Jana is 6 years older."], ["x − 6", "Then Jana would be younger than Tim."], ["x + 6", null]] },
  { frage: "Which equation fits the story?", ok: "Tim is x years old, Jana is x + 6. Together that is 30 years.", nach: () => streifenSpiel($("z3"), alter("x", JJ("x"), { gl: "x + x + 6 = 30", glNeu: true })),
    antworten: [["x + 6 = 30", "Here only Jana is counted. But 30 years is both ages together."], ["x + x + 6 = 30", null], ["x + x = 30", "Here both would be the same age. But Jana is 6 years older."]] },
  { frage: "How old is Tim?", einheit: "years", wert: 12, ok: "x + x is 2x. So 2x + 6 = 30 gives 2x = 24, which means x = 12. Tim is 12 years old.", nach: () => still($("z3"), alter("12", JJ("12"), { gl: "x = 12" })),
    fehler: [{ wert: 18, text: "18 is Jana’s age. First the question asks for Tim." }, { wert: 15, text: "You cut 30 in half. Then both would be the same age. First take away the 6 years that Jana is older." }, { wert: 24, text: "2x = 24 is right. You still have to divide." }, { wert: 9, text: "You cut it in half first and then subtracted 6. Take the 6 away first and divide after that." }], sonst: "x + x is 2x. Solve 2x + 6 = 30.", hilfen: ["x + x is 2x: 2x + 6 = 30.", "Subtract 6 from both sides: 2x = 24.", "Divide both sides by 2: x = 12."] },
  { frage: "How old is Jana?", einheit: "years", wert: 18, ok: "Jana is 6 years older than Tim: 12 + 6 = 18. Together, 12 + 18 = 30.", nach: () => still($("z3"), alter("12", JJ("12"), { gl: "12 + 18 = 30" })),
    fehler: [{ wert: 6, text: "6 years is how much older she is. So how old is she?" }, { wert: 12, text: "12 is Tim’s age. Jana is older." }], sonst: "Jana is 6 years older than Tim.", hilfen: ["Tim is 12 years old.", "12 + 6 = 18."] }]);
streifen($("h1"), alter("x", JJ("x")));
$("heft").innerHTML = heftSchritte([
  [`<b>Define x.</b> Two ages are missing. The story compares Jana with Tim. So let x be Tim’s age.`, "Let x be Tim’s age in years."],
  [`<b>Translate the story.</b> “6 years older” means plus 6. “The sum of their ages is 30” means: add both ages, and you get 30.`, "Tim: x<br>Jana: x + 6<br>x + x + 6 = 30"],
  [`<b>Solve the equation.</b> x + x is 2x. The note after the line <b class="um" style="margin:0">|</b> says what you do next to both sides of the equation: first subtract 6, then divide by 2.`, `2x + 6 = 30${um("− 6")}<br>2x = 24${um("÷ 2")}<br>x = 12`],
  [`<b>Check in the story.</b> Tim is 12, Jana is 12 + 6 = 18. Read each sentence again: Is Jana 6 years older? Is the sum of their ages 30?`, "18 − 12 = 6 ✓<br>12 + 18 = 30 ✓"],
  [`<b>Answer sentence.</b> Read the question again. It asks for both of them.`, "Tim is 12 years old, and Jana is 18 years old."]]);
const preise = (s, b, titel) => angaben($("q1"), [{ bild: "spiel", t: "Game", w: s }, { bild: "buch", t: "Book", w: b }], ["total", "€27"], { titel });
preise("€12", "€15", "their answer");
nacheinander($("a-probe"), [
  { frage: "Does their answer fit the story?", ok: "In the story, the book is cheaper. In their answer, it costs more. They wrote x + 3 instead of x − 3 for the book. If you put 12 into their equation, you don’t notice it: 12 + 12 + 3 really is 27. That’s why you check in the story.", nach: () => fertigBild($("q1"), () => preise("?", "", "right answer")),
    antworten: [["Yes, because 12 + 15 = 27.", "The second sentence fits. Read the first sentence, too: which of the two is cheaper?"], ["No, because together they don’t cost €27.", "Check it: 12 + 15 = 27. That sentence fits."], ["No, because the book has to be cheaper than the game.", null]] },
  { frage: "What does the game really cost?", einheit: "€", wert: 15, tol: .04, ok: "x is the price of the game in euros, and the book costs x − 3. So x + x − 3 = 27 gives 2x = 30, which means x = 15. Check in the story: the book costs 15 − 3 = €12, and together that is 15 + 12 = €27.", nach: () => fertigBild($("q1"), () => preise("€15", "€12", "right answer")),
    fehler: [{ wert: 12, text: "€12 is the price of the book. The question asks for the game." }, { wert: 13.5, text: "You cut 27 in half. Then both would cost the same." }, { wert: 30, text: "2x = 30 is right. You still have to divide." }, { wert: 24, text: "You worked out 27 − 3. But the price of the book is also included in the €27." }],
    sonst: "Let x be the price of the game. Then what does the book cost?", hilfen: ["Let x be the price of the game in euros. The book costs €3 less, so x − 3.", "Together: x + x − 3 = 27. That is 2x − 3 = 27.", "Add 3 to both sides: 2x = 30.", "Divide both sides by 2: x = 15."] }]);
const F = 150, fahrt = (l, c, o = {}) => ({ zeilen: [{ n: "Lea", t: [["x", l, F]] }, { n: "Dan", t: c }], summe: ["total", "40 km"], ...o }), CC = s => [["x", s, F], ["x", s, F], ["x", s, F]];
streifen($("w1"), { zeilen: [{ n: "Lea", t: OFFEN }, { n: "Dan", t: [["x", "x", 3 * F + 10]] }], summe: ["total", "40 km"] });
nacheinander($("a-wege"), [
  { frage: "In Option B, x is Dan’s distance. Then how do you write Lea’s distance?", ok: "Dan biked three times as far as Lea. So Lea biked one third of Dan’s distance: x ÷ 3.", nach: () => { $("lea-b").textContent = "x ÷ 3"; still($("w1"), fahrt("x ÷ 3", [["x", "x", 3 * F + 10]])); },
    antworten: [["3x", "Then Lea would have biked farther than Dan. But Lea didn’t go as far."], ["x ÷ 3", null], ["x − 3", "That would mean Lea biked just 3 km less. The story says “three times as far.”"]] },
  { frage: "Use A or B, whichever is easier for you. How far did Lea bike?", einheit: "km", wert: 10, tol: .04, ok: "Option A: x + 3x = 40, so 4x = 40 and x = 10. That is Lea’s distance. With B you get x = 30. That is Dan’s distance, and Lea biked 30 ÷ 3 = 10 km. x is different, but the answer stays the same.", nach: () => { streifenSpiel($("w1"), fahrt("10", CC("10"), { neu: 1, gl: "10 + 30 = 40", glNeu: true })); $("wahl-merke").hidden = false; },
    fehler: [{ wert: 30, text: "30 km is how far Dan biked. The question asks for Lea’s distance." }, { wert: 13.33, tol: .05, text: "You divided 40 by 3. But Lea’s distance is also included in the 40 km. So there are 4 equal parts." }, { wert: 20, text: "You cut 40 in half. Then both would have biked the same distance." }, { wert: 120, text: "You multiplied 40 by 3. But 40 km is already both of them together." }],
    sonst: "Use Option A: Lea x, Dan 3x. Together that is 40 km.", hilfen: ["Option A is easier: Lea x, Dan 3x, together x + 3x = 40.", "x + 3x is 4x. So 4x = 40.", "Divide both sides by 4: x = 10. In A, x is Lea’s distance."] }]);
const G = 148, drei = (e, b, c, o = {}) => ({ zeilen: [{ n: "Emil", t: e }, { n: "Bea", t: b }, { n: "Cal", t: c }], summe: ["total", "38 years"], ...o }), voll = s => [[["x", s, G], ["z", "2", G * 2 / 9]], [["x", s, G]], [["x", s, G], ["x", s, G]]];
streifen($("w2"), drei([["o", "", 200]], [["o", "", 200]], OFFEN));
nacheinander($("a-drei"), [
  { frage: "Who does the story compare the other two with?", ok: "Emil and Cal are both compared with Bea. So let x be Bea’s age in years.", nach: () => still($("w2"), drei([["o", "", 200]], [["x", "x", G]], OFFEN)),
    antworten: [["with Emil", "Emil is the one being compared: “2 years older than …” Which name comes after that?"], ["with Bea", null], ["with Cal", "Cal is the one being compared: “twice as old as …” Which name comes after that?"]] },
  { frage: "x is Bea’s age in years. Which equation fits?", ok: "Emil is x + 2 years old, Bea is x and Cal is 2x. Together that is 38 years.", nach: () => still($("w2"), drei(...voll("x"), { gl: "x + 2 + x + 2x = 38" })),
    antworten: [["x + 2 + 2x = 38", "Count them: Bea is missing here. 38 years is all three together."], ["x + 2 + x + 2x = 38", null], ["x + 2 + x + x + 2 = 38", "Cal is twice as old as Bea, not 2 years older."]] },
  { frage: "How old is Cal?", einheit: "years", wert: 18, ok: "x + x + 2x is 4x. So 4x + 2 = 38 gives 4x = 36, which means x = 9. That is Bea. Cal is 2 · 9 = 18 years old. Check in the story: Emil 11, Bea 9, Cal 18, together 38.", nach: () => still($("w2"), drei(...voll("9"), { gl: "11 + 9 + 18 = 38" })),
    fehler: [{ wert: 9, text: "x = 9 is right. But that is Bea’s age. The question asks for Cal." }, { wert: 11, text: "11 is Emil’s age. The question asks for Cal." }, { wert: 36, text: "4x = 36 is right. Those are four equal parts. Find x first, then Cal’s age." }, { wert: 20, text: "You added the 2 on both sides. The left side has + 2, so take 2 away." }, { wert: 10, text: "You added the 2 instead of subtracting it, and you stopped at Bea." }, { wert: 19, text: "You didn’t take the 2 away before you divided." }],
    sonst: "First combine all the x’s. Find x, then Cal’s age.", hilfen: ["x + x + 2x is 4x. So 4x + 2 = 38.", "Subtract 2 from both sides: 4x = 36.", "Divide both sides by 4: x = 9. That is how old Bea is.", "Cal is twice as old: 2 · 9 = 18."] }]);
const zug = (weg, w) => angaben($("k1"), [{ bild: "karte", t: "5 tickets, each", w }, { bild: "sitz", t: "all the seats", w: "€10" }], ["total", "€135"], { extra: { bild: "uhr", t: "Length of the trip", w: "3 hours", weg } });
zug(0, "?");
nacheinander($("a-zuviel"), [
  { frage: "You want the price of one ticket. Which fact don’t you need?", ok: "How long the trip takes doesn’t change anything in this calculation. Not every number in a story belongs in the equation.", nach: () => bewegung($("k1"), 900, t => zug(Math.max(.001, weich(t, 200, 600)), "€x"), 68),
    antworten: [["3 hours", null], ["5 tickets", "The family pays for 5 tickets. Without this number you don’t know how many tickets to split the money between."], ["€10 for the seats", "The €10 is included in the €135. You have to subtract it, so you need it."], ["€135 in total", "Without the total price you can’t figure out anything."]] },
  { frage: "x is the price of one ticket in euros. What is x?", einheit: "€", wert: 25, tol: .04, ok: "5x + 10 = 135. Subtract 10 from both sides: 5x = 125. Divide both sides by 5: x = 25. Check in the story: 5 · €25 is €125, and with the seats it is €135. One ticket costs €25.", nach: () => fertigBild($("k1"), () => zug(1, "€25")),
    fehler: [{ wert: 27, text: "You divided 135 by 5. But the seats are also included in the €135." }, { wert: 125, text: "€125 is what all 5 tickets cost together." }, { wert: 29, text: "You added the €10. It is already included in the €135." }, { wert: 17, text: "You subtracted €10 for every ticket. The €10 is for all of them together." }],
    sonst: "5 tickets and the seats cost €135 together. Write that with x.", hilfen: ["5 tickets cost 5x. Plus €10: 5x + 10 = 135.", "Subtract 10 from both sides: 5x = 125.", "125 ÷ 5 = 25."] }]);
const markt = (s, b) => angaben($("k2"), [{ bild: "saft", stueck: 3, t: "3 bottles of juice", w: s }, { bild: "brot", t: "1 loaf of bread", w: b }], ["total", "€10"]);
markt("", "");
nacheinander($("a-fehlt"), [
  { frage: "You can’t solve the problem like this. Which fact is missing?", ok: "You don’t know how much of the €10 is for the bread. So you can’t figure out the juice. In the store, the tag on the bread says €4.", nach: () => fertigBild($("k2"), () => markt("€x each", "€4")),
    antworten: [["how many bottles of juice he buys", "The story says that: 3 bottles."], ["how much the bread costs", null], ["how much everything costs together", "The story says that: €10."]] },
  { frage: "The bread costs €4. How much is one bottle of juice?", einheit: "€", wert: 2, tol: .04, ok: "x is the price of one bottle in euros. So 3x + 4 = 10 gives 3x = 6, which means x = 2. One bottle of juice costs €2. Check in the story: 3 · €2 plus €4 is €10.", nach: () => fertigBild($("k2"), () => markt("€2 each", "€4")),
    fehler: [{ wert: 6, text: "€6 is what all 3 bottles cost together." }, { wert: 3.33, tol: .05, text: "You divided 10 by 3. But the bread is also included in the €10." }, { wert: 4.67, tol: .05, text: "You added the €4. It is already included in the €10." }], sonst: "3 bottles and the bread cost €10 together.", hilfen: ["x is the price of one bottle: 3x + 4 = 10.", "Subtract 4 from both sides: 3x = 6.", "6 ÷ 3 = 2."] }]);
function beet(svg, a, b, k, l, u, lauf = 0) {
  const m = Math.min(400 / b, 200 / a), w = b * m, h = a * m, x = 360 - w / 2, y = 66, add = leer(svg, y + h + 122); add(el("rect", { x, y, width: w, height: h, fill: "#a87b4c", opacity: .45 }));
  for (let i = 0; i < 5; i++) add(el("path", { d: `M${x + w * (i + .5) / 5} ${y + h / 2 + 12}q-12 -4 -14 -18q14 2 14 18q0 -14 14 -18q-2 14 -14 18z`, fill: "#3f8f4f" }));
  add(el("rect", { x, y, width: w, height: h, fill: "none", stroke: "#6b4014", "stroke-width": 8 }));
  if (lauf) { const ges = 2 * (w + h); add(el("path", { d: `M${x} ${y}h${w}v${h}h${-w}z`, fill: "none", stroke: LILA, "stroke-width": 10, "stroke-dasharray": `${ges * lauf} ${ges}` })); }
  const f = t => /[x?]/.test(t) ? "t-z" : "t-gross";
  for (const q of [y - 34, y + h + 36]) add(gross([360, q], l, f(l))); add(gross([x - 18, y + h / 2], k, f(k), "end")); add(gross([x + w + 18, y + h / 2], k, f(k), "start"));
  add(gross([360, y + h + 92], `Fence all around: ${u} m`, "", "middle", 34));
  svg.setAttribute("aria-label", `Rectangular garden bed. Each short side: ${k || "unknown"}. Each long side: ${l}. The fence all around is ${u} m long.`.replaceAll("?", "unknown"));
}
beet($("r1"), 5, 8, "x", "3 m longer", 26);
nacheinander($("a-zaun"), [
  { frage: "Which equation fits the fence?", ok: "The fence runs along four sides: short, long, short, long.", nach: () => bewegung($("r1"), 2600, t => beet($("r1"), 5, 8, "x", "x + 3", 26, Math.max(.001, weich(t, 200, 2300))), 93),
    antworten: [["x + x + 3 = 26", "Those are only two sides, one short and one long. But the fence goes all the way around."], ["x · (x + 3) = 26", "Long times short is the area. The fence goes around the outside, so you add up side lengths."], ["x + x + 3 + x + x + 3 = 26", null]] },
  { frage: "How long is one long side?", einheit: "m", wert: 8, tol: .04, ok: "Four x’s and two 3s: 4x + 6 = 26. Then 4x = 20 and x = 5. That is the short side. The long side is 5 + 3 = 8 m. Check in the story: 5 + 8 + 5 + 8 = 26.", nach: () => fertigBild($("r1"), () => beet($("r1"), 5, 8, "5 m", "8 m", 26)),
    fehler: [{ wert: 5, text: "x = 5 is right. That is the short side. The question asks for the long one." }, { wert: 14.5, text: "You used only two sides. The fence runs along four sides." }, { wert: 11.5, text: "You used only two sides. The fence runs along four sides." }, { wert: 5.75, text: "You counted only one long side. There are two, so + 3 two times." }, { wert: 8.75, text: "You subtracted the 3 only once. But there are two long sides." }, { wert: 6.5, text: "You divided 26 by 4. Then all sides would be the same length." }, { wert: 20, text: "4x = 20 is right. Find x first, then the long side." }],
    sonst: "Combine like terms: How many x’s are there? And what is 3 + 3?", hilfen: ["There are four x’s, and 3 + 3 = 6. So 4x + 6 = 26.", "Subtract 6 from both sides: 4x = 20. Divide both sides by 4: x = 5.", "x is the short side. The long side is 3 m longer: 5 + 3 = 8."] }]);
function bad(e, klammer = 0, eins = false) {
  const add = leer($("s1"), klammer || eins ? 420 : 340); ["Lena", "Tom", "Aylin", "Max"].forEach((n, i) => { const x = 95 + i * 176; if (klammer || (eins && !i)) add(el("rect", { x: x - 78, y: 8, width: 156, height: 246, rx: 14, fill: LILA, "fill-opacity": .1, stroke: LILA, "stroke-width": 3, "stroke-dasharray": "8 7", opacity: eins || !i ? 1 : weich(klammer, 200 + i * 350, 400) })); add(kopf(n, x, 48, 1.5)); add(ding("karte", x - 38, 128)); add(gross([x + 6, 130], e, farbe(e), "start", 36)); add(ding("eis", x - 38, 202)); add(gross([x + 6, 206], "€3", "t-gross", "start", 36)); });
  add(linie([20, 270], [700, 270], { stroke: "var(--text)", "stroke-width": 3 })); add(gross([24, 306], "all four together", "", "start", 34)); add(gross([696, 306], "€40", "t-gross", "end", 40));
  if (eins) add(bunt([360, 378], "one person: x + 3"));
  if (klammer) { const g = add(bunt([360, 378], "4 · (x + 3) = 40")); nameFliegt(g, klammer, 1700, [360, 130]); }
  $("s1").setAttribute("aria-label", `Four friends. Each one pays admission, ${e === "?" ? "unknown" : e}, and 3 euros for an ice cream. All four together: 40 euros.`);
}
bad("?");
nacheinander($("a-bad"), [
  { frage: "How many euros does one person pay in all?", ok: "One person pays €x admission and €3 for the ice cream, x + 3 altogether.", nach: () => fertigBild($("s1"), () => bad("€x", 0, true)),
    antworten: [["3x", "That would be 3 times the admission. But the €3 for ice cream is added to the admission."], ["x + 3", null], ["4x", "That is the admission for all four. The question is about one person, with ice cream."]] },
  { frage: "All four together pay €40. Which equation fits?", ok: "Each one pays x + 3. Multiply that by 4. The parentheses show that the ice cream is paid for 4 times, too.", nach: () => bewegung($("s1"), 2700, t => bad("€x", t + .001), 50),
    antworten: [["4x + 3 = 40", "Here only one ice cream is paid for. But each of them buys one."], ["x + 3 = 40", "That is what one person pays alone. But €40 is what all four pay together."], ["4 · (x + 3) = 40", null]] },
  { frage: "How much is admission for one person, without ice cream?", einheit: "€", wert: 7, tol: .04, ok: "Divide both sides by 4: x + 3 = 10. That is what each one pays. Subtract 3 from both sides: x = 7. Check in the story: each pays 7 + 3 = €10, and all four pay €40.", nach: () => fertigBild($("s1"), () => bad("€7")),
    fehler: [{ wert: 10, text: "€10 is what each one pays in all. That still includes the ice cream." }, { wert: 9.25, text: "You subtracted only one ice cream. But there are four." }, { wert: 28, text: "€28 is the admission for all four." }, { wert: 37, text: "You subtracted only €3. But all four of them paid." }, { wert: 13, text: "You added the €3. It is already included in the €10 that each one pays." }],
    sonst: "How much does each one pay in all? Part of that is for the ice cream.", hilfen: ["There is a 4 in front of the parentheses. Divide both sides by 4: x + 3 = 10.", "The + 3 on the left is in the way. Subtract 3 from both sides.", "10 − 3 = 7."] }]);
function baelle(g1, g2, unten) {
  const add = leer($("t1"), unten ? 410 : 330); [[3, 10, "3 for each kid", g1], [4, 2, "4 for each kid", g2]].forEach(([n, rest, t, g], i) => {
    const y = 14 + i * 160; add(el("rect", { x: 8, y, width: 704, height: 146, rx: 10, fill: "var(--papier)", stroke: "var(--linie)", "stroke-width": 3 })); add(gross([26, y + 28], t, "", "start", 32)); add(gross([694, y + 28], `${rest} left over`, "", "end", 32));
    ["Nora", "Paul"].forEach((k, q) => { const x = 50 + q * 170; add(kopf(k, x, y + 96, 1.05)); for (let b = 0; b < n; b++) add(ding("ball", x + 42 + (b % 2) * 26, y + 82 + Math.floor(b / 2) * 26)); }); add(gross([366, y + 92], "…", "", "middle", 40));
    for (let b = 0; b < rest; b++) add(ding("ball", 690 - (b % 5) * 26 - 10, y + 82 + Math.floor(b / 5) * 26)); if (g) add(bunt([476, y + 98], g, 38)); });
  if (unten) add(bunt([360, 374], unten, 42));
  $("t1").setAttribute("aria-label", `Two pictures. At the top, each kid gets 3 balls, and 10 are left over. At the bottom, each kid gets 4 balls, and 2 are left over. You can’t see how many kids there are.${unten ? " Equation: " + unten : ""}`);
}
baelle();
nacheinander($("a-ball"), [
  { frage: "Each kid gets 3 balls, and 10 are left over. How do you write the number of all the balls?", ok: "x kids with 3 balls each, plus the 10 left over: 3x + 10. The second time, each kid gets 4 balls and 2 are left over: 4x + 2. It is the same set of balls both times. So 3x + 10 = 4x + 2.", nach: () => fertigBild($("t1"), () => baelle("3x + 10", "4x + 2", "3x + 10 = 4x + 2")),
    antworten: [["3x − 10", "The 10 balls left over belong to the coach, too. You add them."], ["3x + 10", null], ["3 + x + 10", "Each kid gets 3 balls. With x kids, that is 3 times x."], ["13x", "Then each kid would get 13 balls. But nobody gets the 10 left over."]] },
  { frage: "Solve 3x + 10 = 4x + 2. How many kids are there?", einheit: "kids", wert: 8, auch: 34, tol: .04, ok: "Subtract 3x from both sides: 10 = x + 2. Subtract 2 from both sides: 8 = x. There are 8 kids.",
    fehler: [{ wert: 12, text: "10 = x + 2 gives you 10 − 2. You added the 2." }, { wert: 1.14, tol: .02, text: "You added 3x and 4x. They are on different sides. Subtract 3x from both sides." }, { wert: 1.71, tol: .02, text: "You added 3x and 4x. They are on different sides. Subtract 3x from both sides." }], sonst: "x is on the left and on the right. Subtract 3x from both sides.", hilfen: ["The right side has more x’s. Subtract 3x from both sides: 10 = x + 2.", "Subtract 2 from both sides.", "10 − 2 = 8."] },
  { frage: "How many balls does the coach have?", einheit: "balls", wert: 34, tol: .04, ok: "8 kids with 3 balls each and 10 left over: 3 · 8 + 10 = 34. Check with the second part: 4 · 8 + 2 = 34. Both fit.", nach: () => fertigBild($("t1"), () => baelle("24 + 10", "32 + 2", "34 = 34")),
    fehler: [{ wert: 8, text: "8 is the number of kids. The question asks for the balls." }, { wert: 24, text: "24 balls were handed out. Then add the ones left over." }, { wert: 32, text: "32 balls were handed out. Then add the ones left over." }, { wert: 68, text: "You added both rounds together. But they are the same balls." }], sonst: "Put 8 in for x in 3x + 10.", hilfen: ["Put 8 in for x: 3 · 8 + 10.", "24 + 10 = 34."] }]);
function rueckBild(a, g) { const add = leer($("c1"), 260); add(bunt([360, 44], g || "3x + 6 = 21", 48));
  const w = 645 * 5 / 21, z = 645 * 6 / 21; for (let i = 0; i < 3; i++) { add(el("rect", { x: 30 + i * (w + 5), y: 88, width: w, height: 62, rx: 7, fill: LILA, "fill-opacity": .2, stroke: LILA, "stroke-width": 3 })); add(gross([30 + i * (w + 5) + w / 2, 121], a, "t-z", "middle", 38)); }
  add(el("rect", { x: 30 + 3 * (w + 5), y: 88, width: z, height: 62, rx: 7, fill: BLAU, "fill-opacity": .2, stroke: BLAU, "stroke-width": 3 })); add(gross([30 + 3 * (w + 5) + z / 2, 121], "6", "t-gross", "middle", 38));
  add(el("rect", { x: 30, y: 168, width: 660, height: 62, rx: 7, fill: BLAU, "fill-opacity": .2, stroke: BLAU, "stroke-width": 3 })); add(gross([360, 201], "21", "t-gross", "middle", 38));
  $("c1").setAttribute("aria-label", `Equation: ${g || "3x + 6 = 21"}. Three equal strips ${a} and one strip of 6 are together as long as one strip of 21.`); }
rueckBild("x");
auswahl($("a-rueck"), { frage: "Which story fits 3x + 6 = 21?", antworten: [
  ["An ice cream costs €3, a pizza costs €6. There is also a cake. Together that costs €21.", false, "Here only the cake is unknown, and there is just one: 3 + 6 + x = 21."],
  ["Three friends: each one buys an ice cream and their own pizza for €6. Together that costs €21.", false, "Here three pizzas are paid for. But the equation has the 6 only once. It would be 3 · (x + 6) = 21."],
  ["3 identical ice creams and one pizza for €6 cost €21 together.", true, "3 ice creams at €x each is 3x. Then add one pizza for €6. From 3x = 15 you get x = 5: one ice cream costs €5. It must be a big one."]],
  dann: () => fertigBild($("c1"), () => rueckBild("5", "3 · 5 + 6 = 21")) });
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), mischen = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const NAMEN = ["Nora", "Paul", "Aylin", "Jonas", "Sara", "Max"], paar = () => mischen(NAMEN).slice(0, 2), MAL = { 2: "twice", 3: "three times", 4: "four times" };
const S7 = (o, spiel) => spiel ? streifenSpiel($("s7"), o) : still($("s7"), o), A7 = (z, s, o) => fertigBild($("s7"), () => angaben($("s7"), z, s, o));
const ARTEN = {
  mal(g) {
    const [A, B] = paar(), was = wuerfel(["shells", "marbles", "photos"]), tun = { shells: "collected shells", marbles: "are playing marbles", photos: "took photos" }[was], k = zf(2, 4), x = zf(4, 12), s = x * (k + 1), w = 480 / k - 5, gl = `x + ${k}x = ${s}`, bild = v => ({ zeilen: [{ n: A, t: [["x", v, w]] }, { n: B, t: Array.from({ length: k }, () => ["x", v, w]) }], summe: ["total", `${s} ${was}`] });
    return { ok: x !== k && !(k === 2 && x === 8) && !(k === 3 && x === 10), text: `${A} and ${B} ${tun}. ${B} has ${MAL[k]} as many ${was} as ${A}. Together they have ${s} ${was}.`, start: () => A7([{ bild: A, t: A, w: g ? "x" : "" }, { bild: B, t: `${B}, ${MAL[k]} as many`, w: "?" }], ["total", `${s} ${was}`]), liste: [
      ...(g ? [{ frage: `x is the number of ${A}’s ${was}. Which equation fits?`, ok: `${A} has x, ${B} has ${k}x. Together: ${gl}.`, nach: () => S7({ ...bild("x"), neu: 1, gl, glNeu: true }, true), antworten: mischen([[gl, null], [`x + ${k} = ${s}`, `“${MAL[k]} as many” means times ${k}. This one only says plus ${k}.`], [`${k}x = ${s}`, `That is only ${B}’s number. But ${s} is both of them together.`]]) }] : []),
      { frage: `How many ${was} does ${B} have?`, einheit: was, wert: k * x, ok: `${gl}, so ${k + 1}x = ${s} and x = ${x}. That is how many ${A} has. ${B} has ${k} · ${x} = ${k * x}. Check in the story: ${x} + ${k * x} = ${s}.`, nach: () => S7({ ...bild(String(x)), gl: `${x} + ${k * x} = ${s}` }),
        fehler: [{ wert: x, text: `x = ${x} is right. But that is how many ${A} has. The question asks for ${B}.` }, { wert: s / k, tol: .06, text: `You divided ${s} by ${k}. But ${A} has a share, too. There are ${k + 1} equal parts.` }, { wert: s * k, text: `${s} is already both of them together.` }, { wert: s / 2, text: "You cut it in half. Then both would have the same number." }, { wert: s - k, text: `“${MAL[k]} as many” means times ${k}, not plus or minus ${k}.` }],
        sonst: `First write down: x is ${A}’s number. Then what does ${B} have?`, hilfen: [...(g ? [] : [`x is ${A}’s number. Then ${B} has ${k}x. Together: ${gl}.`]), `x + ${k}x is ${k + 1}x. So ${k + 1}x = ${s} and x = ${x}.`, `x is ${A}’s number. ${B} has ${k} · ${x} = ${k * x}.`] }] };
  },
  mehr(g) {
    const [A, B] = paar(), d = zf(2, 9), x = zf(7, 16), s = 2 * x + d, gl = `x + x + ${d} = ${s}`, vonB = Math.random() < .5, bild = v => ({ zeilen: [{ n: A, t: [["x", v, 480 * x / (x + d)]] }, { n: B, t: [["x", v, 480 * x / (x + d)], ["z", String(d), 480 * d / (x + d)]] }], summe: ["total", `${s} years`] }), wer = vonB ? B : A, wert = vonB ? x + d : x;
    return { ok: d !== 6 && x !== 12 && d !== x, text: `${B} is ${d} years older than ${A}. The sum of their ages is ${s}.`, start: () => A7([{ bild: A, t: A, w: g ? "x" : vonB ? "" : "?" }, { bild: B, t: `${B}, ${d} years older`, w: vonB ? "?" : "" }], ["total", `${s} years`]), liste: [
      ...(g ? [{ frage: `x is ${A}’s age in years. Which equation fits?`, ok: `${A} is x years old, ${B} is x + ${d}. Together: ${gl}.`, nach: () => S7({ ...bild("x"), neu: 1, gl, glNeu: true }, true), antworten: mischen([[gl, null], [`x + ${d} = ${s}`, `That is only ${B}’s age. ${s} years is both ages together.`], [`x + ${d}x = ${s}`, `${d}x means ${d} times as old. But ${B} is ${d} years older.`]]) }] : []),
      { frage: `How old is ${wer}?`, einheit: "years", wert, ok: `Let x be ${A}’s age: 2x + ${d} = ${s}, so 2x = ${s - d} and x = ${x}. ${A} is ${x}, ${B} is ${x} + ${d} = ${x + d}. Check in the story: ${x} + ${x + d} = ${s}.`, nach: () => S7({ ...bild(String(x)), gl: `${x} + ${x + d} = ${s}` }),
        fehler: [{ wert: vonB ? x : x + d, text: vonB ? `That is ${A}’s age. The question asks for ${B}.` : `That is ${B}’s age. The question asks for ${A}.` }, { wert: s / 2, text: "You cut it in half. Then both would be the same age." }, { wert: s - d, text: `2x = ${s - d} is right. You still have to divide.` }, { wert: s / 2 - d, text: `First take away the ${d} years, and only then divide.` }, { wert: s / 2 + d, text: `The ${d} years are already included in the ${s}. Take them away first and then divide.` }],
        sonst: `Let x be ${A}’s age. Then how old is ${B}?`, hilfen: [...(g ? [] : [`x is ${A}’s age. ${B} is x + ${d}. Together: ${gl}.`]), `x + x is 2x: 2x + ${d} = ${s}. Subtract ${d} from both sides: 2x = ${s - d}.`, `x = ${x}. That is how old ${A} is.${vonB ? ` ${B} is ${x} + ${d} = ${x + d}.` : ""}`] }] };
  },
  rueck() {
    const [A, B] = paar(), a = zf(8, 15), d = zf(3, 11), s = 2 * a + d;
    return { ok: a !== d && a !== 12, rueck: true, text: `This time you already know one age. ${A} is ${a} years old. ${B} is older than ${A}. The sum of their ages is ${s}.`, start: () => A7([{ bild: A, t: A, w: `${a} years` }, { bild: B, t: `${B}, older by`, w: "? years" }], ["total", `${s} years`]), liste: [{ frage: `How many years older than ${A} is ${B}?`, einheit: "years", wert: d, ok: `${B} is ${s} − ${a} = ${a + d} years old. The difference is ${a + d} − ${a} = ${d}. As an equation with x for the difference: ${a} + ${a} + x = ${s}.`, nach: () => S7({ zeilen: [{ n: A, t: [["z", String(a), 480 * a / (a + d)]] }, { n: B, t: [["z", String(a), 480 * a / (a + d)], ["x", String(d), 480 * d / (a + d)]] }], summe: ["total", `${s} years`], gl: `${a} + ${a} + ${d} = ${s}` }),
      fehler: [{ wert: a + d, text: `That is ${B}’s age. The question is how many years older ${B} is than ${A}.` }, { wert: s + a, text: `${s} years is already both ages together.` }, { wert: 2 * a, text: `That is twice ${A}’s age. How much more do you need to get to ${s}?` }], sonst: `First figure out how old ${B} is.`, hilfen: [`${B}’s age is what is left of ${s}: ${s} − ${a} = ${a + d}.`, `Difference: ${a + d} − ${a}.`, `${a + d} − ${a} = ${d}.`] }] };
  },
  weniger() {
    const [p, P, pn, q, Q, qn] = wuerfel([["hose", "the pants", "Pants", "shirt", "the T-shirt", "T-shirt"], ["rucksack", "the backpack", "Backpack", "muetze", "the hat", "Hat"]]), d = zf(6, 15), x = zf(24, 45), s = 2 * x - d, gl = `x + x − ${d} = ${s}`, vonP = Math.random() < .5, wert = vonP ? x : x - d, ein = { hose: "a pair of pants", rucksack: "a backpack" }[p], einQ = { shirt: "a T-shirt", muetze: "a hat" }[q], von = { hose: "of the pants", rucksack: "of the backpack" }[p], als = { hose: "the pants", rucksack: "the backpack" }[p], gross1 = Q[0].toUpperCase() + Q.slice(1), wer = `${NAMEN[zf(0, 5)]}`;
    return { ok: true, text: `${wer} buys ${ein} and ${einQ}. ${gross1} costs €${d} less than ${als}. Together they cost €${s}.`, start: () => A7([{ bild: p, t: pn, w: vonP ? "?" : "" }, { bild: q, t: `${qn}, €${d} less`, w: vonP ? "" : "?" }], ["total", `€${s}`]), liste: [{ frage: `What is the price of ${vonP ? P : Q}?`, einheit: "€", wert, ok: `Let x be the price ${von} in euros: ${gl}. Then 2x = ${s + d} and x = ${x}. ${pn}: €${x}, ${qn}: ${x} − ${d} = €${x - d}. Check in the story: ${x} + ${x - d} = ${s}.`, nach: () => S7({ zeilen: [{ n: "", bild: p, t: [["x", `€${x}`, 440]] }, { n: "", bild: q, t: [["x", `€${x - d}`, 440 * (x - d) / x - 5], ["w", `€${d}`, 440 * d / x]] }], summe: ["total", `€${s}`], gl: `${x} + ${x - d} = ${s}` }),
      fehler: [{ wert: vonP ? x - d : x, text: `That is the price of ${vonP ? Q : P}. The question asks for the price of ${vonP ? P : Q}. Check the story: which one is cheaper?` }, { wert: s / 2, text: "You cut it in half. Then both would cost the same." }, { wert: s + d, text: `2x = ${s + d} is right. You still have to divide.` }, { wert: s - d, text: `You subtracted ${d} from ${s}. But the €${s} includes both prices.` }, { wert: s / 2 - d, text: `You cut it in half first and then subtracted ${d}. Then the sum doesn’t work anymore.` }, { wert: s / 2 + d, text: `You cut it in half first and then added ${d}. Then the sum doesn’t work anymore.` }],
      sonst: `Read again: what is the price compared with? Let x be that price.`, hilfen: [`Let x be the price ${von} in euros. ${gross1} costs x − ${d}.`, `Together: ${gl}. So 2x − ${d} = ${s}.`, `Add ${d} to both sides: 2x = ${s + d}. So x = ${x}.`, ...(vonP ? [] : [`${qn}: ${x} − ${d} = ${x - d}.`])] }] };
  },
  umfang() {
    const d = zf(2, 6), x = zf(2, 9), U = 4 * x + 2 * d, lang = Math.random() < .6, wert = lang ? x + d : x;
    return { ok: x !== 5 && x !== d, text: `A garden bed is a rectangle. The long side is ${d} m longer than the short side. The fence goes all the way around and is ${U} m long.`, start: () => fertigBild($("s7"), () => beet($("s7"), x, x + d, lang ? "" : "?", `${lang ? "?, " : ""}${d} m longer`, U)), liste: [{ frage: `How long is one ${lang ? "long" : "short"} side?`, einheit: "m", wert, ok: `Let x be the short side: x + x + ${d} + x + x + ${d} = ${U}, so 4x + ${2 * d} = ${U}. Then 4x = ${4 * x} and x = ${x}. Short side ${x} m, long side ${x + d} m. Check in the story: ${x} + ${x + d} + ${x} + ${x + d} = ${U}.`, nach: () => fertigBild($("s7"), () => beet($("s7"), x, x + d, `${x} m`, `${x + d} m`, U)),
      fehler: [{ wert: lang ? x : x + d, text: `That is the ${lang ? "short" : "long"} side. The question asks for the ${lang ? "long" : "short"} one.` }, { wert: (U - d) / 2 + (lang ? d : 0), text: "You used only two sides. The fence runs along four sides." }, { wert: (U - d) / 4 + (lang ? d : 0), text: `There are two long sides. So it is ${d} m two times.` }, { wert: U / 4, text: "You divided by 4. Then all sides would be the same length." }, { wert: 4 * x, text: "That is four short sides together. You still have to divide." }],
      sonst: "Let x be the short side. Write down all four sides.", hilfen: [`x is the short side in m. The long side is x + ${d}. There are two of each.`, `Four x’s and two times ${d}: 4x + ${2 * d} = ${U}.`, `4x = ${4 * x}, so x = ${x}. That is the short side.`, ...(lang ? [`Long side: ${x} + ${d} = ${x + d}.`] : [])] }] };
  },
  kaufen() {
    const n = zf(3, 6), p = zf(2, 5), x = zf(2, 4), s = n * x + p, zu = zf(17, 20), z = v => [{ bild: "brezel", t: `${n} cheese pretzels, each`, w: v }, { bild: "saft", t: "1 bottle of juice", w: `€${p}` }], uhr = weg => ({ extra: { bild: "uhr", t: "closes at", w: `${zu - 12} p.m.`, weg } });
    return { ok: x !== p && n !== x && n !== p, text: `A bakery closes at ${zu - 12} p.m. There, ${NAMEN[zf(0, 5)]} buys ${n} identical cheese pretzels and a bottle of juice for €${p}. Together that costs €${s}.`, start: () => A7(z("?"), ["total", `€${s}`], uhr(0)), liste: [{ frage: "How much is one cheese pretzel?", einheit: "€", wert: x, ok: `Let x be the price of one pretzel in euros: ${n}x + ${p} = ${s}, so ${n}x = ${n * x} and x = ${x}. You don’t need the time. Check in the story: ${n} · €${x} plus €${p} is €${s}.`, nach: () => A7(z(`€${x}`), ["total", `€${s}`], uhr(1)),
      fehler: [{ wert: n * x, text: `That is what all ${n} pretzels cost together.` }, { wert: s / n, tol: .06, text: `You divided ${s} by ${n}. But that includes the juice, too.` }, { wert: (s + p) / n, tol: .06, text: `The juice is already included in the €${s}. Subtract it.` }, { wert: s - p - n, text: `${n}x means ${n} times x. Divide, don’t subtract.` }],
      sonst: "There is one number in the story that you don’t need. Which one?", hilfen: [`You don’t need the time. x is the price of one pretzel in euros.`, `${n} pretzels and the juice: ${n}x + ${p} = ${s}.`, `Subtract ${p} from both sides: ${n}x = ${n * x}.`, `${n * x} ÷ ${n} = ${x}.`] }] };
  },
  klammer() {
    const n = zf(3, 6), p = zf(2, 5), x = zf(6, 14), s = n * (x + p), leute = NAMEN.slice(0, n), z = v => [{ bild: "karte", t: `${n} admissions, each`, w: v }, { bild: "eis", t: `${n} ice creams, each`, w: `€${p}` }];
    return { ok: !(n === 4 && p === 3) && x !== 7, text: `${n} friends go to the zoo. Each one pays admission plus €${p} for an ice cream. All together they pay €${s}.`, start: () => A7(z("?"), [`all ${n} together`, `€${s}`]), liste: [{ frage: "How much is admission for one person?", einheit: "€", wert: x, ok: `Let x be the admission in euros: ${n} · (x + ${p}) = ${s}. Divide both sides by ${n}: x + ${p} = ${x + p}. So x = ${x}. Check in the story: each pays ${x} + ${p} = €${x + p}, and all ${n} together pay €${s}.`, nach: () => A7(z(`€${x}`), [`all ${n} together`, `€${s}`]),
      fehler: [{ wert: x + p, text: "That is what each one pays in all. That still includes the ice cream." }, { wert: (s - p) / n, tol: .06, text: `You subtracted only one ice cream. But there are ${n}.` }, { wert: n * x, text: `That is the admission for all ${n}.` }, { wert: s - p, text: `All ${n} of them paid, not just one.` }, { wert: x + 2 * p, text: `The ice cream is already part of what each one pays. Subtract the €${p}.` }],
      sonst: "How much does each one pay in all? Part of that is for the ice cream.", hilfen: [`Each one pays x + ${p}, and that happens ${n} times: ${n} · (x + ${p}) = ${s}.`, `Divide both sides by ${n}: x + ${p} = ${x + p}.`, `${x + p} − ${p} = ${x}.`] }] };
  }
};
const PLAN = ["mal", "mehr"], UEBEN = sortenZiel({ weniger: "Less than", umfang: "Rectangle", mal: "Times as many", kaufen: "Shopping" }), MOEGLICH = ["mal", "mehr", "rueck", "umfang", "weniger", "kaufen", "klammer"];
let zaehler = 0, fig = null;
function ueben() {
  const art = PLAN[zaehler] || UEBEN.naechste() || wuerfel(MOEGLICH.filter(a => a !== fig?.art)), gefuehrt = zaehler < 2, g = gefuehrt; zaehler++; $("ueb-neu").classList.remove("haupt");
  let a; do a = ARTEN[art](g); while (!a.ok); fig = { ...a, art, nr: 0 };
  a.start(); $("s7").closest(".rahmen").classList.remove("klebt"); $("ueb-gegeben").textContent = `${a.text} ${a.liste.at(-1).frage}`;
  nacheinander($("a-ueben"), a.liste, { offen: true, weiter: i => { fig.nr = i; }, dann: hilfe => {
    UEBEN.erledigt(art, { gefuehrt });
  } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.liste[Math.min(fig.nr, fig.liste.length - 1)].wert;
const werk = (id, s, l) => angaben($(id), [{ bild: "saege", t: "Saw", w: s }, { bild: "lack", t: "Paint, €5 less", w: l }], ["total", "€35"]);
werk("e1", "", ""); werk("e2", "€x", "?");
erwisch([["x is the price of the saw in euros.", "This line is right. The paint is compared with the saw, so x is a good choice."], ["The paint costs 5 − x.", null], ["Together: x + 5 − x = 35", "This line doesn’t fit the story, true. But there is a mistake in an earlier line."], ["x − x cancels out. So 5 = 35. I’m looking for the missing €30.", "5 = 35 can’t be right, true. But there is a mistake in an earlier line."]],
  { richtig: { 2: "The paint costs x − 5.", 3: "Together: x + x − 5 = 35", 4: "" }, tipp: "Pick a price for x, for example €10. Then what does the paint cost?", ok: "“€5 less than a saw” means x − 5. The professor copied the words in the order he read them." });
aufgabe($("a-erwisch"), { frage: "How much is the can of paint?", einheit: "€", wert: 15, tol: .04, dann: () => fertigBild($("e2"), () => werk("e2", "€20", "€15")),
  ok: "x is the price of the saw in euros. x + x − 5 = 35, so 2x = 40 and x = 20. The paint costs 20 − 5 = €15. Check in the story: 20 + 15 = 35.",
  fehler: [{ wert: 20, text: "€20 is the price of the saw. The question asks for the paint." }, { wert: 17.5, text: "You cut 35 in half. Then both would cost the same." }, { wert: 12.5, text: "You cut it in half first and then subtracted 5. Check: the saw would cost €17.50, and together that is only €30." }, { wert: 30, text: "You worked out 35 − 5. But the saw is also included in the €35." }, { wert: 40, text: "2x = 40 is right. You still have to divide, and then find the paint." }],
  sonst: "Let x be the price of the saw. Then the paint costs x − 5.", hilfen: ["x is the price of the saw in euros. The paint costs x − 5.", "Together: x + x − 5 = 35. So 2x − 5 = 35.", "Add 5 to both sides: 2x = 40. So x = 20, that is the saw.", "The paint costs 20 − 5 = 15."] });
let neue = 0;
const tor = () => { const svg = $("sz"), add = leer(svg, 470, true);
  if (neue === 2) { wetter(add, 470, 190); for (let i = 0; i < 4; i++) dackel(add, 172 + i * 137, 256, 1.45, BAENDER[i], 4); for (let i = 0; i < 3; i++) dackel(add, 226 + i * 158, 408, 1.75, BAENDER[4 + i], 4); add(el("ellipse", { cx: 84, cy: 414, rx: 78, ry: 17, fill: "#7fb4d6" })); steher(add, 84, 416, 1.6, ["steht", { gesicht: "verlegen" }]);
    return svg.setAttribute("aria-label", "All seven dachshunds are wearing a boot on every paw: the four from the beginning in the back, the three new ones in front. The professor is standing in a puddle in his shoes."); }
  wetter(add, 470, 250); tafelText(add, 440, 14, 526, ["4 times as many boots as dogs", "dogs + boots = 15"], 30); steher(add, 82, 384, 1.55, ["steht", { gesicht: neue ? "stolz" : "verlegen" }]);
  if (neue) for (let i = 0; i < 3; i++) dackel(add, 172 + i * 112, 384, 1.25, BAENDER[4 + i]);
  else { add(el("rect", { x: 178, y: 210, width: 300, height: 176, fill: "#b9824a", stroke: "#5b3a10", "stroke-width": 4 })); for (const q of [238, 298, 358, 418]) add(linie([q, 213], [q, 383], { stroke: "#5b3a10", "stroke-width": 3 })); add(el("circle", { cx: 328, cy: 300, r: 42, fill: "#fff8e6" })); add(gross([328, 302], "?", "t-z", "middle", 56)); }
  add(el("path", { d: "M530 262H694L682 386H542Z", fill: "#d9b27a", stroke: "#5b3a10", "stroke-width": 4, "stroke-linejoin": "round" })); add(el("circle", { cx: 612, cy: 326, r: 38, fill: "#fff8e6" })); add(gross([612, 328], "?", "t-z", "middle", 52)); for (const [q, w] of [[556, -20], [586, 6], [616, -12], [646, 10], [672, -4], [570, 14], [602, -8], [632, 12], [660, -16]]) add(el("g", { transform: `translate(${q} 264) rotate(${w}) scale(2.4)` })).innerHTML = stiefelBild(0);
  add(gross([328, 424], neue ? "3 new dogs" : "new dogs", "", "middle", 34)); add(gross([612, 424], "boots", "", "middle", 34));
  svg.setAttribute("aria-label", "A sign: 4 times as many boots as dogs. Dogs plus boots equals 15. " + (neue ? "Three new dachshunds are standing in the rain, still without boots." : "The new dogs are behind a gate. Their number is unknown.") + " Next to it is a box of boots. Their number is unknown."); };
tor();
function fertigeHunde() { neue = 2; $("ende-titel").textContent = "You did it. All the dogs have dry paws."; $("ende-rest").hidden = false; $("sz").closest(".rahmen").classList.add("klebt"); tor(); $("blase-ende").textContent = "“They all have boots. Only nobody thought of my feet.”"; $("blase-ende").hidden = !profAn; }
nacheinander($("a-ende"), [
  { frage: "How many new dogs are there?", wert: 3, ok: "x is the number of new dogs. Then there are 4x boots. Together: x + 4x = 15. So 5x = 15 and x = 3.", nach: () => { neue = 1; tor(); },
    fehler: [{ wert: 12, text: "12 is the number of boots. The question asks for the dogs first." }, { wert: 3.75, text: "You worked out 15 ÷ 4. But the dogs are included in the 15, too: x + 4x." }, { wert: 60, text: "You worked out 15 · 4. But 15 is dogs and boots together." }, { wert: 11, text: "You worked out 15 − 4. “4 times as many” means times 4: x dogs go with 4x boots." }, { wert: 5, text: "x + 4x is 5x, that’s right. You still have to divide: 5x = 15." }, { wert: 7.5, text: "You cut 15 in half. Then there would be as many dogs as boots." }],
    sonst: "Start with this sentence: x is the number of new dogs. Then how many boots are there?", hilfen: ["x is the number of new dogs. Each dog gets 4 boots, so there are 4x boots.", "Dogs and boots together: x + 4x = 15.", "x + 4x is 5x. So 5x = 15.", "Divide both sides by 5: x = 3."] },
  { frage: "How many boots are in the box?", wert: 12, ok: "4 · 3 = 12. Check in the story: 12 boots is 4 times as many as 3 dogs, and 3 + 12 = 15.", nach: fertigeHunde,
    fehler: [{ wert: 3, text: "3 is the number of dogs. Now the question asks for the boots." }, { wert: 15, text: "15 is dogs and boots together. Subtract the dogs." }, { wert: 7, text: "You worked out 3 + 4. But “4 times as many” means times 4." }], sonst: "There are 4 times as many boots as dogs. There are 3 dogs.", hilfen: ["There are 3 new dogs.", "4 times as many boots: 4 · 3 = 12."] }]);
$("prof-aus").addEventListener("click", () => setTimeout(() => { hunde(); tor(); if (neue === 2) $("blase-ende").hidden = !profAn; }));
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−·÷=]) (?=[\dxy?(])/g, "\u00a0$1\u00a0").replace(/(\d|x) (?=€|✓|cm|km|m\b)/g, "$1\u00a0").replace(/(\d)-(?=mal\b)/g, "$1\u2011"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
nachAntwort("a-hunde", { gesicht: "verlegen", satz: "“40 boots? I was thinking of one.”" });
nachHilfe("a-alter", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“I got 5 equals 35. The cash register wouldn’t believe it.”" });
starten();
