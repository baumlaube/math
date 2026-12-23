"use strict";
/* Denkblase im Einstiegsfilm: erst die Mathefrage, dann sein Denkfehler, am Schluss wieder die Frage.
   Braucht figuren.js (el, schrift) und professor.js (gedankenblase, warte). Danach kommt die Datei der Lektion.
   Die Blase ist auch im Dunkelmodus weiß, darum stehen hier feste Farben. bild(g) zeichnet den Inhalt in die Gruppe g. */
const DENKFRAGE = "#8a1660"; // Farbe für das Gesuchte
const denkText = (g, x, y, t, px = 60, f = "#24221f") => { const e = schrift([x, y], t); e.style.cssText = `font-size:${px}px;font-weight:700;fill:${f};stroke:none`; g.append(e); };
/* Bruch, y ist der Bruchstrich. fz: Farbe vom Zähler */
const denkBruch = (g, x, y, z, n, px = 50, fz = "#24221f") => { denkText(g, x, y - px * .56, z, px, fz); denkText(g, x, y + px * .62, n, px); g.append(el("path", { d: `M${x - px * .45} ${y}H${x + px * .45}`, stroke: "#24221f", "stroke-width": 5 })); };
/* Pfeil von p nach q, waagrecht oder senkrecht */
const denkPfeil = (g, [x, y], [a, b]) => g.append(el("path", { d: `M${x} ${y}L${a} ${b}` + (y === b ? `m-13 -12l13 12l-13 12` : `m-12 -13l12 13l12 -13`), fill: "none", stroke: "#24221f", "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round" }));
/* Mehr Platz über der Szene: hoch Punkte in der Farbe der Wand. Nach jedem Neuzeichnen aufrufen */
const denkRaum = (svg, hoch, farbe) => { const { width, height, y } = svg.viewBox.baseVal; svg.setAttribute("viewBox", `0 ${-hoch} ${width} ${height + y + hoch}`); svg.prepend(el("rect", { x: 0, y: -hoch, width, height: hoch + 1, fill: farbe })); };
/* kasten: { x, y, b, h, kopf } wie bei gedankenblase. tief: so weit rutscht die Blase samt Inhalt nach unten, wenn der Kopf weit weg ist */
const denkBlase = (svg, { tief = 0, ...kasten }, bild) => { const g = gedankenblase(e => svg.append(e), { ...kasten, kopf: [kasten.kopf[0], kasten.kopf[1] - tief] }); bild(g); if (tief) g.setAttribute("transform", `translate(0 ${tief})`); return g; };
const denkBlende = (g, von, nach) => g.animate([{ opacity: von }, { opacity: nach }], { duration: von < nach ? 300 : 200, fill: "both" }).finished;
async function denkAblauf(svg, alt, kasten, frage, irrtum) {
  for (const [bild, ms] of [[frage, 2800], [irrtum, 1700]]) { const g = denkBlase(svg, kasten, bild); await denkBlende(g, 0, 1); await warte(ms); if (alt()) return; await denkBlende(g, 1, 0); g.remove(); }
}
