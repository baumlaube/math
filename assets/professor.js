"use strict";
/* Professor Daumen: eine Figur, ein Baum, ein Teich. Nur vor und nach dem Rechnen in Bewegung. */
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

const PROF = `
<g class="p"><g class="koerper">
 <g class="bein1"><path d="M-7-42V-8" stroke="#3d4a63" stroke-width="10"/><path d="M-7-16v8" stroke="#d6402b" stroke-width="9"/><path d="M-4-4h-14" stroke="#3a2a1f" stroke-width="9"/></g>
 <g class="bein2"><path d="M7-42V-8" stroke="#33405a" stroke-width="10"/><path d="M7-16v8" stroke="#2f9c57" stroke-width="9"/><path d="M10-4h-14" stroke="#2c2018" stroke-width="9"/></g>
 <path d="M-15-92Q0-100 15-92L21-34H-21Z" fill="#8a6a3e"/><path d="M-6-94L0-70L6-94Z" fill="#fff"/><path d="M0-90l-4 5l4 14l4-14z" fill="#b3261e"/>
 <path d="M12-86Q26-70 18-54" fill="none" stroke="#7a5c33" stroke-width="10"/><circle cx="17" cy="-52" r="6" fill="#f2c6a0"/>
 <g class="arm"><path d="M-10-86L-46-98" stroke="#957345" stroke-width="10"/><circle cx="-52" cy="-99" r="7" fill="#f2c6a0"/><path d="M-53-104v-16" stroke="#f2c6a0" stroke-width="6"/></g>
 <g class="kopf">
  <path d="M-18-118l-12-8l10-3l-9-13l13 4l-3-15l12 10l5-15l7 14l12-11l-1 15l14-5l-8 13l12 4l-12 7l7 10l-14-2z" fill="#eceae4" stroke="#b9b4a8" stroke-width="1.5"/>
  <circle cx="0" cy="-114" r="19" fill="#f2c6a0"/><path d="M-19-110l-9 4l9 4z" fill="#e8b088"/>
  <path class="auge" d="M-13-115h6" stroke="#222" stroke-width="2.5"/><circle cx="2" cy="-115" r="2.6" fill="#222"/>
  <path d="M-15-102q7-5 13 0q-6 5-13 0z" fill="#d8d4ca"/>
  <g fill="#cfe8ff88" stroke="#333" stroke-width="2"><circle cx="-9" cy="-127" r="6"/><circle cx="6" cy="-128" r="6"/></g>
  <g class="ente" opacity="0"><ellipse cx="1" cy="-146" rx="13" ry="8" fill="#f7c600"/><circle cx="-9" cy="-155" r="7" fill="#f7c600"/><path d="M-15-155l-8 2l8 3z" fill="#e8730c"/><circle cx="-11" cy="-157" r="1.5"/></g>
 </g></g></g>`;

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
function laufen(q, ms) {
  if (ruhig) return;
  for (const [s, v] of [[".bein1", 1], [".bein2", -1]]) {
    const b = q(s); b.style.transformOrigin = "0 -42px";
    b.animate([{ transform: `rotate(${18 * v}deg)` }, { transform: `rotate(${-18 * v}deg)` }], { duration: 260, iterations: Math.round(ms / 520) * 2, direction: "alternate" });
  }
}

const warte = ms => new Promise(f => setTimeout(f, ruhig ? 0 : ms));
/* Anfang: Er peilt über den Daumen. Damit der Daumen den Baum verdeckt, muss er rückwärts. Genau dort ist der Teich.
   Gerechnet: Auge bei x − 10, Daumen 43 davor und rund 20 hoch, Baum 200 hoch. Es passt bei 440 Abstand, also x = 556. */
let filmLauf = 0;
async function szeneTeich(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf;
  const sag = t => { blase.textContent = t; blase.hidden = false; };
  const q = buehne(ziel, "Professor Daumen hält den Daumen vor sein Auge und peilt eine Tanne an. Er geht rückwärts, bis der Daumen sie verdeckt, und fällt in einen Teich."), p = q(".platz");
  const stell = x => {
    p.style.transform = ort(x, 246);
    q(".oben").setAttribute("d", `M${x - 10} 131L106 45`); q(".unten").setAttribute("d", `M${x - 10} 131L106 245`);
  };
  ziel.firstChild.setAttribute("viewBox", "0 -60 720 360"); ziel.firstChild.style.background = "#cdeafc"; // gleich groß wie die Stab-Szene
  stell(ruhig ? 535 : 330); q(".peilen").style.opacity = .8;
  if (ruhig) { sag("„Noch ein kleines Stück zurück …“ Hinter ihm ist ein Teich."); return fertig(); }
  sag("„Der Baum ist größer als mein Daumen.“");
  await warte(1900); if (alt()) return;
  sag("„Von weiter weg sieht er kleiner aus …“");
  laufen(q, 2600);
  await new Promise(f => { const t0 = performance.now(); (function g(t) { const u = Math.min(Math.max((t - t0) / 2600, 0), 1); stell(330 + 205 * u); u < 1 && !alt() ? requestAnimationFrame(g) : f(); })(t0); });
  if (alt()) return;
  sag("„Gleich passt es!“");
  await warte(1000); if (alt()) return;
  q(".peilen").style.opacity = 0; blase.hidden = true;
  await bewege(p, [{ transform: ort(535, 246) }, { transform: ort(565, 244, 14) }, { transform: ort(590, 400, 30) }], 650, { easing: "ease-in" });
  q(".tropfen").animate([{ opacity: 1, transform: "translateY(40px)" }, { opacity: 1, transform: "translateY(-25px)", offset: .5 }, { opacity: 0, transform: "translateY(40px)" }], 700);
  q(".ente").style.opacity = 1;
  await bewege(p, [{ transform: ort(590, 420) }, { transform: ort(590, 325) }], 900); if (alt()) return;
  sag("„Jetzt hätte es gepasst.“");
  await warte(1700); if (!alt()) fertig();
}
/* Nach dem Baum: Er steigt heraus, entschuldigt sich beim Baum, ein Ast wehrt sich. */
async function szeneRettung(ziel, blase, spruch) {
  const q = buehne(ziel, "Professor Daumen steigt aus dem Teich, geht zum Baum und verbeugt sich. Ein Ast trifft ihn am Kopf."), p = q(".platz");
  q(".ente").style.opacity = 1;
  await bewege(p, [{ transform: ort(590, 325) }, { transform: ort(500, 248) }], 900);
  laufen(q, 1700);
  await bewege(p, [{ transform: ort(500, 248) }, { transform: ort(245, 248) }], 1700, { easing: "linear" });
  blase.textContent = spruch; blase.hidden = false;
  await bewege(p, [{ transform: ort(245, 248) }, { transform: ort(245, 248, -24) }], 700);
  bewege(q(".ast"), [{ opacity: 0, transform: "translate(-40px,0)" }, { opacity: 1, transform: "translate(0,-45px)" }], 220);
  await bewege(p, [{ transform: ort(245, 248, -24) }, { transform: ort(258, 248, 10) }, { transform: ort(250, 248, 0) }], 600);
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

/* Erste Seite einer Lektion: Auf derselben Bühne läuft erst der Film, dann ist der Schüler dran.
   Im HTML: .seite.film mit film-bild, film-blase, zwischen, film-weiter, film-nochmal, film-noch, prof-aus, film-auftrag. */
let profAn = true;
function filmBuehne(s, szene) {
  const vor = document.createElement("button"); vor.type = "button"; vor.className = "pfeil nur-film"; s.querySelector(".rahmen").append(vor);
  const dran = () => { filmLauf++; s.classList.remove("film"); };
  $("film-weiter").onclick = vor.onclick = () => { dran(); $("film-auftrag").focus({ preventScroll: true }); };
  const los = () => {
    if (!profAn) return dran();
    s.classList.add("film"); $("zwischen").hidden = true; stellen(vor, false);
    szene($("film-bild"), $("film-blase"), () => { $("zwischen").hidden = false; });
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
  p.style.transform = ort(162, 320);
  if (ruhig) { blick(1); p.style.transform = ort(162, 270, 180); sag("„Jetzt steht der Baum richtig.“"); return fertig(); }
  blick(0); await warte(1300); if (alt()) return;
  await new Promise(f => { const t0 = performance.now(); (function g(t) { const u = Math.min(Math.max((t - t0) / 1500, 0), 1); blick(u * u * (3 - 2 * u)); u < 1 && !alt() ? requestAnimationFrame(g) : f(); })(t0); });
  if (alt()) return;
  sag("„Der Baum steht auf dem Kopf.“"); await warte(2000); if (alt()) return;
  sag("„Dann mache ich das auch.“"); await warte(900); if (alt()) return;
  await bewege(p, [{ transform: ort(162, 320) }, { transform: ort(177, 304, 90) }, { transform: ort(162, 270, 180) }], 900); if (alt()) return;
  sag("„Jetzt steht er richtig.“");
  await bewege(p, [{ transform: ort(162, 270, 180) }, { transform: ort(162, 270, 173) }, { transform: ort(162, 270, 187) }, { transform: ort(162, 270, 172) }, { transform: ort(162, 270, 180) }], 1900); if (alt()) return;
  await bewege(p, [{ transform: ort(162, 270, 180) }, { transform: ort(192, 314, 270) }], 450, { easing: "ease-in" }); if (alt()) return;
  sag("„Kurz stand er richtig.“"); await warte(1800); if (!alt()) fertig();
}
/* X-Figur, nach dem Teich: Er wollte die Breite abschwimmen. */
function szeneSchwimmer(ziel, blase, spruch) {
  const q = buehne(ziel, "Professor Daumen steht bis zur Brust im Teich, eine Ente sitzt auf seinem Kopf.");
  q(".platz").style.transform = ort(590, 325); q(".ente").style.opacity = 1;
  blase.textContent = spruch; blase.hidden = false;
}
