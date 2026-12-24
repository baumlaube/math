"use strict";
/* Lektion Vom Text zur Gleichung. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: x lila, bekannte Zahlen blau. Zwei Bildarten: Angaben (was im Text steht) und Streifen (wie die Größen zusammenhängen). */
const LILA = "var(--z)", BLAU = "var(--gross)", ORA = "var(--klein)", GRUEN = "var(--gut)";
const gross = (p, t, kl = "", anker = "middle", px = 36) => { const e = schrift(p, t, kl, anker); e.style.fontSize = px + "px"; return e; };
const leer = (svg, h, hell) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); svg.classList.toggle("hell", !!hell); return e => (svg.append(e), e); };
const um = t => `<span class="um">| ${t}</span>`, X = '<b class="x">x</b>';
const verlauf = (ms, f, alt = () => false) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
/* Neues Endbild: Eine laufende Bewegung hört auf, der Wiederholknopf verschwindet, das Bild bleibt oben sichtbar. */
function fertigBild(svg, f) { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.querySelector(".ecke")?.remove(); r.classList.add("klebt"); f(); }

/* ---------- Mehrere Fragen nacheinander ----------
   Jede Frage bekommt ein eigenes Feld (id-1, id-2, …). Fertige schrumpfen auf eine Zeile. auch: Endergebnis, das man schon früher eintippen darf, es springt zur Frage danach. */
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .06 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .06));
function nacheinander(ziel, liste, { offen = false, dann, weiter } = {}) {
  ziel.replaceChildren(); const n = liste.length; let hilfe = false;
  const fertigBis = (d, i, bis) => {
    for (let k = i; k <= bis; k++) { liste[k].nach?.(); const p = document.createElement("p"); p.className = "war"; p.innerHTML = `<strong>${k > i ? "" : "Richtig. "}</strong>${liste[k].ok}`; if (k === i) d.replaceChildren(p); else d.append(p); }
    if (bis === n - 1) { weiter?.(n); fertigMit(ziel.closest(".seite")); return dann?.(hilfe); }
    stell(bis + 1); ziel.lastChild.querySelector("input, .auswahl button").focus({ preventScroll: true }); inSicht(ziel.lastChild);
  };
  const stell = i => {
    weiter?.(i); const s = liste[i], d = document.createElement("div"), letzte = i === n - 1, frage = (n > 1 ? `Schritt ${i + 1} von ${n}: ` : "") + s.frage; d.id = `${ziel.id}-${i + 1}`; ziel.append(d);
    if (s.antworten) { // Auswahl: [Text, Rückmeldung], bei der richtigen steht null, ihre Rückmeldung ist ok
      d.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const box = d.firstChild, aus = box.querySelector(".antwort");
      s.antworten.forEach(([t, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => {
        if (box.classList.contains("geloest")) return;
        if (rueck) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${rueck}</p>`; return inSicht(aus); }
        if (!letzte) return fertigBis(d, i, i);
        aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Richtig.</strong> ${s.ok}</p>`; box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (!offen) geloest(ziel, aus); s.nach?.(); dann?.(hilfe); inSicht(aus);
      }; box.querySelector(".auswahl").append(b); });
      return;
    }
    const spaeter = liste.slice(i + 1).findIndex(q => q.wert !== undefined && q.wert === s.auch);
    aufgabe(d, { tol: .004, einheit: "", ...s, frage, auch: spaeter < 0 ? s.wert : s.auch, fehler: sauber(s.fehler, s.wert), offen: !letzte || offen,
      dann: (v, stufe) => {
        const w = lies(d.querySelector("input").value), sprung = spaeter >= 0 && w === s.auch && w !== s.wert; hilfe ||= stufe >= s.hilfen.length;
        if (letzte) { s.nach?.(); return dann?.(hilfe); }
        fertigBis(d, i, sprung ? i + 1 + spaeter : i);
      } });
    if (!s.einheit) d.querySelector("input").setAttribute("aria-label", "Deine Antwort");
  };
  stell(0);
}

/* ---------- Dinge und Köpfe, je etwa 48 groß, Mitte bei 0|0 ---------- */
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
/* Jede Person sieht überall gleich aus. lang: lange Haare */
const PERSON = { Mia: [1, 1], Ben: [0, 0], Tim: [2, 0], Jana: [2, 1], Lea: [4, 1], Can: [3, 0], Bea: [0, 1], Emil: [1, 0], Cem: [4, 0], Lena: [3, 1], Ali: [0, 0], Eva: [2, 1], Tom: [1, 0], Kim: [3, 1], Nora: [1, 1], Paul: [2, 0], Aylin: [0, 1], Jonas: [4, 0], Sara: [3, 1], Max: [0, 0] };
function kopf(name, x, y, s = 1) {
  const [f, lang] = PERSON[name] || [name.length % 5, 0], g = el("g", { transform: `translate(${x} ${y}) scale(${s})` });
  g.innerHTML = `${lang ? `<path d="M-21 18Q-26 -22 0 -23Q26 -22 21 18Z" fill="${HAARE[f]}"/>` : ""}<circle cy="1" r="18" fill="${HAUT[f]}"/><path d="M-19 -1Q-19 -22 0 -22Q19 -22 19 -1Q10 -11 -3 -11Q-12 -10 -19 -1Z" fill="${HAARE[f]}"/><circle cx="-6" cy="3" r="2.2" fill="#24221f"/><circle cx="6" cy="3" r="2.2" fill="#24221f"/><path d="M-6 10q6 5 12 0" fill="none" stroke="#24221f" stroke-width="2" stroke-linecap="round"/>`; return g;
}
const bildVon = (n, x, y, s) => DING[n] ? ding(n, x, y, s) : kopf(n, x, y, s);

/* ---------- Gleichung in Farbe: Glieder mit x lila, Zahlen blau ---------- */
const farbe = t => /x/.test(t) ? "t-z" : /\d/.test(t) ? "t-gross" : /\?/.test(t) ? "t-z" : "";
function bunt(p, t, px = 44, anker = "middle") { const e = gross(p, "", "", anker, px); e.style.fontWeight = 700; t.split(/(x : \d+|\s+|(?=[()])|(?<=[()]))/).forEach(s => { if (s) e.append(el("tspan", { class: farbe(s) }, s.replace(/ /g, "\u00a0"))); }); return e; }

/* ---------- Angaben: was im Text steht ----------
   zeilen: { bild, stueck, t, w, kl, weg }, summe: [Text, Wert]. weg: 0 bis 1 durchgestrichen. titel: Zeile darüber. extra: Angabe, die nicht in die Summe gehört, in eigenem Kasten */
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
  svg.setAttribute("aria-label", (titel ? titel + ": " : "") + [...zeilen, ...(extra ? [extra] : [])].map(z => `${z.stueck ? z.stueck + "-mal " : ""}${z.t}${z.w ? ": " + z.w : ""}${z.weg ? " (durchgestrichen)" : ""}`).concat(summe ? [summe.join(": ")] : []).join(". ").replaceAll("?", "gesucht") + ".");
}

/* ---------- Streifen: gleiche Farbe, gleiche Größe ----------
   zeilen: { n: Name, t: [[Art, Text, Breite], …], rechts }. Art: x = lila, z = bekannte Zahl, w = weggenommen (gestrichelt), l = leer (gestrichelt), o = Länge noch offen (rechts ohne Rand).
   neu: diese Zeile rutscht aus der ersten heraus. Bekannte Größen sind maßstäblich. summe: [Text, Wert]. gl: Gleichung darunter. */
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
  svg.setAttribute("aria-label", zeilen.map(z => `${z.n}: ${z.t.map(([a, s]) => a === "w" ? `ein Stück weggenommen (${s})` : s || (a === "o" ? "Länge offen" : "leerer Streifen")).join(", ")}${z.rechts ? ", also " + z.rechts : ""}`).join(". ").replaceAll("?", "gesucht") + (summe ? `. ${summe.join(": ")}` : "") + (gl ? `. Gleichung: ${gl}` : "") + ".");
  return start + (glNeu ? 1000 : 300);
}
const OFFEN = [["o", "?", 200]];
const DUMMY = el("svg"); // nur zum Ausmessen, wie lange die Bewegung dauert
const streifenSpiel = (svg, o) => { const ms = streifen(DUMMY, o); bewegung(svg, ms, t => streifen(svg, o, t), 93); };
const still = (svg, o) => fertigBild(svg, () => streifen(svg, o));

/* ---------- Die Bank am Hang ----------
   1 cm = 1,5 Einheiten. Links beginnt der Hang höher, rechts liegt der Boden 40 cm tiefer. Die Latte liegt oben, im selben Maßstab. */
const HANG = x => 372 + .2 * (x - 260), BL = 260, BR = 560, CM = 1.5, PG = 1.5;
const mischP = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
function hang(svg, { latte = 0, schnitt = 0, beine = [30, 110], flug = 0, brett = 1, prof, masse = false, tiefer = false, apfel, blaetter = 0, frage, haufen = true }) {
  const add = leer(svg, 490, true), holz = "#c08a4a", rand = "#6b4014";
  add(el("rect", { width: 720, height: 490, fill: "#cdeafc" })); add(el("circle", { cx: 672, cy: 48, r: 28, fill: "#ffd23f" }));
  add(el("path", { d: `M0 ${HANG(0)}L720 ${HANG(720)}V490H0Z`, fill: "#8cc36c" }));
  if (tiefer) { const a = { stroke: "#24221f", "stroke-width": 3 }; add(linie([BL - 20, HANG(BL)], [626, HANG(BL)], { ...a, "stroke-dasharray": "9 8" })); add(linie([612, HANG(BL)], [612, HANG(BR)], { stroke: "#b84a00", "stroke-width": 5 })); add(linie([BR, HANG(BR)], [626, HANG(BR)], a)); add(gross([628, (HANG(BL) + HANG(BR)) / 2], "40", "t-klein", "start", 32)); add(gross([628, (HANG(BL) + HANG(BR)) / 2 + 34], "cm", "t-klein", "start", 28)); }
  const [l, r] = beine, oben = [HANG(BL) - l * CM, HANG(BR) - r * CM], hinten = prof && !prof.sitzt;
  const figur = () => { // sitzt: Hüfte bei x|y, Füße nach links. sonst steht er und schaut nach rechts
    const { x, y, w = 0, bein = 78, gang = null, spiegel = 1, sitzt, g: miene = sitzt && w ? (w > 0 ? "verlegen" : "erschrocken") : apfel && apfel[2] === undefined ? "erschrocken" : "freundlich" } = prof, g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) rotate(${w}) scale(${PG * spiegel} ${PG})${sitzt ? " translate(0 36)" : ""}` }); g.innerHTML = profBild(["steht", { gesicht: miene, ...(sitzt ? { bein1: [bein, bein - 26, bein - 26, 1.15], bein2: [bein + 7, bein - 12, bein - 12, 1.15], ...(w < 0 ? { arm: [80, 130], arm2: [-60, -120] } : w > 0 ? { arm: [60, 40], arm2: [-70, -40] } : apfel?.[2] === 180 ? { arm: [107, 107], hand: "faust" } : { arm: [50, 86] }) } : gang === null ? {} : { schritt: gang }) }]); add(g);
  };
  if (hinten) figur();
  if (latte) {
    const A = 50, y = 56, ganz = 140 * CM, l0 = A + l * CM, spalt = 44 * schnitt, stueck = (a, b, u, zu) => { const p = mischP(a, zu[0], u), q = mischP(b, zu[1], u); add(linie(p, q, { stroke: rand, "stroke-width": 21, "stroke-linecap": "butt" })); add(linie(p, q, { stroke: holz, "stroke-width": 16, "stroke-linecap": "butt" })); };
    if (!schnitt) stueck([A, y], [A + ganz, y], 0, [[0, 0], [0, 0]]);
    else { stueck([A, y], [l0, y], flug, [[BL, oben[0]], [BL, HANG(BL)]]); stueck([l0 + spalt, y], [A + ganz + spalt, y], flug, [[BR, oben[1]], [BR, HANG(BR)]]); }
    if (!flug) { if (!schnitt) add(gross([A + ganz / 2, y + 40], "Latte: 140 cm", "", "middle", 34)); else { add(gross([(A + l0) / 2, y + 40], `${l} cm`, "", "middle", 32)); add(gross([(l0 + A + ganz) / 2 + spalt, y + 40], `${r} cm`, "", "middle", 34)); } }
  } else for (const [x, o] of [[BL, oben[0]], [BR, oben[1]]]) add(el("rect", { x: x - 9, y: o, width: 18, height: HANG(x) - o + 4, fill: holz, stroke: rand, "stroke-width": 3 }));
  if (brett !== null && !(latte && flug < 1)) { const d = [(BR - BL), oben[1] - oben[0]], hoch = -60 * (1 - brett), p = [BL - d[0] * .1, oben[0] - d[1] * .1 - 7 + hoch], q = [BR + d[0] * .1, oben[1] + d[1] * .1 - 7 + hoch]; const s = brett ? 1 : 0; if (s) { add(linie(p, q, { stroke: rand, "stroke-width": 19 })); add(linie(p, q, { stroke: "#dba968", "stroke-width": 13 })); } }
  if (masse) [[BL, oben[0], masse[0], 16, "start"], [BR, oben[1], masse[1], 18, "start"]].forEach(([x, o, t, dx, a]) => add(gross([x + dx, (o + HANG(x)) / 2 + 6], t, /\?/.test(t) ? "t-z" : "", a, 36)));
  if (prof && !hinten) figur();
  if (haufen) { add(el("path", { d: `M44 ${HANG(44) + 6}Q60 306 108 300Q160 304 184 ${HANG(184) + 6}Q110 ${HANG(110) + 14} 44 ${HANG(44) + 6}Z`, fill: "#d98324", stroke: "#8a4a0c", "stroke-width": 2 })); for (const [x, y, f] of [[80, 330, "#c2532d"], [112, 316, "#f2b705"], [140, 338, "#c2532d"], [100, 346, "#f2b705"], [158, 350, "#d6402b"], [66, 350, "#d6402b"]]) add(el("path", { d: `M${x - 9} ${y}q9 -10 18 0q-9 10 -18 0z`, fill: f })); }
  if (blaetter > 0 && blaetter < 1) for (const [dx, v, f] of [[-70, 150, "#c2532d"], [-30, 210, "#f2b705"], [20, 230, "#d6402b"], [70, 170, "#d98324"], [100, 120, "#f2b705"]]) { const x = 110 + dx * blaetter * 1.4, y = 310 - v * 4 * blaetter * (1 - blaetter) * .9; add(el("path", { d: `M${x - 10} ${y}q10 -11 20 0q-10 11 -20 0z`, fill: f })); }
  if (apfel) { const [x, w] = apfel, g = add(el("g", { transform: `translate(${x} ${(apfel[2] ?? HANG(x)) - 13}) rotate(${w})` })); g.innerHTML = '<circle r="13" fill="#d6402b" stroke="#7a1a10" stroke-width="2.5"/><path d="M0 -12q2 -8 7 -10" fill="none" stroke="#3a2a1f" stroke-width="3"/><path d="M3 -15q9 -6 12 1q-8 5 -12 -1z" fill="#2f9c57"/>'; }
  if (frage) { // Beide Beine liegen links bündig nebeneinander: Der Überstand ist der Unterschied
    const A = 24, z = 3.1; [[l, 30, "links"], [r, 78, "rechts"]].forEach(([n, y, t]) => { add(el("rect", { x: A, y: y - 19, width: n * z, height: 38, fill: holz, stroke: rand, "stroke-width": 3 })); add(gross([A + n * z / 2, y + 2], `${n} cm`, "", "middle", 30)); add(gross([A + (n === r ? n * z + 14 : 0) + (n === l ? n * z + 14 : 0), n === r ? y + 2 : -100], t, "", "start", 30)); });
    const a = A + l * z + 4, b = A + r * z, s = { stroke: LILA, "stroke-width": 5 }; add(linie([a, 30], [b, 30], s)); for (const q of [a, b]) add(linie([q, 18], [q, 42], s)); const m = add(el("rect", { x: (a + b) / 2 - 46, y: 10, width: 92, height: 40, fill: "#cdeafc" })); add(gross([(a + b) / 2, 32], frage, "t-z", "middle", 36));
  }
}
const LIEGT = { prof: { sitzt: true, x: 112, y: 322, w: 18, bein: 96 } };
/* ---------- Die Bank am Hang (Film) ----------
   Gezeichnet in Bögen von 390 Punkten Breite. Am Hang ist 1 cm = 0,85 Punkte, die Latte nah 2,4 Punkte, der Vergleich 1,5 Punkte.
   Er rechnet die Hälfte plus 40 und merkt nicht, dass dem linken Bein diese 40 fehlen. Der Unterschied ist nie zu lesen, er ist die erste Aufgabe. */
const bankfilm = (() => {
  const RAND = "#3b2c21", LILA = "#8a1660", D = "#24221f", BLAU = "#1259a8", ROT = "#c22a22";
  const gruppe = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, flaeche = (d, fill, a = {}) => el("path", { d, fill, ...a }), zug = (d, st = RAND, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const kasten = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), schrift2 = (x, y, t, gr = 16, f = D) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
  const striche = (farbe, w, ...d) => gruppe({}, ...d.map(p => zug(p, farbe, w)));
  { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779", br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`; Object.assign(PROFFIGUR.GESICHT, { augenhoch: a(-9.8) + a(3.8) + `<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>` + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7), ratlos: `<ellipse cx="-9.8" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="-11" cy="-114" r="2" fill="#1d1a19"/><ellipse cx="4" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="2.6" cy="-114" r="2" fill="#1d1a19"/>` + s("M-15-122.4l7-1.6M.4-128.4q4.4-3 8 .4", G, 2.6) + s("M-8.4-97.4q3-3 5.6-.6t5.6-1.6", R, 1.9), gruebelt: a(-10.2, -3.8, .4) + a(4.6, -3.8, .4) + s("M-17-122.6l9.4-1.4M.2-128.6q5.4-4.4 10.6-.4", G, 3) + s("M-8-97.4q3.4-2.6 6-.6t6-2.4", R, 2) }); }
function professor({ x, y, gr = 160, haltung = "steht", gesicht, greift, greift2, spiegel = false, dreh = 0, um = [0, 0], mehr = {} }) {
  const m = gr / 160, o = { ...(typeof haltung === "string" ? PROFFIGUR.HALTUNG[haltung] : haltung), ...mehr }; if (gesicht) o.gesicht = gesicht;
  const arm = (ziel, sx) => { const r = dreh * Math.PI / 180, px = (ziel[0] - x) / m * (spiegel ? -1 : 1) - um[0], py = (ziel[1] - y) / m - um[1], qx = px * Math.cos(r) + py * Math.sin(r) + um[0], qy = -px * Math.sin(r) + py * Math.cos(r) + um[1], dx = qx - sx, dy = qy + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; return [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; };
  if (greift) o.arm = arm(greift, -10); if (greift2) o.arm2 = arm(greift2, 12);
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m}) rotate(${dreh} ${um[0]} ${um[1]})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
}
const saege = (x, y, w = 0, m = 1) => gruppe({ transform: `translate(${x} ${y}) rotate(${w}) scale(${m})` }, flaeche("M0-8L-56-2V3L-50 7L-44 3L-38 7L-32 4L-26 8L-20 5L-14 9L-8 6L0 10Z", "#c9d2da", { stroke: "#24221f", "stroke-width": 1.6, "stroke-linejoin": "round" }), flaeche("M-2-11H12Q20-10 20 2Q18 13 8 13H-2Z", "#a86b32", { stroke: "#24221f", "stroke-width": 1.8 }), el("ellipse", { cx: 9, cy: 1, rx: 4.5, ry: 5.5, fill: "#fff" }));
  function denkblase({ x, y, b, h, kopf, op = 1 }, ...t) { const g = gruppe({ opacity: op }); gedankenblase(e => g.append(gruppe({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...t); return g; }
  const mix = (a, b, u) => a + (b - a) * u, blass = (op, ...t) => gruppe({ opacity: op }, ...t);
  function buehne(svg) { svg.setAttribute("viewBox", "0 0 720 552"); const g = gruppe({ transform: `scale(${720 / 390})` }); svg.replaceChildren(g); return e => (g.append(e), e); }
  const HOLZ = "#c08a4a", HR = "#6b4014", OR = "#e8730c", BL = 160, BR = 316, CM = .85, H = x => 194 + .218 * (x - BL), LAUB = ["#c2532d", "#f2b705", "#d6402b", "#d98324"];
  const berg = () => gruppe({}, kasten(0, 0, 390, 300, "#cdeafc"), el("circle", { cx: 366, cy: 22, r: 13, fill: "#ffd23f" }), flaeche(`M0 ${H(0)}L390 ${H(390)}V300H0Z`, "#8cc36c"));
  const blatt = (x, y, f, w = 0, m = 1) => flaeche("M-8 0q8-9 16 0q-8 9-16 0z", LAUB[f % 4], { stroke: "#7a3a0c", "stroke-width": .8, transform: `translate(${x} ${y}) rotate(${w}) scale(${m})` });
  const haufen = () => gruppe({}, flaeche(`M10 ${H(10) + 4}Q18 136 52 130Q88 134 102 ${H(102) + 3}Q56 ${H(56) + 8} 10 ${H(10) + 4}Z`, "#d98324", { stroke: "#8a4a0c", "stroke-width": 1.6 }), ...[[34, 154, 0], [54, 142, 1], [72, 156, 0], [44, 166, 1], [84, 170, 2], [26, 170, 2], [62, 172, 1]].map(([x, y, f], i) => blatt(x, y, f, i * 40)));
  const bein = (x, o, u) => kasten(x - 6, o, 12, u - o, HOLZ, { stroke: HR, "stroke-width": 2 }), brett = (l, r, dy = 0) => { const y0 = H(BL) - l * CM - 4 - dy, y1 = H(BR) - r * CM - 4 - dy, k = .12 * (y1 - y0), a = [BL - 19, y0 - k], b = [BR + 19, y1 + k]; return gruppe({}, linie(a, b, { stroke: HR, "stroke-width": 12 }), linie(a, b, { stroke: "#dba968", "stroke-width": 8 })); };
  const tiefer = () => gruppe({}, linie([BL, H(BL)], [346, H(BL)], { stroke: D, "stroke-width": 2, "stroke-dasharray": "6 5" }), zug(`M340 ${H(BL)}V${H(BL) + 34}M334 ${H(BL)}h12M334 ${H(BL) + 34}h12`, "#b84a00", 4), schrift2(366, H(BL) + 9, "40", 19, "#b84a00"), schrift2(366, H(BL) + 27, "cm", 16, "#b84a00"));
  const steht = (x, o = {}) => professor({ x, y: H(x) + 3, gr: 128, spiegel: true, ...o });
  /* Er sitzt, Hüfte bei x, y, Füße nach links. w: Neigung */
  const sitzt = (x, y, w, gesicht, arme = {}, b = 78) => { const m = 128 / 160; return professor({ x, y: y + 36 * m, gr: 128, dreh: w, um: [0, -36], gesicht, mehr: { bein1: [b, b - 26, b - 26, 1.15], bein2: [b + 7, b - 12, b - 12, 1.15], ...arme } }); };
  const W = Math.atan2(H(BR) - 110 * CM - H(BL) + 30 * CM, BR - BL) * 180 / Math.PI, auf = x => H(BL) - 30 * CM - 11 + Math.tan(W * Math.PI / 180) * (x - BL);
  return {
    frage(svg, t) { // Die Bank soll am Hang gerade stehen. Wie lang müssen die Beine sein?
      const add = buehne(svg), op = weich(t, 500, 250); add(berg()); add(haufen()); add(tiefer()); add(steht(128, { gesicht: "augenhoch", greift: [150, 122], greift2: [106, 122] })); add(kasten(76, 116, 119, 13, HOLZ, { stroke: HR, "stroke-width": 2 })); add(schrift2(258, 137, "Latte für beide Beine:", 16)); add(schrift2(258, 157, "140 cm", 19)); 
      if (op) add(denkblase({ x: 160, y: 2, b: 206, h: 112, kopf: [142, 62], op }, flaeche("M196 66L332 92V96H196Z", "#8cc36c"), kasten(218, 42, 8, 30, HOLZ, { stroke: HR, "stroke-width": 1.4 }), kasten(302, 42, 8, 46, HOLZ, { stroke: HR, "stroke-width": 1.4 }), kasten(208, 34, 112, 8, "#dba968", { rx: 2, stroke: HR, "stroke-width": 1.4 }), schrift2(240, 59, "?", 25, LILA), schrift2(288, 63, "?", 25, LILA)));
    },
    saegen(svg, t) { // Er nimmt die Hälfte und rückt den Strich um 40 cm
      const add = buehne(svg), u = weich(t, 1350, 750), X = 27, k = 2.4, S = mix(70, 30, u), cut = t > 3000 ? weich(t, 3000, 200) : 0, z = t > 2300 && t < 3000 ? 8 * Math.sin(t / 50) : 0, y = 132, sx = X + S * k; add(kasten(0, 0, 390, 300, "#cdeafc")); add(kasten(0, 226, 390, 80, "#8cc36c")); add(professor({ x: 322, y: 250, gr: 212, gesicht: t > 1350 ? "stolz" : "freundlich" }));
      for (const q of [70, 330]) add(zug(`M${q} ${y + 16}L${q - 16} 236M${q} ${y + 16}L${q + 16} 236`, "#7a5a3a", 7)); add(kasten(X - 5 * cut, y, S * k, 28, HOLZ, { stroke: HR, "stroke-width": 2.5 })); add(kasten(sx + 5 * cut, y, (140 - S) * k, 28, HOLZ, { stroke: HR, "stroke-width": 2.5 })); if (u > 0) add(kasten(sx + 5 * cut, y + 2, 40 * k * u, 24, OR, { opacity: .85 })); if (u === 1) add(schrift2(X + 50 * k + 5 * cut, y + 15, "+ 40", 21, "#fff"));
      add(zug(`M${sx} ${y - 12}V${y + 40}`, LILA, cut ? 0 : 4)); const l = u < 1 ? 70 : 30; if (!u || u === 1) for (const [x, n] of [[X + S * k / 2, l], [232, 140 - l]]) { add(kasten(x - 40, y + 38, 80, 30, "#fff", { rx: 8 })); add(schrift2(x, y + 54, n + " cm", 22)); } if (t > 2150 && !cut) add(saege(sx, y - 34 + z, -90, 1.3));
    },
    bauen(svg, t) { // Die Beine kommen an den Hang, das Brett darauf wird schief
      const add = buehne(svg), a = weich(t, 100, 450), b = weich(t, 500, 450), c = weich(t, 1000, 350); add(berg()); add(haufen()); add(steht(116, { gesicht: t > 1350 ? "ratlos" : "stolz", greift: [138, 128] })); if (a) add(gruppe({ transform: `translate(${-22 * (1 - a)} ${-60 * (1 - a)})`, opacity: Math.min(1, a * 5) }, bein(BL, H(BL) - 30 * CM, H(BL) + 3))); if (b) add(gruppe({ transform: `translate(${-170 * (1 - b)} ${-20 * (1 - b) - 60 * Math.sin(b * Math.PI)})`, opacity: Math.min(1, b * 5) }, bein(BR, H(BR) - 110 * CM, H(BR) + 3))); if (c) add(blass(Math.min(1, c * 3), brett(30, 110, 60 * (1 - c)))); if (c === 1) { add(schrift2(BL + 38, H(BL) - 8, "30 cm", 18)); add(schrift2(BR + 40, H(BR) - 34, "110 cm", 18)); }
    },
    rutschen(svg, t) { // Er setzt sich und rutscht bergauf in den Laubhaufen
      const add = buehne(svg), s = Math.max(0, Math.min(1, (t - 800) / 800)) ** 2, f = Math.max(0, Math.min(1, (t - 1600) / 380)), p = Math.max(0, Math.min(1, (t - 1980) / 800)); add(berg()); add(bein(BL, H(BL) - 30 * CM, H(BL) + 3)); add(bein(BR, H(BR) - 110 * CM, H(BR) + 3)); add(brett(30, 110)); if (f === 1) add(haufen());
      const x = mix(286, 146, s); if (!f) add(sitzt(x, auf(x), W, t < 800 ? "stolz" : "erschrocken", t < 800 ? { arm: [50, 86] } : { arm: [80, 130], arm2: [-60, -120] })); else if (f < 1) add(sitzt(mix(146, 56, f), mix(auf(146), 152, f * f) - 16 * Math.sin(f * Math.PI), mix(W, 16, f), "erschrocken", { arm: [80, 130], arm2: [-60, -120] })); else { add(sitzt(56, 152, 16, "verlegen", { arm: [60, 40], arm2: [-70, -40] }, 96)); add(gruppe({}, flaeche(`M10 ${H(10) + 4}Q30 150 56 160Q90 156 102 ${H(102) + 3}Q56 ${H(56) + 8} 10 ${H(10) + 4}Z`, "#d98324", { stroke: "#8a4a0c", "stroke-width": 1.6 }))); add(blatt(58, 60, 2, -20, 1.3)); }
      if (f < 1) add(haufen()); if (p > 0 && p < 1) [[-60, 120], [-30, 170], [6, 190], [44, 160], [78, 130], [100, 90], [-10, 120]].forEach(([dx, v], i) => add(blatt(56 + dx * p * 1.3, 140 - v * 4 * p * (1 - p) * .7 + 30 * p, i, p * 400 + i * 50, 1.2)));
    },
    schluss(svg, t = 9e3) { // Beide Beine nebeneinander: 40 cm wollte er, wie viel ist es wirklich?
      const add = buehne(svg), k = 1.4, B = 234, a = weich(t, 150, 350), b = weich(t, 550, 350), c = weich(t, 1050, 250), y30 = B - 30 * k, y110 = B - 110 * k; add(kasten(0, 0, 390, 300, "#cdeafc")); add(kasten(0, B - 6, 390, 80, "#8cc36c")); add(professor({ x: 62, y: 250, gr: 164, spiegel: true, gesicht: "gruebelt" })); add(blatt(58, 88, 2, -20, 1.5)); add(blatt(84, 104, 1, 30, 1.2)); 
      add(kasten(150, y30, 40, 30 * k, HOLZ, { stroke: HR, "stroke-width": 2.5 })); add(schrift2(170, B - 18, "30", 21)); add(kasten(232, y110, 40, 110 * k, HOLZ, { stroke: HR, "stroke-width": 2.5 })); add(schrift2(252, B - 18, "110", 21)); if (a) { add(blass(a, kasten(150, y30 - 40 * k, 40, 40 * k, OR, { stroke: "#8a3f00", "stroke-width": 2.5 }), schrift2(170, y30 - 20 * k, "40", 21, "#fff"), schrift2(170, y30 - 40 * k - 14, "gewollt", 17, "#8a3f00"))); }
      if (b) add(blass(b, zug(`M194 ${y30}H296`, LILA, 2.5, { "stroke-dasharray": "5 5" }), zug(`M290 ${y30}V${y110}M282 ${y30}h16M282 ${y110}h16`, LILA, 4.5))); if (c) add(blass(c, schrift2(342, (y30 + y110) / 2 - 24, "wirklich", 17, LILA), schrift2(342, (y30 + y110) / 2 + 4, "? cm", 31, LILA)));
    }
  };
})();
async function szeneBank(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf; blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen will am Hang eine gerade Bank bauen. Rechts liegt der Boden 40 cm tiefer. Er teilt eine Latte von 140 cm in der Mitte und rückt den Strich dann um 40 cm. So werden die Beine 30 cm und 110 cm lang. Die Bank ist schief. Er setzt sich, rutscht den Hang hinauf und landet in einem Laubhaufen. Am Ende stehen beide Beine nebeneinander: 40 cm mehr sollten es sein, der wirkliche Unterschied hat ein Fragezeichen."></svg>'; const svg = ziel.firstChild;
  if (ruhig) { bankfilm.schluss(svg); return fertig(); }
  const lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const v = Math.min(Math.max(t - t0, 0), ms); f(v); v < ms && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  for (const [ms, bild] of [[3500, "frage"], [3500, "saegen"], [2300, "bauen"], [3100, "rutschen"], [2700, "schluss"]]) { await lauf(ms, t => bankfilm[bild](svg, t)); if (alt()) return; }
  fertig();
}

/* ---------- 1 Die Bank ---------- */
const bank = f => { hang($("b1"), { ...LIEGT, frage: f }); $("b1").setAttribute("aria-label", `Die Bank am Hang ist schief, der Professor sitzt in einem Haufen Blätter. Oben liegen beide Beine nebeneinander: links 30 cm, rechts 110 cm. Der Unterschied ist ${f === "?" ? "gesucht" : f}.`); };
bank("?");
aufgabe($("a-bank"), { frage: "Um wie viel cm ist sein rechtes Bein länger als sein linkes?", einheit: "cm", wert: 80, tol: .4, dann: () => bank("80 cm"),
  ok: "110 − 30 = 80. Er hat die Latte halbiert: 70 und 70. Dann hat er den Strich um 40 cm verschoben. Links fehlen dadurch 40, rechts kommen 40 dazu. Das macht 80 cm Unterschied, also doppelt so viel wie gewollt. Wie lang die Beine wirklich sein müssen, rechnest du am Ende aus.",
  fehler: [{ wert: 40, text: "40 cm Unterschied wollte er haben. Miss an den Beinen, die er wirklich gesägt hat: 30 cm und 110 cm." }, { wert: 140, text: "140 cm sind beide Beine zusammen. Gesucht ist der Unterschied." }, { wert: 110, text: "110 cm ist das ganze rechte Bein. Wie viel davon steht über das linke hinaus?" }],
  sonst: "Vergleich die beiden Beine im Bild. Wie weit steht das rechte über?", hilfen: ["Das linke Bein ist 30 cm lang, das rechte 110 cm.", "Den Unterschied bekommst du mit minus: 110 − 30.", "110 − 30 = 80."] });
beimZeigen["bank-1"] = einmal(filmBuehne($("bank-1"), szeneBank));

/* ---------- 2 Wörter ---------- */
const helm = w => angaben($("n1"), [{ bild: "helm", t: "Fahrradhelm", w }, { bild: "schloss", t: "Schloss", w: "15 €" }], ["zusammen", "52 €"]);
helm("?");
auswahl($("a-name"), { frage: "Welcher Satz sagt genau, was x bedeutet?", antworten: [
  ["x ist der Helm.", false, "Mit einem Helm kannst du nicht rechnen. x muss eine Zahl sein. Welche Zahl am Helm kennst du nicht?"],
  ["x ist der Preis vom Schloss in Euro.", false, "Das Schloss kostet 15 €, das steht im Text. x nimmst du für die Zahl, die du nicht kennst."],
  ["x ist der Preis vom Helm in Euro.", true, "Der Satz sagt, was gezählt wird (der Preis vom Helm) und womit (in Euro). Jetzt passt die Gleichung x + 15 = 52."],
  ["x ist der Preis von beiden Sachen in Euro.", false, "Beide zusammen kosten 52 €, das steht im Text. x nimmst du für die Zahl, die du nicht kennst."]],
  dann: () => bewegung($("n1"), 1800, t => { helm("x €"); const e = [...$("n1").querySelectorAll("text")].find(q => q.textContent === "x €"); nameFliegt(e, t, 200, [360, 200]); }, 64) });

/* Mütze im Angebot: erst zwei Zahlen, dann x. Oben der normale Preis, unten fehlen 5 €. */
const muetze = (p, b, unter) => { const w5 = 5 * b / (p === "12 €" ? 12 : 20); return { deko: "muetze", zeilen: [{ n: "normal", t: [["x", p, b]] }, { n: "Angebot", t: [["x", unter, b - w5 - 5], ["w", "5 €", w5]] }] }; };
const muetzeText = p => { $("muetze-text").innerHTML = `Eine Mütze kostet normal <strong>${p} €</strong>. Im Angebot kostet sie 5 € weniger als normal.`; };
muetzeText("12"); streifen($("m1"), muetze("12 €", 300, "?"));
nacheinander($("a-weniger"), [
  { frage: "Was kostet die Mütze im Angebot?", einheit: "€", wert: 7, ok: "Normal 12 €, im Angebot 12 − 5 = 7 €.", nach: () => { muetzeText("20"); still($("m1"), muetze("20 €", 420, "?")); },
    fehler: [{ wert: 17, text: "17 € wären 5 € mehr als normal. Im Angebot ist die Mütze billiger." }, { wert: 5, text: "Um 5 € ist sie billiger. Das ist noch nicht der neue Preis." }], sonst: "Fang beim normalen Preis an. Im Angebot ist es weniger.", hilfen: ["Normal kostet sie 12 €.", "5 € weniger heißt: 12 − 5.", "12 − 5 = 7."] },
  { frage: "Jetzt kostet die Mütze normal 20 €. Was kostet sie im Angebot?", einheit: "€", wert: 15, ok: "Normal 20 €, im Angebot 20 − 5 = 15 €.", nach: () => { muetzeText(X); still($("m1"), muetze("x", 420, "?")); },
    fehler: [{ wert: 25, text: "25 € wären 5 € mehr als normal. Im Angebot ist die Mütze billiger." }, { wert: 7, text: "Das war der Angebotspreis bei 12 €. Jetzt kostet sie normal 20 €." }], sonst: "Rechne wie eben, nur mit 20 €.", hilfen: ["Normal kostet sie jetzt 20 €.", "20 − 5 = 15."] },
  { frage: "Jetzt kostet die Mütze normal x €. Wie viel Euro kostet sie im Angebot?", nach: () => still($("m1"), muetze("x", 420, "x − 5")),
    ok: "12 − 5, 20 − 5, x − 5: Du fängst immer beim normalen Preis an. Im Text steht die 5 zuerst, in der Rechnung steht sie hinten. Schreib also nie blind Wort für Wort ab.",
    antworten: [["5 − x", "So steht es im Text hintereinander. Prüf es mit 12 statt x: 5 − 12 ist kleiner als 0. So billig ist die Mütze nicht."], ["x − 5", null], ["x + 5", "Das wären 5 € mehr als normal. Im Angebot ist die Mütze billiger."]] }]);

/* Vier Sätze, sechs Kärtchen. Nach jeder richtigen Karte wächst das Bild um einen Streifen. */
{
  const L = 246, D = (L - 10) / 3, KARTEN = ["4 − x", "x + 4", "x : 3", "2x", "x − 4", "x + 2"], reihe = [
    ["Ali hat 4 Punkte mehr als Lena.", "x + 4", { n: "Ali", t: [["x", "x", L], ["z", "4", 62]], rechts: "x + 4" }, { "x − 4": "Das wären 4 Punkte weniger. Ali hat mehr als Lena.", "x + 2": "Zähl nach, wie viele Punkte es mehr sind.", "4 − x": "Hier würdest du Lenas Punkte von 4 abziehen. Ali hat aber mehr als Lena." }],
    ["Eva hat 4 Punkte weniger als Lena.", "x − 4", { n: "Eva", t: [["x", "", L - 67], ["w", "4", 62]], rechts: "x − 4" }, { "4 − x": "Fang bei Lenas Punkten an, denn mit ihr wird verglichen. Hätte Lena 10 Punkte, dann hätte Eva 10 − 4.", "x + 4": "Das wären 4 Punkte mehr. Eva hat weniger als Lena." }],
    ["Tom hat doppelt so viele Punkte wie Lena.", "2x", { n: "Tom", t: [["x", "x", L], ["x", "x", L]] }, { "x + 2": "Das sind nur 2 Punkte mehr. Hat Lena 10 Punkte, dann hat Tom 20, nicht 12.", "x : 3": "Tom hat mehr Punkte als Lena, nicht weniger." }],
    ["Kim hat ein Drittel von Lenas Punkten.", "x : 3", { n: "Kim", t: [["x", "", D], ["l", "", D], ["l", "", D]], rechts: "x : 3" }, { "x − 4": "Ein Drittel heißt: in 3 gleiche Teile teilen und einen davon nehmen.", "2x": "Das wäre doppelt so viel. Kim hat weniger als Lena." }]];
  const da = [{ n: "Lena", t: [["x", "x", L]] }], svg = $("p1"), ziel = $("a-karten"); let i = 0;
  const naechste = () => i < 4 ? [{ n: reihe[i][2].n, t: OFFEN }] : [];
  streifen(svg, { zeilen: [...da, ...naechste()] });
  ziel.innerHTML = `<div class="aufgabe"><p></p><div class="karten"></div><div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.lastChild, satz = box.firstChild, stell = () => { satz.innerHTML = `Satz ${i + 1} von 4: ${reihe[i][0]} Wie viele Punkte hat ${reihe[i][2].n}?`; }; stell();
  KARTEN.forEach(k => { const b = document.createElement("button"); b.type = "button"; b.textContent = k; box.querySelector(".karten").append(b);
    b.onclick = () => {
      if (box.classList.contains("geloest")) return; const [s, gut, z, falsch] = reihe[i];
      if (k !== gut) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${falsch[k] || "Hätte Lena zum Beispiel 12 Punkte: Was würdest du dann rechnen? Such die Karte, die dasselbe mit x tut."}</p>`; return inSicht(aus); }
      da.push(z); i++; streifenSpiel(svg, { zeilen: [...da, ...naechste()], neu: da.length - 1 }); aus.className = "antwort ok";
      const was = ["Mehr heißt plus.", "Weniger heißt minus, und du fängst bei Lenas Punkten an.", "Doppelt so viel heißt mal 2.", "Ein Drittel heißt geteilt durch 3."][i - 1];
      aus.innerHTML = `<p><strong>Richtig.</strong> „${s}“ Das sind ${gut} Punkte. ${was}</p>`;
      if (i < 4) { stell(); inSicht(aus); return; } box.classList.add("geloest"); satz.textContent = "Alle vier Sätze sind übersetzt."; geloest(ziel, aus); inSicht(aus);
    }; });
}
/* Satz in drei Teilen, darunter die Gleichung */
function satzBild(t) {
  const svg = $("g1"), add = leer(svg, t === undefined ? 190 : 270), T = [["4 Hefte", 80, "4x"], ["und", 200, "+"], ["1 Stift", 310, "2"], ["kosten", 460, "="], ["14 €", 610, "14"]];
  for (let k = 0; k < 4; k++) add(ding("heft", 38 + k * 32, 46, .9)); add(ding("stift", 310, 46)); 
  T.forEach(([w, x], i) => { const b = [140, 74, 118, 126, 96][i]; add(el("rect", { x: x - b / 2, y: 96, width: b, height: 62, rx: 8, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 3 })); add(gross([x, 129], w, "", "middle", 34)); });
  if (t !== undefined) T.forEach(([w, x, m], i) => { const e = gross([x, 226], m, farbe(m), "middle", 46); e.style.fontWeight = 700; add(e); nameFliegt(e, t, 200 + i * 500, [x, 129]); });
  svg.setAttribute("aria-label", "4 Hefte und 1 Stift kosten 14 Euro." + (t !== undefined ? " Darunter die Gleichung: 4x + 2 = 14." : ""));
}
satzBild();
auswahl($("a-gleich"), { frage: "„4 Hefte und 1 Stift kosten 14 €.“ Welches Wort wird in der Gleichung zum = ?", antworten: [
  ["und", false, "„und“ zählt die Preise zusammen. Es wird zum Pluszeichen."],
  ["kosten", true, "Links steht, was gekauft wird. Rechts steht, was es kostet. Beides ist gleich viel: 4x + 2 = 14. Auch „ist“, „sind“, „hat“ und „ergibt“ werden oft zum =."],
  ["Hefte", false, "„4 Hefte“ wird zu 4x, denn jedes Heft kostet x Euro."]],
  dann: () => bewegung($("g1"), 3300, satzBild, 93) });

/* ---------- 3 Zwei Größen ---------- */
const MB = 165, sticker = (a, b, o = {}) => ({ zeilen: [{ n: "Mia", t: [["x", a, MB]] }, { n: "Ben", t: b }], summe: ["zusammen", "24 Sticker"], ...o }), BB = s => [["x", s, MB], ["x", s, MB]];
streifen($("z1"), { zeilen: [{ n: "Mia", t: [["x", "x", MB]] }, { n: "Ben", t: OFFEN }], summe: ["zusammen", "24 Sticker"] });
nacheinander($("a-zwei"), [
  { frage: "Wie schreibst du die Anzahl von Bens Stickern mit x?", ok: "Doppelt so viele wie Mia: 2 mal x, kurz 2x.", nach: () => streifenSpiel($("z1"), sticker("x", BB("x"), { neu: 1 })),
    antworten: [["x + 2", "Das heißt: Ben hat 2 Sticker mehr als Mia. Im Text steht aber „doppelt so viele“."], ["2x", null], ["x : 2", "Das heißt: Ben hat halb so viele. Dann hätte Mia mehr als er."]] },
  { frage: "Welche Gleichung passt zum Text?", ok: "Mias x Sticker und Bens 2x Sticker sind zusammen 24. „Zusammen“ heißt plus.", nach: () => streifenSpiel($("z1"), sticker("x", BB("x"), { gl: "x + 2x = 24", glNeu: true })),
    antworten: [["2x = 24", "Hier zählst du nur Bens Sticker. Die 24 sind aber die von beiden."], ["x + 2x = 24", null], ["2x − x = 24", "Das wäre der Unterschied zwischen Ben und Mia. Die 24 sind aber beide zusammen."]] }]);
const MIABEN = (a, r, o) => ({ zeilen: [{ n: "Mia", t: [["x", a, MB]] }, { n: "Ben", t: BB(a) }, { n: "beide", t: [["x", a, MB], ...BB(a)] }].slice(0, r), summe: ["zusammen", "24 Sticker"], ...o });
streifen($("z2"), MIABEN("x", 2));
nacheinander($("a-ben"), [
  { frage: "Wie viele x sind x + 2x zusammen?", einheit: "x", wert: 3, auch: 16, ok: "Ein x von Mia und zwei x von Ben sind drei x. Kurz: x + 2x = 3x.", nach: () => streifenSpiel($("z2"), MIABEN("x", 3, { neu: 2, gl: "3x = 24", glNeu: true })),
    fehler: [{ wert: 2, text: "2 x hat Ben. Mia hat auch ein x." }, { wert: 24, text: "24 Sticker sind es zusammen. Gefragt ist, wie viele x-Kästchen du im Bild siehst." }, { wert: 8, text: "8 ist schon die Zahl für x. Zähl zuerst nur die x-Kästchen im Bild." }], sonst: "Zähl die x-Kästchen im Bild, bei Mia und bei Ben.", hilfen: ["x heißt: ein Kästchen. 2x heißt: zwei Kästchen.", "1 Kästchen und 2 Kästchen sind 3 Kästchen."] },
  { frage: "Wie viele Sticker hat Ben?", einheit: "Sticker", wert: 16, nach: () => still($("z2"), MIABEN("8", 2, { gl: "8 + 16 = 24" })),
    ok: "Aus 3x = 24 folgt x = 8. Das ist Mias Anzahl. Ben hat doppelt so viele: 2 · 8 = 16. Probe am Text: 8 + 16 = 24.",
    fehler: [{ wert: 8, text: "x = 8 stimmt. Aber x ist Mias Anzahl. Gefragt ist, wie viele Ben hat." }, { wert: 12, text: "Du hast 24 halbiert. Dann hätten beide gleich viele. Ben hat aber doppelt so viele wie Mia." }, { wert: 48, text: "Du hast 24 verdoppelt. 24 haben aber schon beide zusammen." }],
    sonst: "Drei gleiche Kästchen sind zusammen 24. Wie viel ist eines?", hilfen: ["3x = 24. Beide Seiten durch 3: x = 8. So viele hat Mia.", "Ben hat doppelt so viele wie Mia.", "2 · 8 = 16."] }]);

const TJ = 210, alter = (a, j, o = {}) => ({ zeilen: [{ n: "Tim", t: [["x", a, TJ]] }, { n: "Jana", t: j }], summe: ["zusammen", "30 Jahre"], ...o }), JJ = s => [["x", s, TJ], ["z", "6", TJ / 2]];
streifen($("z3"), alter("x", OFFEN));
nacheinander($("a-alter"), [
  { frage: "Wie schreibst du Janas Alter?", ok: "6 Jahre älter als Tim: x + 6.", nach: () => streifenSpiel($("z3"), alter("x", JJ("x"), { neu: 1 })),
    antworten: [["6x", "6x heißt 6-mal so alt. Jana ist aber 6 Jahre älter."], ["x − 6", "Dann wäre Jana jünger als Tim."], ["x + 6", null]] },
  { frage: "Welche Gleichung passt zum Text?", ok: "Tim ist x Jahre alt, Jana x + 6. Zusammen sind es 30 Jahre.", nach: () => streifenSpiel($("z3"), alter("x", JJ("x"), { gl: "x + x + 6 = 30", glNeu: true })),
    antworten: [["x + 6 = 30", "Hier ist nur Jana gezählt. 30 Jahre sind aber beide zusammen."], ["x + x + 6 = 30", null], ["x + x = 30", "Hier wären beide gleich alt. Jana ist aber 6 Jahre älter."]] },
  { frage: "Wie alt ist Tim?", einheit: "Jahre", wert: 12, ok: "x + x sind 2x. Aus 2x + 6 = 30 wird 2x = 24, also x = 12. Tim ist 12 Jahre alt.", nach: () => still($("z3"), alter("12", JJ("12"), { gl: "x = 12" })),
    fehler: [{ wert: 18, text: "18 ist Janas Alter. Gefragt ist zuerst Tim." }, { wert: 15, text: "Du hast 30 halbiert. Dann wären beide gleich alt. Nimm zuerst die 6 Jahre weg, die Jana älter ist." }, { wert: 24, text: "2x = 24 stimmt. Jetzt fehlt noch das Teilen." }, { wert: 9, text: "Du hast erst halbiert und dann 6 abgezogen. Nimm zuerst die 6 weg und teile danach." }], sonst: "x + x sind 2x. Löse 2x + 6 = 30.", hilfen: ["x + x sind 2x: 2x + 6 = 30.", "Auf beiden Seiten 6 weg: 2x = 24.", "Beide Seiten durch 2: x = 12."] },
  { frage: "Wie alt ist Jana?", einheit: "Jahre", wert: 18, ok: "Jana ist 6 Jahre älter als Tim: 12 + 6 = 18. Zusammen 12 + 18 = 30.", nach: () => still($("z3"), alter("12", JJ("12"), { gl: "12 + 18 = 30" })),
    fehler: [{ wert: 6, text: "Um 6 Jahre ist sie älter. Wie alt ist sie dann?" }, { wert: 12, text: "12 ist Tims Alter. Jana ist älter." }], sonst: "Jana ist 6 Jahre älter als Tim.", hilfen: ["Tim ist 12 Jahre alt.", "12 + 6 = 18."] }]);

/* ---------- 4 Fester Ablauf ---------- */
streifen($("h1"), alter("x", JJ("x")));
$("heft").innerHTML = heftSchritte([
  [`<b>x festlegen.</b> Zwei Alter fehlen. Der Text vergleicht Jana mit Tim. Darum ist Tims Alter x.`, "x ist Tims Alter in Jahren."],
  [`<b>Text übersetzen.</b> „6 Jahre älter“ heißt plus 6. „Zusammen sind sie 30“ heißt: beide addieren, das ergibt 30.`, "Tim: x<br>Jana: x + 6<br>x + x + 6 = 30"],
  [`<b>Gleichung lösen.</b> x + x sind 2x. Hinter dem Strich <b class="um" style="margin:0">|</b> steht, was du danach auf beiden Seiten der Gleichung tust: erst 6 weg, dann durch 2 teilen.`, `2x + 6 = 30${um("− 6")}<br>2x = 24${um(": 2")}<br>x = 12`],
  [`<b>Probe am Text.</b> Tim ist 12, Jana ist 12 + 6 = 18. Lies jeden Satz noch einmal: Ist Jana 6 Jahre älter? Sind beide zusammen 30?`, "18 − 12 = 6 ✓<br>12 + 18 = 30 ✓"],
  [`<b>Antwortsatz.</b> Lies die Frage noch einmal. Gefragt ist nach beiden.`, "Tim ist 12 Jahre alt, Jana ist 18 Jahre alt."]]);

const preise = (s, b, titel) => angaben($("q1"), [{ bild: "spiel", t: "Spiel", w: s }, { bild: "buch", t: "Buch", w: b }], ["zusammen", "27 €"], { titel });
preise("12 €", "15 €", "sein Ergebnis");
nacheinander($("a-probe"), [
  { frage: "Passt sein Ergebnis zum Text?", ok: "Im Text ist das Buch billiger. In seinem Ergebnis ist es teurer. Er hat x + 3 statt x − 3 für das Buch geschrieben. Setzt du 12 in seine Gleichung ein, merkst du das nicht: 12 + 12 + 3 ist wirklich 27. Darum prüfst du am Text.", nach: () => fertigBild($("q1"), () => preise("?", "", "richtiges Ergebnis")),
    antworten: [["Ja, denn 12 + 15 = 27.", "Der zweite Satz passt. Lies auch den ersten Satz: Welches von beiden ist billiger?"], ["Nein, denn zusammen sind es nicht 27 €.", "Rechne nach: 12 + 15 = 27. Dieser Satz passt."], ["Nein, denn das Buch muss billiger sein als das Spiel.", null]] },
  { frage: "Was kostet das Spiel wirklich?", einheit: "€", wert: 15, tol: .04, ok: "x ist der Preis vom Spiel in Euro, das Buch kostet x − 3. Aus x + x − 3 = 27 wird 2x = 30, also x = 15. Probe am Text: Das Buch kostet 15 − 3 = 12 €, zusammen 15 + 12 = 27 €.", nach: () => fertigBild($("q1"), () => preise("15 €", "12 €", "richtiges Ergebnis")),
    fehler: [{ wert: 12, text: "12 € kostet das Buch. Gefragt ist das Spiel." }, { wert: 13.5, text: "Du hast 27 halbiert. Dann würden beide gleich viel kosten." }, { wert: 30, text: "2x = 30 stimmt. Jetzt fehlt noch das Teilen." }, { wert: 24, text: "Du hast 27 − 3 gerechnet. In den 27 € steckt aber auch der Preis vom Buch." }],
    sonst: "Nimm den Preis vom Spiel als x. Was kostet dann das Buch?", hilfen: ["x ist der Preis vom Spiel in Euro. Das Buch kostet 3 € weniger, also x − 3.", "Zusammen: x + x − 3 = 27. Das sind 2x − 3 = 27.", "Auf beiden Seiten 3 dazu: 2x = 30.", "Beide Seiten durch 2: x = 15."] }]);

/* ---------- 5 x wählen ---------- */
const F = 150, fahrt = (l, c, o = {}) => ({ zeilen: [{ n: "Lea", t: [["x", l, F]] }, { n: "Can", t: c }], summe: ["zusammen", "40 km"], ...o }), CC = s => [["x", s, F], ["x", s, F], ["x", s, F]];
streifen($("w1"), { zeilen: [{ n: "Lea", t: OFFEN }, { n: "Can", t: [["x", "x", 3 * F + 10]] }], summe: ["zusammen", "40 km"] });
nacheinander($("a-wege"), [
  { frage: "Bei Möglichkeit B ist x Cans Strecke. Wie schreibst du dann Leas Strecke?", ok: "Can ist dreimal so weit gefahren wie Lea. Also ist Lea ein Drittel von Cans Strecke gefahren: x : 3.", nach: () => { $("lea-b").textContent = "x : 3"; still($("w1"), fahrt("x : 3", [["x", "x", 3 * F + 10]])); },
    antworten: [["3x", "Dann wäre Lea weiter gefahren als Can. Lea ist aber weniger weit gefahren."], ["x : 3", null], ["x − 3", "Das hieße: Lea ist nur 3 km weniger gefahren. Im Text steht „dreimal so weit“."]] },
  { frage: "Rechne mit A oder B, wie es dir leichter fällt. Wie weit ist Lea gefahren?", einheit: "km", wert: 10, tol: .04, ok: "Möglichkeit A: x + 3x = 40, also 4x = 40 und x = 10. Das ist Leas Strecke. Bei B kommt x = 30 heraus. Das ist Cans Strecke, und Lea fuhr 30 : 3 = 10 km. Das x ist anders, die Antwort bleibt gleich.", nach: () => { streifenSpiel($("w1"), fahrt("10", CC("10"), { neu: 1, gl: "10 + 30 = 40", glNeu: true })); $("wahl-merke").hidden = false; },
    fehler: [{ wert: 30, text: "30 km ist Can gefahren. Gefragt ist Leas Strecke." }, { wert: 13.33, tol: .05, text: "Du hast 40 durch 3 geteilt. In den 40 km steckt aber auch Leas Strecke. Es sind also 4 gleiche Teile." }, { wert: 20, text: "Du hast 40 halbiert. Dann wären beide gleich weit gefahren." }, { wert: 120, text: "Du hast 40 mal 3 genommen. 40 km sind aber schon beide zusammen." }],
    sonst: "Nimm Möglichkeit A: Lea x, Can 3x. Zusammen sind es 40 km.", hilfen: ["Möglichkeit A ist leichter: Lea x, Can 3x, zusammen x + 3x = 40.", "x + 3x sind 4x. Also 4x = 40.", "Beide Seiten durch 4: x = 10. Bei A ist x Leas Strecke."] }]);

const G = 148, drei = (e, b, c, o = {}) => ({ zeilen: [{ n: "Emil", t: e }, { n: "Bea", t: b }, { n: "Cem", t: c }], summe: ["zusammen", "38 Jahre"], ...o }), voll = s => [[["x", s, G], ["z", "2", G * 2 / 9]], [["x", s, G]], [["x", s, G], ["x", s, G]]];
streifen($("w2"), drei([["o", "", 200]], [["o", "", 200]], OFFEN));
nacheinander($("a-drei"), [
  { frage: "Mit wem vergleicht der Text die beiden anderen?", ok: "Emil und Cem werden beide mit Bea verglichen. Darum: x ist Beas Alter in Jahren.", nach: () => still($("w2"), drei([["o", "", 200]], [["x", "x", G]], OFFEN)),
    antworten: [["mit Emil", "Emil wird selbst verglichen: „2 Jahre älter als …“ Welcher Name steht danach?"], ["mit Bea", null], ["mit Cem", "Cem wird selbst verglichen: „doppelt so alt wie …“ Welcher Name steht danach?"]] },
  { frage: "x ist Beas Alter in Jahren. Welche Gleichung passt?", ok: "Emil ist x + 2, Bea x und Cem 2x Jahre alt. Zusammen sind es 38 Jahre.", nach: () => still($("w2"), drei(...voll("x"), { gl: "x + 2 + x + 2x = 38" })),
    antworten: [["x + 2 + 2x = 38", "Zähl nach: Hier fehlt Bea. 38 Jahre sind alle drei zusammen."], ["x + 2 + x + 2x = 38", null], ["x + 2 + x + x + 2 = 38", "Cem ist doppelt so alt wie Bea, nicht 2 Jahre älter."]] },
  { frage: "Wie alt ist Cem?", einheit: "Jahre", wert: 18, ok: "x + x + 2x sind 4x. Aus 4x + 2 = 38 wird 4x = 36, also x = 9. Das ist Bea. Cem ist 2 · 9 = 18 Jahre alt. Probe am Text: Emil 11, Bea 9, Cem 18, zusammen 38.", nach: () => still($("w2"), drei(...voll("9"), { gl: "11 + 9 + 18 = 38" })),
    fehler: [{ wert: 9, text: "x = 9 stimmt. Das ist aber Beas Alter. Gefragt ist Cem." }, { wert: 11, text: "11 ist Emils Alter. Gefragt ist Cem." }, { wert: 36, text: "4x = 36 stimmt. Das sind vier gleiche Teile. Rechne erst x aus, dann Cems Alter." }, { wert: 20, text: "Du hast die 2 auf beiden Seiten dazugezählt. Links steht + 2, also nimm 2 weg." }, { wert: 10, text: "Du hast die 2 dazugezählt statt weggenommen, und du bist bei Bea stehen geblieben." }, { wert: 19, text: "Du hast die 2 nicht weggenommen, bevor du geteilt hast." }],
    sonst: "Fass zuerst alle x zusammen. Rechne x aus, dann Cems Alter.", hilfen: ["x + x + 2x sind 4x. Also 4x + 2 = 38.", "Auf beiden Seiten 2 weg: 4x = 36.", "Beide Seiten durch 4: x = 9. So alt ist Bea.", "Cem ist doppelt so alt: 2 · 9 = 18."] }]);

/* ---------- 6 Angaben ---------- */
const zug = (weg, w) => angaben($("k1"), [{ bild: "karte", t: "5 Fahrkarten, je", w }, { bild: "sitz", t: "alle Sitzplätze", w: "10 €" }], ["insgesamt", "135 €"], { extra: { bild: "uhr", t: "Dauer der Fahrt", w: "3 Stunden", weg } });
zug(0, "?");
nacheinander($("a-zuviel"), [
  { frage: "Du suchst den Preis von einer Fahrkarte. Welche Angabe brauchst du dafür nicht?", ok: "Wie lange die Fahrt dauert, ändert hier nichts an der Rechnung. Nicht jede Zahl im Text gehört in die Gleichung.", nach: () => bewegung($("k1"), 900, t => zug(Math.max(.001, weich(t, 200, 600)), "x €"), 68),
    antworten: [["3 Stunden", null], ["5 Fahrkarten", "Die Familie bezahlt 5 Karten. Ohne diese Zahl weißt du nicht, auf wie viele Karten du das Geld verteilen musst."], ["10 € für die Sitzplätze", "Die 10 € stecken in den 135 €. Du musst sie abziehen, also brauchst du sie."], ["135 € insgesamt", "Ohne den ganzen Preis kannst du nichts ausrechnen."]] },
  { frage: "x ist der Preis von einer Fahrkarte in Euro. Wie groß ist x?", einheit: "€", wert: 25, tol: .04, ok: "5x + 10 = 135. Auf beiden Seiten 10 weg: 5x = 125. Beide Seiten durch 5: x = 25. Probe am Text: 5 · 25 € sind 125 €, mit Sitzplätzen 135 €. Eine Fahrkarte kostet 25 €.", nach: () => fertigBild($("k1"), () => zug(1, "25 €")),
    fehler: [{ wert: 27, text: "Du hast 135 durch 5 geteilt. In den 135 € stecken aber auch die Sitzplätze." }, { wert: 125, text: "125 € kosten alle 5 Fahrkarten zusammen." }, { wert: 29, text: "Du hast die 10 € dazugezählt. Sie stecken schon in den 135 €." }, { wert: 17, text: "Du hast für jede Karte 10 € abgezogen. Die 10 € gelten aber für alle zusammen." }],
    sonst: "5 Fahrkarten und die Sitzplätze kosten zusammen 135 €. Schreib das mit x auf.", hilfen: ["5 Fahrkarten kosten 5x. Dazu 10 €: 5x + 10 = 135.", "Auf beiden Seiten 10 weg: 5x = 125.", "125 : 5 = 25."] }]);
const markt = (s, b) => angaben($("k2"), [{ bild: "saft", stueck: 3, t: "3 Flaschen Saft", w: s }, { bild: "brot", t: "1 Brot", w: b }], ["zusammen", "10 €"]);
markt("", "");
nacheinander($("a-fehlt"), [
  { frage: "So kannst du die Aufgabe nicht lösen. Welche Angabe fehlt?", ok: "Du weißt nicht, wie viel von den 10 € für das Brot ist. Also kannst du den Saft nicht ausrechnen. Im Laden steht am Brot: 4 €.", nach: () => fertigBild($("k2"), () => markt("je x €", "4 €")),
    antworten: [["wie viele Flaschen Saft er kauft", "Das steht im Text: 3 Flaschen."], ["was das Brot kostet", null], ["was alles zusammen kostet", "Das steht im Text: 10 €."]] },
  { frage: "Das Brot kostet 4 €. Was kostet eine Flasche Saft?", einheit: "€", wert: 2, tol: .04, ok: "x ist der Preis von einer Flasche in Euro. Aus 3x + 4 = 10 wird 3x = 6, also x = 2. Eine Flasche Saft kostet 2 €. Probe am Text: 3 · 2 € und 4 € sind 10 €.", nach: () => fertigBild($("k2"), () => markt("je 2 €", "4 €")),
    fehler: [{ wert: 6, text: "6 € kosten alle 3 Flaschen zusammen." }, { wert: 3.33, tol: .05, text: "Du hast 10 durch 3 geteilt. In den 10 € steckt aber auch das Brot." }, { wert: 4.67, tol: .05, text: "Du hast die 4 € dazugezählt. Sie stecken schon in den 10 €." }], sonst: "3 Flaschen und das Brot kosten zusammen 10 €.", hilfen: ["x ist der Preis von einer Flasche: 3x + 4 = 10.", "Auf beiden Seiten 4 weg: 3x = 6.", "6 : 3 = 2."] }]);

/* ---------- 7 Im Alltag ---------- */
/* Rechteck mit Zaun, maßstäblich: a, b = Längen kurz und lang, k, l = Text an beiden kurzen und beiden langen Seiten, u = Umfang, lauf = 0 bis 1 läuft einmal herum */
function beet(svg, a, b, k, l, u, lauf = 0) {
  const m = Math.min(400 / b, 200 / a), w = b * m, h = a * m, x = 360 - w / 2, y = 66, add = leer(svg, y + h + 122); add(el("rect", { x, y, width: w, height: h, fill: "#a87b4c", opacity: .45 }));
  for (let i = 0; i < 5; i++) add(el("path", { d: `M${x + w * (i + .5) / 5} ${y + h / 2 + 12}q-12 -4 -14 -18q14 2 14 18q0 -14 14 -18q-2 14 -14 18z`, fill: "#3f8f4f" }));
  add(el("rect", { x, y, width: w, height: h, fill: "none", stroke: "#6b4014", "stroke-width": 8 }));
  if (lauf) { const ges = 2 * (w + h); add(el("path", { d: `M${x} ${y}h${w}v${h}h${-w}z`, fill: "none", stroke: LILA, "stroke-width": 10, "stroke-dasharray": `${ges * lauf} ${ges}` })); }
  const f = t => /[x?]/.test(t) ? "t-z" : "t-gross";
  for (const q of [y - 34, y + h + 36]) add(gross([360, q], l, f(l))); add(gross([x - 18, y + h / 2], k, f(k), "end")); add(gross([x + w + 18, y + h / 2], k, f(k), "start"));
  add(gross([360, y + h + 92], `Zaun rundherum: ${u} m`, "", "middle", 34));
  svg.setAttribute("aria-label", `Rechteckiges Beet. Jede kurze Seite: ${k || "nicht bekannt"}. Jede lange Seite: ${l}. Der Zaun rundherum ist ${u} m lang.`.replaceAll("?", "gesucht"));
}
beet($("r1"), 5, 8, "x", "3 m länger", 26);
nacheinander($("a-zaun"), [
  { frage: "Welche Gleichung passt zum Zaun?", ok: "Der Zaun geht an vier Seiten entlang: kurz, lang, kurz, lang.", nach: () => bewegung($("r1"), 2600, t => beet($("r1"), 5, 8, "x", "x + 3", 26, Math.max(.001, weich(t, 200, 2300))), 93),
    antworten: [["x + x + 3 = 26", "Das sind nur zwei Seiten, eine kurze und eine lange. Der Zaun geht aber ganz herum."], ["x · (x + 3) = 26", "Lang mal kurz ist die Fläche. Der Zaun geht aber außen herum, also zählst du Seiten zusammen."], ["x + x + 3 + x + x + 3 = 26", null]] },
  { frage: "Wie lang ist eine lange Seite?", einheit: "m", wert: 8, tol: .04, ok: "Vier x und zweimal 3: 4x + 6 = 26. Dann 4x = 20 und x = 5. Das ist die kurze Seite. Die lange ist 5 + 3 = 8 m. Probe am Text: 5 + 8 + 5 + 8 = 26.", nach: () => fertigBild($("r1"), () => beet($("r1"), 5, 8, "5 m", "8 m", 26)),
    fehler: [{ wert: 5, text: "x = 5 stimmt. Das ist die kurze Seite. Gefragt ist die lange." }, { wert: 14.5, text: "Du hast nur mit zwei Seiten gerechnet. Der Zaun geht an vier Seiten entlang." }, { wert: 11.5, text: "Du hast nur mit zwei Seiten gerechnet. Der Zaun geht an vier Seiten entlang." }, { wert: 5.75, text: "Du hast nur eine lange Seite beachtet. Es gibt zwei, also zweimal + 3." }, { wert: 8.75, text: "Du hast nur einmal die 3 abgezogen. Es gibt aber zwei lange Seiten." }, { wert: 6.5, text: "Du hast 26 durch 4 geteilt. Dann wären alle Seiten gleich lang." }, { wert: 20, text: "4x = 20 stimmt. Rechne erst x aus, dann die lange Seite." }],
    sonst: "Fass zusammen: Wie viele x sind es? Und wie viel ist 3 + 3?", hilfen: ["Es sind vier x, und 3 + 3 = 6. Also 4x + 6 = 26.", "Auf beiden Seiten 6 weg: 4x = 20. Beide Seiten durch 4: x = 5.", "x ist die kurze Seite. Die lange ist 3 m länger: 5 + 3 = 8."] }]);

/* Vier Freunde, jeder mit Eintritt und Eis */
function bad(e, klammer = 0, eins = false) {
  const add = leer($("s1"), klammer || eins ? 420 : 340); ["Lena", "Tom", "Aylin", "Max"].forEach((n, i) => { const x = 95 + i * 176; if (klammer || (eins && !i)) add(el("rect", { x: x - 78, y: 8, width: 156, height: 246, rx: 14, fill: LILA, "fill-opacity": .1, stroke: LILA, "stroke-width": 3, "stroke-dasharray": "8 7", opacity: eins || !i ? 1 : weich(klammer, 200 + i * 350, 400) })); add(kopf(n, x, 48, 1.5)); add(ding("karte", x - 38, 128)); add(gross([x + 6, 130], e, farbe(e), "start", 36)); add(ding("eis", x - 38, 202)); add(gross([x + 6, 206], "3 €", "t-gross", "start", 36)); });
  add(linie([20, 270], [700, 270], { stroke: "var(--text)", "stroke-width": 3 })); add(gross([24, 306], "alle vier zusammen", "", "start", 34)); add(gross([696, 306], "40 €", "t-gross", "end", 40));
  if (eins) add(bunt([360, 378], "eine Person: x + 3"));
  if (klammer) { const g = add(bunt([360, 378], "4 · (x + 3) = 40")); nameFliegt(g, klammer, 1700, [360, 130]); }
  $("s1").setAttribute("aria-label", `Vier Freunde. Jeder zahlt den Eintritt, ${e === "?" ? "gesucht" : e}, und 3 Euro für ein Eis. Alle vier zusammen: 40 Euro.`);
}
bad("?");
nacheinander($("a-bad"), [
  { frage: "Wie viel Euro bezahlt eine Person insgesamt?", ok: "Eine Person bezahlt x € Eintritt und 3 € für das Eis, zusammen x + 3.", nach: () => fertigBild($("s1"), () => bad("x €", 0, true)),
    antworten: [["3x", "Das wäre 3-mal der Eintritt. Die 3 € für das Eis kommen aber zum Eintritt dazu."], ["x + 3", null], ["4x", "Das ist der Eintritt für alle vier. Gefragt ist eine Person, mit ihrem Eis."]] },
  { frage: "Alle vier zusammen bezahlen 40 €. Welche Gleichung passt?", ok: "Jeder bezahlt x + 3. Das nimmst du 4-mal. Die Klammer sagt: Das Eis wird auch 4-mal bezahlt.", nach: () => bewegung($("s1"), 2700, t => bad("x €", t + .001), 50),
    antworten: [["4x + 3 = 40", "Hier wird nur ein einziges Eis bezahlt. Jeder kauft aber eins."], ["x + 3 = 40", "So viel bezahlt einer allein. 40 € bezahlen aber alle vier zusammen."], ["4 · (x + 3) = 40", null]] },
  { frage: "Wie viel kostet der Eintritt für eine Person, ohne Eis?", einheit: "€", wert: 7, tol: .04, ok: "Beide Seiten durch 4: x + 3 = 10. So viel bezahlt jeder. Auf beiden Seiten 3 weg: x = 7. Probe am Text: Jeder zahlt 7 + 3 = 10 €, alle vier zahlen 40 €.", nach: () => fertigBild($("s1"), () => bad("7 €")),
    fehler: [{ wert: 10, text: "10 € bezahlt jeder insgesamt. Darin steckt noch das Eis." }, { wert: 9.25, text: "Du hast nur ein Eis abgezogen. Es sind aber vier." }, { wert: 28, text: "28 € kostet der Eintritt für alle vier." }, { wert: 37, text: "Du hast nur 3 € abgezogen. Bezahlt haben aber alle vier." }, { wert: 13, text: "Du hast die 3 € dazugezählt. Sie stecken schon in den 10 €, die jeder bezahlt." }],
    sonst: "Wie viel bezahlt jeder insgesamt? Davon ist ein Teil für das Eis.", hilfen: ["Vor der Klammer steht mal 4. Teile beide Seiten durch 4: x + 3 = 10.", "Links stört die + 3. Nimm auf beiden Seiten 3 weg.", "10 − 3 = 7."] }]);

/* Bälle verteilen: Zwei Arten, dieselbe Menge */
function baelle(g1, g2, unten) {
  const add = leer($("t1"), unten ? 410 : 330); [[3, 10, "3 für jedes Kind", g1], [4, 2, "4 für jedes Kind", g2]].forEach(([n, rest, t, g], i) => {
    const y = 14 + i * 160; add(el("rect", { x: 8, y, width: 704, height: 146, rx: 10, fill: "var(--papier)", stroke: "var(--linie)", "stroke-width": 3 })); add(gross([26, y + 28], t, "", "start", 32)); add(gross([694, y + 28], `${rest} übrig`, "", "end", 32));
    ["Nora", "Paul"].forEach((k, q) => { const x = 50 + q * 170; add(kopf(k, x, y + 96, 1.05)); for (let b = 0; b < n; b++) add(ding("ball", x + 42 + (b % 2) * 26, y + 82 + Math.floor(b / 2) * 26)); }); add(gross([366, y + 92], "…", "", "middle", 40));
    for (let b = 0; b < rest; b++) add(ding("ball", 690 - (b % 5) * 26 - 10, y + 82 + Math.floor(b / 5) * 26)); if (g) add(bunt([476, y + 98], g, 38)); });
  if (unten) add(bunt([360, 374], unten, 42));
  $("t1").setAttribute("aria-label", `Zwei Bilder. Oben bekommt jedes Kind 3 Bälle, 10 bleiben übrig. Unten bekommt jedes Kind 4 Bälle, 2 bleiben übrig. Wie viele Kinder es sind, sieht man nicht.${unten ? " Gleichung: " + unten : ""}`);
}
baelle();
nacheinander($("a-ball"), [
  { frage: "Jedes Kind bekommt 3 Bälle, 10 bleiben übrig. Wie schreibst du die Anzahl aller Bälle?", ok: "x Kinder mit je 3 Bällen, dazu die 10 übrigen: 3x + 10. Beim zweiten Mal bekommt jedes Kind 4 Bälle, 2 bleiben übrig: 4x + 2. Es sind beide Male dieselben Bälle. Also ist 3x + 10 = 4x + 2.", nach: () => fertigBild($("t1"), () => baelle("3x + 10", "4x + 2", "3x + 10 = 4x + 2")),
    antworten: [["3x − 10", "Die 10 übrigen Bälle gehören auch der Trainerin. Sie kommen dazu."], ["3x + 10", null], ["3 + x + 10", "Jedes Kind bekommt 3 Bälle. Bei x Kindern sind das 3 mal x."], ["13x", "Dann würde jedes Kind 13 Bälle bekommen. Die 10 übrigen bekommt aber keiner."]] },
  { frage: "Löse 3x + 10 = 4x + 2. Wie viele Kinder sind es?", einheit: "Kinder", wert: 8, auch: 34, tol: .04, ok: "Auf beiden Seiten 3x weg: 10 = x + 2. Auf beiden Seiten 2 weg: 8 = x. Es sind 8 Kinder.",
    fehler: [{ wert: 12, text: "Aus 10 = x + 2 wird 10 − 2. Du hast die 2 dazugezählt." }, { wert: 1.14, tol: .02, text: "Du hast 3x und 4x zusammengezählt. Sie stehen auf verschiedenen Seiten. Nimm auf beiden Seiten 3x weg." }, { wert: 1.71, tol: .02, text: "Du hast 3x und 4x zusammengezählt. Sie stehen auf verschiedenen Seiten. Nimm auf beiden Seiten 3x weg." }], sonst: "x steht links und rechts. Nimm auf beiden Seiten 3x weg.", hilfen: ["Rechts stehen mehr x. Nimm auf beiden Seiten 3x weg: 10 = x + 2.", "Auf beiden Seiten 2 weg.", "10 − 2 = 8."] },
  { frage: "Wie viele Bälle hat die Trainerin?", einheit: "Bälle", wert: 34, tol: .04, ok: "8 Kinder mit je 3 Bällen und 10 übrige: 3 · 8 + 10 = 34. Probe mit dem zweiten Satz: 4 · 8 + 2 = 34. Beides passt.", nach: () => fertigBild($("t1"), () => baelle("24 + 10", "32 + 2", "34 = 34")),
    fehler: [{ wert: 8, text: "8 sind die Kinder. Gefragt sind die Bälle." }, { wert: 24, text: "24 Bälle sind verteilt. Dazu kommen die übrigen." }, { wert: 32, text: "32 Bälle sind verteilt. Dazu kommen die übrigen." }, { wert: 68, text: "Du hast beide Male zusammengezählt. Es sind aber dieselben Bälle." }], sonst: "Setz 8 für x in 3x + 10 ein.", hilfen: ["Setz 8 für x ein: 3 · 8 + 10.", "24 + 10 = 34."] }]);

/* Rückwärts: Gleichung als zwei gleich lange Streifen */
function rueckBild(a, g) { const add = leer($("c1"), 260); add(bunt([360, 44], g || "3x + 6 = 21", 48));
  const w = 645 * 5 / 21, z = 645 * 6 / 21; for (let i = 0; i < 3; i++) { add(el("rect", { x: 30 + i * (w + 5), y: 88, width: w, height: 62, rx: 7, fill: LILA, "fill-opacity": .2, stroke: LILA, "stroke-width": 3 })); add(gross([30 + i * (w + 5) + w / 2, 121], a, "t-z", "middle", 38)); }
  add(el("rect", { x: 30 + 3 * (w + 5), y: 88, width: z, height: 62, rx: 7, fill: BLAU, "fill-opacity": .2, stroke: BLAU, "stroke-width": 3 })); add(gross([30 + 3 * (w + 5) + z / 2, 121], "6", "t-gross", "middle", 38));
  add(el("rect", { x: 30, y: 168, width: 660, height: 62, rx: 7, fill: BLAU, "fill-opacity": .2, stroke: BLAU, "stroke-width": 3 })); add(gross([360, 201], "21", "t-gross", "middle", 38));
  $("c1").setAttribute("aria-label", `Gleichung: ${g || "3x + 6 = 21"}. Drei gleiche Streifen ${a} und ein Streifen 6 sind zusammen so lang wie ein Streifen 21.`); }
rueckBild("x");
auswahl($("a-rueck"), { frage: "Welche Geschichte passt zu 3x + 6 = 21?", antworten: [
  ["Ein Eis kostet 3 €, eine Pizza 6 €. Dazu kommt ein Kuchen. Zusammen kostet das 21 €.", false, "Hier ist nur der Kuchen unbekannt, und es gibt nur einen: 3 + 6 + x = 21."],
  ["Drei Freunde: Jeder kauft ein Eis und eine eigene Pizza für 6 €. Zusammen kostet das 21 €.", false, "Hier werden drei Pizzen bezahlt. In der Gleichung steht die 6 aber nur einmal. Es wäre 3 · (x + 6) = 21."],
  ["3 gleiche Eis und eine Pizza für 6 € kosten zusammen 21 €.", true, "3 Eis zu je x € sind 3x. Dazu kommt einmal die Pizza für 6 €. Aus 3x = 15 folgt x = 5: Ein Eis kostet 5 €. Das muss ein großes sein."]],
  dann: () => fertigBild($("c1"), () => rueckBild("5", "3 · 5 + 6 = 21")) });

/* ---------- 8 Üben ----------
   Jede Art liefert: text, start (Bild mit den Angaben), liste (Fragen), ok (Zahlen brauchbar). Geführt (g): zuerst die Gleichung wählen. */
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), mischen = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const NAMEN = ["Nora", "Paul", "Aylin", "Jonas", "Sara", "Max"], paar = () => mischen(NAMEN).slice(0, 2), MAL = { 2: "doppelt", 3: "dreimal", 4: "viermal" };
const S7 = (o, spiel) => spiel ? streifenSpiel($("s7"), o) : still($("s7"), o), A7 = (z, s, o) => fertigBild($("s7"), () => angaben($("s7"), z, s, o));
const ARTEN = {
  mal(g) { // B hat k-mal so viele wie A
    const [A, B] = paar(), was = wuerfel(["Muscheln", "Murmeln", "Fotos"]), tun = { Muscheln: "haben Muscheln gesammelt", Murmeln: "spielen mit Murmeln", Fotos: "haben Fotos gemacht" }[was], k = zf(2, 4), x = zf(4, 12), s = x * (k + 1), w = 480 / k - 5, gl = `x + ${k}x = ${s}`, bild = v => ({ zeilen: [{ n: A, t: [["x", v, w]] }, { n: B, t: Array.from({ length: k }, () => ["x", v, w]) }], summe: ["zusammen", `${s} ${was}`] });
    return { ok: x !== k && !(k === 2 && x === 8) && !(k === 3 && x === 10), text: `${A} und ${B} ${tun}. ${B} hat ${MAL[k]} so viele ${was} wie ${A}. Zusammen haben sie ${s} ${was}.`, start: () => A7([{ bild: A, t: A, w: g ? "x" : "" }, { bild: B, t: `${B}, ${MAL[k]} so viele`, w: "?" }], ["zusammen", `${s} ${was}`]), liste: [
      ...(g ? [{ frage: `x ist die Anzahl der ${was} von ${A}. Welche Gleichung passt?`, ok: `${A} hat x, ${B} hat ${k}x. Zusammen: ${gl}.`, nach: () => S7({ ...bild("x"), neu: 1, gl, glNeu: true }, true), antworten: mischen([[gl, null], [`x + ${k} = ${s}`, `„${MAL[k]} so viele“ heißt mal ${k}. Hier steht aber nur plus ${k}.`], [`${k}x = ${s}`, `Das ist nur die Anzahl von ${B}. ${s} haben aber beide zusammen.`]]) }] : []),
      { frage: `Wie viele ${was} hat ${B}?`, einheit: was, wert: k * x, ok: `${gl}, also ${k + 1}x = ${s} und x = ${x}. So viele hat ${A}. ${B} hat ${k} · ${x} = ${k * x}. Probe am Text: ${x} + ${k * x} = ${s}.`, nach: () => S7({ ...bild(String(x)), gl: `${x} + ${k * x} = ${s}` }),
        fehler: [{ wert: x, text: `x = ${x} stimmt. So viele hat aber ${A}. Gefragt ist ${B}.` }, { wert: s / k, tol: .06, text: `Du hast ${s} durch ${k} geteilt. ${A} hat aber auch einen Teil. Es sind ${k + 1} gleiche Teile.` }, { wert: s * k, text: `${s} haben schon beide zusammen.` }, { wert: s / 2, text: "Du hast halbiert. Dann hätten beide gleich viele." }, { wert: s - k, text: `„${MAL[k]} so viele“ heißt mal ${k}, nicht plus oder minus ${k}.` }],
        sonst: `Schreib zuerst auf: x ist die Anzahl von ${A}. Was hat dann ${B}?`, hilfen: [...(g ? [] : [`x ist die Anzahl von ${A}. Dann hat ${B} ${k}x. Zusammen: ${gl}.`]), `x + ${k}x sind ${k + 1}x. Also ${k + 1}x = ${s} und x = ${x}.`, `x ist die Anzahl von ${A}. ${B} hat ${k} · ${x} = ${k * x}.`] }] };
  },
  mehr(g) { // B ist d Jahre älter als A
    const [A, B] = paar(), d = zf(2, 9), x = zf(7, 16), s = 2 * x + d, gl = `x + x + ${d} = ${s}`, vonB = Math.random() < .5, bild = v => ({ zeilen: [{ n: A, t: [["x", v, 480 * x / (x + d)]] }, { n: B, t: [["x", v, 480 * x / (x + d)], ["z", String(d), 480 * d / (x + d)]] }], summe: ["zusammen", `${s} Jahre`] }), wer = vonB ? B : A, wert = vonB ? x + d : x;
    return { ok: d !== 6 && x !== 12 && d !== x, text: `${B} ist ${d} Jahre älter als ${A}. Zusammen sind sie ${s} Jahre alt.`, start: () => A7([{ bild: A, t: A, w: g ? "x" : vonB ? "" : "?" }, { bild: B, t: `${B}, ${d} Jahre älter`, w: vonB ? "?" : "" }], ["zusammen", `${s} Jahre`]), liste: [
      ...(g ? [{ frage: `x ist das Alter von ${A} in Jahren. Welche Gleichung passt?`, ok: `${A} ist x, ${B} ist x + ${d} Jahre alt. Zusammen: ${gl}.`, nach: () => S7({ ...bild("x"), neu: 1, gl, glNeu: true }, true), antworten: mischen([[gl, null], [`x + ${d} = ${s}`, `Das ist nur das Alter von ${B}. ${s} Jahre sind beide zusammen.`], [`x + ${d}x = ${s}`, `${d}x heißt ${d}-mal so alt. ${B} ist aber ${d} Jahre älter.`]]) }] : []),
      { frage: `Wie alt ist ${wer}?`, einheit: "Jahre", wert, ok: `Mit dem Alter von ${A} als x: 2x + ${d} = ${s}, also 2x = ${s - d} und x = ${x}. ${A} ist ${x}, ${B} ist ${x} + ${d} = ${x + d}. Probe am Text: ${x} + ${x + d} = ${s}.`, nach: () => S7({ ...bild(String(x)), gl: `${x} + ${x + d} = ${s}` }),
        fehler: [{ wert: vonB ? x : x + d, text: vonB ? `So alt ist ${A}. Gefragt ist ${B}.` : `So alt ist ${B}. Gefragt ist ${A}.` }, { wert: s / 2, text: "Du hast halbiert. Dann wären beide gleich alt." }, { wert: s - d, text: `2x = ${s - d} stimmt. Jetzt fehlt noch das Teilen.` }, { wert: s / 2 - d, text: `Nimm zuerst die ${d} Jahre weg und teile erst danach.` }, { wert: s / 2 + d, text: `Die ${d} Jahre stecken schon in den ${s}. Nimm sie zuerst weg und teile dann.` }],
        sonst: `Nimm das Alter von ${A} als x. Wie alt ist dann ${B}?`, hilfen: [...(g ? [] : [`x ist das Alter von ${A}. ${B} ist x + ${d}. Zusammen: ${gl}.`]), `x + x sind 2x: 2x + ${d} = ${s}. Auf beiden Seiten ${d} weg: 2x = ${s - d}.`, `x = ${x}. So alt ist ${A}.${vonB ? ` ${B} ist ${x} + ${d} = ${x + d}.` : ""}`] }] };
  },
  rueck() { // x bekannt, der Unterschied fehlt
    const [A, B] = paar(), a = zf(8, 15), d = zf(3, 11), s = 2 * a + d;
    return { ok: a !== d && a !== 12, rueck: true, text: `Diesmal kennst du ein Alter schon. ${A} ist ${a} Jahre alt. ${B} ist älter als ${A}. Zusammen sind sie ${s} Jahre alt.`, start: () => A7([{ bild: A, t: A, w: `${a} Jahre` }, { bild: B, t: `${B}, älter um`, w: "? Jahre" }], ["zusammen", `${s} Jahre`]), liste: [{ frage: `Um wie viele Jahre ist ${B} älter als ${A}?`, einheit: "Jahre", wert: d, ok: `${B} ist ${s} − ${a} = ${a + d} Jahre alt. Der Unterschied ist ${a + d} − ${a} = ${d}. Als Gleichung mit x für den Unterschied: ${a} + ${a} + x = ${s}.`, nach: () => S7({ zeilen: [{ n: A, t: [["z", String(a), 480 * a / (a + d)]] }, { n: B, t: [["z", String(a), 480 * a / (a + d)], ["x", String(d), 480 * d / (a + d)]] }], summe: ["zusammen", `${s} Jahre`], gl: `${a} + ${a} + ${d} = ${s}` }),
      fehler: [{ wert: a + d, text: `So alt ist ${B}. Gefragt ist, um wie viele Jahre ${B} älter ist als ${A}.` }, { wert: s + a, text: `${s} Jahre sind schon beide zusammen.` }, { wert: 2 * a, text: `Das ist zweimal das Alter von ${A}. Wie viel fehlt noch bis ${s}?` }], sonst: `Rechne zuerst aus, wie alt ${B} ist.`, hilfen: [`${B} ist so alt, wie von ${s} noch übrig bleibt: ${s} − ${a} = ${a + d}.`, `Unterschied: ${a + d} − ${a}.`, `${a + d} − ${a} = ${d}.`] }] };
  },
  weniger() { // Q kostet d € weniger als P
    const [p, P, pn, q, Q, qn] = wuerfel([["hose", "die Hose", "Hose", "shirt", "das T-Shirt", "T-Shirt"], ["rucksack", "der Rucksack", "Rucksack", "muetze", "die Mütze", "Mütze"]]), d = zf(6, 15), x = zf(24, 45), s = 2 * x - d, gl = `x + x − ${d} = ${s}`, vonP = Math.random() < .5, wert = vonP ? x : x - d, ein = { hose: "eine Hose", rucksack: "einen Rucksack" }[p], einQ = { shirt: "ein T-Shirt", muetze: "eine Mütze" }[q], von = { hose: "von der Hose", rucksack: "vom Rucksack" }[p], als = { hose: "die Hose", rucksack: "der Rucksack" }[p], gross1 = Q[0].toUpperCase() + Q.slice(1), wer = `${NAMEN[zf(0, 5)]}`;
    return { ok: true, text: `${wer} kauft ${ein} und ${einQ}. ${gross1} kostet ${d} € weniger als ${als}. Zusammen kosten beide ${s} €.`, start: () => A7([{ bild: p, t: pn, w: vonP ? "?" : "" }, { bild: q, t: `${qn}, ${d} € weniger`, w: vonP ? "" : "?" }], ["zusammen", `${s} €`]), liste: [{ frage: `Was kostet ${vonP ? P : Q}?`, einheit: "€", wert, ok: `Mit x für den Preis ${von} in Euro: ${gl}. Dann ist 2x = ${s + d} und x = ${x}. ${pn}: ${x} €, ${qn}: ${x} − ${d} = ${x - d} €. Probe am Text: ${x} + ${x - d} = ${s}.`, nach: () => S7({ zeilen: [{ n: "", bild: p, t: [["x", `${x} €`, 440]] }, { n: "", bild: q, t: [["x", `${x - d} €`, 440 * (x - d) / x - 5], ["w", `${d} €`, 440 * d / x]] }], summe: ["zusammen", `${s} €`], gl: `${x} + ${x - d} = ${s}` }),
      fehler: [{ wert: vonP ? x - d : x, text: `So viel kostet ${vonP ? Q : P}. Gefragt ist ${vonP ? P : Q}. Prüf am Text: Was ist billiger?` }, { wert: s / 2, text: "Du hast halbiert. Dann würden beide gleich viel kosten." }, { wert: s + d, text: `2x = ${s + d} stimmt. Jetzt fehlt noch das Teilen.` }, { wert: s - d, text: `Du hast ${d} von ${s} abgezogen. In den ${s} € stecken aber beide Preise.` }, { wert: s / 2 - d, text: `Du hast erst halbiert und dann ${d} abgezogen. Dann passt die Summe nicht mehr.` }, { wert: s / 2 + d, text: `Du hast erst halbiert und dann ${d} dazugezählt. Dann passt die Summe nicht mehr.` }],
      sonst: `Lies nach: Womit wird der Preis verglichen? Nimm diesen Preis als x.`, hilfen: [`x ist der Preis ${von} in Euro. ${gross1} kostet x − ${d}.`, `Zusammen: ${gl}. Also 2x − ${d} = ${s}.`, `Auf beiden Seiten ${d} dazu: 2x = ${s + d}. Also x = ${x}.`, ...(vonP ? [] : [`${qn}: ${x} − ${d} = ${x - d}.`])] }] };
  },
  umfang() { // Rechteck, lange Seite d m länger
    const d = zf(2, 6), x = zf(2, 9), U = 4 * x + 2 * d, lang = Math.random() < .6, wert = lang ? x + d : x;
    return { ok: x !== 5 && x !== d, text: `Ein Beet ist ein Rechteck. Die lange Seite ist ${d} m länger als die kurze. Der Zaun geht einmal ganz herum und ist ${U} m lang.`, start: () => fertigBild($("s7"), () => beet($("s7"), x, x + d, lang ? "" : "?", `${lang ? "?, " : ""}${d} m länger`, U)), liste: [{ frage: `Wie lang ist eine ${lang ? "lange" : "kurze"} Seite?`, einheit: "m", wert, ok: `Mit der kurzen Seite als x: x + x + ${d} + x + x + ${d} = ${U}, also 4x + ${2 * d} = ${U}. Dann ist 4x = ${4 * x} und x = ${x}. Kurze Seite ${x} m, lange Seite ${x + d} m. Probe am Text: ${x} + ${x + d} + ${x} + ${x + d} = ${U}.`, nach: () => fertigBild($("s7"), () => beet($("s7"), x, x + d, `${x} m`, `${x + d} m`, U)),
      fehler: [{ wert: lang ? x : x + d, text: `Das ist die ${lang ? "kurze" : "lange"} Seite. Gefragt ist die ${lang ? "lange" : "kurze"}.` }, { wert: (U - d) / 2 + (lang ? d : 0), text: "Du hast nur mit zwei Seiten gerechnet. Der Zaun geht an vier Seiten entlang." }, { wert: (U - d) / 4 + (lang ? d : 0), text: `Es gibt zwei lange Seiten. Also zweimal ${d} m.` }, { wert: U / 4, text: "Du hast durch 4 geteilt. Dann wären alle Seiten gleich lang." }, { wert: 4 * x, text: "Das sind vier kurze Seiten zusammen. Es fehlt noch das Teilen." }],
      sonst: "Nimm die kurze Seite als x. Schreib alle vier Seiten auf.", hilfen: [`x ist die kurze Seite in m. Die lange ist x + ${d}. Es gibt beide zweimal.`, `Vier x und zweimal ${d}: 4x + ${2 * d} = ${U}.`, `4x = ${4 * x}, also x = ${x}. Das ist die kurze Seite.`, ...(lang ? [`Lange Seite: ${x} + ${d} = ${x + d}.`] : [])] }] };
  },
  kaufen() { // n gleiche und eins dazu, eine Zahl ist überflüssig
    const n = zf(3, 6), p = zf(2, 5), x = zf(2, 4), s = n * x + p, zu = zf(17, 20), z = v => [{ bild: "brezel", t: `${n} Käsebrezeln, je`, w: v }, { bild: "saft", t: "1 Flasche Saft", w: `${p} €` }], uhr = weg => ({ extra: { bild: "uhr", t: "geschlossen ab", w: `${zu} Uhr`, weg } });
    return { ok: x !== p && n !== x && n !== p, text: `Eine Bäckerei schließt um ${zu} Uhr. ${NAMEN[zf(0, 5)]} kauft dort ${n} gleiche Käsebrezeln und eine Flasche Saft für ${p} €. Zusammen kostet das ${s} €.`, start: () => A7(z("?"), ["zusammen", `${s} €`], uhr(0)), liste: [{ frage: "Was kostet eine Käsebrezel?", einheit: "€", wert: x, ok: `Mit x für den Preis von einer Brezel in Euro: ${n}x + ${p} = ${s}, also ${n}x = ${n * x} und x = ${x}. Die Uhrzeit brauchst du nicht. Probe am Text: ${n} · ${x} € und ${p} € sind ${s} €.`, nach: () => A7(z(`${x} €`), ["zusammen", `${s} €`], uhr(1)),
      fehler: [{ wert: n * x, text: `So viel kosten alle ${n} Brezeln zusammen.` }, { wert: s / n, tol: .06, text: `Du hast ${s} durch ${n} geteilt. Darin steckt aber auch der Saft.` }, { wert: (s + p) / n, tol: .06, text: `Der Saft steckt schon in den ${s} €. Zieh ihn ab.` }, { wert: s - p - n, text: `${n}x heißt ${n} mal x. Teile, statt abzuziehen.` }],
      sonst: "Eine Zahl im Text brauchst du nicht. Welche?", hilfen: [`Die Uhrzeit brauchst du nicht. x ist der Preis von einer Brezel in Euro.`, `${n} Brezeln und der Saft: ${n}x + ${p} = ${s}.`, `Auf beiden Seiten ${p} weg: ${n}x = ${n * x}.`, `${n * x} : ${n} = ${x}.`] }] };
  },
  klammer() { // n Leute, jeder zahlt x und p
    const n = zf(3, 6), p = zf(2, 5), x = zf(6, 14), s = n * (x + p), leute = NAMEN.slice(0, n), z = v => [{ bild: "karte", t: `${n}-mal Eintritt, je`, w: v }, { bild: "eis", t: `${n}-mal Eis, je`, w: `${p} €` }];
    return { ok: !(n === 4 && p === 3) && x !== 7, text: `${n} Freunde gehen in den Zoo. Jeder bezahlt den Eintritt und dazu ${p} € für ein Eis. Alle zusammen bezahlen ${s} €.`, start: () => A7(z("?"), [`alle ${n} zusammen`, `${s} €`]), liste: [{ frage: "Was kostet der Eintritt für eine Person?", einheit: "€", wert: x, ok: `Mit x für den Eintritt in Euro: ${n} · (x + ${p}) = ${s}. Beide Seiten durch ${n}: x + ${p} = ${x + p}. Also x = ${x}. Probe am Text: Jeder zahlt ${x} + ${p} = ${x + p} €, alle ${n} zusammen ${s} €.`, nach: () => A7(z(`${x} €`), [`alle ${n} zusammen`, `${s} €`]),
      fehler: [{ wert: x + p, text: "So viel bezahlt jeder insgesamt. Darin steckt noch das Eis." }, { wert: (s - p) / n, tol: .06, text: `Du hast nur ein Eis abgezogen. Es sind aber ${n}.` }, { wert: n * x, text: `So viel kostet der Eintritt für alle ${n}.` }, { wert: s - p, text: `Bezahlt haben alle ${n}, nicht nur einer.` }, { wert: x + 2 * p, text: `Das Eis steckt schon in dem, was jeder bezahlt. Zieh die ${p} € ab.` }],
      sonst: "Wie viel bezahlt jeder insgesamt? Davon ist ein Teil für das Eis.", hilfen: [`Jeder bezahlt x + ${p}, und das ${n}-mal: ${n} · (x + ${p}) = ${s}.`, `Beide Seiten durch ${n}: x + ${p} = ${x + p}.`, `${x + p} − ${p} = ${x}.`] }] };
  }
};
const PLAN = ["mal", "mehr", "rueck", "umfang", "weniger", "kaufen", "klammer"];
let richtig = 0, zaehler = 0, fig = null;
function ueben() {
  const art = PLAN[zaehler] || wuerfel(PLAN.filter(a => a !== fig?.art)), g = zaehler < 2; zaehler++; $("ueb-neu").classList.remove("haupt");
  let a; do a = ARTEN[art](g); while (!a.ok); fig = { ...a, art, nr: 0 };
  a.start(); $("s7").closest(".rahmen").classList.remove("klebt"); $("ueb-gegeben").textContent = `${a.text} ${a.liste.at(-1).frage}`;
  nacheinander($("a-ueben"), a.liste, { offen: true, weiter: i => { fig.nr = i; }, dann: hilfe => {
    if (hilfe) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.liste[Math.min(fig.nr, fig.liste.length - 1)].wert; // für tools/pruefen.mjs

/* ---------- 9 Erwisch ihn, Ende ---------- */
const werk = (id, s, l) => angaben($(id), [{ bild: "saege", t: "Säge", w: s }, { bild: "lack", t: "Lack, 5 € weniger", w: l }], ["zusammen", "35 €"]);
werk("e1", "", ""); werk("e2", "x €", "?");
erwisch([["x ist der Preis der Säge in Euro.", "Diese Zeile stimmt. Der Lack wird mit der Säge verglichen, also ist x gut gewählt."], ["Der Lack kostet 5 − x.", null], ["Zusammen: x + 5 − x = 35", "Diese Zeile passt nicht zum Text, ja. Aber schon vorher stimmt eine Zeile nicht."], ["x − x fällt weg. Also 5 = 35. Ich suche die fehlenden 30 €.", "5 = 35 kann nicht stimmen, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 2: "Der Lack kostet x − 5.", 3: "Zusammen: x + x − 5 = 35", 4: "" }, tipp: "Setz für x einen Preis ein, zum Beispiel 10 €. Was kostet dann der Lack?", ok: "„5 € weniger als eine Säge“ heißt x − 5. Der Professor hat die Wörter der Reihe nach abgeschrieben." });
aufgabe($("a-erwisch"), { frage: "Was kostet die Dose Lack?", einheit: "€", wert: 15, tol: .04, dann: () => fertigBild($("e2"), () => werk("e2", "20 €", "15 €")),
  ok: "x ist der Preis der Säge in Euro. x + x − 5 = 35, also 2x = 40 und x = 20. Der Lack kostet 20 − 5 = 15 €. Probe am Text: 20 + 15 = 35.",
  fehler: [{ wert: 20, text: "20 € kostet die Säge. Gefragt ist der Lack." }, { wert: 17.5, text: "Du hast 35 halbiert. Dann würden beide gleich viel kosten." }, { wert: 12.5, text: "Du hast erst halbiert und dann 5 abgezogen. Prüf: Die Säge würde 17,50 € kosten, zusammen wären das nur 30 €." }, { wert: 30, text: "Du hast 35 − 5 gerechnet. In den 35 € steckt aber auch die Säge." }, { wert: 40, text: "2x = 40 stimmt. Jetzt fehlt noch das Teilen, und dann der Lack." }],
  sonst: "Nimm den Preis der Säge als x. Der Lack kostet dann x − 5.", hilfen: ["x ist der Preis der Säge in Euro. Der Lack kostet x − 5.", "Zusammen: x + x − 5 = 35. Also 2x − 5 = 35.", "Auf beiden Seiten 5 dazu: 2x = 40. Also x = 20, das ist die Säge.", "Der Lack kostet 20 − 5 = 15."] });

const neuBank = m => { hang($("sz"), { beine: [50, 90], brett: 1, prof: { x: 118, y: HANG(118), spiegel: -1 }, masse: m, haufen: false }); $("sz").setAttribute("aria-label", `Die Bank am Hang steht gerade. Linkes Bein: ${m[0]}. Rechtes Bein: ${m[1]}.`.replaceAll("?", "gesucht")); };
/* Vor der Lösung ist die Länge offen: Das Bein verblasst nach oben. Bekannte Beine sind im Maßstab der Latte. */
const planBank = links => { hang($("sz"), { latte: 1, beine: [50, 90], brett: null, prof: { x: 118, y: HANG(118), spiegel: -1 }, tiefer: true, haufen: false }); const add = e => $("sz").append(e);
  for (const [x, cm] of [[BL, links], [BR, 0]]) { const u = HANG(x);
    if (cm) { add(el("rect", { x: x - 9, y: u - cm * CM, width: 18, height: cm * CM, fill: "#c08a4a", stroke: "#6b4014", "stroke-width": 3 })); add(gross([x + 4, u - cm * CM - 26], `${cm} cm`, "", "start", 36)); continue; }
    for (let k = 0; k < 6; k++) add(el("rect", { x: x - 9, y: u - 12 - k * 12, width: 18, height: 8, fill: "#6b4014", opacity: .85 - k * .14 })); add(gross([x, u - 98], "?", "t-z", "middle", 44)); }
  $("sz").setAttribute("aria-label", `Der Professor steht am Hang. Rechts liegt der Boden 40 cm tiefer. Die Latte ist 140 cm lang. Linkes Bein: ${links ? links + " cm" : "gesucht"}. Rechtes Bein: gesucht.`); };
planBank(0);
async function sitzt() {
  const svg = $("sz"), M = ["50 cm", "90 cm"], B = o => hang(svg, { beine: [50, 90], masse: M, haufen: false, ...o }), sag = t => { $("blase-ende").textContent = t; $("blase-ende").hidden = false; }, sitz = { sitzt: true, x: 440, y: 263, w: 0 };
  $("ende-titel").textContent = "Geschafft. Das x steckt in dem, was du nicht weißt."; $("ende-rest").hidden = false; svg.setAttribute("aria-label", "Die Bank steht gerade, linkes Bein 50 cm, rechtes Bein 90 cm. Der Professor sitzt darauf. Sein Apfel rollt den Hang hinunter.");
  const ende = "„Die Bank ist gerade. Der Boden nicht.“"; svg.closest(".rahmen").classList.add("klebt");
  if (ruhig) { B({ prof: sitz, apfel: [660, 40] }); return sag(ende); }
  const saegt = { latte: 1, brett: null, masse: false, prof: { x: 118, y: HANG(118), spiegel: -1 } }; // dieselbe Latte wird zu den zwei Beinen
  await verlauf(400, u => B({ ...saegt, schnitt: Math.max(u, .01) })); await warte(1000); await verlauf(900, u => B({ ...saegt, schnitt: 1, flug: weich(u, 0, 1) })); neuBank(M); await warte(900);
  await verlauf(1400, u => { const x = 118 + 322 * u; B({ prof: { x, y: HANG(x), spiegel: -1, gang: u * 19 } }); });
  const hand = [362, 180], lege = 214; B({ prof: sitz, apfel: [hand[0], 0, hand[1]] }); sag("„Ich rutsche nicht!“"); await warte(1500);
  sag("„Den Apfel lege ich kurz auf den Boden.“"); await verlauf(700, u => B({ prof: sitz, apfel: [hand[0] + (lege - hand[0]) * u, -90 * u, hand[1] + (HANG(lege) - hand[1]) * u * u] })); await warte(500);
  await verlauf(2000, u => { const x = lege + 540 * u * u; B({ prof: sitz, apfel: [x, (x - lege) * 4.4 - 90] }); }); await warte(300); sag(ende);
}
nacheinander($("a-ende"), [
  { frage: "Wie lang muss das linke Bein sein?", einheit: "cm", wert: 50, tol: .4, ok: "x ist die Länge vom linken Bein in cm, das rechte ist x + 40. Aus x + x + 40 = 140 wird 2x = 100, also x = 50.", nach: () => planBank(50),
    fehler: [{ wert: 90, text: "90 cm ist das rechte Bein. Gefragt ist zuerst das linke." }, { wert: 30, text: "30 cm hatte der Professor gesägt. Damit war der Unterschied 80 cm statt 40 cm." }, { wert: 70, text: "70 cm ist die Hälfte. Dann wären beide Beine gleich lang." }, { wert: 100, text: "2x = 100 stimmt. Jetzt fehlt noch das Teilen." }],
    sonst: "Fang mit dem Satz an: x ist die Länge vom linken Bein in cm. Wie lang ist dann das rechte?", hilfen: ["x ist die Länge vom linken Bein in cm. Das rechte ist 40 cm länger: x + 40.", "Beide zusammen sind die ganze Latte: x + x + 40 = 140.", "2x + 40 = 140. Auf beiden Seiten 40 weg: 2x = 100.", "Beide Seiten durch 2: x = 50."] },
  { frage: "Wie lang muss das rechte Bein sein?", einheit: "cm", wert: 90, tol: .4, ok: "50 + 40 = 90. Probe am Text: Das rechte Bein ist 40 cm länger, und 50 + 90 = 140. Die ganze Latte ist verbraucht.", nach: sitzt,
    fehler: [{ wert: 110, text: "110 cm hatte der Professor gesägt. Rechne mit dem linken Bein von 50 cm." }, { wert: 40, text: "40 cm ist es länger. Wie lang ist es dann?" }, { wert: 100, text: "50 + 40 ist weniger als 100." }], sonst: "Das rechte Bein ist 40 cm länger als das linke.", hilfen: ["Das linke Bein ist 50 cm lang.", "50 + 40 = 90."] }]);

/* Gleichungen brechen nicht mitten in der Zeile um */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−·:=]) (?=[\dxy?(])/g, "\u00a0$1\u00a0").replace(/(\d|x) (?=€|✓|cm|km|m\b)/g, "$1\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-bank", { satz: "„80 cm Unterschied. Zum Rutschen ist die Bank sehr gut.“" });
nachHilfe("a-alter", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Bei mir war 5 gleich 35. Die Kasse wollte das nicht glauben.“" });
starten();
