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
  "konstruieren-1": [[0, "Wohin muss der Bock, damit nichts kippt?", "Where must the stand go so nothing tips?"], [3.4, "Er schätzt die Mitte mit dem Daumen.", "He uses his thumb to guess the middle."], [6, "Falsch: zu weit links!", "Wrong: too far left!"], [8.9, "Falsch: zu weit rechts!", "Wrong: too far right!"], [12.2, "Wieder nicht genau die Mitte.", "Again, not exactly the middle."], [16.3, "Wie findet man die Mitte genau, ohne zu messen?", "How do you find the exact middle without measuring?"]],
  "gleichungen-1": [[0, "Wie schwer ist die Kiste?", "How heavy is the box?"], [3.1, "Er will links nur die Kiste. Darum nimmt er Blöcke weg.", "He wants only the box on the left, so he removes blocks."], [6.9, "Er drückt und denkt: Kiste = 8 Blöcke.", "He pushes and thinks: box = 8 blocks."], [9.5, "Das stimmt nicht. Er hat ja gedrückt.", "That is wrong. He was pushing!"], [12, "Wie viele Kilogramm wiegt die Kiste allein?", "How many kilograms is the box on its own?"]],
  "kegel-1": [[0, "Macht eine volle Tüte den Becher voll?", "Can one full cone fill the cup?"], [2.6, "Beide sind gleich hoch und oben gleich breit.", "Both are equally tall and equally wide at the top."], [6, "Er denkt: Eine Tüte reicht.", "He thinks: one cone is enough."], [8.7, "Das stimmt nicht: Der Becher ist lange nicht voll.", "That is wrong: the cup is far from full."], [12.2, "Wie viele volle Tüten braucht er wirklich?", "How many full cones does he really need?"]],
  "klammern-1": [[0, "Wie viele Bretter bleiben vom Steg übrig?", "How many boards of the pier are left?"], [3.3, "8 Bretter werden zur Bank, 5 zum Tisch.", "8 boards become a bench, 5 become a table."], [6.3, "Er denkt: 20 − 8 + 5 = 17 Bretter sind noch da.", "He thinks: 20 − 8 + 5 = 17 boards are left."], [9.6, "17 ist falsch: Die gestrichelten Bretter fehlen schon.", "17 is wrong: the dashed boards are already gone."], [13.3, "Wie viele Bretter bleiben nach Bank und Tisch?", "How many boards are left after both?"]],
  "kreisteile-1": [[0, "Wie groß ist das Pizzastück mit 60 Grad?", "How big is the 60 degree slice of pizza?"], [2.8, "Die ganze Pizza hat 2826 cm².", "The whole pizza is 2826 cm²."], [5.3, "Er denkt: Das Stück hat 2826 mal 60, also 169560.", "He thinks: the slice is 2826 times 60, so 169560."], [8.7, "Falsch! Ein Stück ist nie größer als die ganze Pizza.", "Wrong! A slice is never bigger than the whole pizza."], [12.9, "Wie viele cm² hat das 60-Grad-Stück wirklich?", "How many cm² is the 60 degree slice really?"]],
  "luftballons-1": [[0, "Wie viele Ballons braucht er für alle?", "How many balloons does he need?"], [2.6, "Er schiebt die 3 nach links und bekommt 42.", "He moves the 3 to the left and gets 42."], [5.5, "Das ist falsch: So viele Ballons bleiben übrig.", "That is wrong: so many balloons are left over."], [8.7, "Auch die 85 schiebt er nach links. Er bekommt 9748.", "He moves the 85 to the left too. He gets 9748."], [12.1, "Wieder falsch: Es sind viel zu viele!", "Wrong again: far too many!"], [14.7, "Wie viele für 1248 Kinder und 85 Helfer?", "How many for 1248 children and 85 helpers?"]],
  "parabeln-schneiden-1": [[0, "Wie weit weg landet der Ball?", "How far away does the ball land?"], [2.5, "Auf flachem Boden fliegt er 12 m weit.", "On flat ground it flies 12 m."], [5.2, "Er denkt: Dann stelle ich mich bei 12 m hin.", "He thinks: then I will stand at 12 m."], [8.3, "Das stimmt nicht: Der Hang ist im Weg.", "That is wrong: the hill is in the way."], [11.6, "Der nächste Ball fliegt genauso.", "The next ball flies the same way."], [14.6, "Bei wie viel Metern trifft der Ball den Hang?", "At how many metres does the ball hit the hill?"]],
  "potenzen-1": [[0, "Der Tisch wackelt. Wie oft muss er Papier falten?", "The table wobbles. How often must he fold the paper?"], [3.5, "Er denkt: Jedes Falten macht es gleich viel dicker.", "He thinks: each fold adds the same thickness."], [6.95, "Er faltet. Bis zur Linie bei 2 mm soll es reichen.", "He folds. It should reach the line at 2 mm."], [10.3, "Er lag falsch: Es wird viel schneller dick.", "He was wrong: it gets thick much faster."], [13.4, "Wie dick ist es, wenn er 10-mal faltet?", "How thick is it after 10 folds?"]],
  "pythagoras-1": [[0, "Wie lang muss die Leiter bis zum Ball sein?", "How long must the ladder be to reach the ball?"], [3.15, "Er denkt: Die Wand ist 4 m hoch, also reichen 4 m.", "He thinks: the wall is 4 m high, so 4 m is enough."], [6.5, "Das stimmt nicht: Schräg reicht sie nicht hinauf.", "That is wrong: at an angle it is too short."], [9.8, "Er zieht einfach die Wand um.", "So he pulls the wall down."], [12.35, "3 m unten, 4 m hoch: Wie lang muss sie sein?", "3 m across, 4 m up: how long must it be?"]],
  "quader-1": [[0, "Wie viele Säcke Sand passen in den Kasten?", "How many bags of sand fit in the box?"], [2.85, "Jeder Sack ist 1 m lang, breit und hoch.", "Each bag is 1 m long, 1 m wide and 1 m high."], [5.85, "Er denkt: 3 + 2 + 0,5 Säcke passen hinein.", "He thinks: 3 + 2 + 0.5 bags fit in."], [8.8, "Das stimmt nicht: Es ist viel zu viel Sand.", "That is wrong: it is far too much sand."], [12.1, "Wie viele Säcke füllen den Kasten genau bis zum Rand?", "How many bags fill the box exactly to the top?"]],
  "schraegbilder-1": [[0, "Wie zeichnet man einen Hocker, der ein Würfel ist?", "How do you draw a stool that is a cube?"], [3.4, "Er zeichnet nur, was man genau von vorn sieht.", "He draws only what you see from the front."], [6.6, "Er denkt: Der Plan zeigt alles.", "He thinks: the plan shows everything."], [9.7, "Falsch: Der Hocker ist viel zu dünn.", "Wrong: the stool is much too thin."], [12.3, "Wie zeichnet man das Stück nach hinten?", "How do you draw the part going back?"]],
  "sinussatz-1": [[0, "Wie lang muss der Stab im Maul sein?", "How long must the stick in the mouth be?"], [3.1, "Er denkt: Im Maul sind immer 90 Grad.", "He thinks: the mouth is always at 90 degrees."], [6.3, "Bei 90 Grad passt der Stab genau.", "At 90 degrees the stick fits exactly."], [8.9, "Das Maul geht weiter auf. Der Stab ist zu kurz.", "The mouth opens wider. The stick is too short."], [12.1, "90 Grad stimmen nicht: Der Winkel ist größer.", "90 degrees is wrong: the angle is bigger."], [15.1, "Wie lang muss er beim großen Winkel sein?", "How long must it be for the bigger angle?"]],
  "teich-1": [[0, "Wie hoch ist der Baum?", "How tall is the tree?"], [2.6, "Er vergleicht den Baum mit seinem Daumen.", "He compares the tree with his thumb."], [5.4, "Weiter weg sieht der Baum so klein aus wie der Daumen.", "From further away, the tree looks as small as his thumb."], [9.15, "Der Teich ist im Weg: Platsch!", "The pond is in the way: splash!"], [11.7, "Wie misst man den Baum, ohne hinaufzuklettern?", "How do you measure the tree without climbing?"]],
  "vektoren-rechnen-1": [[0, "Stehen die Stäbe im rechten Winkel?", "Do the sticks make a right angle?"], [2.6, "Er denkt: Das sehe ich mit dem Daumen.", "He thinks: I can see that with my thumb."], [5.3, "Das stimmt nicht: Der Drachen fliegt nur im Kreis.", "That is wrong: the kite only flies in circles."], [9, "Auch beim zweiten Drachen sind es keine 90 Grad.", "The second kite is not at 90 degrees either."], [12.8, "Das Kind glaubt ihm nicht mehr.", "The child does not believe him."], [15.4, "Wie prüft man, ob es genau 90° sind?", "How can you check for exactly 90°?"]],
  "verhaeltnisgleichungen-1": [[0, "Wie viel Blau braucht er für die ganze Wand?", "How much blue does he need for the whole wall?"], [3.1, "Links waren es 2 Becher Blau und 5 Becher Gelb.", "On the left it was 2 cups of blue and 5 of yellow."], [6.5, "Er denkt: Von beidem gleich viel dazu.", "He thinks: add the same amount of both."], [9.6, "Das ist falsch: Die neue Farbe hat zu viel Blau.", "That is wrong: the new paint has too much blue."], [13, "Wie viel Blau passt wirklich zu 20 Bechern Gelb?", "How much blue really goes with 20 cups of yellow?"]],
  "wahrscheinlichkeit-1": [[0, "Lohnt sich so ein Los für 2 Euro?", "Is a ticket worth 2 euros?"], [2.6, "Von 100 Losen gewinnen 20.", "20 out of 100 tickets win."], [5.1, "Er denkt: Nach 4 Nieten gewinnt das fünfte Los.", "He thinks: after 4 losing tickets, the fifth one wins."], [8.7, "Das stimmt nicht: Auch das fünfte ist eine Niete.", "That is wrong: the fifth ticket loses too."], [13.8, "Das Kind gewinnt. Das ist einfach Glück.", "The child wins. That is just luck."], [16.6, "Gewinnt man auf Dauer mehr als 2 Euro je Los?", "In the long run, is a ticket worth its 2 euros?"]],
  "zettelberg-1": [[0, "Wie viele Kekse braucht er für alle Gäste?", "How many cookies does he need for all his guests?"], [3.3, "Jedes Kind bekommt 4, er selbst nimmt 5.", "Each child gets 4, and he takes 5."], [6.2, "Für ein Kind schreibt er 4 mal 1 plus 5.", "For one child: 4 times 1 plus 5."], [8.9, "Mehr Kinder kommen. Jedes Mal schreibt er alles neu.", "More children come. Each time he writes it all again."], [13.2, "Nur eine Zahl ändert sich: die Zahl der Kinder.", "Only one number changes: the number of children."], [16.6, "x ist die Zahl der Kinder. Wie viele Kekse sind es?", "x is the number of children. How many cookies?"]],
  "zwei-unbekannte-1": [[0, "Was kostet ein Eis, was kostet eine Limo?", "How much is an ice cream, how much is a lemonade?"], [3.3, "Der Automat verkauft beides nur zusammen.", "The machine only sells them together."], [6.2, "Auf dem Zettel steht nur der Preis für alles.", "The receipt only shows the total price."], [9.35, "Er drückt dieselbe Taste. Das hilft ihm nicht.", "He presses the same button. That does not help."], [12.5, "Das Kind drückt die andere Taste.", "The child presses the other button."], [15, "Wie findet man mit beiden die Preise?", "How do both receipts give the prices?"]]
};
function szeneFilm(name, text) {
  const saetze = ERZAEHLT[name] || [], sprache = document.documentElement.lang === "en" ? 2 : 1;
  return function (ziel, blase, fertig = () => {}) {
    const lauf = ++filmLauf, alt = () => lauf !== filmLauf, ort = `../assets/filme/${name}`;
    const satz = document.createElement("p"); satz.className = "film-satz"; satz.setAttribute("aria-hidden", "true"); // Vorleser bekommen die Bildbeschreibung
    const sage = t => { const n = saetze.reduce((m, x) => x[0] <= t + .05 ? x[sprache] : m, ""); if (satz.textContent !== n) { satz.textContent = n; satz.classList.remove("neu"); void satz.offsetWidth; satz.classList.add("neu"); } };
    const schluss = () => { ziel.innerHTML = `<img class="film3d" src="${ort}-ende.jpg" width="780" height="520" alt="${text}">`; if (saetze.length) { sage(1e9); ziel.append(satz); } fertig(); };
    blase.hidden = true;
    if (ruhig) return schluss();
    ziel.innerHTML = `<video class="film3d" width="780" height="520" muted playsinline preload="auto" poster="${ort}-anfang.jpg" role="img" aria-label="${text}"></video>`;
    const v = ziel.firstChild; v.muted = true;
    if (saetze.length) { sage(0); ziel.append(satz); }
    let weg = false; const notfall = () => { if (weg || alt()) return; weg = true; v.onended = null; v.pause(); schluss(); };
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
