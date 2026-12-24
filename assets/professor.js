"use strict";
/* Professor Daumen: eine Figur, ein Baum, ein Teich. Nur vor und nach dem Rechnen in Bewegung. */
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Die Figur ----------
   Ursprung zwischen den Füßen, Blick nach links, 160 hoch. Ankerpunkte: Schultern -10|-86 und 12|-86, Hüfte 0|-42, Kopfmitte 0|-114,
   offenes Auge -10|-116, vordere Hand -52|-99, Daumenspitze -54|-122, hintere Hand 17|-52.
   Mehrere Lektionen greifen in PROF hinein. Darum bleibt fest:
   - .bein1/.bein2: kein <g> darin, path in der Reihenfolge Hose, Socke, Schuh, der Schuh ganz am Ende.
   - .arm: nur ein circle (die Hand), der Daumen ganz am Ende. Der hintere Arm beginnt mit <path d="M12-86Q26-70.
   - .kopf ist das letzte Teil. Seine eigenen path sind erst Haare, dann Nase. Die Brille ist g[fill="#cfe8ff88"].
   - Nur Hex-Farben mit 3, 6 oder 8 Stellen, keine ids. */
const PROFFIGUR = (() => {
const PF = { rand: "#3b2c21", haut: "#f2c6a0", jacke: "#8d6538", vorn: "#9a7040", hose: ["#3a5682", "#2f4870"], socke: ["#d6402b", "#2f9c57"], schuh: ["#37312e", "#231f1d"] };
/* Haltungen in Grad: 0 = nach unten, + = nach vorn (links), 180 = nach oben.
   arm (vorn), arm2 (hinten): [Oberarm, Unterarm, Länge]. bein1, bein2: [Oberschenkel, Unterschenkel, Fuß, Länge]. hals: Verschiebung oder Neigung vom Kopf. koerper: verschieben und drehen. */
const HALTUNG = {
  peilt: { gesicht: "peilt" },
  steht: { arm: [14, 2], arm2: [-14, 4] },
  geht: { arm: [28, 52], arm2: [-42, -22], bein1: [30, 22, 12], bein2: [-14, -40, -34], koerper: "translate(0 2)" },
  sitzt: { arm: [6, -16, .95], arm2: [-38, -22], bein1: [84, 90, 74, 1.3], bein2: [122, 52, 46, 1.3], koerper: "translate(0 37) rotate(6)" },
  haengt: { arm: [162, 176, 1.72], arm2: [-160, -176, 1.72], bein1: [30, -18, -20], bein2: [4, -34, -26], gesicht: "erschrocken", hals: "translate(0 5)", hand: "faust" },
  erschrickt: { arm: [116, 200, 1.15], arm2: [-114, -200, 1.15], bein1: [16, -12], bein2: [-12, 14], gesicht: "erschrocken", vorn: true },
  verlegen: { arm: [14, 2], arm2: [-116, -214, 1.2], hals: "rotate(5 -1 -92)", gesicht: "verlegen" },
  kopfstand: { arm: [150, 176, 1.72], arm2: [-150, -176, 1.72], hand: "faust" },
  ruecken: { ruecken: true },
  stolz: { arm: [66, -42], arm2: [-66, 42], hals: "rotate(-3 -1 -92)", hand: "faust", gesicht: "stolz" }
};
const STEH = [0, 0, 0], zahl1 = n => Math.round(n * 10) / 10, paar = p => p.map(zahl1).join(" "), weiter = ([x, y], w, l) => [x - Math.sin(w * Math.PI / 180) * l, y + Math.cos(w * Math.PI / 180) * l];
const strich = (d, f = PF.rand, w = 1.4, mehr = "") => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}"${mehr}/>`, flaeche = (d, f = PF.haut, w = 1.4) => `<path d="${d}" fill="${f}" stroke="${PF.rand}" stroke-width="${w}"/>`;
const amGelenk = (p, w) => ` transform="translate(${paar(p)}) rotate(${zahl1(w)})"`;

/* Der Daumen zeigt uns den Nagel nicht wie bei „Daumen hoch“: Der Nagel sitzt hinten, zum Auge hin. */
const DAUMEN = `<g>${flaeche("M-57-101Q-58.4-107-57.2-110Q-59.4-118-55-119.6Q-49.6-120-50.2-112.6Q-50.8-107-47.6-101Z", PF.haut, 1.3)}${flaeche("M-52.4-118.6Q-50.2-117-50.8-112Q-53.6-112.6-52.4-118.6Z", "#fbe9dc", .8)}${strich("M-56.6-99.6q4 1.6 7.4 0M-57-96.4q3 1.4 5.6 .2", "#b07a54", 1.1)}</g>`;
function profArm(w, hinten, hand = "offen") {
  let d = "M12-86Q26-70 18-55", h = [17, -52], b = 12, ende = DAUMEN;
  if (w) { const [a, u, l = 1] = w, s = [hinten ? 12 : -10, -86], e = weiter(s, a, 22 * l); b = u; h = weiter(e, u, 22 * l); d = `M${paar(s)}L${paar(e)} ${paar(weiter(e, u, 22 * l - 5))}`; }
  else if (!hinten) { d = "M-10-86L-46-97.5"; h = [-52, -99]; b = 107; }
  if (w || hinten) ende = hand === "faust" ? "" : `<path${amGelenk(h, b)} d="M-4.2 0Q-4.6 7-3 9.6Q0 12 3 9.6Q4.6 7 4.2 0M-4.4 0Q-9 3-7.8 7.4Q-6 8.6-4.4 4.6" fill="${PF.haut}" stroke="${PF.rand}" stroke-width="1.2"/>`;
  return strich(d, PF.rand, 10.2) + strich(d, hinten ? PF.jacke : PF.vorn, 7.6) + strich("M-3.2-5h6.4", "#fff", 3, amGelenk(h, b)) + `<circle cx="${zahl1(h[0])}" cy="${zahl1(h[1])}" r="${w || hinten ? 5 : 6.2}" fill="${PF.haut}" stroke="${PF.rand}" stroke-width="1.2"/>` + ende;
}
function beinMass([a, b, f = 0, l = 1], n) {
  const X = n ? 7 : -7, huefte = [X * .74, -42], o = weiter(huefte, a, -7), k = weiter(huefte, a, 17 * l), u = weiter(k, b, 19 * l - 10), v = weiter(k, b, 19 * l);
  const kante = s => [[o, a], [k, (a + b) / 2], [u, b]].map(([p, w]) => paar(weiter(p, w + 90, 3.9 * s)));
  return { hose: `M${paar(o)}L${paar(k)} ${paar(u)}`, naht: [...kante(1), ...kante(-1).reverse()].join(" "), socke: `M${paar(u)}L${paar(v)}`, schuh: `translate(${paar([v[0] - X, v[1] + 6])}) rotate(${zahl1(f)} ${X} -6)` };
}
function profBein(w, n) {
  const t = beinMass(w, n), X = n ? 7 : -7, eckig = ' stroke-linecap="butt"';
  return strich(t.hose, PF.hose[n], 7.8, eckig) + `<polyline points="${t.naht}" fill="none" stroke="${PF.rand}" stroke-width="1.2"/>` + strich(t.socke, PF.socke[n], 5.8, eckig) + strich(`M${X + 1.4}-3.8L${X - 3}-3.4H${X - 7.6}`, PF.schuh[n], 6.8, ` transform="${t.schuh}"`);
}
/* Bein drehen, ohne es neu zu bauen: Was eine Lektion umgefärbt oder weggenommen hat, bleibt so. */
function beinStellen(b, w, n) {
  const t = beinMass(w, n), [hose, socke, schuh] = b.querySelectorAll("path");
  hose?.setAttribute("d", t.hose); b.querySelector("polyline")?.setAttribute("points", t.naht); socke?.setAttribute("d", t.socke); schuh?.setAttribute("transform", t.schuh);
}

/* Gesichter. Das linke Auge bleibt beim Peilen offen, dort beginnen die Linien. */
const auge = (x, r = 1, px = -1, py = 0) => `<ellipse cx="${x}" cy="-116.5" rx="${zahl1(3.7 * r)}" ry="${zahl1(4.3 * r)}" fill="#fff" stroke="${PF.rand}" stroke-width="1.1"/><circle cx="${zahl1(x + px)}" cy="${zahl1(py - 116.2)}" r="${r > 1 ? 1.7 : 2}" fill="#1d1a19"/>`;
const braue = d => strich(d, "#8f8779", 2.6);
const GESICHT = {
  freundlich: auge(-9.8) + auge(3.6) + braue("M-13.6-123q3-2 6-.8M.6-123.6q4-2.4 7.2.4") + strich("M-8.6-98.4Q-2.6-94.2 5.6-100.4", PF.rand, 1.7),
  peilt: auge(-9.8) + strich("M0-118L3.6-115.6L7.8-118.2M.8-113.2q3 1.2 6-.4", PF.rand, 1.8) + braue("M-13.6-123.2q3-2 6-.8M-.2-121.8q4-1.4 8 .6") + strich("M-8-98.2Q-2-95.4 4.4-99.4", PF.rand, 1.7),
  erschrocken: auge(-9.8, 1.2, -.6) + auge(4, 1.2, -.6) + braue("M-14.4-124.2q3-2.6 6-1.4M.8-125.4q4-1.8 7.2 1.4") + `<ellipse cx="-2.8" cy="-97.4" rx="2.9" ry="3.7" fill="#6b1d1d" stroke="${PF.rand}" stroke-width="1.1"/>`,
  verlegen: strich("M-12.6-109h1M5-109h4.6", "#e79a86", 4) + auge(-9.8, .95, 1.3, .6) + auge(3.6, .95, 1.4, .6) + braue("M-14-121.4L-8.2-123.8M1-124.4L8-121.2") + flaeche("M-8.4-99.4Q-1.4-97.8 6-101.6Q3.8-95-2-95Q-6.6-95.2-8.4-99.4Z", "#fff", 1.2),
  stolz: strich("M-13-115.4q3-4.2 6.2 0M0-115.4q3.6-4.4 7.4 0", PF.rand, 2) + braue("M-13.6-123.2q3-2.2 6-.8M.6-124q4-2.4 7.2.4") + flaeche("M-9-100.4Q-1.4-98.8 7-102.4Q5-94.4-2-94.4Q-7.4-94.6-9-100.4Z", "#fff", 1.2)
};
const HAARE = "M-15-107Q-22-105-27-99Q-27-107-24-111Q-30-110-35-105Q-33-115-26-119Q-32-122-38-120Q-33-129-25-129Q-28-136-33-139Q-26-142-17-138Q-19-146-23-151Q-13-150-7-144Q-5-153 1-160Q5-152 6-145Q12-152 21-154Q18-147 18-140Q26-144 34-143Q28-137 26-131Q34-131 39-125Q31-124 27-119Q33-115 36-107Q30-111 25-110Q28-105 28-97Q22-104 15-106Z";
const profKopf = g => flaeche(HAARE, "#f3f1ec", 1.5)
  + `<g>${flaeche("M12-117Q19-120 19.6-113.6Q19-107 12-108.4")}${flaeche("M-15-128Q-16.6-117-14.4-108Q-11.6-97.6-4.4-92Q-2-90.4 .8-92Q10-98.6 13-110Q14.6-119 13.6-129Q0-138-15-128Z")}</g><g class="gesicht">${GESICHT[g]}</g>`
  + flaeche("M-3.4-115.4Q-7-110.6-16.4-107.4Q-21-104.8-18.4-101.8Q-13.6-99.6-6.6-103")
  + `<g fill="#cfe8ff88" stroke="#25211f" stroke-width="2"><circle cx="-8.8" cy="-133.4" r="6.2"/><circle cx="5.8" cy="-134.4" r="6.2"/><path d="M12-134L18.6-123" fill="none"/></g>`
  + `<g class="ente" opacity="0"><ellipse cx="1" cy="-146" rx="13" ry="8" fill="#f7c600"/><circle cx="-9" cy="-155" r="7" fill="#f7c600"/><path d="M-15-155l-8 2l8 3z" fill="#e8730c"/><circle cx="-11" cy="-157" r="1.5"/></g>`;
const RUMPF = `${strich("M-1-86V-97", PF.rand, 9)}${strich("M-1-86V-97", PF.haut, 6.6)}`
  + flaeche("M-5.6-92Q-10.6-91.4-11.6-86L-10.6-68L-13.4-47Q0-44.4 14.6-47L11.8-68L13.4-86Q12-91.4 5-92Z", PF.jacke, 1.5) + `<path d="M-5.6-92L-1.4-71L5-92Z" fill="#fff"/><path d="M-1.4-90l-2.6 3.4l1.6 2l-1.8 8l2.8 5l3-5l-2-8l1.6-2z" fill="#c22a22"/>`
  + strich("M-5.6-92L-8-83L-1.4-70L7.4-83L5-92M-1.4-70V-46M-10.4-56h5.6v5.6M10.6-56h-5.6v5.6", "#5c3f20", 1.3);

/* Von hinten: Jacke ohne Kragen, Haare statt Gesicht */
const RUECKEN = flaeche("M-5.6-92Q-10.6-91.4-11.6-86L-10.6-68L-13.4-47Q0-44.4 14.6-47L11.8-68L13.4-86Q12-91.4 5-92Z", PF.jacke, 1.5) + strich("M.6-60V-46", "#5c3f20", 1.3);
const HINTERKOPF = flaeche(HAARE, "#f3f1ec", 1.5) + `<path d="M-16-110Q-14-94-9-90L-3-95L0-89L4-95L10-90Q15-96 17-110Z" fill="#f3f1ec" stroke="${PF.rand}" stroke-width="1.5"/><path d="M-19-112Q0-140 20-112L15-103H-15Z" fill="#f3f1ec"/>` + strich("M-10-122q3 8 1 15M2-126q2 9 0 19M12-121q0 7-3 13", "#c9c5ba", 1.8);

/* Beine mitten im Gehen, mit Knien. w: Stelle im Schritt, ein Schritt ist π. Läuft w rückwärts, geht er rückwärts. */
const schritt = (w, n, rest = 1) => { const a = w + n * Math.PI, ober = 25 * Math.sin(a) * rest, knie = 38 * Math.max(Math.cos(a), 0) * rest; return [ober, ober - knie, (ober - knie) * .55]; };
/* Baut die ganze Figur. h: Name aus HALTUNG, ein eigenes Objekt oder [Name, was anders ist], zum Beispiel ["steht", { gesicht: "erschrocken" }].
   Mit schritt: w geht er. Das ist für Szenen, die das ganze Bild immer neu zeichnen, etwa ["steht", { schritt: ms / 83 }]. */
function profBild(h = "peilt") {
  const o = typeof h === "string" ? HALTUNG[h] : Array.isArray(h) ? { ...HALTUNG[h[0]], ...h[1] } : { ...h }; if (o.schritt !== undefined) { o.bein1 = schritt(o.schritt, 0); o.bein2 = schritt(o.schritt, 1); }
  const k = o.koerper ? ` transform="${o.koerper}"` : "", n = o.hals ? ` transform="${o.hals}"` : "";
  const arm = `<g class="arm">${profArm(o.arm, false, o.hand)}</g>`, arm2 = profArm(o.arm2, true, o.hand);
  return `<g class="p"><g class="koerper"${k}>${o.vorn || !o.arm2 ? "" : arm2}<g class="bein1">${profBein(o.bein1 || STEH, 0)}</g><g class="bein2">${profBein(o.bein2 || STEH, 1)}</g>${o.ruecken ? RUECKEN : RUMPF}${o.arm2 ? "" : arm2}${o.vorn ? "" : arm}<g class="kopf"${n}>${o.ruecken ? HINTERKOPF : profKopf(o.gesicht || "freundlich")}</g>${o.vorn ? arm2 + arm : ""}</g></g>`;
}
return { HALTUNG, GESICHT, PF, strich, beinStellen, schritt, profKopf, profBild };
})();
const profBild = PROFFIGUR.profBild, PROF = profBild();
/* Eine Figur, die schon im Bild steht, anders hinstellen. g: das Element, in das PROF gesetzt wurde. h: wie bei profBild */
function profHaltung(g, h) { const p = g.querySelector(".p"), alt = p.querySelector(".ente"), da = alt?.style.opacity || alt?.getAttribute("opacity") || 0; p.outerHTML = PROFFIGUR.profBild(h); const neu = g.querySelector(".ente"); if (neu) neu.style.opacity = da; }
/* Nur das Gesicht wechseln: freundlich, peilt, erschrocken, verlegen, stolz */
function profGesicht(g, name) { g.querySelector(".gesicht").innerHTML = PROFFIGUR.GESICHT[name]; }

const TANNE = `<rect x="98" y="205" width="16" height="40" fill="#7a4b2a"/>
<path d="M50 212L106 130L162 212ZM62 165L106 90L150 165ZM76 118L106 45L136 118Z" fill="#2f7d46"/>`;

function buehne(ziel, name) {
  ziel.innerHTML = `<svg viewBox="0 0 720 300" role="img" aria-label="${name}">
  <rect width="720" height="300" fill="#cdeafc"/><circle cx="430" cy="44" r="26" fill="#ffd23f"/>
  <path d="M0 238Q200 224 420 238T720 234V300H0Z" fill="#8cc36c"/>${TANNE}
  <defs><clipPath id="ueber-${ziel.id}"><path d="M0-50H720V256H672Q590 276 508 256H0Z"/></clipPath></defs>
  <ellipse cx="590" cy="256" rx="96" ry="20" fill="#4a9ad0"/>
  <g class="peilen" stroke="#8a1660" stroke-width="2.5" stroke-dasharray="7 6" opacity="0"><path class="oben"/><path class="unten"/></g>
  <g clip-path="url(#ueber-${ziel.id})"><g class="platz" stroke-linecap="round" stroke-linejoin="round">${PROF}</g></g>
  <g class="tropfen" fill="#4a9ad0" opacity="0"><circle cx="545" cy="215" r="6"/><circle cx="560" cy="190" r="5"/><circle cx="590" cy="180" r="7"/><circle cx="622" cy="192" r="5"/><circle cx="640" cy="216" r="6"/></g>
  <path class="ast" d="M150 196l34 6m-14-3l6-10m-2 11l8 9" stroke="#2f7d46" stroke-width="6" fill="none" stroke-linecap="round" opacity="0"/></svg>`;
  return s => ziel.querySelector(s);
}
const ort = (x, y, w = 0) => `translate(${x}px,${y}px) rotate(${w}deg)`;
function bewege(e, bilder, ms, extra = {}) {
  const letzter = bilder[bilder.length - 1];
  if (ruhig) { Object.assign(e.style, letzter); return Promise.resolve(); }
  return e.animate(bilder, { duration: ms, fill: "forwards", easing: "ease-in-out", ...extra }).finished;
}
/* Beine laufen lassen, mit Knien. q sucht in der Figur. Ein Schritt dauert 260 ms. vor: -1 = rückwärts */
function laufen(q, ms, vor = 1) {
  if (ruhig) return;
  const b = [q(".bein1"), q(".bein2")], t0 = performance.now(); if (!b[0] || !b[1]) return;
  const nr = b[0].lauf = (b[0].lauf || 0) + 1;
  requestAnimationFrame(function s(t) {
    if (b[0].lauf !== nr) return;
    const da = Math.max(t - t0, 0), rest = Math.min((ms - da) / 160, da / 120, 1);
    b.forEach((e, n) => PROFFIGUR.beinStellen(e, da < ms ? PROFFIGUR.schritt(vor * da / 260 * Math.PI, n, rest) : [0, 0, 0], n));
    if (da < ms && b[0].isConnected) requestAnimationFrame(s);
  });
}

const warte = ms => new Promise(f => setTimeout(f, ruhig ? 0 : ms));
let filmLauf = 0;
/* Nach dem Baum: Er steigt heraus, entschuldigt sich beim Baum, ein Ast wehrt sich. */
async function szeneRettung(ziel, blase, spruch) {
  const q = buehne(ziel, "Professor Daumen steigt aus dem Teich, geht zum Baum und verbeugt sich. Ein Ast trifft ihn am Kopf."), p = q(".platz");
  profHaltung(p, "steht"); q(".ente").style.opacity = 1;
  await bewege(p, [{ transform: ort(590, 325) }, { transform: ort(500, 248) }], 900);
  laufen(q, 1700);
  await bewege(p, [{ transform: ort(500, 248) }, { transform: ort(245, 248) }], 1700, { easing: "linear" });
  blase.textContent = spruch; blase.hidden = false;
  await bewege(p, [{ transform: ort(245, 248) }, { transform: ort(245, 248, -24) }], 700);
  bewege(q(".ast"), [{ opacity: 0, transform: "translate(-40px,0)" }, { opacity: 1, transform: "translate(0,-45px)" }], 220);
  profGesicht(p, "erschrocken"); await bewege(p, [{ transform: ort(245, 248, -24) }, { transform: ort(258, 248, 10) }, { transform: ort(250, 248, 0) }], 600); profGesicht(p, "verlegen");
}
/* Schluss: Auge, Daumen und Baum als Strahlensatz-Figur, Z am Auge. Die Ente ist geblieben. */
function szeneEnde(ziel, blase, spruch) {
  const q = buehne(ziel, "Professor Daumen peilt über den Daumen zum Baum. Vom Auge gehen zwei Linien aus, das Auge ist mit Z beschriftet."), x = 440;
  q(".platz").style.transform = ort(x, 246); q(".ente").style.opacity = 1; q(".peilen").style.opacity = 1;
  q(".oben").setAttribute("d", `M${x - 10} 131L106 45`); q(".unten").setAttribute("d", `M${x - 10} 131L106 245`);
  q("circle").setAttribute("cx", 300);
  q("svg").insertAdjacentHTML("beforeend", `<g style="font:700 34px system-ui"><text x="${x + 44}" y="142" style="fill:#8a1660;stroke:#fff">Z</text></g>`);
  blase.textContent = spruch; blase.hidden = false;
}

/* Denkblase ohne Worte für den Anfang jedes Films (docs/professor.md, „Mathefrage zuerst“). x, y, b, h = Kasten der Wolke, kopf = Punkt neben seinem Kopf, op = Deckkraft.
   Gibt eine Gruppe zurück, in die der Inhalt gezeichnet wird. Innen sind rund 12 % Rand auf jeder Seite freizuhalten. */
function gedankenblase(add, { x, y, b, h, kopf, op = 1 }) {
  const g = el("g", { opacity: op }), D = "#24221f", mitte = [x + b / 2, y + h / 2], c = (p, q, r, a) => g.append(el("circle", { cx: p, cy: q, r, ...a }));
  const n = Math.max(8, Math.round((b + h) / 45)), W = Array.from({ length: n }, (_, i) => { const w = 2 * Math.PI * i / n; return [mitte[0] + (b / 2 - h * .2) * Math.cos(w), mitte[1] + h * .3 * Math.sin(w), h * .2 * (1 + .12 * (i % 2))]; });
  const rand = W.reduce((m, p) => Math.hypot(p[0] - kopf[0], p[1] - kopf[1]) < Math.hypot(m[0] - kopf[0], m[1] - kopf[1]) ? p : m), l = Math.hypot(rand[0] - kopf[0], rand[1] - kopf[1]) || 1, frei = Math.max(l - rand[2], 0);
  for (const [u, r] of [[.25, 6], [.62, 10]]) c(kopf[0] + (rand[0] - kopf[0]) * frei * u / l, kopf[1] + (rand[1] - kopf[1]) * frei * u / l, r, { fill: "#fff", stroke: D, "stroke-width": 3 });
  for (const [p, q, r] of W) c(p, q, r, { fill: "#fff", stroke: D, "stroke-width": 7 });
  for (const [p, q, r] of W) c(p, q, r, { fill: "#fff" });
  g.append(el("ellipse", { cx: mitte[0], cy: mitte[1], rx: b / 2 - h * .2, ry: h * .32, fill: "#fff" }));
  add(g); return g;
}

/* Erste Seite einer Lektion: Auf derselben Bühne läuft erst der Film, dann ist der Schüler dran.
   Im HTML: .seite.film mit film-bild, film-blase, zwischen, film-weiter, film-nochmal, film-noch, prof-aus, film-auftrag. */
let profAn = true;
/* Szene als 3D-Film aus assets/filme/: NAME.webm, NAME.mp4, NAME-anfang.jpg, NAME-ende.jpg.
   Lässt er sich nicht abspielen oder soll sich weniger bewegen, steht sein Schlussbild da. */
/* Erzählsätze, die unter dem Bild mitlaufen: FILM: [[ab Sekunde, "deutsch", "English"], …]. Höchstens 60 Zeichen, nie die Lösung (docs/lektionen-gestalten.md). */
const ERZAEHLT = {
  "aehnlichkeit-1": [[0, "Er will die Hundetür in groß. Wie breit wird sie?", "He wants a big version of the dog door. How wide is it?"], [3.5, "Er macht sie 140 cm höher und 140 cm breiter.", "He makes it 140 cm taller and 140 cm wider."], [7.5, "Auch der Türknauf bekommt 140 cm dazu.", "The doorknob gets 140 cm added too."], [11, "Er will hinein und dreht am Knauf.", "He wants to get in and turns the knob."], [13.5, "Der Knauf dreht sich. Und er dreht sich mit.", "The knob turns. And he turns with it."], [16.5, "Überall + 140 cm ist falsch: Das ist eine andere Form.", "Adding 140 cm everywhere is wrong: the shape changes."], [19.3, "Wie breit wird die Tür, wenn sie dieselbe Form haben soll?", "How wide is the door if it should keep the same shape?"]],
  "binome-1": [[0, "Wie viel Netz braucht das ganze Salatbeet?", "How much net does the whole lettuce bed need?"], [3, "Er rechnet 5² + 2² = 29 und holt zwei Netze.", "He works out 5² + 2² = 29 and gets two nets."], [7, "Am Abend legt er beide Netze auf das Beet.", "In the evening he lays both nets on the bed."], [10.5, "Am Morgen sitzen Hühner genau in den Lücken.", "In the morning, hens sit right in the gaps."], [13, "Er schläft noch halb und glaubt, er erntet Salat.", "Still half asleep, he thinks he is picking lettuce."], [17, "Ganzes Beet = 5² + 2² ist falsch: Zwei Streifen fehlen.", "Whole bed = 5² + 2² is wrong: two strips are missing."], [19.5, "Wie viel Netz braucht das ganze Beet wirklich?", "How much net does the whole bed really need?"]],
  "bruchgleichungen-1": [[0, "Jeder trägt 10 kg. Der Professor will nur 5 kg.", "Each carries 10 kg. The professor only wants 5 kg."], [3.0, "Er denkt: halb so viele Leute, also halb so viel Gewicht.", "He thinks: half the people, so half the weight."], [6.3, "2 tragen. Jetzt hat jeder 20 kg.", "2 carry it. Now each has 20 kg."], [8.8, "Er denkt wieder: halb so viele, also halb so viel Gewicht.", "He thinks again: half as many, so half the weight."], [11.3, "Allein hebt er nur ein Ende. Es geht im Kreis.", "Alone he lifts only one end. He walks in a circle."], [16.7, "„2 Leute, jeder 5 kg“ war falsch: Das sind nur 10 kg.", "“2 people, 5 kg each” was wrong: that is only 10 kg."], [19.5, "Das Sofa wiegt 40 kg. Wie viele tragen, wenn jeder 5 kg hat?", "The sofa weighs 40 kg. How many people, if each has 5 kg?"]],
  "brueche-plus-1": [[0, "Wie lang muss die Hütte für beide Tiere sein?", "How long must the hut be for both pets?"], [3.5, "Er denkt: 1 + 1 = 2 und 2 + 3 = 5, also 2/5 m.", "He thinks: 1 + 1 = 2 and 2 + 3 = 5, so 2/5 m."], [8, "Der Dackel allein ist schon länger als die Hütte.", "The dog alone is already longer than the hut."], [11.5, "Er schiebt auch noch die Katze hinein.", "He pushes the cat in as well."], [14, "Und weg ist die Hütte.", "And off goes the hut."], [17, "2/5 m ist falsch: Schon der Dackel allein ist länger.", "2/5 m is wrong: the dog alone is longer."], [19.5, "Dackel 1/2 m, Katze 1/3 m: Wie lang muss die Hütte sein?", "Dog 1/2 m, cat 1/3 m: how long must the hut be?"]],
  "dreieck-trapez-1": [[0, "Wie viel Rasen braucht das Beet?", "How much lawn does this bed need?"], [3, "Er rechnet wie beim Rechteck: 12 · 5 = 60.", "He works it out like a rectangle: 12 × 5 = 60."], [7, "Er stopft die 60 m² Rasen in das Beet.", "He stuffs the 60 m² of lawn into the bed."], [11.5, "Er tritt die Beule platt. Da kommt die nächste.", "He stamps the bump flat. Up comes the next one."], [15.2, "Zu viel Rasen! Der Rasen hebt ihn hoch.", "Too much lawn! The lawn lifts him up."], [17, "12 · 5 ist falsch: Die 5 m sind schräg gemessen.", "12 × 5 is wrong: the 5 m is measured along the slant."], [19.5, "Wie viel Rasen passt genau in das Beet?", "How much lawn fits the bed exactly?"]],
  "dreisatz-1": [[0, "3 Brezen kosten 4,50 €. Was kosten 7?", "3 pretzels cost €4.50. How much do 7 cost?"], [3.5, "Er denkt: 4 Brezen mehr, also 4 € mehr.", "He thinks: 4 more pretzels, so €4 more."], [7.5, "Für jede neue Breze gibt er nur 1 €.", "He pays only €1 for each new pretzel."], [11.5, "Für 1 € bekommt er nur winzige Brezen.", "For €1 he only gets tiny pretzels."], [13.5, "Er steckt sich eine Breze an wie einen Ring.", "He puts a pretzel on his finger like a ring."], [16.5, "1 € ist falsch: Jede Breze kostet so viel wie die anderen.", "€1 is wrong: each pretzel costs as much as the others."], [20.1, "3 Brezen kosten 4,50 €. Was kosten 7?", "3 pretzels cost €4.50. How much do 7 cost?"]],
  "durchschnitt-1": [[0, "Alle vier wollen gleich viel. Wie viel bekommt jeder?", "All four want the same. How many does each get?"], [3.5, "Er rechnet 7 + 5 + 3 = 15 und 15 : 3 = 5.", "He works out 7 + 5 + 3 = 15 and 15 ÷ 3 = 5."], [8, "Jedes Kind bekommt 5 Pfannkuchen.", "Each child gets 5 pancakes."], [11, "Für ihn selbst ist nichts mehr da.", "There is nothing left for him."], [13.5, "Er nimmt trotzdem Sirup.", "He has some syrup anyway."], [16, "15 : 3 ist falsch: Er hat sich selbst vergessen.", "15 ÷ 3 is wrong: he forgot to count himself."], [19, "Die Ente kommt noch dazu. Wie viel bekommt jetzt jeder?", "Now the duck joins in. How many does each get?"]],
  "formeln-umstellen-1": [[0, "Der Eimer reicht für 28 m². Wie lang muss die Schnur sein?", "The paint covers 28 m². How long must the string be?"], [4, "Er rechnet rückwärts: erst √, dann : π.", "He works backwards: first √, then ÷ π."], [8.2, "Er denkt, der Eimer ist leer. Da ist noch viel drin!", "He thinks the bucket is empty. There is a lot left!"], [12.1, "Er setzt ihn als Hut auf.", "He puts it on as a hat."], [14.5, "", ""], [16.5, "Zuerst √ ist falsch: Die Reihenfolge stimmt nicht.", "√ first is wrong: the order is not right."], [19.6, "Wie lang muss die Schnur für 28 m² sein?", "How long must the string be for 28 m²?"]],
  "geraden-1": [[0, "Er will 3 Stunden Boot fahren. Was kostet das?", "He wants the boat for 3 hours. What does it cost?"], [4, "Er zählt nur die Stunden: 2 + 2 + 2 = 6.", "He only counts the hours: 2 + 2 + 2 = 6."], [7.5, "Er zahlt 6 €.", "He pays €6."], [9.8, "Die 10 € vom Start fehlen. Er fährt trotzdem los.", "The €10 to start is missing. He pedals off anyway."], [13, "Dann fährt der Steg eben mit.", "So the jetty comes along."], [16, "6 € für 3 Stunden ist falsch: Mit dem Start sind es 16 €.", "€6 for 3 hours is wrong: with the start fee it is €16."], [19.5, "Morgen hat er 18 €. Wie viele Stunden kann er fahren?", "Tomorrow he has €18. How many hours can he ride?"]],
  "geradengleichung-1": [[0, "Der Pfeil soll zum Bahnhof zeigen. Reicht ein Nagel?", "The arrow should point to the station. Is one nail enough?"], [3.5, "Er denkt: Ein Nagel hält die Richtung fest.", "He thinks: One nail will hold the direction."], [6.5, "Ein Vogel setzt sich darauf. Der Pfeil dreht sich.", "A bird lands on it. The arrow turns."], [10, "Jetzt zeigt der Pfeil nach unten. Also gräbt er.", "Now the arrow points down. So he digs."], [13.5, "Hinter ihm fährt der Zug ab.", "Behind him, the train leaves."], [16, "„Ein Nagel reicht“ ist falsch: Der Pfeil dreht sich.", "“One nail is enough” is wrong: the arrow turns."], [19.5, "Der Pfeil soll zur Uhr zeigen. Wo kommt der zweite Nagel hin?", "The arrow should point to the clock. Where does nail two go?"]],
  "geteilt-1": [[0, "56 Bonbons für 8 Kinder. Wie viele bekommt jedes Kind?", "56 sweets for 8 children. How many does each child get?"], [4, "Er teilt aus: eins für dich, eins für mich.", "He shares: one for you, one for me."], [8, "Eins für dich, eins für mich. Immer so weiter.", "One for you, one for me. On and on."], [11.5, "Nur noch 1 Bonbon. Für wen ist es?", "Only 1 sweet left. Who is it for?"], [13.8, "", ""], [14.75, "Für ihn selbst.", "For himself."], [16, "Nicht gerecht! 1 Runde: 8 für ihn, 1 für jedes Kind.", "Not fair! 1 round: 8 for him, 1 for each child."], [19.5, "Alles zurück! Wie viele bekommt jedes der 8 Kinder?", "All back! How many does each of the 8 children get?"]],
  "gleichungen-1": [[0, "Wie schwer ist die Kiste?", "How heavy is the box?"], [2.5, "Er will links nur die Kiste haben.", "On the left he wants only the box."], [5, "Er denkt: Kiste = 8 Blöcke.", "He thinks: box = 8 blocks."], [7.5, "8 ist falsch: Er drückt. Die Kiste ist leichter.", "8 is wrong: he pushes. The box is lighter."], [10.35, "", ""], [12.2, "Wie schwer ist die Kiste allein?", "How heavy is the box on its own?"]],
  "hoehensatz-1": [[0, "Der Strauß ist 2,5 m groß. Passt er unter das Dach?", "The ostrich is 2.5 m tall. Does it fit under the roof?"], [3.5, "Er denkt: Das Dach ist 2,5 m hoch, die Mitte von 1 und 4.", "He thinks: The roof is 2.5 m high, halfway between 1 and 4."], [7.5, "Der Kopf kommt oben aus dem Dach.", "The head comes out through the top."], [10.5, "Dann ist der Kopf jetzt eben der Schornstein.", "Then the head is just the chimney now."], [13.3, "Jetzt frisst der Strauß das Dach.", "Now the ostrich is eating the roof."], [16, "2,5 m ist falsch: Der Stab schaut oben heraus.", "2.5 m is wrong: the pole sticks out at the top."], [19, "Oben ist ein rechter Winkel. Wie hoch ist das Dach?", "There is a right angle at the top. How high is the roof?"]],
  "kegel-1": [[0, "Wie viele spitze Tüten füllen den Becher?", "How many cones fill the cup?"], [2.75, "Beide sind gleich hoch, oben gleich breit.", "Same height, same width at the top."], [5.55, "Er denkt: Eine Tüte reicht.", "He thinks: one cone is enough."], [8.8, "1 Tüte ist falsch: In die spitze Tüte passt weniger.", "1 cone is wrong: the pointed cone holds less."], [12.2, "Wie viele spitze Tüten füllen den Becher?", "How many cones fill the cup?"]],
  "klammern-1": [[0, "Wie viele Bretter bleiben für den Steg?", "How many boards are left for the pier?"], [3.4, "8 Bretter für die Bank, 5 für den Tisch.", "8 boards for the bench, 5 for the table."], [7.0, "Er denkt: 17 Bretter sind noch da.", "He thinks: 17 boards are still there."], [10.4, "", ""], [14.8, "17 ist falsch: Auch die 5 gehen weg.", "17 is wrong: the 5 boards go away too."], [16.9, "Wie viele Bretter bleiben für den Steg?", "How many boards are left for the pier?"]],
  "koerper-zusammen-1": [[0, "Wie viele Liter Bonbons passen in das Glas mit Spitze?", "How many litres of sweets fit into the pointed jar?"], [3.5, "Er denkt: Unten so breit wie oben, also 14 Liter.", "He thinks: as wide below as above, so 14 litres."], [6, "Das Glas ist voll. Es sind Bonbons übrig.", "The jar is full. There are sweets left over."], [8, "Neben der Spitze ist noch Platz!", "There is still room around the tip!"], [9.7, "Das Kind schüttet den Rest dazu. Er hält ihn fest.", "The child pours in the rest. He holds it in place."], [12, "Eine Fliege kommt.", "A fly arrives."], [14, "Die Kinder nehmen sich Bonbons.", "The children help themselves to sweets."], [16, "14 Liter ist falsch: Unten wird das Glas schmal.", "14 litres is wrong: the jar gets narrow at the bottom."], [19, "Er hält immer noch fest. Wie viele Liter passen ins Glas?", "He is still holding on. How many litres fit into the jar?"]],
  "konstruieren-1": [[0, "Wohin muss der Bock, damit nichts kippt?", "Where must the stand go so nothing tips?"], [3.4, "Er schätzt die Mitte mit dem Daumen.", "He uses his thumb to guess the middle."], [6, "Die Stelle ist falsch: zu weit links!", "This spot is wrong: too far left!"], [8.9, "Die Stelle ist falsch: zu weit rechts!", "This spot is wrong: too far right!"], [12.2, "Wieder nicht genau die Mitte.", "Again, not exactly the middle."], [16.3, "Wie findet man die Mitte genau, ohne zu messen?", "How do you find the exact middle without measuring?"]],
  "koordinaten-1": [[0, "Wohin soll die Torte? Wo genau steht er?", "Where should the cake go? Where exactly is he?"], [3.5, "Er zählt zuerst nach oben und sagt: „2 und 5“.", "He counts up first and says: “2 and 5”."], [8, "Die Drohne fliegt 2 nach rechts und 5 nach oben.", "The drone flies 2 right and 5 up."], [11.5, "Jetzt soll sie ihn zur Torte bringen: „2 und 5“.", "Now it should take him to the cake: “2 and 5”."], [14.5, "", ""], [17, "„Zuerst nach oben“ ist falsch: Die 1. Zahl geht nach rechts.", "“Up first” is wrong: The 1st number goes right."], [20.6, "Wo genau steht der Professor?", "Where exactly is the professor?"]],
  "kreis-1": [[0, "Wie lang muss das Band außen um die Torte sein?", "How long must the ribbon around the cake be?"], [3.5, "Er legt das Band quer: 2 m hin, 2 m zurück, also 4 m.", "He lays the ribbon across: 2 m there, 2 m back, so 4 m."], [8.0, "Das Band ist zu kurz. Vorne ist eine Lücke.", "The ribbon is too short. There is a gap in front."], [11.0, "Er dreht die Lücke nach hinten.", "He turns the gap to the back."], [14.8, "Die Lücke kommt wieder nach vorne.", "The gap comes back to the front."], [17.5, "Außen herum sind es nicht 4 m, sondern mehr.", "All the way round it is not 4 m, but more."], [20.5, "Die Torte ist 2 m breit. Wie lang muss das Band sein?", "The cake is 2 m wide. How long must the ribbon be?"]],
  "kreisteile-1": [[0, "Wie viel cm² hat das Stück mit 60 Grad?", "How many cm² is the 60 degree slice?"], [2.75, "Die ganze Pizza hat 2826 cm².", "The whole pizza is 2826 cm²."], [5.25, "Er denkt: Das Stück ist 2826 mal 60.", "He thinks: the slice is 2826 times 60."], [8.6, "", ""], [9.9, "„Mal 60“ ist falsch: Das ist mehr als die ganze Pizza.", "“Times 60” is wrong: that is more than the whole pizza."], [13.4, "Wie viel cm² hat das Stück mit 60 Grad?", "How many cm² is the 60 degree slice?"]],
  "kugel-1": [[0, "Wie viel Leder braucht der Ball?", "How much leather does the ball need?"], [3.5, "Von links sieht er einen Kreis.", "From the left he sees a circle."], [6.75, "Er denkt: Zwei Kreise reichen.", "He thinks: two circles are enough."], [9.95, "", ""], [10.4, "2 Kreise sind falsch: In der Mitte fehlt Leder.", "2 circles are wrong: leather is missing in the middle."], [12.9, "Er zieht fest am Faden.", "He pulls hard on the thread."], [15.25, "", ""], [19.75, "Wie viele Kreise braucht der ganze Ball?", "How many circles does the whole ball need?"]],
  "logarithmus-1": [[0, "Er will die Sterne sehen. Wann reicht sein Geld?", "He wants to see the stars. When will he have enough money?"], [4.0, "Er denkt, er hat in 2 Jahren doppelt so viel.", "He thinks he will have twice as much in 2 years."], [8.5, "Nach 1 Jahr kommen 5 % Zinsen dazu.", "After 1 year he gets 5% interest."], [11.0, "Im 2. Jahr kommen 5 % vom ganzen Geld dazu.", "In year 2 he gets 5% of all his money."], [13.5, "„Doppelt“ ist falsch: 5 % sind nur ein kleines Stück.", "“Double” is wrong: 5% is only a small part."], [17.0, "Jedes Jahr 5 % mehr: Wann reicht es für 2000 €?", "5% more every year: When will he have at least €2000?"]],
  "luftballons-1": [[0, "Wie viele Ballons braucht er für alle?", "How many balloons does he need?"], [2.7, "Er schiebt die 3 unter die 1.", "He moves the 3 under the 1."], [5.4, "42 ist falsch: Das sind viel zu viele.", "42 is wrong: that is far too many."], [7.95, "Auch die 85 schiebt er nach links.", "He moves the 85 to the left too."], [11.6, "", ""], [14.05, "Links ist falsch: Da zählt die 85 wie 8500.", "Left is wrong: there the 85 counts as 8500."], [16.55, "Wie viele Ballons braucht er für alle?", "How many balloons does he need?"]],
  "massstab-1": [[0, "Wie weit ist es vom Bahnhof bis zur Hütte?", "How far is it from the station to the hut?"], [3, "Auf der Karte misst er den Weg: 20 cm.", "On the map he measures the way: 20 cm."], [6, "Er baut eine Seilbahn. Sie fährt 20 cm weit.", "He builds a cable car. It goes 20 cm."], [9, "Er winkt zum Abschied. Die Fahrt beginnt.", "He waves goodbye. The ride begins."], [11.7, "Nach 20 cm hält sie schon wieder an.", "After 20 cm it stops again."], [14.3, "Er denkt, er ist schon an der Hütte.", "He thinks he is already at the hut."], [16.8, "", ""], [17.4, "„In echt 20 cm“ ist falsch: Die Karte zeigt alles kleiner.", "“Really 20 cm” is wrong: the map shows everything smaller."], [20.9, "Karte 1 : 25 000: Wie weit ist es wirklich bis zur Hütte?", "Map 1 : 25 000: how far is it really to the hut?"]],
  "mehrmals-ziehen-1": [[0, "Zwei gleiche Socken: Wie oft klappt das?", "Two matching socks: how often?"], [2.75, "Er plant: jeden zweiten Tag gleiche.", "His plan: a matching pair every other day."], [5.25, "Im Dunkeln zieht er blind zwei Socken.", "In the dark he picks two without looking."], [9.2, "Der Plan stimmt nicht.", "The plan does not work."], [11.25, "Das Kind findet das schön.", "The child likes the look."], [13.75, "Donnerstag: endlich zwei gleiche!", "Thursday: a matching pair at last!"], [16.0, "", ""], [17.2, "„Jeden zweiten Tag“ ist falsch: So oft klappt es nicht.", "“Every other day” is wrong: it does not work that often."], [20.35, "Wie oft sind es zwei gleiche?", "How often do the two socks match?"]],
  "minuszahlen-1": [[0, "In welchem Stockwerk steht seine Tasche?", "On which floor is his bag?"], [4, "Er fährt nach unten, 2 Stockwerke in jeder Minute.", "He rides down, 2 floors every minute."], [9.6, "Er will 3 Minuten zurück und drückt auf „runter“.", "He wants to go 3 minutes back and presses “down”."], [14.3, "„Runter“ ist falsch: Auf −6 ist nur ein Badeentchen.", "“Down” is wrong: on −6 there is only a rubber duck."], [17.2, "Läuft die Zeit zurück, fährt der Aufzug nach oben.", "When time runs backwards, the elevator goes up."], [19.8, "3 Minuten zurück heißt nach oben. In welches Stockwerk?", "3 minutes back means up. Up to which floor?"]],
  "parabeln-1": [[0, "Der Knödel fällt: 1 Kachel weit, 1 Kachel tief.", "The dumpling falls: 1 tile across, 1 tile down."], [3.5, "Er denkt: Doppelt so weit, also doppelt so tief.", "He thinks: Twice as far across, so twice as far down."], [6.5, "Der Knödel ist schon tiefer. Er fällt am Teller vorbei.", "The dumpling is already lower. It misses the plate."], [10, "Da unten sitzt ein Hund und fängt alle Knödel.", "A dog down there is catching all the dumplings."], [13.5, "Der Hund legt dem Professor einen auf den Teller.", "The dog puts one on the professor’s plate."], [16, "„2 tief“ ist falsch: Der Knödel fällt immer schneller.", "“2 down” is wrong: the dumpling falls faster and faster."], [19.5, "1 weit, 1 tief. Und bei 2 weit: Wie tief ist er da?", "1 across, 1 down. And at 2 across: how far down is it?"]],
  "parabeln-schneiden-1": [[0, "Wie weit weg landet der Ball?", "How far away does the ball land?"], [2.5, "Auf flachem Boden sind es 12 m.", "On flat ground it is 12 m."], [5, "Er denkt: Am Hügel sind es auch 12 m.", "He thinks: on the hill it is 12 m too."], [8.5, "", ""], [10.4, "12 m ist falsch: Am Hügel fliegt er nicht so weit.", "12 m is wrong: on the hill it does not fly as far."], [14.9, "Wie weit weg landet der Ball am Hügel?", "How far away does it land on the hill?"]],
  "plus-minus-1": [[0, "30 Plätze, 13 sind besetzt. Wie viele sind noch frei?", "30 seats, 13 are taken. How many are still free?"], [3.0, "Er denkt: Reihe 2 und 3 sind 20 Plätze, dazu 7 freie.", "He thinks: rows 2 and 3 are 20 seats, plus 7 free ones."], [7.6, "20 + 7: Er holt 27 Pinguine herein.", "20 + 7: He brings in 27 penguins."], [10.6, "Alle Plätze sind besetzt. Manche Pinguine stehen noch.", "All seats are taken. Some penguins are still standing."], [13.1, "Sie setzen sich obendrauf. Er findet das prima.", "They sit on top. He thinks that is great."], [16.7, "27 ist falsch: 13 + 27 = 40. Es gibt nur 30 Plätze.", "27 is wrong: 13 + 27 = 40. There are only 30 seats."], [19.5, "13 sitzen schon. Wie viele fehlen noch bis 30?", "13 are seated. How many more make 30?"]],
  "potenzen-1": [[0, "Wie dick wäre Papier nach 10-mal Falten?", "How thick is paper after 10 folds?"], [4.35, "Er denkt: Jedes Falten gibt gleich viel dazu.", "He thinks: each fold adds the same."], [7.7, "", ""], [10.7, "Das Papier wird immer schneller dicker.", "The paper gets thick faster and faster."], [13.35, "", ""], [14.7, "„Gleich viel“ ist falsch: Es kommt immer mehr dazu.", "“The same” is wrong: each fold adds more."], [18.15, "Wie dick wäre Papier nach 10-mal Falten?", "How thick is paper after 10 folds?"]],
  "potenzfunktionen-1": [[0, "Die Suppe steht bei 9 m. Welche Kerbe nimmt er?", "The soup is at 9 m. Which notch does he choose?"], [3.5, "Er denkt: 9 m weit, also zieht er bis Kerbe 9.", "He thinks: 9 m away, so he pulls back to notch 9."], [7.9, "Er rutscht an der Suppe vorbei, bis zu 81 m!", "He slides past the soup, all the way to 81 m!"], [11.5, "Bis er zurück ist, ist die Suppe aus Eis.", "By the time he is back, the soup has turned to ice."], [15, "Mit Kerbe 9 kommt er nicht 9 m weit, sondern 81 m.", "With notch 9 he does not go 9 m, he goes 81 m."], [18.5, "Welche Kerbe braucht er für 9 m?", "Which notch does he need for 9 m?"]],
  "prozent-1": [[0, "Er will baden. Seine Wanne soll zu 40 % voll sein.", "He wants a bath. His tub should be 40% full."], [3, "4 Krüge füllen die Wanne der Badeente zu 40 %.", "4 jugs fill the rubber duck's tub to 40%."], [6, "Er denkt: Auch bei mir sind 4 Krüge 40 %.", "He thinks: 4 jugs are 40% for me too."], [9, "Taucherbrille auf, Schnorchel an: Er ist bereit.", "Goggles on, snorkel on: he is ready."], [12, "So wenig Wasser: Nicht einmal die Badeente schwimmt.", "So little water: not even the rubber duck can float."], [15.5, "„Auch 40 %“ ist falsch: Seine Wanne ist viel größer.", "“Also 40%” is wrong: his tub is much bigger."], [20, "40 Prozent. Wovon?", "40 percent. Of what?"]],
  "prozent-mehr-1": [[0, "Erst 20 % teurer, dann 20 % billiger: Was kostet der Globus?", "First 20% up, then 20% down: What does the globe cost?"], [4.0, "Er denkt: Am Ende sind es wieder 50 €.", "He thinks: In the end it is €50 again."], [7.5, "Dann zieht er 20 % vom höheren Preis ab.", "Then he takes 20% off the higher price."], [10.0, "50 € ist falsch: Er nimmt mehr weg, als dazukam.", "€50 is wrong: He takes off more than he added."], [13.5, "Runde für Runde wird es weniger.", "Round after round, it gets less."], [16.0, "Das Kind legt nur noch einen Euro hin.", "The child puts down just one euro."], [19.0, "Was kostet der Globus nach der ersten Runde?", "What does the globe cost after the first round?"]],
  "prozent-sehen-1": [[0, "Für eine Mütze: 5 % der Wolle. Wie viel ist das?", "For a hat: 5% of the wool. How much is that?"], [4, "Er denkt: 5 % = 0,5. Das ist halb.", "He thinks: 5% = 0.5. That is half."], [7.5, "Also schert er das halbe Schaf.", "So he shears half the sheep."], [10.5, "Jetzt friert das Schaf.", "Now the sheep is cold."], [13, "Das Schaf bekommt seine Jacke, er nimmt die Wolle.", "The sheep gets his jacket, he takes the wool."], [15.5, "5 % = 0,5 ist falsch: 5 % ist viel weniger als halb.", "5% = 0.5 is wrong: 5% is much less than half."], [19.5, "Das nächste Schaf ist da. Welcher Teil der Wolle sind 5 %?", "Here comes the next sheep. What part of the wool is 5%?"]],
  "pythagoras-1": [[0, "Wie lang muss die Leiter zum Ball sein?", "How long must the ladder be?"], [2.85, "Er denkt: 4 m reichen auch schräg.", "He thinks: 4 m is enough at an angle too."], [6.1, "4 m ist falsch: Schräg ist das zu kurz.", "4 m is wrong: at an angle it is too short."], [8.8, "", ""], [12.4, "Wie lang muss die schräge Leiter sein?", "How long must the sloping ladder be?"]],
  "quader-1": [[0, "Wie viele Säcke mit 1 m³ passen hinein?", "How many 1 m³ bags fit in?"], [3.4, "Er denkt: für jeden Meter ein Sack.", "He thinks: one bag for each metre."], [6.8, "5,5 Säcke Sand fallen in den Kasten.", "5.5 bags of sand fall into the box."], [10, "5,5 ist falsch: Das ist viel zu viel Sand.", "5.5 is wrong: that is far too much sand."], [12.6, "", ""], [14.95, "Der Sack ist 1 m hoch, der Kasten nur 0,5 m.", "The bag is 1 m high, the box only 0.5 m."], [18.4, "Wie viele Säcke mit 1 m³ passen hinein?", "How many 1 m³ bags fit in?"]],
  "quadratische-gleichungen-1": [[0, "Die Kegelbahn soll 6 m länger als breit sein. Wie breit?", "The bowling lane is to be 6 m longer than wide. How wide?"], [3.5, "Er rechnet √16 = 4 und malt sie 4 m breit.", "He works out √16 = 4 and paints it 4 m wide."], [7.0, "Er rollt zum Messen. Längs sind es 3 Drehungen.", "He rolls to measure. Lengthwise it takes 3 turns."], [9.5, "Und quer? Auch 3 Drehungen!", "And across? Also 3 turns!"], [12.0, "Er hat jetzt die Farbe vom Boden. Wo ist er?", "Now he is as blue as the ground. Where is he?"], [14.9, "", ""], [16.5, "4 m ist falsch: √16 passt nur zum Quadrat.", "4 m is wrong: √16 only fits a square."], [19.0, "16 m² und 6 m länger als breit: Wie breit ist die Bahn?", "16 m² and 6 m longer than wide: How wide is the lane?"]],
  "scheitel-1": [[0, "Wo bleibt er für das Foto trocken?", "Where can he stay dry for the photo?"], [3.8, "Er liest die 2 und geht 2 m weit weg.", "He reads the 2 and walks 2 m away."], [7.9, "", ""], [9.4, "2 m ist falsch: Da trifft ihn das Wasser.", "2 m is wrong: the water hits him there."], [11.9, "Er bleibt bei 2 m und nimmt einen Schirm.", "He stays at 2 m and takes an umbrella."], [14.4, "", ""], [17.2, "2 m bleibt falsch: Der Schirm hilft nicht.", "2 m is still wrong: the umbrella does not help."], [19.9, "Wie weit vom Schlauch steht er richtig?", "How far from the hose is the right spot?"]],
  "schraegbilder-1": [[0, "Wie zeichnet man einen Würfel zum Sitzen?", "How do you draw a cube to sit on?"], [3.3, "Er zeichnet ihn nur von vorn.", "He draws it only from the front."], [5.9, "Er denkt: Der Plan zeigt alles.", "He thinks: the plan shows everything."], [9.2, "", ""], [10.3, "Nur von vorn ist falsch: So wird es ein Brett.", "Drawing only the front is wrong: it makes a board."], [12.9, "Wie zeichnet man, wie tief der Würfel ist?", "How do you draw how deep the cube is?"]],
  "schriftlich-rechnen-1": [[0, "1248 Kinder, 85 Helfer. Jeder bekommt 1 Ballon: Wie viele?", "1248 children, 85 helpers, 1 balloon each: How many?"], [4.0, "Er schreibt die 85 ganz links hin.", "He writes the 85 all the way to the left."], [8.7, "Jeder hat einen Ballon. So viele bleiben übrig!", "Everyone has a balloon. This many are left over!"], [12.6, "Er will sich an die Tafel lehnen.", "He wants to lean on the board."], [15.1, "", ""], [17.5, "Ganz links ist falsch: Da zählt die 85 wie 8500.", "Far left is wrong: There the 85 counts as 8500."], [20.1, "1248 Kinder und 85 Helfer: Wie viele Ballons?", "1248 children and 85 helpers: How many balloons?"]],
  "sinussatz-1": [[0, "Wie lang muss der Stab im Maul sein?", "How long must the stick be?"], [3.3, "Er denkt: Das Maul bleibt 90 Grad offen.", "He thinks: the mouth stays open 90 degrees."], [6.4, "Bei 90 Grad passt der Stab.", "At 90 degrees the stick fits."], [9, "", ""], [11, "„Bleibt 90“ ist falsch: Jetzt sind es 120 Grad.", "“Stays 90” is wrong: now it is 120 degrees."], [13.5, "", ""], [16.4, "Wie lang muss der Stab bei 120 Grad sein?", "How long must it be at 120 degrees?"]],
  "teich-1": [[0, "Wie hoch ist der Baum?", "How tall is the tree?"], [3.4, "Er vergleicht den Baum mit seinem Daumen.", "He compares the tree with his thumb."], [6.15, "Er geht zurück, bis der Daumen passt.", "He steps back until his thumb fits."], [8.7, "", ""], [9.9, "Gute Idee! Nur der Teich war im Weg.", "Good idea! Only the pond was in the way."], [12.6, "Wie hilft der Daumen, die Höhe zu finden?", "How can his thumb help find the height?"]],
  "terme-1": [[0, "Er will in den Zirkus schauen. Reicht der Turm bis 200 cm?", "He wants to see the circus. Will the tower reach 200 cm?"], [3.5, "Er rechnet: 3 Kisten + 2 Bretter = 5, und 5 · 40 = 200.", "He works out: 3 boxes + 2 boards = 5, and 5 × 40 = 200."], [8, "Oben sieht er nur die Mauer. Der Turm ist zu niedrig.", "At the top he sees only the wall. The tower is too low."], [12, "Jemand hinter der Mauer mag Popcorn.", "Someone behind the wall likes popcorn."], [14.5, "Der Elefant ist groß genug. Der Turm nicht.", "The elephant is tall enough. The tower is not."], [17, "200 cm ist falsch: Ein Brett ist viel dünner als eine Kiste.", "200 cm is wrong: A board is much thinner than a box."], [20.5, "3 Kisten und 2 Bretter: Wie rechnet man die Höhe richtig?", "3 boxes and 2 boards: How do you work out the height?"]],
  "textaufgaben-1": [[0, "Es regnet. Wie viele Stiefel brauchen die vier Hunde?", "It is raining. How many boots do the four dogs need?"], [3.1, "Auf dem Schild steht: 4-mal so viele Stiefel wie Hunde.", "The sign says: 4 times as many boots as dogs."], [5.9, "Er liest es verkehrt herum: 4 Hunde, also 1 Stiefel.", "He reads it backwards: 4 dogs, so 1 boot."], [8.6, "Der erste Hund hat einen. Die anderen warten.", "The first dog has one. The others are waiting."], [11.6, "Ein Stiefel reicht nicht: Er zieht ihn von Pfote zu Pfote um.", "One boot is not enough: he moves it from paw to paw."], [16.6, "„1 Stiefel“ ist falsch: Jeder Hund braucht 4 Stiefel.", "“1 boot” is wrong: each dog needs 4 boots."], [19.5, "4-mal so viele Stiefel wie Hunde: Wie viele für 4 Hunde?", "4 times as many boots as dogs: how many for 4 dogs?"]],
  "umfang-flaeche-1": [[0, "Wie viele Meter Zaun braucht der Garten?", "How many metres of fence does the garden need?"], [3.5, "Er rechnet 8 · 6 = 48 und kauft 48 m Zaun.", "He works out 8 × 6 = 48 and buys 48 m of fence."], [8, "Der Zaun geht einmal herum. So viel ist übrig!", "The fence goes once around. So much is left over!"], [11.5, "Er lehnt sich an die Rolle.", "He leans on the roll."], [13.8, "Die Rolle rollt weg und stellt noch mehr Zaun auf.", "The roll rolls away and puts up even more fence."], [17, "48 m ist falsch: 8 · 6 zählt Kästchen, nicht den Rand.", "48 m is wrong: 8 × 6 counts squares, not the edge."], [20.5, "8 m lang und 6 m breit: Wie viel Zaun braucht der Garten?", "8 m long and 6 m wide: How much fence is needed?"]],
  "vektoren-rechnen-1": [[0, "Stehen die Stäbe im rechten Winkel?", "Do the sticks make a right angle?"], [2.75, "Er denkt: Das sehe ich mit dem Daumen.", "He thinks: my thumb can show me that."], [5.6, "Der Winkel ist falsch: Es ist kein rechter Winkel.", "The angle is wrong: it is not a right angle."], [8.5, "Auch der zweite Drachen ist schief.", "The second kite is not square either."], [11.3, "", ""], [15.4, "Wie prüft man, ob es genau 90° sind?", "How can you check for exactly 90°?"]],
  "verhaeltnisgleichungen-1": [[0, "Für Grün: 2 Becher Blau, 5 Becher Gelb.", "For green: 2 cups blue, 5 cups yellow."], [3, "Wie viel Blau braucht er für 20 Gelb?", "How much blue does he need for 20 yellow?"], [5.75, "Er denkt: Ich gebe gleich viel dazu.", "He thinks: I add the same of both."], [8.9, "", ""], [10.8, "„Gleich viel dazu“ ist falsch: Jetzt ist zu viel Blau drin.", "“The same of both” is wrong: now there is too much blue."], [14.6, "Wie viel Blau braucht er für 20 Gelb?", "How much blue does he need for 20 yellow?"]],
  "wachstum-1": [[0, "3 Gläser mit Teig. Wie viele sind es am Tag 7?", "3 jars of dough. How many on day 7?"], [3.3, "Er denkt: Jeden Tag kommen 3 Gläser dazu.", "He thinks: 3 more jars come every day."], [6.3, "Jeden Tag bekommt jedes Glas Mehl und Wasser: Es werden 2.", "Every day each jar gets flour and water: it turns into 2."], [12.15, "Tag 3: Jetzt wird das Regal voll.", "Day 3: now the shelf is filling up."], [14.65, "Tag 4: Er ist müde und will ins Bett.", "Day 4: he is tired and wants to go to bed."], [17.15, "", ""], [19.35, "„3 dazu“ ist falsch: Jeden Tag sind es doppelt so viele.", "“3 more” is wrong: each day there are twice as many."], [22.45, "Am Tag 0 waren es 3 Gläser. Wie viele sind es am Tag 7?", "There were 3 jars on day 0. How many on day 7?"]],
  "wahrscheinlichkeit-1": [[0, "Ist ein Los 2 Euro wert?", "Is a ticket worth 2 euros?"], [2.5, "Er denkt: Nach 4 Nieten gewinnt er.", "He thinks: after 4 losses he will win."], [6.0, "Eine Niete heißt: Er gewinnt nichts.", "A loss means: he wins nothing."], [9.7, "„Jetzt gewinnt er“ ist falsch: Das bleibt Zufall.", "“Now he will win” is wrong: it is still just chance."], [13.0, "", ""], [16.2, "Das Kind gewinnt. Das ist Zufall.", "The child wins. That is just chance."], [20.8, "So viel sind alle 100 Lose wert.", "This is what all 100 tickets are worth."], [22.9, "Ist ein Los 2 Euro wert?", "Is a ticket worth 2 euros?"]],
  "winkel-1": [[0, "Das Denkmal steht bei 45°. Gerade wären 90°.", "The statue stands at 45°. Upright would be 90°."], [3.5, "Er denkt: Doppelt so hoch, doppelt so viel Grad.", "He thinks: Twice as high, twice as many degrees."], [6.5, "Die Stütze ist jetzt 2 m hoch. Es ist immer noch schief.", "The support is 2 m high now. It still leans."], [10, "Dann stellt er sich eben auch schief hin.", "Then he will just have to lean, too."], [14.2, "Jetzt stehen alle schief. Dann fällt es nicht auf.", "Now everyone leans. Then nobody will notice."], [16, "„Doppelt so viel Grad“ ist falsch: Es steht noch schief.", "“Twice as many degrees” is wrong: it still leans."], [19.5, "Die Stütze ist 2 m hoch. Wie groß ist der Winkel?", "The support is 2 m high. How big is the angle?"]],
  "winkelsumme-1": [[0, "Er will ein rundes Dach aus drei Ecken. Reicht das?", "He wants a round roof from three corners. Is it enough?"], [3, "Er reißt einem Dreieck die drei Ecken ab.", "He tears the three corners off a triangle."], [6, "Alle Spitzen liegen in der Mitte. Vorne ist eine Lücke.", "All tips lie in the middle. There is a gap at the front."], [9, "Er denkt: Ein großes Dreieck macht die Lücke zu.", "He thinks: a big triangle will close the gap."], [12, "Das Dach ist jetzt größer. Die Lücke ist noch da.", "The roof is bigger now. The gap is still there."], [14.8, "Unter dem Dach ist es trocken. Er steht in der Lücke.", "It is dry under the roof. He is standing in the gap."], [17.8, "„Größer hilft“ ist falsch: Jede Ecke bleibt gleich spitz.", "“Bigger helps” is wrong: each corner stays just as pointed."], [21, "Was ergeben drei abgerissene Ecken?", "What do three torn-off corners make?"]],
  "wurzeln-1": [[0, "50 m² Rasen als Quadrat: Wie lang ist eine Seite?", "50 m² of lawn as a square: how long is one side?"], [3.5, "Vier Seiten, also rechnet er 50 : 4 = 12,5.", "Four sides, so he works out 50 ÷ 4 = 12.5."], [7.5, "Er legt den vierten Streifen. Jeder ist 12,5 m lang.", "He lays the fourth strip. Each one is 12.5 m long."], [11.5, "Er sitzt in der Mitte. Dort ist nur Matsch.", "He sits in the middle. There is only mud."], [14, "Der Liegestuhl versinkt. Er merkt es nicht.", "The deckchair is sinking. He does not notice."], [17, "50 : 4 ist falsch: Der Rasen reicht nur für den Rand.", "50 ÷ 4 is wrong: the lawn only covers the edge."], [19.5, "Wie lang ist eine Seite, wenn das ganze Quadrat Rasen ist?", "How long is one side if the whole square is lawn?"]],
  "wurzeln-rechnen-1": [[0, "Wie viele Stangen passen unten an die Leinwand?", "How many poles fit along the bottom?"], [3.7, "Er denkt: 50 : 2 = 25 Stangen.", "He thinks: 50 ÷ 2 = 25 poles."], [6.4, "Er steckt eine Stange an die andere.", "He joins one pole to the next."], [9.2, "", ""], [13.6, "25 Stangen sind falsch: Sie sind viel zu lang.", "25 poles are wrong: together they are far too long."], [16.6, "Wie viele Stangen passen wirklich?", "How many poles really fit?"]],
  "x-figur-1": [[0, "Licht fällt durchs Loch. Warum steht das Bild auf dem Kopf?", "Light enters the hole. Why is the picture upside down?"], [4, "Er denkt: Das Papier hängt falsch herum.", "He thinks: the paper is upside down."], [7.8, "Das Papier ist nicht schuld: Das Bild bleibt umgedreht.", "The paper is not to blame: the picture stays upside down."], [10.8, "Er denkt: Jetzt steht das Bild aufrecht!", "He thinks: now the picture is upright!"], [13.8, "", ""], [16.4, "„Aufrecht“ ist falsch: Das Bild steht noch auf dem Kopf.", "“Upright” is wrong: the picture is still upside down."], [19, "Warum steht das Bild vom Baum auf dem Kopf?", "Why is the picture of the tree upside down?"]],
  "x-quadrat-1": [[0, "Haken für die Hängematte: Was mal sich selbst gibt 25?", "Hooks for the hammock: what times itself makes 25?"], [4, "5 · 5 = 25. Also nimmt er einen Haken bei 5.", "5 · 5 = 25. So he uses one hook at 5."], [8, "Beide Enden an einem Haken: Das wird ein Kokon.", "Both ends on one hook: that makes a cocoon."], [11.5, "Das Kind wartet, was da schlüpft.", "The child waits to see what hatches."], [15.5, "„1 Haken reicht“ ist falsch: Es passt noch eine Zahl.", "“1 hook is enough” is wrong: another number fits."], [18.7, "5 stimmt. Welche Zahl passt noch?", "5 is right. Which other number fits?"]],
  "zehnerpotenzen-1": [[0, "Wie viel Gramm wiegt ein Wasserteilchen?", "How many grams does a water particle weigh?"], [3.35, "Er schreibt viele Nullen, zuletzt die 3.", "He writes many zeros and then the 3."], [7.7, "", ""], [9, "Aus Versehen wischt er mit der Jacke.", "By accident, his jacket wipes the board."], [12.4, "Die Zahl ist jetzt falsch: Es fehlen Nullen.", "The number is wrong now: zeros are missing."], [16.7, "Die ganze Zahl passt nicht auf das Schild.", "The whole number does not fit on the sign."], [19.35, "Wie schreibt man die Zahl kürzer?", "How do you write the number in a shorter way?"]],
  "zettelberg-1": [[0, "Wie viele Kekse braucht er?", "How many cookies does he need?"], [2.8, "4 für jedes Kind, 5 für ihn selbst.", "4 for each child, 5 for himself."], [5.35, "Für ein Kind schreibt er das auf.", "He writes it down for one child."], [7.9, "Immer mehr Kinder, immer neue Zettel.", "More children, more and more notes."], [12.3, "", ""], [14.4, "Geht es mit nur einem Zettel für alle?", "Can just one note work for everyone?"], [17, "x steht für die Zahl der Kinder.", "x stands for the number of children."]],
  "zinsen-1": [[0, "Das Sofa kostet 900 €. Er denkt: Später auch.", "The sofa costs €900. He thinks: later, too."], [4, "Nach 1 Monat muss er schon mehr zahlen.", "After 1 month he already has to pay more."], [7.5, "Er legt 1 Münze dazu. Da sind es 2 Monate.", "He adds 1 coin. By then it is 2 months."], [11, "Monat 4: Er hält den Kalender fest.", "Month 4: he holds on to the calendar."], [13, "Es hilft nichts. Jetzt sind es 5 Monate.", "It does not help. Now it is 5 months."], [16, "900 € ist falsch: Jeder Monat kostet extra.", "€900 is wrong: every month costs extra."], [19.5, "Er zahlt erst nach 5 Monaten. Wie viel kostet das extra?", "He pays after 5 months. How much extra is that?"]],
  "zwei-unbekannte-1": [[0, "Eis gibt es hier nur mit Limo.", "Ice cream only comes with lemonade here."], [3.2, "Was kostet ein Eis? Was kostet eine Limo?", "How much is an ice cream? And a lemonade?"], [6.4, "Der Zettel zeigt nur den Preis für alles.", "The receipt only shows the total price."], [9.5, "Dieselbe Taste sagt ihm nichts Neues.", "The same button tells him nothing new."], [12.9, "Das Kind drückt die andere Taste.", "The child presses the other button."], [16.2, "Wie findet man die Preise aus 2 Zetteln?", "How do 2 receipts give you the prices?"]],
  "zylinder-1": [[0, "Zwei gleiche Blätter, zwei Rollen: Passt gleich viel hinein?", "Two equal sheets, two tubes: Do they hold the same?"], [3.5, "Er denkt: Gleiches Blatt, also gleich viel Popcorn.", "He thinks: Same sheet, so the same amount of popcorn."], [7, "Er füllt die hohe Rolle und schüttet sie in die breite.", "He fills the tall tube and pours it into the wide one."], [10.5, "Alles Popcorn ist drin. Die breite ist nicht voll!", "All the popcorn is in. The wide one is not full!"], [13.4, "Er sucht das fehlende Popcorn. Dabei fehlt gar nichts.", "He looks for the missing popcorn. But none is missing."], [17.5, "„Gleich viel“ ist falsch: In die breite Rolle passt mehr.", "“The same” is wrong: The wide tube holds more."], [20.5, "Wie viele Liter passen in die breite Rolle?", "How many litres fit into the wide tube?"]]
};
function szeneFilm(name, text) {
  const saetze = ERZAEHLT[name] || [], sprache = document.documentElement.lang === "en" ? 2 : 1;
  return function (ziel, blase, fertig = () => {}) {
    const lauf = ++filmLauf, alt = () => lauf !== filmLauf, ort = `../assets/filme/${name}`;
    const satz = document.createElement("p"); satz.className = "film-satz"; satz.setAttribute("aria-hidden", "true"); // Vorleser bekommen die Bildbeschreibung
    let steht = ""; const sage = t => { const n = saetze.reduce((m, x) => x[0] <= t + .05 ? x[sprache] : m, ""); if (steht !== n) { steht = satz.textContent = n; /* nicht mit dem Text der Seite vergleichen: kurs.js setzt dort feste Leerzeichen ein, dann blendete derselbe Satz immer wieder neu ein */ satz.classList.remove("neu"); void satz.offsetWidth; if (n) satz.classList.add("neu"); } };
    const schluss = () => { ziel.innerHTML = `<img class="film3d" src="${ort}-ende.jpg" width="780" height="520" alt="${text}">`; if (saetze.length) { sage(1e9); ziel.append(satz); } fertig(); };
    blase.hidden = true;
    if (ruhig) return schluss();
    ziel.innerHTML = `<video class="film3d" width="780" height="520" muted playsinline preload="auto" poster="${ort}-anfang.jpg" role="img" aria-label="${text}"></video>`;
    const v = ziel.firstChild; v.muted = true;
    if (saetze.length) { sage(0); ziel.append(satz); }
    let weg = false; const notfall = () => { if (weg || alt()) return; weg = true; v.onended = v.ontimeupdate = null; v.pause(); schluss(); };
    [["mp4", "video/mp4"], ["webm", "video/webm"]].forEach(([e, t], i, a) => { const q = document.createElement("source"); q.type = t; q.src = `${ort}.${e}`; if (i === a.length - 1) q.onerror = notfall; v.append(q); });
    v.ontimeupdate = () => { if (alt()) return v.pause(); sage(v.currentTime); };
    v.onended = () => setTimeout(() => { if (!alt()) fertig(); }, 1500);
    setTimeout(() => { if (!v.currentTime && !document.hidden) notfall(); }, 6000); // lädt nicht
    const p = v.play(); if (p) p.catch(e => { if (e.name === "NotAllowedError") notfall(); });
  };
}

function filmBuehne(s, szene) {
  const vor = document.createElement("button"); vor.type = "button"; vor.className = "pfeil nur-film"; s.querySelector(".rahmen").append(vor);
  const dran = () => { filmLauf++; s.classList.remove("film"); };
  $("film-weiter").onclick = vor.onclick = () => { dran(); $("film-auftrag").focus({ preventScroll: true }); };
  const los = () => {
    if (!profAn) return dran();
    s.classList.add("film"); $("zwischen").hidden = true; stellen(vor, false);
    szene($("film-bild"), $("film-blase"), () => {
      $("zwischen").hidden = false;
      // Liegt „Weiter“ unter dem Bildschirmrand, rutscht die Seite so weit hoch. Wer schon weitergescrollt hat, bleibt, wo er ist.
      const r = s.querySelector(".rahmen").getBoundingClientRect();
      if (r.top >= 0 && r.top < innerHeight && !matchMedia("(prefers-reduced-motion:reduce)").matches) inSicht($("film-weiter"));
    });
  };
  $("film-noch").onclick = $("film-nochmal").onclick = los;
  $("prof-aus").onclick = e => {
    profAn = !profAn; document.body.classList.toggle("ohne-prof", !profAn);
    const b = e.currentTarget; b.dataset.symbol = profAn ? "x" : "chalkboard-teacher"; b.title = profAn ? "Professor ausblenden" : "Professor einblenden"; b.setAttribute("aria-label", b.title);
    symboleSetzen(b.parentNode); los();
  };
  return los;
}

/* X-Figur, Anfang: In der dunklen Hütte steht das Bild vom Baum auf dem Kopf. Er macht einen Kopfstand. */
async function szeneHuette(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf;
  const sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Eine dunkle Hütte mit einem kleinen Loch in der Wand. Draußen steht ein Baum. Drinnen erscheint er an der Rückwand, aber auf dem Kopf. Professor Daumen macht einen Kopfstand."></svg>';
  const svg = ziel.firstChild; huette(svg, { bild: 1, punkte: [0, 6] });
  const p = el("g", { class: "platz2", "stroke-linecap": "round", "stroke-linejoin": "round" }); p.innerHTML = `<g transform="scale(.335)">${PROF}</g>`; svg.append(p);
  const ganz = [0, 0, 720, 360], nah = [42, 233, 190, 95];
  const blick = u => svg.setAttribute("viewBox", ganz.map((v, i) => v + (nah[i] - v) * u).join(" "));
  p.style.transform = ort(162, 320); profHaltung(p, "steht");
  if (ruhig) { blick(1); profHaltung(p, "kopfstand"); p.style.transform = ort(162, 270, 180); sag("„Jetzt steht der Baum richtig.“"); return fertig(); }
  blick(0); await warte(700); if (alt()) return;
  await new Promise(f => { const t0 = performance.now(); (function g(t) { const u = Math.min(Math.max((t - t0) / 1100, 0), 1); blick(u * u * (3 - 2 * u)); u < 1 && !alt() ? requestAnimationFrame(g) : f(); })(t0); });
  if (alt()) return;
  sag("„Der Baum steht auf dem Kopf.“"); await warte(1500); if (alt()) return;
  sag("„Dann mache ich das auch.“"); await warte(800); if (alt()) return; profHaltung(p, "kopfstand");
  await bewege(p, [{ transform: ort(162, 320) }, { transform: ort(177, 304, 90) }, { transform: ort(162, 270, 180) }], 900); if (alt()) return;
  sag("„Jetzt steht er richtig.“");
  await bewege(p, [{ transform: ort(162, 270, 180) }, { transform: ort(162, 270, 173) }, { transform: ort(162, 270, 187) }, { transform: ort(162, 270, 172) }, { transform: ort(162, 270, 180) }], 1300); if (alt()) return;
  await bewege(p, [{ transform: ort(162, 270, 180) }, { transform: ort(192, 314, 270) }], 450, { easing: "ease-in" }); if (alt()) return; profHaltung(p, "verlegen");
  sag("„Kurz stand er richtig.“"); await warte(1400); if (!alt()) fertig();
}
/* X-Figur, nach dem Teich: Er wollte die Breite abschwimmen. */
function szeneSchwimmer(ziel, blase, spruch) {
  const q = buehne(ziel, "Professor Daumen steht bis zur Brust im Teich, eine Ente sitzt auf seinem Kopf.");
  q(".platz").style.transform = ort(590, 325); profHaltung(q(".platz"), "stolz"); q(".ente").style.opacity = 1;
  blase.textContent = spruch; blase.hidden = false;
}

/* ---------- Gast: Er schaut kurz vom Bildschirmrand herein ----------
   profGast(antwort, { seite: "rechts" | "links", gesicht, satz })   antwort: das .antwort-Feld, in dem die Rückmeldung oder Hilfe schon steht.
   Nur nach einer Antwort oder nach „Hilf mir“ aufrufen, nie während jemand rechnet. Ein satz gehört immer zur Aufgabe auf dieser Seite.
   Ist neben dem Text genug Platz (PC), schaut er dort groß herein. Sonst (Handy) rückt der Text in der Antwort zur Seite.
   Höchstens dreimal je Lektion. Er fängt keine Klicks ab, Vorleseprogramme überspringen ihn. */
const GAST = document.currentScript.src.replace(/[^/]*$/, "") + "gast/";
async function profGast(antwort, { seite = "rechts", gesicht = "freundlich", satz = "" } = {}) {
  if (!profAn || profGast.da >= 3 || !antwort?.offsetWidth) return;
  profGast.da++; document.querySelectorAll(".gast").forEach(e => e.remove());
  const links = seite === "links", main = antwort.closest("main").getBoundingClientRect(), rand = links ? main.left : document.documentElement.clientWidth - main.right;
  const gross = rand > 150, b = gross ? 141 : 80, h = b * 1.6;
  if (!gross) { antwort.style[links ? "paddingLeft" : "paddingRight"] = "4.6rem"; antwort.style.minHeight = h + 8 + "px"; }
  if (satz) (antwort.querySelector(".pfeil")?.previousElementSibling || antwort).insertAdjacentHTML("beforeend", `<span aria-hidden="true" style="display:block;margin-top:.5rem">Professor Daumen: ${satz}</span>`);
  antwort.style.position = "relative";
  /* Gerenderte Bilder aus assets/gast/: GESICHT.webp, GESICHT-zu.webp (blinzelt), GESICHT-kind.webp (schaut aus dem Bild zum Kind), hand.webp */
  const bild = (name, klasse) => `<img class="${klasse}" src="${GAST}${name}.webp" alt="" style="position:absolute;left:0;top:0;width:108.75%;height:100%;max-width:none${klasse === "kopf" || klasse === "finger" ? "" : ";opacity:0"}">`;
  const g = document.createElement("div"); g.className = "gast"; g.setAttribute("aria-hidden", "true");
  g.innerHTML = `<div class="herein" style="position:absolute;inset:0">${bild(gesicht, "kopf")}${/stolz|peilt/.test(gesicht) ? "" : bild(gesicht + "-zu", "zu")}${bild(gesicht + "-kind", "kind")}</div>${bild("hand", "finger")}`;
  try { await Promise.all([...g.querySelectorAll("img")].map(i => i.decode())); } catch { return; } // ohne Netz kommt er eben nicht
  if (!antwort.offsetWidth) return;
  const a = antwort.getBoundingClientRect(), breit = document.documentElement.clientWidth;
  g.style.cssText = `position:absolute;top:${gross ? a.height - h : (a.height - h) / 2}px;${links ? "left" : "right"}:${links ? -a.left : a.right - breit}px;width:${b}px;height:${h}px;overflow:hidden;pointer-events:none;z-index:3;${links ? "transform:scaleX(-1)" : ""}`;
  g.querySelector(".finger").style.filter = "drop-shadow(-.5px 1px 1px rgba(70,40,20,.55))"; antwort.append(g);
  const dauer = 2800 + satz.length * 55, weg = () => g.remove();
  if (ruhig) return void setTimeout(weg, dauer);
  /* Erst die Finger, dann Haare, Nase und Augen. Er liest, blinzelt, schaut das Kind an, blinzelt und geht. */
  const ganz = dauer + 1100, x = n => ({ transform: `translateX(${n}%)` }), zeit = { duration: ganz, fill: "both", easing: "ease-in-out" }, t = ms => Math.min(ms / ganz, 1);
  const blick = (was, von, bis) => g.querySelector(was)?.animate([{ opacity: 0, offset: 0, easing: "steps(1,end)" }, { opacity: 1, offset: t(von), easing: "steps(1,end)" }, { opacity: 0, offset: t(bis), easing: "steps(1,end)" }, { opacity: 0, offset: 1 }], { duration: ganz });
  g.querySelector(".finger").animate([{ ...x(30), offset: 0 }, { ...x(0), offset: t(250) }, { ...x(0), offset: 1 - t(200) }, { ...x(30), offset: 1 }], zeit);
  blick(".zu", 1350, 1470); blick(".kind", 1470, dauer - 100);
  g.querySelector(".herein").animate([{ ...x(110), offset: 0 }, { ...x(110), offset: t(250) }, { ...x(-3), offset: t(700) }, { ...x(0), offset: t(850) }, { ...x(0), offset: 1 - t(600) }, { ...x(110), offset: 1 - t(200) }, { ...x(110), offset: 1 }], zeit).finished.then(weg, weg);
}
profGast.da = 0;
/* Besuch, sobald die ganze Aufgabe in #id gelöst ist (bei mehreren Schritten erst nach dem letzten), oder beim ersten „Hilf mir“ dort. was: wie bei profGast
   Geht mit jeder Art von Aufgabe und mit "zeilen-text" (Erwisch ihn). Erkannt wird es am Pfeil, den kurs.js an die fertige Antwort hängt, auf der letzten Seite an .geloest. */
function nachAntwort(id, was) {
  const e = $(id), letzte = e.closest(".seite") === seiten[seiten.length - 1];
  const da = () => e.matches(".mit-pfeil") ? e : e.querySelector(".mit-pfeil") || (letzte && e.querySelector(".geloest") && [...e.querySelectorAll(".antwort")].pop());
  new MutationObserver((l, wache) => { const a = da(); if (a) { wache.disconnect(); profGast(a, was); } }).observe(e, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
}
function nachHilfe(id, was) {
  let war = false; $(id).addEventListener("click", ev => { if (war || !ev.target.closest(".hilfe")) return; war = true; profGast([...$(id).querySelectorAll(".antwort")].pop(), was); });
}

/* Stand 24.12.2026 */
