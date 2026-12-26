"use strict";
/* Bewegung im Bild nach der richtigen Antwort: Das Bild zeigt, was die Rückmeldung sagt. Braucht kurs.js, figuren.js, professor.js.
   Jede Bewegung ist eine Funktion bild(t): Sie zeichnet das ganze Bild, wie es t Millisekunden nach dem Start aussieht. */

/* Wie weit ist ein Abschnitt, der bei ab beginnt und ms dauert? 0 bis 1, weich angefahren */
const weich = (t, ab, ms) => { const u = Math.min(Math.max((t - ab) / ms, 0), 1); return u * u * (3 - 2 * u); };
const misch = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

/* Spielt bild(0) bis bild(ms) ab und setzt den Wiederholknopf ins Bild. links: Mitte vom Knopf in Prozent der Bildbreite, sonst sitzt er oben links.
   Das Bild klebt ab jetzt oben am Bildschirm, damit man es sieht, wenn die Seite zur Rückmeldung rollt. Die Uhr läuft erst, wenn es zu sehen ist. */
const laeufe = new WeakMap();
/* Hat eine andere Stelle das Bild neu gezeichnet, seit zuletzt gemerkt wurde? Der erste Aufruf merkt nur. Wer weitertippt, während noch etwas läuft, soll nicht wieder das alte Bild sehen. */
function neuGezeichnet(svg) { let mein; const f = () => { if (mein === undefined) mein = svg.firstChild; return svg.firstChild !== mein; }; f.merken = () => { mein = svg.firstChild; }; return f; }
function bewegung(svg, ms, bild, links = null) {
  const lauf = (laeufe.get(svg) || 0) + 1, rahmen = svg.closest(".rahmen"); laeufe.set(svg, lauf); rahmen.classList.add("klebt");
  if (ruhig) return bild(ms);
  rahmen.querySelector(".ecke")?.remove();
  const ecke = document.createElement("div"); ecke.className = "ecke"; if (links !== null) ecke.style.cssText = `left:calc(${links}% - 1.375rem);top:.1rem`;
  ecke.innerHTML = `<button type="button" class="rund" aria-label="${document.documentElement.lang === "en" ? "Watch again" : "Noch mal ansehen"}" title="${document.documentElement.lang === "en" ? "Watch again" : "Noch mal ansehen"}">${symbol("arrow-clockwise")}</button>`;
  ecke.firstChild.onclick = () => bewegung(svg, ms, bild, links); rahmen.append(ecke);
  const gerufen = performance.now(), fremd = neuGezeichnet(svg); let start = null;
  bild(0);
  requestAnimationFrame(function s(t) {
    if (laeufe.get(svg) !== lauf) return;
    if (fremd()) return ecke.remove(); // Im Bild steht schon die nächste Aufgabe
    const r = svg.getBoundingClientRect(); if (!r.height) return bild(ms); // Seite verlassen
    if (start === null && t - gerufen > 600 && Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) > .7 * r.height) start = t; // erst rollt die Seite, dann bewegt sich das Bild
    if (start !== null) { bild(Math.min(t - start, ms)); fremd.merken(); }
    if (start === null || t - start < ms) requestAnimationFrame(s);
  });
}

/* Erklärung in mehreren Ständen: Jeder Stand bleibt stehen, bis man weitertippt. teile: [ms, bild(t), Aufschrift vom Knopf zum nächsten Teil].
   Der Knopf steht unter dem Bild und verdeckt nichts. Er trägt die Klasse ecke, damit er wie der Wiederholknopf verschwindet, wenn eine neue Aufgabe kommt.
   Wer während der Bewegung tippt, sieht zuerst ihren fertigen Stand. */
function mitTipp(svg, teile, links = null, i = 0) {
  const [ms, bild, weiter] = teile[i], rahmen = svg.closest(".rahmen"); let steht = ruhig, meins = true; // meins: die letzte Änderung am Bild kam von hier
  rahmen.querySelector(".ecke")?.remove(); bewegung(svg, ms, t => { if (t >= ms) steht = true; meins = true; bild(t); }, links);
  let ecke = rahmen.querySelector(".ecke");
  if (!weiter) { if (ecke) ecke.firstChild.onclick = () => mitTipp(svg, teile, links); return; }
  if (!ecke) rahmen.append(ecke = document.createElement("div"));
  ecke.className = "ecke weitertippen"; ecke.style.cssText = ""; ecke.innerHTML = `<button type="button">${weiter}</button>`;
  new MutationObserver((_, w) => { if (!ecke.isConnected) w.disconnect(); else if (steht && !meins) { ecke.remove(); w.disconnect(); } meins = false; }).observe(svg, { childList: true }); // die nächste Aufgabe hat neu gezeichnet: Der Knopf passt nicht mehr
  ecke.firstChild.onclick = () => {
    if (!steht) { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); steht = meins = true; return bild(ms); }
    mitTipp(svg, teile, links, i + 1); rahmen.querySelector(".ecke button")?.focus({ preventScroll: true });
  };
}

/* Ein Name fliegt ab der Zeit ab vom Punkt von an seinen Platz. Wenn er ankommt, blinken die Dinge, die so heißen. */
function nameFliegt(text, t, ab, von, dinge = []) {
  const u = weich(t, ab + 200, 700), x = +text.getAttribute("x"), y = +text.getAttribute("y");
  text.setAttribute("opacity", Math.min(Math.max((t - ab) / 200, 0), 1));
  if (u < 1) text.setAttribute("transform", `translate(${(von[0] - x) * (1 - u)} ${(von[1] - y) * (1 - u)})`);
  for (const e of dinge) blinkt(e, t, ab + 700);
}
/* Zweimal dicker und wieder zurück, zusammen 900 ms */
function blinkt(e, t, ab) {
  const u = (t - ab) / 900, was = e.hasAttribute("r") ? "r" : "stroke-width"; if (u <= 0 || u >= 1) return;
  const w = +e.getAttribute(was); e.setAttribute(was, w + Math.max(8, w) * Math.sin(u * 2 * Math.PI) ** 2);
}
/* Strecke aus gleichen Stücken: Jedes neue Stück rutscht aus dem vorigen heraus. zeichne(i, wo) malt Stück i an die Stelle wo (in Stücken). Gibt zurück, wie viele liegen. */
function anlegen(t, n, ab, ms, zeichne) {
  let da = 1; zeichne(0, 0);
  for (let i = 1; i < n; i++) { const start = ab + (i - 1) * ms, u = weich(t, start, ms * .75); if (t > start) zeichne(i, i - 1 + u); if (u === 1) da++; }
  return da;
}
/* Strecke aus gleichen Stücken: kleiner heller Strich an jeder Naht */
const naht = (add, p, n, w = 9) => add(linie([p[0] - n[0] * w, p[1] - n[1] * w], [p[0] + n[0] * w, p[1] + n[1] * w], { stroke: "var(--papier)", "stroke-width": 3 }));
