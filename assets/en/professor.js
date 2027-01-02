/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
const PROFFIGUR = (() => {
const PF = { rand: "#3b2c21", haut: "#f2c6a0", jacke: "#8d6538", vorn: "#9a7040", hose: ["#3a5682", "#2f4870"], socke: ["#d6402b", "#2f9c57"], schuh: ["#37312e", "#231f1d"] };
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
function beinStellen(b, w, n) {
  const t = beinMass(w, n), [hose, socke, schuh] = b.querySelectorAll("path");
  hose?.setAttribute("d", t.hose); b.querySelector("polyline")?.setAttribute("points", t.naht); socke?.setAttribute("d", t.socke); schuh?.setAttribute("transform", t.schuh);
}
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
const RUECKEN = flaeche("M-5.6-92Q-10.6-91.4-11.6-86L-10.6-68L-13.4-47Q0-44.4 14.6-47L11.8-68L13.4-86Q12-91.4 5-92Z", PF.jacke, 1.5) + strich("M.6-60V-46", "#5c3f20", 1.3);
const HINTERKOPF = flaeche(HAARE, "#f3f1ec", 1.5) + `<path d="M-16-110Q-14-94-9-90L-3-95L0-89L4-95L10-90Q15-96 17-110Z" fill="#f3f1ec" stroke="${PF.rand}" stroke-width="1.5"/><path d="M-19-112Q0-140 20-112L15-103H-15Z" fill="#f3f1ec"/>` + strich("M-10-122q3 8 1 15M2-126q2 9 0 19M12-121q0 7-3 13", "#c9c5ba", 1.8);
const schritt = (w, n, rest = 1) => { const a = w + n * Math.PI, ober = 25 * Math.sin(a) * rest, knie = 38 * Math.max(Math.cos(a), 0) * rest; return [ober, ober - knie, (ober - knie) * .55]; };
function profBild(h = "peilt") {
  const o = typeof h === "string" ? HALTUNG[h] : Array.isArray(h) ? { ...HALTUNG[h[0]], ...h[1] } : { ...h }; if (o.schritt !== undefined) { o.bein1 = schritt(o.schritt, 0); o.bein2 = schritt(o.schritt, 1); }
  const k = o.koerper ? ` transform="${o.koerper}"` : "", n = o.hals ? ` transform="${o.hals}"` : "";
  const arm = `<g class="arm">${profArm(o.arm, false, o.hand)}</g>`, arm2 = profArm(o.arm2, true, o.hand);
  return `<g class="p"><g class="koerper"${k}>${o.vorn || !o.arm2 ? "" : arm2}<g class="bein1">${profBein(o.bein1 || STEH, 0)}</g><g class="bein2">${profBein(o.bein2 || STEH, 1)}</g>${o.ruecken ? RUECKEN : RUMPF}${o.arm2 ? "" : arm2}${o.vorn ? "" : arm}<g class="kopf"${n}>${o.ruecken ? HINTERKOPF : profKopf(o.gesicht || "freundlich")}</g>${o.vorn ? arm2 + arm : ""}</g></g>`;
}
return { HALTUNG, GESICHT, PF, strich, beinStellen, schritt, profKopf, profBild };
})();
const profBild = PROFFIGUR.profBild, PROF = profBild();
function profHaltung(g, h) { const p = g.querySelector(".p"), alt = p.querySelector(".ente"), da = alt?.style.opacity || alt?.getAttribute("opacity") || 0; p.outerHTML = PROFFIGUR.profBild(h); const neu = g.querySelector(".ente"); if (neu) neu.style.opacity = da; }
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
async function szeneRettung(ziel, blase, spruch) {
  const q = buehne(ziel, "Professor Thumb climbs out of the pond, walks to the tree and bows. A branch hits him on the head."), p = q(".platz");
  profHaltung(p, "steht"); q(".ente").style.opacity = 1;
  await bewege(p, [{ transform: ort(590, 325) }, { transform: ort(500, 248) }], 900);
  laufen(q, 1700);
  await bewege(p, [{ transform: ort(500, 248) }, { transform: ort(245, 248) }], 1700, { easing: "linear" });
  blase.textContent = spruch; blase.hidden = false;
  await bewege(p, [{ transform: ort(245, 248) }, { transform: ort(245, 248, -24) }], 700);
  bewege(q(".ast"), [{ opacity: 0, transform: "translate(-40px,0)" }, { opacity: 1, transform: "translate(0,-45px)" }], 220);
  profGesicht(p, "erschrocken"); await bewege(p, [{ transform: ort(245, 248, -24) }, { transform: ort(258, 248, 10) }, { transform: ort(250, 248, 0) }], 600); profGesicht(p, "verlegen");
}
function szeneEnde(ziel, blase, spruch) {
  const q = buehne(ziel, "Professor Thumb sights along his thumb at the tree. Two lines start at his eye, which is labeled Z."), x = 440;
  q(".platz").style.transform = ort(x, 246); q(".ente").style.opacity = 1; q(".peilen").style.opacity = 1;
  q(".oben").setAttribute("d", `M${x - 10} 131L106 45`); q(".unten").setAttribute("d", `M${x - 10} 131L106 245`);
  q("circle").setAttribute("cx", 300);
  q("svg").insertAdjacentHTML("beforeend", `<g style="font:700 34px system-ui"><text x="${x + 44}" y="142" style="fill:#8a1660;stroke:#fff">Z</text></g>`);
  blase.textContent = spruch; blase.hidden = false;
}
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
let profAn = true;
const ERZAEHLT = {
  "abhaengigkeit-1": [[0, "His feet are cold. The blanket should be 4 dm longer."], [3, "He thinks: 4 dm longer, 4 dm narrower, so the same size."], [6, "He cuts a strip off the side."], [8.7, "He sews one piece on at the foot. The rest is for the dog."], [12, "His feet are warm. Now his arms are cold."], [15, "“The same size” is wrong: the blanket lacks the rest."], [18, "How many dm² does the blanket have now?"]],
  "aehnlichkeit-1": [[0, "He wants a big version of the dog door. How wide is it?"], [3.5, "70 + 140 = 210. So he adds 140 to the width too."], [7.5, "The knob gets 140 cm bigger too. Far too big!"], [11, "He wants to get in and turns the knob."], [13.5, "The knob turns. And he turns with it."], [16.5, "Adding 140 cm everywhere is wrong: the shape changes."], [19.3, "3 times as tall, same shape: how wide is the door?"]],
  "binome-1": [[0, "How much net does the whole lettuce bed need?"], [3, "He works out 5² + 2² = 29 and gets two nets."], [7, "In the evening he lays both nets on the bed."], [10.5, "In the morning, hens sit right in the gaps."], [13, "Still half asleep, he thinks he is picking lettuce."], [17, "Whole bed = 5² + 2² is wrong: two strips are missing."], [19.5, "How much net does the whole bed really need?"]],
  "bruchgleichungen-1": [[0, "Each carries 10 kg. The professor only wants 5 kg."], [3, "He thinks: half the people, so half the weight."], [6.3, "2 carry it. Now each has 20 kg."], [8.8, "“2 people, 5 kg each” is wrong: that is only 10 kg."], [11.6, "The sofa weighs 40 kg. How many people, if each has 5 kg?"]],
  "brueche-1": [[0, "Half a bed or a whole basket: where is more room?"], [3.5, "The professor thinks: 1 is more than 1/2. Into the basket!"], [7.5, "He swaps with the duck. Now he has the whole basket."], [11, "He feels sorry for the duck: it only has 1/2, he thinks."], [14, "He gives it his pillow."], [16.5, "Half the big bed is more than the whole small basket."], [20, "And with pizza: which is more, half a big or a whole small?"]],
  "brueche-mal-1": [[0, "The snake is 6 m long and cold. How many blankets?"], [3.5, "He thinks: 6 ÷ 1/2 is half of 6, so 3."], [6.5, "He gets 3 blankets. Each one covers 1/2 m."], [9.5, "Good night!"], [12.5, ""], [14, "It falls asleep on his shoe."], [17, "“6 ÷ 1/2 = 3” is wrong: 3 blankets are too few."], [19.6, "How many blankets does it need for 6 m?"]],
  "brueche-plus-1": [[0, "How long must the hut be for both pets?"], [3.5, "He thinks: 1 + 1 = 2 and 2 + 3 = 5, so 2/5 m."], [8, "The dog alone is already longer than the hut."], [11.5, "He pushes the cat in as well."], [14, "And off goes the hut."], [17, "2/5 m is wrong: the dog alone is longer."], [19.5, "Dog 1/2 m, cat 1/3 m: how long must the hut be?"]],
  "brueche-vergleichen-1": [[0, "Will he get home? He needs 3/4 of a tank and has 2/4."], [3.2, "He paints one more line in every box."], [7.3, "He thinks: 4 full boxes are more than 3."], [9.3, "The tank is empty, and he is not home yet."], [12.3, "The neighbor brings him fuel."], [14.9, ""], [17.3, "Wrong: 4/8 is less than 3/4. The boxes are smaller."], [19.8, "He needs 3 big boxes. How many small ones is that?"]],
  "drehen-1": [[0, "His picture hangs sideways. Which point does it turn around?"], [4.1, "He thinks: around the middle. He hangs the frame there."], [7.6, "He turns the picture. Soon it will be in the frame, he thinks."], [10.8, "Proudly he points at the frame. It is empty!"], [14.5, "One point stays still while turning. Not the middle!"], [17.5, "Which point does the picture turn around?"]],
  "dreieck-trapez-1": [[0, "How much sod does this bed need?"], [3, "He works it out like a rectangle: 12 × 5 = 60."], [7, "He stuffs the 60 m² of sod into the bed."], [11.5, "He stomps the bump flat. Up comes the next one."], [15.2, "Too much sod! It lifts him up."], [17, "The 5 m is slanted. What must he measure instead?"], [19.5, "How much sod fits the bed exactly?"]],
  "dreisatz-1": [[0, "3 pretzels cost €4.50. How much do 7 cost?"], [3.5, "He thinks: 4 more pretzels, so €4 more."], [7.5, "He pays only €1 for each new pretzel."], [11.5, "For €1 he only gets tiny pretzels."], [13.5, "He puts a pretzel on his finger like a ring."], [16.5, "€1 is wrong: each pretzel costs as much as the others."], [20.1, "3 pretzels cost €4.50. How much do 7 cost?"]],
  "durchschnitt-1": [[0, "All four want the same. How many does each get?"], [3.5, "He works out 7 + 5 + 3 = 15 and 15 ÷ 3 = 5."], [8, "Each child gets 5 pancakes."], [11, "There is nothing left for him."], [13.5, "He has some syrup anyway."], [16, "15 ÷ 3 is wrong: he forgot to count himself."], [19, "Now the duck joins in. How many does each get?"]],
  "einheiten-1": [[0, "He wants to cover part of the bathroom floor with mosaic."], [4, "One tile and its gap measure 1 cm. He buys 100 tiles."], [8, "He lays all 100 tiles. That is only 1 row!"], [11.5, "He wants to get to the bath. Beside the row, there is glue everywhere."], [13.9, "His shoes are stuck. He walks on in his socks."], [16.5, "For the whole area, 100 is wrong: it is only 1 row."], [19.5, "1 row is 1 cm wide. How many rows does he need?"]],
  "einmaleins-1": [[0, "How many lamps does the hotel need?"], [4, "He thinks: just 1 more lamp."], [6.6, "He puts 1 lamp in at the top."], [10, "8 mice, but only 1 lamp!"], [13.2, ""], [16, "49 is wrong. Every window needs a lamp."], [19, "7 floors, always 8 windows. How many lamps?"]],
  "extremwerte-1": [[0, "24 m of rope: how does his flamingo get the most space?"], [4, "He thinks: If the space gets longer, it gets bigger too."], [7.1, "The rope stays the same. So the space gets narrow."], [10.4, ""], [14, "11 m by 4 m is wrong: The rope is not long enough."], [17, "At which length does the flamingo have the most space?"]],
  "formeln-umstellen-1": [[0, "The bucket covers 28 m². The circle should use it all up."], [4.5, "He takes the square root of 28, then divides by π. That gives 1.7 m."], [8.04, "He takes 1.7 m of string and walks in a circle with it."], [13.04, "The circle is done. There is a lot of paint left!"], [16.54, "He does not notice and puts the bucket on as a hat."], [19.54, ""], [22.04, "1.7 m is a wrong answer. How long must the string be?"]],
  "geraden-1": [[0, "He wants the boat for 3 hours. What does it cost?"], [4, "He only counts the hours: 2 + 2 + 2 = 6."], [7.5, "He pays €6."], [9.8, "The €10 to start is missing. He pedals off anyway."], [13, "So the jetty comes along."], [16, "€6 for 3 hours is wrong: with the start fee it is €16."], [19.5, "The other way round: how many hours can he ride for €18?"]],
  "geraden-treffen-1": [[0, "The duck has his pretzel. Where can he catch it?"], [3.1, "He thinks: Only the place matters. Off to 12 meters!"], [7.1, "He is at 12 meters. The duck has moved on."], [9.75, "The duck was here 4 seconds ago. He is too late."], [13.25, "He runs 3 m in 1 s, the duck 1 m. When does he catch it?"]],
  "geradengleichung-1": [[0, "The arrow should point to the station. Is one nail enough?"], [3.5, "He thinks: One nail will hold the direction."], [6.5, "A bird lands on it. The arrow turns."], [10, "Now the arrow points down. So he digs."], [13.5, "Behind him, the train leaves."], [16, "“One nail is enough” is wrong: the arrow turns."], [19.5, "The arrow should point to the clock. Where does nail 2 go?"]],
  "geteilt-1": [[0, "How many does each child get?"], [4, "One for you, one for me."], [8, "On and on."], [11.5, "Who gets the last one?"], [13.8, ""], [14.75, "Himself."], [16, "Not fair! He has many more."], [19.5, "All back! How many does each child get?"]],
  "gleichungen-1": [[0, "How heavy is the box?"], [2.5, "On the left he wants only the box."], [5, "He thinks: box = 8 blocks."], [7.5, "8 is wrong: he pushes. The box is lighter."], [10.35, ""], [12.2, "How heavy is the box on its own?"]],
  "grosse-zahlen-1": [[0, "He locks the cookies away for 1 million seconds."], [4, "He wants to type 1 million."], [6.3, "He wants to type 1 million. Count the zeros!"], [8.5, "After 12 days he wants cookies. Why does it stay shut?"], [12.5, "3 zeros too many! That is 1 billion, not 1 million."], [16.5, "He covers the 3 zeros. Will the safe open now?"], [19.2, ""], [20.5, "No! How long is 1 billion seconds?"]],
  "hoehensatz-1": [[0, "The ostrich is 2.5 m tall. Does it fit under the roof?"], [3.5, "He takes halfway from 1 m to 4 m as the roof height: 2.5 m."], [7.5, "The head comes out through the top."], [10.5, "Then the head is just the chimney now."], [13.25, "2.5 m is wrong: the roof is not that high."], [16.25, "There is a right angle at the top. How high is the roof?"]],
  "hoehere-wurzeln-1": [[0, "27 m³ of water as a cube: how long is one edge?"], [4, "He works out 27 ÷ 3 = 9. So every edge is 9 m?"], [7.3, "All the water runs into his pool."], [10.6, "He climbs down, already holding his breath."], [14.2, "The water does not even reach his knees."], [18.9, "9 m is wrong: which edge length makes the pool full?"]],
  "kegel-1": [[0, "How many cones fill the cup?"], [2.75, "Same height, same width at the top."], [5.55, "He thinks: one cone is enough."], [8.8, "1 cone is wrong: the pointed cone holds less."], [12.2, "How many cones fill the cup?"]],
  "klammern-1": [[0, "How many boards are left for the pier?"], [3.4, "8 boards for the bench, 5 for the table."], [7.0, "He thinks: 17 boards are still there."], [10.4, ""], [14.8, "17 is wrong: the 5 boards go away too."], [16.9, "How many boards are left for the pier?"]],
  "koerper-zusammen-1": [[0, "How many liters of candy fit into the pointed jar?"], [3.5, "He thinks: as wide below as above, so 14 liters."], [6, "The jar is full. There are candies left over."], [8.5, "14 liters is wrong: the jar gets narrow at the bottom."], [11.5, "How many liters really fit into the jar?"]],
  "kommazahlen-1": [[0, "His umbrella is too narrow. He wants a wider one."], [3.0, "He thinks: 25 is more than 5."], [6.7, "0.25 m is even narrower. His head gets wet."], [9.2, "He thinks: 125 is even more!"], [11.5, ""], [15.0, "“125 is more” is wrong: 0.125 m is the narrowest."], [18.9, "Three new umbrellas. Which one is the widest?"]],
  "konstruieren-1": [[0, "Where must the stand go so nothing tips?"], [3.4, "He uses his thumb to guess the middle."], [6, "This spot is wrong: too far left!"], [8.9, "This spot is wrong: too far right!"], [12.2, "Again, not exactly the middle."], [16.3, "How do you find the exact middle without measuring?"]],
  "koordinaten-1": [[0, "Where should the cake go? Where exactly is he?"], [3.5, "He counts up first and says: “2 and 5”."], [8, "The drone flies 2 right and 5 up."], [11.5, "The cake is with the cow. The drone should take him there."], [14.5, "“2 and 5” again, and it is the cow again."], [17, "“Up first” is wrong: The 1st number goes right."], [20.6, "Where exactly is the professor?"]],
  "kreis-1": [[0, "How long must the ribbon around the cake be?"], [3.5, "He lays the ribbon across: 2 m there, 2 m back, so 4 m."], [8.0, "The ribbon is too short. There is a gap in front."], [11.0, "He turns the gap to the back."], [14.8, "The gap comes back to the front."], [17.5, "All the way round it is not 4 m, but more."], [20.5, "The cake is 2 m wide. How long must the ribbon be?"]],
  "kreisteile-1": [[0, "How many cm² is the 60° slice?"], [2.75, "The whole pizza is 2826 cm²."], [5.25, "He thinks: the slice is 2826 times 60."], [8.6, ""], [9.9, "“Times 60” is wrong: that is more than the whole pizza."], [13.4, "Whole pizza 2826 cm²: how many cm² is the 60° slice?"]],
  "kugel-1": [[0, "How much leather does the ball need?"], [3.5, "From the left he sees a circle."], [6.75, "He thinks: two circles are enough."], [9.95, ""], [10.4, "2 circles are wrong: leather is missing in the middle."], [12.9, "He pulls hard on the thread."], [15.25, ""], [19.75, "How many circles does the whole ball need?"]],
  "logarithmus-1": [[0, "He wants to see the stars. When will he have enough money?"], [4.0, "He thinks he will have twice as much in 2 years."], [8.5, "After 1 year he gets 5% interest."], [11.0, "In year 2 he gets 5% of all his money."], [13.5, "“Double” is wrong: 5% is only a small part."], [17.0, "5% more every year: When will he have at least €2000?"]],
  "massstab-1": [[0, "How far is it from the station to the hut?"], [3, "On the map he measures the route: 20 cm."], [6, "He builds a cable car. It goes 20 cm."], [9, "He waves goodbye. The ride begins."], [11.7, "After 20 cm it stops again."], [14.3, "He thinks he is already at the hut."], [16.8, ""], [17.4, "“Really 20 cm” is wrong: the map shows everything smaller."], [20.9, "Map 1 : 25 000: how far is it really to the hut?"]],
  "mehrmals-ziehen-1": [[0, "Two matching socks: how often?"], [2.75, "His plan: a matching pair every other day."], [5.25, "In the dark he picks two without looking."], [8.5, "The plan does not work."], [11.25, "The child likes the look."], [13.75, "Thursday: a matching pair at last!"], [16.0, ""], [17.2, "“Every other day” is wrong: it does not work that often."], [20.35, "How often do the two socks match?"]],
  "minus-verstehen-1": [[0, "The penguin likes it cold, the professor not so cold."], [4, "8 is more than 3, the professor thinks. Is −8 °C warmer?"], [8.5, "The penguin is hot at −3 °C. The professor is freezing."], [12, "The penguin wants to swap: −8 °C is cold enough for him."], [14.5, "−8 °C is not warmer. It is colder than −3 °C."], [17, "Why is −8 °C colder? After all, 8 is more than 3."]],
  "minuszahlen-1": [[0, "On which floor is his bag?"], [4, "He rides down, 2 floors every minute."], [9.6, "He wants to go 3 minutes back and presses “down”."], [14.3, "“Down” is wrong: on −6 there is only a rubber duck."], [17.2, "When time runs backwards, the elevator goes up."], [19.8, "3 minutes back means up. Up to which floor?"]],
  "parabeln-1": [[0, "The dumpling falls: 1 tile across, 1 tile down."], [3.5, "He thinks: Twice as far across, so twice as far down."], [6.5, "Even before the plate, the dumpling is far too low."], [10, "A dog down there is catching all the dumplings."], [13.45, "“2 down” is wrong: the dumpling falls faster and faster."], [16.95, "1 across, 1 down. And at 2 across: how far down is it?"]],
  "parabeln-schneiden-1": [[0, "How far away does the ball land?"], [2.5, "On flat ground it is 12 m."], [5, "He thinks: on the hill it is 12 m too."], [8.5, ""], [10.4, "12 m is wrong: on the hill it does not fly as far."], [14.9, "How far away does it land on the hill?"]],
  "parallel-1": [[0, "How long is the shortest way to the road?"], [3, "He thinks: straight out of the door is the shortest."], [6.25, "The last piece is his front door."], [8.8, "That is not the shortest: the road is slanted."], [11.55, "How long is the shortest way?"]],
  "plus-minus-1": [[0, "How many seats are still free?"], [2.8, "He counts two rows: 20."], [5.3, "He counts these 7 twice!"], [7.9, "He brings in 27 penguins."], [10.9, "Oh! That is too many."], [13.6, "27 is wrong. There are only 30 seats."], [16.4, "13 are seated. How many more make 30?"]],
  "potenzen-1": [[0, "The table leg is 2 mm short. Will 10 folds of paper do?"], [4.35, "He thinks: each fold adds the same."], [7.7, ""], [10.7, "The paper gets thick faster and faster."], [13.35, "He stops after 7 folds. Even that is far too thick."], [14.7, "“The same” is wrong: each fold adds more."], [18.15, "The paper is 0.1 mm thick. How thick after 10 folds?"]],
  "potenzfunktionen-1": [[0, "The soup is at 9 m. Which notch does he pull back to?"], [3.5, "He thinks: 9 m away, so he pulls back to notch 9."], [7.9, "He slides past the soup, all the way to 81 m!"], [11.5, "By the time he is back, the soup has turned to ice."], [15, "With notch 9 he does not go 9 m, he goes 81 m."], [18.5, "Which notch does he need for 9 m?"]],
  "preise-1": [[0, "He sells a sweater. Is all the money his?"], [4.5, "He thinks: yes! €49.98 is enough for the hat."], [7.5, "The sweater itself cost him €25."], [10.9, "€15 goes on rent and power."], [14.3, "€7.98 is tax for the state."], [17.7, "How much of the €49.98 is left for him?"]],
  "primzahlen-1": [[0, "13 eggs in several equal rows, none left over?"], [4, "2 rows of 6 eggs: 1 egg is left over."], [7.5, "3 rows of 4 eggs: 1 is left over again."], [10.6, "Turned: 4 rows of 3. The egg is still left over."], [14.1, "A chick hatches. No egg left over. Done?"], [17, "No, the hen lays another. 13 again."], [19.4, "Several rows of 2 or more eggs each: can it work with 13?"]],
  "prozent-1": [[0, "He wants a bath. His tub should be 40% full."], [3, "4 jugs fill the rubber duck's tub to 40%."], [6, "He thinks: 4 jugs are 40% for me too."], [9, "Goggles on, snorkel on: he is ready."], [12, "So little water: not even the rubber duck can float."], [15.5, "“Also 40%” is wrong: his tub is much bigger."], [20, "40 percent. Of what?"]],
  "prozent-mehr-1": [[0, "First 20% up, then 20% down: What does the globe cost?"], [4.0, "He thinks: In the end it is €50 again."], [7.5, "Then he takes 20% off the higher price."], [10.0, "€50 is wrong: He takes off more than he added."], [13.5, "Round after round, it gets less."], [16.0, "The child puts down just one euro."], [19.0, "What does the globe cost after the first round?"]],
  "prozent-sehen-1": [[0, "For a hat: 5% of the wool. How much is that?"], [4, "He thinks: 5% = 0.5. That is half."], [7.5, "So he shears half the sheep."], [10.5, "Now the sheep is cold."], [13, "The sheep gets his jacket, he takes the wool."], [15.5, "5% = 0.5 is wrong: 5% is much less than half."], [19.5, "Here comes the next sheep. What part of the wool is 5%?"]],
  "punkt-vor-strich-1": [[0, "He needs 20 pegs: 4 for each towel."], [3.5, "He has 2 pegs and 3 packs with 4 in each."], [7, "He works out 2 + 3 = 5, then 5 × 4 = 20. Enough!"], [10.5, "Towel 4 hangs crooked, towel 5 lies in the sand."], [13, "Pegs are missing. Luckily, crabs hold on tight."], [15.5, "There are not enough pegs. Why is 2 + 3 × 4 not 20?"]],
  "pythagoras-1": [[0, "How long must the ladder be to reach the ball?"], [2.85, "He thinks: 4 m is enough at an angle too."], [6.1, "4 m is wrong: at an angle it is too short."], [8.8, ""], [12.4, "How long must the sloping ladder be?"]],
  "quader-1": [[0, "How many 1 m³ bags fit in?"], [3.4, "He thinks: one bag for each meter."], [6.8, "5.5 bags of sand fall into the box."], [10, "5.5 is wrong: that is far too much sand."], [12.6, ""], [14.95, "The bag is 1 m high, the box only 0.5 m."], [18.4, "3 m, 2 m and 0.5 m: how many bags fit in?"]],
  "quadratische-gleichungen-1": [[0, "The bowling lane is to be 6 m longer than wide. How wide?"], [3.5, "He works out √16 = 4 and paints it 4 m wide."], [7.0, "He rolls to measure. Lengthwise it takes 3 turns."], [9.5, "Across, also 3 turns: this is a square!"], [12.0, "4 m is wrong: √16 only fits a square."], [14.5, "16 m² and 6 m longer than wide: How wide is the lane?"]],
  "scheitel-1": [[0, "Where can he stay dry for the photo?"], [3.8, "The formula describes the jet. He reads 2 and walks 2 m."], [7.9, ""], [9.4, "2 m is wrong: the water hits him there."], [11.9, "He stays at 2 m and takes an umbrella."], [14.4, ""], [17.2, "2 m is still wrong: the umbrella does not help."], [19.9, "How far from the hose is the jet at its highest?"]],
  "schraegbilder-1": [[0, "How do you draw a cube to sit on?"], [3.3, "He draws it only from the front."], [5.9, "He thinks: the plan shows everything."], [9.2, ""], [10.3, "Drawing only the front is wrong: it makes a board."], [12.9, "How do you draw how deep the cube is?"]],
  "schriftlich-rechnen-1": [[0, "1248 children, 85 helpers, 1 balloon each: How many?"], [4.0, "He writes the 85 all the way to the left."], [8.7, "Everyone has a balloon. This many are left over!"], [12.6, "He wants to lean on the board."], [15.1, ""], [17.5, "Far left is wrong: There the 85 counts as 8500."], [20.1, "1248 children and 85 helpers: How many balloons?"]],
  "sinus-1": [[0, "The lamp points up at 35°. How high does the light hit?"], [2.75, "3 m away, 35°: the light lands right on his face."], [5.3, "The audience needs space. The lamp must move back."], [8.05, "He thinks: 35° again, so it will hit me again."], [10.8, "He sings. And who is in the light?"], [14.0, ""], [17.6, "“Hits me again” is wrong: from further away it hits higher."], [20.2, "35° and 6 m away: how high does the light hit?"]],
  "sinussatz-1": [[0, "How long must the stick be?"], [3.3, "He thinks: the mouth stays open 90 degrees."], [6.4, "At 90 degrees the stick fits."], [9, ""], [11, "“Stays 90” is wrong: now it is 120 degrees."], [13.5, ""], [16.4, "How long must it be at 120 degrees?"]],
  "spiegeln-1": [[0, "Straw into the juice: where should the hole in the lid be?"], [4.2, "He measures from the left: the juice is at 35 cm."], [7, "On the lid he also measures from the left: 35 cm."], [10, "Lid closed, straw in, cheers!"], [15.1, "Yuck, pickle water! The hole is above the pickles."], [17.9, "35 cm is wrong: folding swaps left and right."], [20.4, "How far from the yellow dot should the hole be?"]],
  "teich-1": [[0, "How tall is the tree?"], [3.4, "He compares the tree with his thumb."], [6.15, "He steps back until tree and thumb look the same size."], [8.7, ""], [9.9, "Good idea! Only the pond was in the way."], [12.6, "How can his thumb help find the height?"]],
  "terme-1": [[0, "He wants to see the circus. Will the tower reach 200 cm?"], [3.5, "He works out: 3 boxes + 2 boards = 5, and 5 × 40 = 200."], [8, "At the top he sees only the wall. The tower is too low."], [12, "Someone behind the wall likes popcorn."], [14.5, "The elephant is tall enough. The tower is not."], [17, "200 cm is wrong: A board is much thinner than a box."], [20.5, "3 boxes, 2 boards: How do you work out the height correctly?"]],
  "textaufgaben-1": [[0, "It is raining. How many boots do the four dogs need?"], [3.1, "The sign says how many they need."], [5.9, "He reads it the wrong way round: 1 boot for 4 dogs."], [8.6, "The first dog has one. The others are waiting."], [11.6, "One boot is not enough: he keeps moving it to another paw."], [16.6, "“1 boot” is wrong: there are more boots than dogs."], [19.5, "4 times as many boots as dogs: how many for 4 dogs?"]],
  "umfang-flaeche-1": [[0, "How many meters of fence does the garden need?"], [3.5, "He works out 8 × 6 = 48 and buys 48 m of fence."], [8, "The fence goes once around. So much is left over!"], [11.5, "He leans on the roll."], [13.8, "The roll rolls away and puts up even more fence."], [17, "48 m is wrong: 8 × 6 counts squares, not the edge."], [20.5, "8 m long and 6 m wide: How much fence is needed?"]],
  "ungleichungen-1": [[0, "He wants to cross with boxes. The bridge holds at most 300 kg."], [4.5, "The scale checks the weight. 12 boxes: exactly 300 kg."], [9, "He steps on, he weighs 75 kg. Together it is too heavy."], [13.5, "He lifts one leg. That does not make him lighter."], [17, "He has to come along. How many boxes can he take at most?"]],
  "vektoren-1": [[0, "How does he get from the sofa to the fridge at night?"], [3.25, "The note gives the way from the bed: 3 right, 2 up."], [7.25, "He walks the same way, but from the sofa: 3 right, 2 up."], [11.25, "That is not the fridge. It is the washing machine!"], [13.75, "Instead of a sausage, he eats a sock."], [16.25, "The start was wrong: the note begins at the bed."], [19.25, "How does he get to the fridge from here?"]],
  "vektoren-rechnen-1": [[0, "Do the sticks make a right angle?"], [2.75, "He thinks: my thumb can show me that."], [5.6, "Not a right angle: it just flies in circles."], [8.5, "The second kite is not square either."], [11.3, ""], [15.4, "How can you check for exactly 90°?"]],
  "verhaeltnisgleichungen-1": [[0, "For green: 2 cups blue, 5 cups yellow."], [3, "How much blue does he need for 20 yellow?"], [5.75, "He thinks: I add the same of both."], [8.9, ""], [10.8, "“The same of both” is wrong: now there is too much blue."], [14.6, "How much blue does he need for 20 yellow?"]],
  "verschieben-1": [[0, "The piano must go on the red carpet. How far is that?"], [5.4, "The professor counts the squares in between: 3."], [8, "The crane moves exactly 3 squares to the right."], [11, "He wants to play. But the piano is still down there!"], [14.5, "3 is wrong: he only counted the space in between."], [17.5, "Start again: how many squares to the right?"]],
  "vierecke-1": [[0, "He orders a door: a rectangle, 80 cm wide."], [3, "A square arrives: 80 cm wide and 80 cm high."], [6.3, "He wants to return the door: “Rectangles are longer!”"], [9.3, "4 right angles, all sides equal: is it a rectangle?"]],
  "wachstum-1": [[0, "3 jars of dough. How many on day 7?"], [3.3, "He thinks: 3 more jars come every day."], [6.3, "Every day each jar gets flour and water: it turns into 2."], [12.15, "Day 3: now the shelf is filling up."], [14.65, "Day 4: he is tired and wants to go to bed."], [17.15, ""], [19.35, "“3 more” is wrong: each day there are twice as many."], [22.45, "There were 3 jars on day 0. How many on day 7?"]],
  "wahrscheinlichkeit-1": [[0, "A ticket costs €2. Is it worth it?"], [2.5, "He thinks: after 4 losses he will win."], [6.0, "A loss means: he wins nothing."], [9.7, "“Now he will win” is wrong: it is still just chance."], [13.0, ""], [16.2, "The child wins. That is just chance."], [20, "11 losses for him, 1 win for the child. Is a ticket worth it?"]],
  "winkel-1": [[0, "The statue stands at 45°. Upright would be 90°."], [3.5, "He thinks: Twice as high, twice as many degrees."], [6.5, "The support is 2 m high now. It still leans."], [10, "Then he will just have to lean, too."], [14.2, "Now everyone leans. Then nobody will notice."], [16, "“Twice as many degrees” is wrong: it still leans."], [19.5, "The support is 2 m high. How big is the angle?"]],
  "winkelsumme-1": [[0, "He wants a round roof from three corners. Is it enough?"], [3, "He tears the three corners off a triangle."], [6, "All tips lie in the middle. There is a gap at the front."], [9, "He thinks: a big triangle will close the gap."], [12, "The roof is bigger now. The gap is still there."], [14.8, "“Bigger helps” is wrong: each corner stays just as pointed."], [18, "Why is there always a gap?"]],
  "wurzelgleichungen-1": [[0, "Ice room −20 °C, garden 20 °C: may the snowman go out?"], [3.9, "He claims: −20 = 20, so it is just as cold outside."], [6.5, "To check, he multiplies each number by itself."], [9, "400 = 400 is true. He thinks: then it is all true."], [11.5, "He takes the snowman into the garden."], [15.3, ""], [18.5, "−20 = 20 is wrong. So why is 400 = 400 true?"]],
  "wurzeln-1": [[0, "50 m² of lawn as a square: how long is one side?"], [3.5, "Four sides, so he works out 50 ÷ 4 = 12.5."], [7.5, "He lays the fourth strip. Each one is 12.5 m long."], [11.5, "He sits in the middle. There is only mud."], [14, "The deckchair is sinking. He does not notice."], [17, "50 ÷ 4 is wrong: the lawn only covers the edge."], [19.5, "How long is one side if the whole square is lawn?"]],
  "wurzeln-rechnen-1": [[0, "How many poles fit along the bottom of the screen?"], [3.7, "The small cloth takes 1 pole. He works out 50 ÷ 2 = 25."], [6.4, "He joins one pole to the next."], [9.2, ""], [13.6, "25 poles are wrong: together they are far too long."], [16.6, "How many poles really fit?"]],
  "x-beidseitig-1": [[0, "He wants to get down. Both towers must stay level."], [3.0, "He thinks: 1 off left, 1 off right, that is the same."], [5.8, "One box off the left, one brick off the right."], [9.8, "The same again, twice."], [12.9, "Now he stands much lower on the left than on the right."], [16.0, "“The same” is wrong: a box is taller than a brick."], [19.0, "Once more: 1 box off the left. What comes off the right?"]],
  "x-figur-1": [[0, "Light enters the hole. Why is the picture upside down?"], [4, "He thinks: the paper is upside down."], [7.8, "The paper is not to blame: the picture stays upside down."], [10.8, "He thinks: now the picture is upright!"], [13.8, ""], [16.4, "He is hanging upside down! The picture is still upside down."], [19, "Why is the picture of the tree upside down?"]],
  "x-quadrat-1": [[0, "Hooks for the hammock: what times itself makes 25?"], [4, "5 · 5 = 25. So he uses one hook at 5."], [8, "Both ends on one hook: that makes a cocoon."], [11.5, "The child waits to see what hatches."], [15.5, "“1 hook is enough” is wrong: another number fits."], [18.7, "5 is right. Which other number fits?"]],
  "zehnerpotenzen-1": [[0, "How many grams does a water molecule weigh?"], [3.35, "He writes many zeros and then the 3."], [7.7, ""], [9, "By accident, his jacket wipes the board."], [12.4, "The number is wrong now: zeros are missing."], [16.7, "The whole number does not fit on the sign."], [19.35, "How do you write the number in a shorter way?"]],
  "zahlenfolgen-1": [[0, "What number is the house with no sign?"], [3.4, "He thinks: 19 comes after 18."], [6.4, "He sticks the 19 on the house."], [10, "He takes a rest on the package."], [12.6, ""], [14.3, "The correct sign is inside the package!"], [16.9, "19 is wrong: 16 comes after 14 here."], [19.4, "Each step adds the same amount. What number?"]],
  "zettelberg-1": [[0, "How many cookies does he need?"], [2.8, "4 for each child, 5 for himself."], [5.35, "He writes it down for one child."], [7.9, "More children, more and more notes."], [12.3, ""], [14.4, "Can just one note work for everyone?"], [17, "x stands for the number of children."]],
  "zinsen-1": [[0, "The sofa costs €900. He thinks: later, too."], [4, "After 1 month, money is added: that is interest."], [7.5, "He adds 1 coin. Then the next one is already due."], [11, "He tries to stop time and holds on to the calendar."], [13.5, "It does not help. Now it is 5 months."], [16, "€900 is wrong: every month costs extra."], [19.5, "He pays after 5 months. How much extra is that?"]],
  "zinseszins-1": [[0, "Today 9 mice. How many more come every day?"], [3, "Day 2: every 3 mice bring 1 new one."], [5.5, "The professor thinks: 3 more come every day."], [8, ""], [9.5, "The 3 red mice bring 1 new one, too."], [12, "“3 every day” is wrong: the new ones bring mice, too."], [15, "What does this have to do with debt?"]],
  "zufall-zaehlen-1": [[0, "A 6 brings ice cream, the rest water. Will it be a 6?"], [4.3, "Five rolls, and no 6 among them."], [7.6, "He thinks: now the 6 has to come."], [10.8, "Is that true? Is a 6 more likely now than before?"]],
  "zwei-unbekannte-1": [[0, "Ice cream only comes with lemonade here."], [3.2, "How much is an ice cream? And a lemonade?"], [6.4, "The receipt only shows the total price."], [9.5, "The same button tells him nothing new."], [12.9, "The child presses the other button."], [16.2, "How do 2 receipts give you the prices?"]],
  "zylinder-1": [[0, "Two equal sheets, two tubes: Do they hold the same?"], [3.5, "He thinks: Same sheet, so the same amount of popcorn."], [7, "He fills the tall tube and pours it into the wide one."], [10.5, "All the popcorn is in. The wide one is not full!"], [13, "“The same” is wrong: The wide tube holds more."], [16, "How many liters fit into the wide tube?"]]
};
const FILMZIEL = {
  "ungleichungen-1": [0, "He wants to cross the bridge with boxes. It holds at most 300 kg. A scale checks the weight first."],
  "vektoren-rechnen-1": [0, "Professor Thumb builds kites. They should fly steadily. For that, the sticks must form a right angle."],
  "potenzfunktionen-1": [0, "Professor Thumb wants to slide to his soup. The further back he pulls the rubber band, the further he slides."],
  "zahlenfolgen-1": [0, "Professor Thumb is helping deliver the mail. One house has no number sign."],
  "potenzen-1": [0, "The table wobbles: one leg is 2 mm short. Professor Thumb folds paper for it. It is 0.1 mm thick."],
  "quadratische-gleichungen-1": [0, "Professor Thumb paints a bowling lane, 6 m longer than wide. His paint covers 16 m²."],
  "zettelberg-1": [0, "Professor Thumb throws a party. Each guest gets 4 cookies, he gets 5. How many cookies does he need?"],
  "primzahlen-1": [0, "Professor Thumb wants to put 13 eggs in equal rows. No egg may be left over."],
  "logarithmus-1": [0, "The professor has saved €1000 and gets 5% interest a year. He wants a telescope for €2000."],
  "x-figur-1": [0, "Light enters the hut only through a small hole. The professor wants to see the picture of the tree the right way up."],
  "zehnerpotenzen-1": [0, "Water is made of tiny molecules. How do you write down what one of them weighs?"],
  "zinseszins-1": [0, "Professor Thumb reads to mice. Every 3 mice bring 1 new one the next day."],
  "plus-minus-1": [0, "The theater has 30 seats. 13 penguins are sitting already. How many seats are still free?"],
  "einmaleins-1": [0, "The hotel gets a new floor. Every window needs a lamp. How many lamps is that?"],
  "geteilt-1": [0, "56 candies for 8 children. Every child should get the same number."],
  "grosse-zahlen-1": [0, "Professor Thumb wants to lock his cookies away for 1 million seconds."],
  "geradengleichung-1": [0, "Professor Thumb is looking for the station. He nails up an arrow to show the way."],
  "parabeln-1": [0, "Professor Thumb wants to catch a dumpling on a plate. Where must he hold the plate?"],
  "hoehensatz-1": [0, "An ostrich wants to get out of the rain, under a straw roof. It is 2.5 m tall. Does it fit?"],
  "koerper-zusammen-1": [0, "Professor Thumb fills a pointed jar with candies. How many liters fit inside?"],
  "x-quadrat-1": [0, "Professor Thumb wants to hang up his hammock. The note says: hooks at x, and x² = 25."],
  "minus-verstehen-1": [0, "The ice hotel has two free rooms. The penguin wants the colder one, Professor Thumb the warmer one."],
  "minuszahlen-1": [0, "Professor Thumb is looking for his bag. It is where he got into the elevator 3 minutes ago."],
  "mehrmals-ziehen-1": [0, "The drawer holds 3 red and 2 green socks. The professor takes two in the dark. How often do they match?"],
  "wachstum-1": [0, "The professor grows sourdough for bread. Every day the dough doubles."],
  "wurzeln-rechnen-1": [0, "Professor Thumb builds a movie screen. Both cloths are squares. 1 pole fits along the small one."],
  "verhaeltnisgleichungen-1": [0, "The whole wall should be as green as the corner. That was 2 cups of blue and 5 cups of yellow."],
  "binome-1": [0, "The lettuce bed gets 2 m longer and 2 m wider. A net should protect all the lettuce."],
  "kegel-1": [0, "Professor Thumb wants to bathe in a giant cup. He fills it with one giant cone of water."],
  "formeln-umstellen-1": [0, "The professor wants to paint a circle, just big enough to use up the whole bucket of paint."],
  "scheitel-1": [0, "For a photo, the professor should stand under the jet of water and stay dry."],
  "sinussatz-1": [0, "Professor Thumb brushes a hippo’s teeth. A pole should keep its mouth open."],
  "klammern-1": [0, "The pier has 20 boards. The professor takes 8 for a bench and 5 for a table."],
  "dreisatz-1": [0, "3 pretzels cost €4.50. Professor Thumb buys 7 pretzels. How much do they cost?"],
  "brueche-vergleichen-1": [0, "Professor Thumb wants to drive home. For that he needs 3/4 of a tank. He has 2/4."],
  "dreieck-trapez-1": [0, "Professor Thumb lays sod in a bed with a wall. How much sod does he need?"],
  "durchschnitt-1": [0, "Three children and Professor Thumb share pancakes. Everyone should get the same amount."],
};
const FILMLANGSAM = ["plus-minus-1", "einmaleins-1", "geteilt-1"];
const FILMHALT = {"abhaengigkeit-1":{"0":0.54,"1":5.62},"aehnlichkeit-1":{"3":11.75,"4":16.25},"binome-1":{"3":10.92},"bruchgleichungen-1":{"2":8.29},"brueche-mal-1":{"0":1.33,"1":5.29,"6":19.54},"brueche-plus-1":{"4":14.5},"brueche-vergleichen-1":{"0":3.12,"2":9.21,"4":14.29},"dreieck-trapez-1":{"3":14.58},"dreisatz-1":{"0":3.42,"1":7.42,"4":16.42},"durchschnitt-1":{"3":13.33,"5":18.92},"einheiten-1":{"3":11.92},"einmaleins-1":{"2":9.54,"3":10.75},"extremwerte-1":{"1":6.38},"geraden-1":{"2":9.5,"3":11.08,"4":13.42},"geraden-treffen-1":{"0":3.04,"1":5.92},"geradengleichung-1":{"0":3.42,"2":9.17,"3":11.04,"4":15.75},"geteilt-1":{"3":13.5},"gleichungen-1":{"1":3.29,"2":6.58,"3":8.21},"hoehensatz-1":{"0":0.54},"hoehere-wurzeln-1":{"3":11.0},"kegel-1":{"1":3.92,"2":6.5,"3":9.75},"klammern-1":{"0":3.29,"2":8.0},"koerper-zusammen-1":{"0":3.42,"1":4.79},"kommazahlen-1":{"0":1.38,"1":4.08,"2":8.12},"konstruieren-1":{"2":8.08,"3":11.75},"koordinaten-1":{"2":8.42,"3":13.38},"kreis-1":{"2":10.92,"3":14.08},"kreisteile-1":{"1":5.0,"2":7.58,"4":11.12},"kugel-1":{"1":5.29,"2":9.17,"5":13.33},"logarithmus-1":{"3":12.12},"massstab-1":{"3":10.54},"mehrmals-ziehen-1":{"3":11.12,"5":15.21,"7":19.17},"minus-verstehen-1":{"2":9.08},"minuszahlen-1":{"2":11.88},"parabeln-1":{"0":3.42,"1":6.42,"3":12.54},"parabeln-schneiden-1":{"1":3.62,"2":6.12,"4":11.71},"plus-minus-1":{"1":5.12,"2":7.67},"potenzfunktionen-1":{"1":6.79,"3":14.75},"prozent-1":{"2":7.79},"prozent-mehr-1":{"2":9.71},"prozent-sehen-1":{"3":10.92},"punkt-vor-strich-1":{"1":6.75,"4":13.62},"pythagoras-1":{"1":3.38,"2":8.08},"quader-1":{"2":8.42,"5":18.12},"quadratische-gleichungen-1":{"1":6.92,"4":14.29},"scheitel-1":{"0":3.71,"1":7.83,"4":13.83,"6":19.46},"schraegbilder-1":{"2":7.88,"4":11.29},"schriftlich-rechnen-1":{"3":13.0},"sinus-1":{"2":5.83,"4":11.21},"sinussatz-1":{"1":6.38,"2":8.04,"4":12.54},"spiegeln-1":{"0":3.58,"1":6.58,"2":9.67,"4":17.58},"teich-1":{"1":4.96,"2":7.46,"4":11.08},"terme-1":{"0":3.33,"1":7.83,"5":20.42},"umfang-flaeche-1":{"3":13.62},"vektoren-rechnen-1":{"1":4.96,"3":8.92},"verhaeltnisgleichungen-1":{"2":8.75},"verschieben-1":{"1":7.5},"vierecke-1":{"2":9.08},"wahrscheinlichkeit-1":{"1":4.42},"winkel-1":{"0":3.42,"1":6.33,"2":9.92,"3":13.67},"winkelsumme-1":{"0":1.33,"4":14.21},"wurzelgleichungen-1":{"0":3.46,"3":11.42,"4":14.92},"wurzeln-1":{"3":12.71},"wurzeln-rechnen-1":{"1":6.12,"4":16.17},"x-beidseitig-1":{"0":2.83,"2":9.71},"x-figur-1":{"3":13.58},"x-quadrat-1":{"0":3.92},"zehnerpotenzen-1":{"3":11.54,"4":16.21},"zettelberg-1":{"2":7.58,"5":15.88},"zinsen-1":{"2":8.17,"3":12.88},"zinseszins-1":{"1":5.21,"4":11.71},"zwei-unbekannte-1":{"0":2.75,"1":5.83,"2":8.88,"3":11.67,"4":15.67},"zylinder-1":{"4":15.92}};
const filmLesezeit = (satz, name) => satz ? 600 + satz.trim().split(/\s+/).length * (FILMLANGSAM.includes(name) ? 750 : 500) : 0;
const MIT_TON = ["mehrmals-ziehen-1", "minuszahlen-1", "zinseszins-1", "plus-minus-1", "einmaleins-1", "geteilt-1", "grosse-zahlen-1", "kommazahlen-1", "gleichungen-1", "klammern-1", "quader-1", "zufall-zaehlen-1", "durchschnitt-1", "pythagoras-1", "dreisatz-1", "prozent-1", "primzahlen-1", "einheiten-1", "umfang-flaeche-1", "kreis-1", "textaufgaben-1", "punkt-vor-strich-1", "konstruieren-1", "x-beidseitig-1", "zylinder-1", "koerper-zusammen-1", "brueche-plus-1", "zahlenfolgen-1", "dreieck-trapez-1", "wurzeln-1", "terme-1", "spiegeln-1", "zinsen-1", "abhaengigkeit-1", "kegel-1", "verschieben-1", "vektoren-1", "ungleichungen-1", "formeln-umstellen-1", "brueche-1", "parabeln-1", "preise-1", "zwei-unbekannte-1", "zehnerpotenzen-1", "brueche-vergleichen-1", "verhaeltnisgleichungen-1", "schraegbilder-1", "bruchgleichungen-1", "potenzfunktionen-1", "geraden-treffen-1", "aehnlichkeit-1", "parabeln-schneiden-1", "wachstum-1", "winkel-1", "drehen-1", "extremwerte-1", "wahrscheinlichkeit-1", "x-figur-1", "prozent-mehr-1"];
let filmTonAn = false;
function filmTonKnopf(rahmen, v) {
  rahmen.querySelector(".ton")?.remove();
  const b = document.createElement("button"), englisch = document.documentElement.lang === "en"; b.type = "button"; b.className = "rund ton";
  const zeigen = () => { v.muted = !filmTonAn; b.dataset.symbol = filmTonAn ? "ton-an" : "ton-aus"; b.title = englisch ? (filmTonAn ? "Turn sound off" : "Turn sound on") : filmTonAn ? "Ton ausschalten" : "Ton einschalten"; b.setAttribute("aria-label", b.title); symboleSetzen(b.parentNode); };
  b.onclick = () => { filmTonAn = !filmTonAn; zeigen(); };
  rahmen.querySelector(".ecke,.filmecke").append(b); zeigen();
}
function szeneFilm(name, text) {
  const saetze = ERZAEHLT[name] || [], sprache = 1;
  return function (ziel, blase, fertig = () => {}) {
    const lauf = ++filmLauf, alt = () => lauf !== filmLauf, ort = `../../assets/filme/${name}`;
    const satz = document.createElement("p"); satz.className = "film-satz"; satz.setAttribute("aria-hidden", "true");
    let steht = ""; const sage = t => { const n = saetze.reduce((m, x) => x[0] <= t + .05 ? x[sprache] : m, ""); if (steht !== n) { steht = satz.textContent = n; satz.classList.remove("neu"); void satz.offsetWidth; if (n) satz.classList.add("neu"); } };
    const seite = ziel.closest(".seite"), kern = seite.querySelector(".kern.nur-film");
    const schluss = () => { seite.classList.remove("film-laeuft"); satz.classList.remove("film-ziel"); ziel.innerHTML = `<img class="film3d" src="${/\/(drehen-1|einheiten-1|einmaleins-1|geraden-1|geradengleichung-1|geteilt-1|grosse-zahlen-1|hoehensatz-1|hoehere-wurzeln-1|koerper-zusammen-1|konstruieren-1|kreisteile-1|logarithmus-1|massstab-1|mehrmals-ziehen-1|parabeln-1|plus-minus-1|potenzen-1|potenzfunktionen-1|preise-1|prozent-sehen-1|punkt-vor-strich-1|quader-1|quadratische-gleichungen-1|sinussatz-1|spiegeln-1|ungleichungen-1|verschieben-1|vierecke-1|wachstum-1|x-beidseitig-1|x-figur-1|x-quadrat-1|zehnerpotenzen-1|zinsen-1|zinseszins-1|zylinder-1)$/.test(ort) ? ort.replace("/filme/", "/filme/en/") : ort}-ende.jpg" width="780" height="520" alt="${text}">`; if (saetze.length) { sage(1e9); ziel.append(satz); } fertig(); };
    const rahmen = ziel.closest(".rahmen"), sprung = rahmen.querySelector(".pfeil.nur-film"); rahmen.querySelector(".film-ab")?.remove();
    blase.hidden = true;
    if (ruhig) return schluss();
    seite.classList.add("film-laeuft");
    ziel.innerHTML = `<video class="film3d" width="780" height="520" muted playsinline preload="auto" poster="${ort}-anfang.jpg" role="img" aria-label="${text}"></video>`;
    const v = ziel.firstChild, ton = MIT_TON.includes(name); v.muted = true;
    if (ton) filmTonKnopf(rahmen, v);
    let weg = false; const notfall = () => { if (weg || alt()) return; weg = true; v.onended = v.ontimeupdate = null; v.pause(); schluss(); };
    [["mp4", "video/mp4"], ["webm", "video/webm"]].forEach(([e, t], i, a) => { const q = document.createElement("source"); q.type = t; q.src = `${ort}.${e}`; if (i === a.length - 1) q.onerror = notfall; v.append(q); });
    const spiele = () => { const p = v.play(); if (p) p.catch(e => { if (e.name !== "NotAllowedError") return; if (v.muted) return notfall(); v.muted = true; v.play().catch(notfall); }); };
    let nr = -1, bis = 0, haelt = 0;
    const weiter = () => { clearTimeout(haelt); haelt = 0; if (!alt()) spiele(); };
    const beginne = i => {
      nr = i; const [ab, ...s] = saetze[i], ende = saetze[i + 1]?.[0] ?? (v.duration || 99), noetig = filmLesezeit(s[sprache - 1], name);
      sage(ab); bis = performance.now() + noetig; v.playbackRate = ton || !noetig ? 1 : Math.min(1, Math.max(.8, (ende - ab) * 1000 / noetig));
    };
    const takt = () => {
      if (alt()) return clearTimeout(haelt), v.pause();
      if (weg || v.ended) return;
      const naechster = saetze[nr + 1];
      if (naechster && !haelt && !v.paused && v.currentTime >= naechster[0] - .04) {
        const rest = bis - performance.now();
        if (rest > 80) { v.pause(); haelt = setTimeout(weiter, rest); bis = 0; } else beginne(nr + 1);
      } else if (naechster && !haelt && bis && !v.paused && v.currentTime >= (FILMHALT[name]?.[nr] ?? 99) - .02) {
        const rest = bis - performance.now() - (naechster[0] - v.currentTime) * 1000 / v.playbackRate; bis = 0;
        if (rest > 80) { v.pause(); haelt = setTimeout(weiter, rest); }
      }
    };
    const bildtakt = () => { takt(); if (!alt() && !weg && !v.ended) requestAnimationFrame(bildtakt); };
    v.onended = () => {
      if (alt()) return;
      if (saetze.length && nr < saetze.length - 1) beginne(saetze.length - 1);
      setTimeout(() => { if (alt()) return; seite.classList.remove("film-laeuft"); fertig(); }, Math.max(1500, bis - performance.now()));
    };
    const film = () => {
      satz.classList.remove("film-ziel"); satz.setAttribute("aria-hidden", "true"); rahmen.querySelector(".film-ab")?.remove();
      ziel.onclick = () => { if (haelt) weiter(); };
      setTimeout(() => { if (!v.currentTime && !document.hidden) notfall(); }, 6000);
      if (saetze.length) { beginne(0); v.ontimeupdate = takt; bildtakt(); }
      spiele();
    };
    const vorab = FILMZIEL[name]?.[sprache];
    if (!saetze.length || !(vorab || kern)) return film();
    satz.innerHTML = `<span>${(vorab || kern.innerHTML).split(/(?<=[a-zäöüß²³€%°0-9][.?!]) (?=[A-ZÄÖÜ0-9])/).map(z => `<span class="film-zeile">${z}</span>`).join(" ")}</span>`;
    const dauer = Math.max(4000, filmLesezeit(satz.textContent, name) + 800);
    satz.removeAttribute("aria-hidden"); satz.classList.add("film-ziel"); satz.style.setProperty("--dauer", dauer + "ms"); ziel.append(satz);
    const ab = document.createElement("button"); ab.type = "button"; ab.className = "film-ab"; ab.dataset.symbol = "abspielen"; ab.textContent = document.documentElement.lang === "en" ? "Start" : "Film ab"; sprung.before(ab); symboleSetzen(rahmen); ab.style.right = `calc(.9rem + ${sprung.offsetWidth}px)`;
    const uhr = setTimeout(() => { if (!alt()) film(); }, dauer);
    ab.onclick = () => { clearTimeout(uhr); film(); };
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
      const r = s.querySelector(".rahmen").getBoundingClientRect();
      if (r.top >= 0 && r.top < innerHeight && !matchMedia("(prefers-reduced-motion:reduce)").matches) inSicht($("film-weiter"));
    });
  };
  $("film-noch").onclick = $("film-nochmal").onclick = los;
  $("prof-aus").onclick = e => {
    profAn = !profAn; document.body.classList.toggle("ohne-prof", !profAn);
    const b = e.currentTarget; b.dataset.symbol = profAn ? "x" : "chalkboard-teacher"; b.title = profAn ? "Hide the professor" : "Show the professor"; b.setAttribute("aria-label", b.title);
    symboleSetzen(b.parentNode); los();
  };
  return los;
}
async function szeneHuette(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf;
  const sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="A dark hut with a small hole in the wall. Outside there is a tree. Inside, it appears on the back wall, but upside down. Professor Thumb does a headstand."></svg>';
  const svg = ziel.firstChild; huette(svg, { bild: 1, punkte: [0, 6] });
  const p = el("g", { class: "platz2", "stroke-linecap": "round", "stroke-linejoin": "round" }); p.innerHTML = `<g transform="scale(.335)">${PROF}</g>`; svg.append(p);
  const ganz = [0, 0, 720, 360], nah = [42, 233, 190, 95];
  const blick = u => svg.setAttribute("viewBox", ganz.map((v, i) => v + (nah[i] - v) * u).join(" "));
  p.style.transform = ort(162, 320); profHaltung(p, "steht");
  if (ruhig) { blick(1); profHaltung(p, "kopfstand"); p.style.transform = ort(162, 270, 180); sag("“Now the tree is the right way up.”"); return fertig(); }
  blick(0); await warte(700); if (alt()) return;
  await new Promise(f => { const t0 = performance.now(); (function g(t) { const u = Math.min(Math.max((t - t0) / 1100, 0), 1); blick(u * u * (3 - 2 * u)); u < 1 && !alt() ? requestAnimationFrame(g) : f(); })(t0); });
  if (alt()) return;
  sag("“The tree is upside down.”"); await warte(1500); if (alt()) return;
  sag("“Then I’ll do that too.”"); await warte(800); if (alt()) return; profHaltung(p, "kopfstand");
  await bewege(p, [{ transform: ort(162, 320) }, { transform: ort(177, 304, 90) }, { transform: ort(162, 270, 180) }], 900); if (alt()) return;
  sag("“Now it is the right way up.”");
  await bewege(p, [{ transform: ort(162, 270, 180) }, { transform: ort(162, 270, 173) }, { transform: ort(162, 270, 187) }, { transform: ort(162, 270, 172) }, { transform: ort(162, 270, 180) }], 1300); if (alt()) return;
  await bewege(p, [{ transform: ort(162, 270, 180) }, { transform: ort(192, 314, 270) }], 450, { easing: "ease-in" }); if (alt()) return; profHaltung(p, "verlegen");
  sag("“It was the right way up for a moment.”"); await warte(1400); if (!alt()) fertig();
}
function szeneSchwimmer(ziel, blase, spruch) {
  const q = buehne(ziel, "Professor Thumb stands chest-deep in the pond with a duck on his head.");
  q(".platz").style.transform = ort(590, 325); profHaltung(q(".platz"), "stolz"); q(".ente").style.opacity = 1;
  blase.textContent = spruch; blase.hidden = false;
}
const GAST = document.currentScript.src.replace(/en\/[^/]*$/, "") + "gast/";
async function profGast(antwort, { seite = "rechts", gesicht = "freundlich", satz = "" } = {}) {
  if (!profAn || profGast.da >= 3 || !antwort?.offsetWidth) return;
  profGast.da++; document.querySelectorAll(".gast").forEach(e => e.remove());
  const links = seite === "links", main = antwort.closest("main").getBoundingClientRect(), rand = links ? main.left : document.documentElement.clientWidth - main.right;
  const gross = rand > 150, b = gross ? 141 : 80, h = b * 1.6;
  if (!gross) { antwort.style[links ? "paddingLeft" : "paddingRight"] = "4.6rem"; antwort.style.minHeight = h + 8 + "px"; }
  if (satz) (antwort.querySelector(".pfeil")?.previousElementSibling || antwort).insertAdjacentHTML("beforeend", `<span aria-hidden="true" style="display:block;margin-top:.5rem">Professor Thumb: ${satz}</span>`);
  antwort.style.position = "relative";
  const bild = (name, klasse) => `<img class="${klasse}" src="${GAST}${name}.webp" alt="" style="position:absolute;left:0;top:0;width:108.75%;height:100%;max-width:none${klasse === "kopf" || klasse === "finger" ? "" : ";opacity:0"}">`;
  const g = document.createElement("div"); g.className = "gast"; g.setAttribute("aria-hidden", "true");
  g.innerHTML = `<div class="herein" style="position:absolute;inset:0">${bild(gesicht, "kopf")}${/stolz|peilt/.test(gesicht) ? "" : bild(gesicht + "-zu", "zu")}${bild(gesicht + "-kind", "kind")}</div>${bild("hand", "finger")}`;
  try { await Promise.all([...g.querySelectorAll("img")].map(i => i.decode())); } catch { return; }
  if (!antwort.offsetWidth) return;
  const a = antwort.getBoundingClientRect(), breit = document.documentElement.clientWidth;
  g.style.cssText = `position:absolute;top:${gross ? a.height - h : (a.height - h) / 2}px;${links ? "left" : "right"}:${links ? -a.left : a.right - breit}px;width:${b}px;height:${h}px;overflow:hidden;pointer-events:none;z-index:3;${links ? "transform:scaleX(-1)" : ""}`;
  g.querySelector(".finger").style.filter = "drop-shadow(-.5px 1px 1px rgba(70,40,20,.55))"; antwort.append(g);
  const dauer = 2800 + satz.length * 55, weg = () => g.remove();
  if (ruhig) return void setTimeout(weg, dauer);
  const ganz = dauer + 1100, x = n => ({ transform: `translateX(${n}%)` }), zeit = { duration: ganz, fill: "both", easing: "ease-in-out" }, t = ms => Math.min(ms / ganz, 1);
  const blick = (was, von, bis) => g.querySelector(was)?.animate([{ opacity: 0, offset: 0, easing: "steps(1,end)" }, { opacity: 1, offset: t(von), easing: "steps(1,end)" }, { opacity: 0, offset: t(bis), easing: "steps(1,end)" }, { opacity: 0, offset: 1 }], { duration: ganz });
  g.querySelector(".finger").animate([{ ...x(30), offset: 0 }, { ...x(0), offset: t(250) }, { ...x(0), offset: 1 - t(200) }, { ...x(30), offset: 1 }], zeit);
  blick(".zu", 1350, 1470); blick(".kind", 1470, dauer - 100);
  g.querySelector(".herein").animate([{ ...x(110), offset: 0 }, { ...x(110), offset: t(250) }, { ...x(-3), offset: t(700) }, { ...x(0), offset: t(850) }, { ...x(0), offset: 1 - t(600) }, { ...x(110), offset: 1 - t(200) }, { ...x(110), offset: 1 }], zeit).finished.then(weg, weg);
}
profGast.da = 0;
function nachAntwort(id, was) {
  const e = $(id), letzte = e.closest(".seite") === seiten[seiten.length - 1];
  const da = () => e.matches(".mit-pfeil") ? e : e.querySelector(".mit-pfeil") || (letzte && e.querySelector(".geloest") && [...e.querySelectorAll(".antwort")].pop());
  new MutationObserver((l, wache) => { const a = da(); if (a) { wache.disconnect(); profGast(a, was); } }).observe(e, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
}
function nachHilfe(id, was) {
  let war = false; $(id).addEventListener("click", ev => { if (war || !ev.target.closest(".hilfe")) return; war = true; profGast([...$(id).querySelectorAll(".antwort")].pop(), was); });
}
