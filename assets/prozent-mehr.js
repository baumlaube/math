"use strict";
/* Lektion Mehr und weniger Prozent. Durchgehendes Bild: Balken vorher und nachher, maßstäblich.
   Farben wie in prozent.js: Euro orange, Prozent und Prozentfaktor blau, das Gesuchte lila. */
const X0 = 40, BREIT = 640, H = 44;
const geld = n => (Number.isInteger(rund(n, 6)) ? zahl(n) : n.toFixed(2).replace(".", ",")) + " €", proz = p => zahl(p) + " %";
const farbe = (t, kl) => String(t).includes("?") ? "t-z" : kl;
const WEICH = { easing: "ease-in-out", fill: "backwards" };

/* Die Bewegungen hier sind Web-Animationen. bewegung() aus bewegung.js gibt die Uhr vor (erst rollt die Seite, dann bewegt sich das Bild), hält das Bild am Handy fest und setzt den Wiederholknopf.
   Jedes neue Bild ohne Bewegung nimmt Knopf und Festhalten wieder weg. */
let spielt = false;
const ohneKnopf = svg => { if (spielt) return; laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r?.classList.remove("klebt", "unten"); r?.querySelector(".ecke")?.remove(); };
function mitKnopf(svg, zeichne) {
  ohneKnopf(svg); const r = svg.closest(".rahmen"), neu = () => { spielt = true; zeichne(); spielt = false; }, alle = () => svg.getAnimations({ subtree: true });
  neu(); const ms = Math.max(1, ...alle().map(a => a.effect.getComputedTiming().endTime)); r.classList.toggle("unten", svg.dataset.art === "preis");
  bewegung(svg, ms, t => { if (!t || ruhig) neu(); alle().forEach(a => { a.pause(); a.currentTime = t; }); }, 91);
}
const GN = "G<sub>neu</sub>";
/* „G_neu“ in einer Beschriftung: neu tiefgestellt */
function tief(svg) {
  svg.querySelectorAll("text").forEach(t => { const [a, b] = t.textContent.split("_neu"); if (b === undefined) return;
    t.replaceChildren(a, el("tspan", { dy: 8, "font-size": "70%" }, "neu"), el("tspan", { dy: -8 }, b)); });
}

/* ---------- Zwei Doppelbalken: vorher und nachher ----------
   p: neuer Preis in Prozent vom alten. alt, neu: Text für die Euro. proz, mal: Text für nachher. stueck: [Euro, Prozent] vom Stück, das dazukommt oder wegfällt.
   hin, rueck: Malzahl an den Pfeilen. teile: Stücke mit je so viel Prozent. ani: "vor" (Stück kommt oder geht) oder "rueck" (nachher wandert zurück zu vorher). */
function preis(svg, { p, alt = "", neu = "", pz = "", mal = "", stueck = ["", ""], hin = "", rueck = "", teile = 0, teilText = "", ani = "", vorT = "vorher", nachT = "nachher", sag }) {
  ohneKnopf(svg);
  const lang = t => String(t).length * 18, viel = Math.max(p, 100), frei = Math.max(lang(stueck[0]), lang(stueck[1])) + 14, schmal = Math.abs(p - 100) / viel * BREIT < frei;
  const S = (schmal ? BREIT - frei : BREIT) / viel, X = q => X0 + q * S, Y1 = 12, Y2 = 160, eur = "var(--klein)", blau = "var(--gross)";
  svg.dataset.art = "preis"; svg.setAttribute("viewBox", "0 0 720 350"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  const zwei = (von, bis, y, op, rand = {}) => { const g = el("g"); [[y, eur], [y + H, blau]].forEach(([y, f]) => g.append(el("rect", { x: X(von), y, width: (bis - von) * S, height: H, fill: "var(--papier)" }), el("rect", { x: X(von), y, width: (bis - von) * S, height: H, fill: f, "fill-opacity": op, stroke: f, "stroke-width": 3, ...rand }))); return g; };
  const oben = add(zwei(0, 100, Y1, .3)); let kopie = null;
  if (ani === "rueck" && !ruhig) { // unten nach oben: erst der Teil, der noch da ist, dann das weggefallene Stück
    oben.lastChild.animate([{ fillOpacity: 0 }, { fillOpacity: 0 }], 2300); oben.children[1].animate([{ fillOpacity: 0 }, { fillOpacity: 0 }], 2300);
  }
  add(zwei(0, Math.min(p, 100), Y2, .3)); const d = [Math.min(p, 100), viel], st = el("g");
  if (p > 100) { st.append(zwei(...d, Y2, .7)); add(st); } else if (p < 100) add(zwei(...d, Y2, .04, { "stroke-dasharray": "9 8", "stroke-width": 2.5 }));
  if (teile) for (let q = teile; q <= viel; q += teile) { add(linie([X(q), Y2], [X(q), Y2 + H], { stroke: eur, "stroke-width": 3 })); add(schrift([X(q - teile / 2), Y2 + H / 2 + 1], teilText, "t-klein")); }
  if (ani === "rueck" && !ruhig) {
    kopie = add(zwei(0, Math.min(p, 100), Y1, .55)); kopie.animate([{ transform: `translate(0,${Y2 - Y1}px)`, opacity: 1 }, { transform: "none", opacity: 1 }], { duration: 1100, delay: 400, ...WEICH });
    if (p < 100) add(zwei(...d, Y1, .75)).animate([{ transform: `translate(0,${Y2 - Y1}px)`, opacity: 0 }, { transform: `translate(0,${Y2 - Y1}px)`, opacity: 1, offset: .2 }, { transform: "none", opacity: 1 }], { duration: 1000, delay: 1600, ...WEICH });
  }
  const v = add(schrift([X(50), Y1 + H / 2 + 1], alt ? vorT + ": " + alt : vorT, farbe(alt, "t-klein"))); add(schrift([X(50), Y1 + H * 1.5 + 1], "100 %", "t-gross"));
  const m = (X(d[0]) + X(d[1])) / 2, stk = stueck.map((t, i) => t && add(schrift([schmal ? X(viel) + 12 : m, Y2 + H * (i + .5) + 1], t, farbe(t, i ? "t-gross" : "t-klein"), schmal ? "start" : "middle"))).filter(Boolean);
  // Pfeile zwischen den Balken
  const pf = (x, ab, t) => { const a = Y1 + 2 * H + 8, b = Y2 - 8, [s, z] = ab ? [a, b] : [b, a], q = ab ? -10 : 10; add(el("path", { d: `M${x} ${s}V${z}M${x - 9} ${z + q}L${x} ${z}L${x + 9} ${z + q}`, fill: "none", stroke: "var(--text)", "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round" })); const e = schrift([x + 18, (a + b) / 2 + 1], t, farbe(t, "t-gross"), "start"); e.classList.add("faktor"); add(e); };
  if (hin) pf(X0 + 24, true, hin); if (rueck) pf(X0 + 250, false, rueck);
  // Klammer unter dem ganzen neuen Preis
  const u = Y2 + 2 * H, k = el("g", { class: "summe" }); k.append(el("path", { d: `M${X(0) + 2} ${u + 7}V${u + 18}H${X(p) - 2}V${u + 7}`, fill: "none", stroke: "var(--text)", "stroke-width": 3 }));
  const w = [neu || !pz ? [nachT + (neu ? ": " + neu : ""), farbe(neu, "t-klein")] : [`${nachT}: ${pz}`, "t-gross"], neu && pz && [pz, "t-gross"], mal && [mal, farbe(mal, "t-gross")]].filter(Boolean), br = w.map(a => a[0].length * 17), alles = br.reduce((a, b) => a + b, 0) + (w.length - 1) * 26;
  let x = Math.min(Math.max(X(p / 2) - alles / 2, 8), 712 - alles); w.forEach(([t, kl], i) => { k.append(schrift([x + br[i] / 2, u + 44], t, kl)); x += br[i] + 26; }); add(k);
  tief(svg); svg.setAttribute("aria-label", sag || `Zwei Balken. Vorher${alt ? ` ${alt.replace("?", "gesucht")}` : ""}, das sind 100 %. Nachher${neu ? ` ${neu.replace("?", "gesucht")}` : ""}${pz ? `, ${pz.replace("?", "gesuchte Prozent")}` : ""}.${stueck[1] ? ` Änderung: ${stueck[1]}.` : ""}${hin ? ` Von vorher zu nachher: ${hin}.` : ""}${rueck ? ` Zurück: ${rueck}.` : ""}`);
  if (ruhig || !ani) return;
  const spaet = (e, delay) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay, fill: "backwards" });
  if (ani === "rueck") return void spaet(v, 2500);
  if (p > 100) st.animate([{ transform: `translate(${-(p - 100) * S}px,${Y1 - Y2}px)` }, { transform: `translate(0,${Y1 - Y2}px)`, offset: .45 }, { transform: "none" }], { duration: 1500, delay: 400, ...WEICH });
  else { const f = zwei(...d, Y2, .7); svg.insertBefore(f, k); f.style.opacity = 0; f.animate([{ transform: "none", opacity: 1 }, { transform: "none", opacity: 1, offset: .3 }, { transform: "translate(30px,120px) rotate(4deg)", opacity: 0 }], { duration: 1600, delay: 300, fill: "backwards", easing: "ease-in" }); }
  stk.forEach(e => spaet(e, 1800)); spaet(k, 2100);
}

const bewegt = (svg, o, art = "vor") => mitKnopf(svg, () => preis(svg, { ...o, ani: art }));

/* ---------- Drei Preise untereinander ----------
   werte: Euro oder null (unbekannt, dann kein Balken, sonst verrät die Länge die Antwort). text: im Balken. links: an den Pfeilen. rechts: neben dem Stück. ab: ab dieser Zeile bewegt es sich. */
function kette(svg, { werte, text, links = [], rechts = [], ab = 0, linie0 = false, luecke = "", faellt = true, bogen = "", bogenNeu = false, max = Math.max(...werte.filter(w => w !== null)) }) {
  ohneKnopf(svg); const S = 520 / max, X = w => X0 + w * S, Y = i => 10 + i * 108, h = 54, f = "var(--klein)";
  svg.dataset.art = "kette"; svg.setAttribute("viewBox", `0 0 720 ${luecke ? 332 : 288}`); svg.replaceChildren(); const add = e => (svg.append(e), e);
  const kasten = (a, b, y, op, mehr = {}) => el("rect", { x: X(a), y, width: Math.max((b - a) * S, 0), height: h, fill: f, "fill-opacity": op, stroke: f, "stroke-width": 3, ...mehr });
  const spaet = (e, delay) => ab && !ruhig && e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay, fill: "backwards" });
  
  werte.forEach((w, i) => {
    const alt = werte[i - 1], y = Y(i), t0 = ab && i >= ab ? (i - ab) * 1900 + 300 : 0, neu = ab && i >= ab && !ruhig;
    if (w === null) { if (text[i]) add(schrift([X0 + 4, y + h / 2 + 1], text[i], /%/.test(text[i]) ? "t-gross" : farbe(text[i], ""), "start")); }
    else {
      add(kasten(0, i && alt !== null ? Math.min(w, alt) : w, y, .3));
      if (i && alt !== null && w > alt) { const s = add(kasten(alt, w, y, .75)); if (neu) s.animate([{ transform: `translate(${-(w - alt) * S}px,-108px)`, opacity: 0 }, { transform: `translate(${-(w - alt) * S}px,-108px)`, opacity: 1, offset: .1 }, { transform: "translate(0,-108px)", opacity: 1, offset: .5 }, { transform: "none", opacity: 1 }], { duration: 1400, delay: t0, ...WEICH }); }
      if (i && alt !== null && w < alt) { add(kasten(w, alt, y, .04, { "stroke-dasharray": "8 7", "stroke-width": 2.5 })); if (neu) { const s = add(kasten(w, alt, y, .75)); s.style.opacity = 0; s.animate([{ transform: "none", opacity: 1 }, { transform: "none", opacity: 1, offset: .3 }, { transform: "translate(20px,90px) rotate(5deg)", opacity: 0 }], { duration: 1500, delay: t0, fill: "backwards", easing: "ease-in" }); } }
      const e = add(schrift([X0 + 14, y + h / 2 + 1], text[i], farbe(text[i], /%/.test(text[i]) ? "t-gross" : "t-klein"), "start")); if (neu) spaet(e, t0 + 1500);
      if (rechts[i]) { const r = add(schrift([X(Math.max(w, alt)) + 12, y + h / 2 + 1], rechts[i], farbe(rechts[i], /%/.test(rechts[i]) ? "t-gross" : "t-klein"), "start")); if (neu) spaet(r, t0 + 1500); }
    }
    if (i) { const a = y - 48, b = y - 6; add(el("path", { d: `M${X0 + 24} ${a}V${b}M${X0 + 15} ${b - 10}L${X0 + 24} ${b}L${X0 + 33} ${b - 10}`, fill: "none", stroke: "var(--text)", "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round" })); if (links[i]) add(schrift([X0 + 44, y - 26], links[i], farbe(links[i], "t-gross"), "start")).classList.add("faktor"); }
  });
  if (linie0) add(linie([X(werte[0]), 4], [X(werte[0]), Y(2) + h + 10], { stroke: "var(--text)", "stroke-width": 2.5, "stroke-dasharray": "7 7" }));
  if (bogen) { // langer Pfeil vom ersten zum letzten Preis, mit einer Zahl für beide Änderungen
    const a = Y(0) + h / 2, b = Y(2) + h / 2; add(el("path", { d: `M${X(werte[0]) + 10} ${a}H590V${b}H${werte[2] === null ? 330 : 572}m11 -9l-11 9l11 9`, fill: "none", stroke: "var(--text)", "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    const t = add(schrift([602, (a + b) / 2], bogen, farbe(bogen, "t-gross"), "start"));
    if (bogenNeu && !ruhig) { // beide Zahlen wandern an den langen Pfeil und werden dort zu einer
      svg.querySelectorAll("text.faktor").forEach((e, i) => { const k = add(e.cloneNode(true)), x = 602 - e.getAttribute("x"), y = (a + b) / 2 - e.getAttribute("y"); k.style.opacity = 0; k.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${x}px,${y}px)`, opacity: 1, offset: .9 }, { transform: `translate(${x}px,${y}px)`, opacity: 0 }], { duration: 1300, delay: 300 + i * 500, ...WEICH }); });
      t.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: .2 }, { opacity: 1 }], { duration: 900, delay: 2100, fill: "backwards" });
    }
  }
  if (luecke) { // Das Stück von oben fällt genau eine Zeile tiefer. Die Lücke, die bleibt, ist der Unterschied.
    const [a, b, c] = werte, s = faellt && add(kasten(a, b, Y(2), .75)); if (s && !ruhig) s.animate([{ transform: "translate(0,-108px)", opacity: 0 }, { transform: "translate(0,-108px)", opacity: 1, offset: .1 }, { transform: "none", opacity: 1 }], { duration: 1200, delay: 500, ...WEICH });
    const l = add(el("rect", { x: X(c), y: Y(2), width: (a - c) * S, height: h, fill: "var(--z)" })), t = add(schrift([X(c) - 6, Y(2) + h + 30], luecke, "t-z"));
    if (s && !ruhig) { l.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }], { duration: 1600, delay: 1800, fill: "backwards" }); t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 1900, fill: "backwards" }); }
  }
  svg.setAttribute("aria-label", "Drei Zeilen untereinander. " + text.map((t, i) => `${links[i] ? `Dann ${links[i]}. ` : ""}${t.replace("?", "gesucht")}${rechts[i] ? `, ${rechts[i].replace("?", "gesucht")}` : ""}.`).join(" ") + (luecke ? ` Es bleibt ein Unterschied von ${luecke}.` : ""));
}
const ketteBewegt = (svg, o) => mitKnopf(svg, () => kette(svg, o));

/* „um“ und „auf“ mit derselben Zahl */
function umAuf(svg) {
  const S = 6.4, y = [44, 142, 240], b = "var(--gross)"; svg.setAttribute("viewBox", "0 0 720 292"); svg.replaceChildren(); const add = e => svg.append(e);
  const k = (a, z, y, op, m = {}) => add(el("rect", { x: X0 + a * S, y, width: (z - a) * S, height: 42, fill: b, "fill-opacity": op, stroke: b, "stroke-width": 3, ...m }));
  const weg = { "stroke-dasharray": "9 8", "stroke-width": 2.5 };
  [["vorher", 100], ["um 30 % gesunken", 70], ["auf 30 % gesunken", 30]].forEach(([t, p], i) => { add(schrift([X0, y[i] - 22], t, "", "start")); k(0, p, y[i], .35); if (p < 100) k(p, 100, y[i], .03, weg); });
  add(schrift([X0 + 50 * S, y[0] + 22], "100 %", "t-gross")); add(schrift([X0 + 85 * S, y[1] + 22], "30 % weg", "t-gross")); add(schrift([X0 + 15 * S, y[2] + 22], "30 % da", "t-gross"));
  svg.setAttribute("aria-label", "Drei Balken. Vorher 100 %. Um 30 % gesunken: 30 % sind weg. Auf 30 % gesunken: 30 % sind noch da.");
}

/* ---------- Bausteine nur für diese Lektion ---------- */
const vorab = (ziel, n) => { ziel.querySelector("input").value = zahl(n, 4); ziel.querySelector("form").requestSubmit(); };
/* Mehrere kleine Fragen nacheinander auf einer Seite, wie in prozent.js. Mit antworten: Auswahl, mit wert: Zahl eintippen. */
function reihe(ziel, schritte, zaehlen = true) {
  let i = 0;
  const los = () => {
    const s = schritte[i], letzte = i === schritte.length - 1; s.vor?.();
    const frage = (zaehlen ? `<span class="neben">Frage ${i + 1} von ${schritte.length}</span><br>` : "") + (s.text ? `<span class="story">${s.text}</span>` : "") + s.frage;
    const geschafft = () => {
      if (!letzte && s.auch != null && nahe(lies(ziel.querySelector("input").value), s.auch, .0006)) { i++; los(); return vorab(ziel, s.auch); }
      s.nach?.(); if (letzte) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = s.weiter || "Nächste Frage";
      b.onclick = () => { i++; los(); const f = ziel.querySelector("input, .auswahl button"); f?.focus({ preventScroll: true }); ziel.closest(".seite").querySelector(".rahmen").scrollIntoView({ block: "nearest" }); };
      ziel.querySelector(".antwort").append(b);
    };
    if ("wert" in s) return aufgabe(ziel, { ...s, frage, offen: !letzte, dann: geschafft });
    ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort");
    s.antworten.forEach(([t, stimmt, r]) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = t;
      b.onclick = () => {
        if (box.classList.contains("geloest")) return;
        aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${r}</p>`;
        if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; geschafft(); if (letzte) geloest(ziel, aus); } inSicht(aus);
      };
      box.querySelector(".auswahl").append(b);
    });
  };
  los();
}
/* Typische Irrwege. G = alter Preis, N = neuer Preis, p = Prozent der Änderung (minus = billiger), rueck = der alte Preis ist gesucht. Die Probe rechnet mit der falschen Zahl vor. */
function irrwege({ G, N, p, rueck = false }) {
  const q = Math.abs(p), plus = p > 0, f = 1 + p / 100, D = Math.abs(N - G), wort = plus ? "teurer" : "billiger", soll = rueck ? G : N;
  const probe = z => ` Mach die Probe: ${geld(z)} und ${q} % ${wort} sind ${Math.abs(rund(z * f, 2) - z * f) < 1e-6 ? "" : "≈ "}${geld(rund(z * f))}. Es müssen aber ${geld(N)} sein.`;
  const alle = rueck ? [
    [N * (1 - p / 100), `Du hast ${q} % von ${geld(N)} gerechnet. Die ${q} % galten aber für den alten Preis.` + probe(rund(N * (1 - p / 100)))],
    [N * f, `Du hast noch einmal vorwärts gerechnet. ${geld(N)} ist schon der neue Preis. Gesucht ist der alte.`], [plus ? N - q : N + q, `${q} % sind nicht ${q} €.`],
    [N * q / 100, `So viel sind ${q} % von ${geld(N)}. Gesucht ist der ganze alte Preis.`], [D, "So viel hat sich der Preis geändert. Gesucht ist der ganze alte Preis."], [N * q, "Der alte Preis kann nicht so hoch sein."], [N / (q / 100), `Du hast durch ${zahl(q / 100)} geteilt. ${geld(N)} sind aber ${100 + p} % vom alten Preis, nicht ${q} %.`], [N, `${geld(N)} ist der neue Preis. Gesucht ist der alte.`]
  ] : [
    [D, plus ? "So viel kommt dazu. Gesucht ist der neue Preis." : "So viel fällt weg. Gesucht ist der neue Preis."], [plus ? G - D : G + D, `Der Preis wird ${wort}. Du hast in die andere Richtung gerechnet.`], [plus ? G + q : G - q, `Du hast ${q} € genommen. Es sind aber ${q} %, nicht ${q} €.`],
    [G / f, `Du hast geteilt. Zum neuen Preis nimmst du den alten mal ${zahl(f)}.`], [G * (plus ? 1 + q / 10 : 1 - q / 10), `Schau auf das Komma: ${100 + p} : 100 = ${zahl(f)}.`], [G, `${geld(G)} ist der alte Preis.`], [100 + p, `${100 + p} % vom alten Preis, das stimmt. Wie viel Euro sind das?`]];
  return alle.filter(([w], i) => w > 0 && Math.abs(w - soll) > .03 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) < .03)).map(([wert, text]) => ({ wert, text, tol: .011 }));
}
const malText = "Der neue Preis ist …-mal so hoch wie der alte. Welche Zahl fehlt?", faktorFrage = "Wie groß ist der Prozentfaktor q? Schreib q als Kommazahl.";
function faktorFehler(p) {
  const f = 1 + p / 100, q = Math.abs(p), alle = [[100 + p, `${100 + p} % ist richtig. Jetzt fehlt nur noch die Kommazahl: Teile ${100 + p} durch 100.`], [100 / (100 + p), `Du hast 100 : ${100 + p} gerechnet. Der alte Preis ist 100 %, also andersherum: ${100 + p} : 100.`], [q / 100, p > 0 ? `Mal ${zahl(q / 100)} gibt nur das Stück, das dazukommt. Der alte Preis gehört auch dazu.` : `Mal ${zahl(q / 100)} gibt nur das Stück, das wegfällt. Wie viel bleibt übrig?`],
    [1 - p / 100, p > 0 ? "Eine Zahl kleiner als 1 macht den Preis billiger. Er steigt aber." : "Eine Zahl größer als 1 macht den Preis teurer. Er sinkt aber."], [1 + p / 10, `Schau auf das Komma: ${100 + p} : 100 = ?`], [q, `Um ${q} % ändert sich der Preis. Wie viel Prozent vom alten Preis sind es danach?`], [(100 + p) / 10, `Du hast durch 10 geteilt. Teile ${100 + p} durch 100.`]];
  return alle.filter(([w], i) => Math.abs(w - f) > .001 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) < .001)).map(([wert, text]) => ({ wert, text, tol: .001 }));
}
const faktorHilfe = p => ["Der alte Preis ist 100 %.", p > 0 ? `${p} % kommen dazu: 100 + ${p} = ${100 + p} %.` : `${-p} % fallen weg: 100 − ${-p} = ${100 + p} %.`, `Teile durch 100: ${100 + p} : 100 = ${zahl(1 + p / 100)}.`];

/* ---------- Der Laden ---------- */
const NAME = "Professor Daumen verkauft einen Globus. Über ihm hängt das Preisschild: 50 €.";
function laden(svg, { sag = "", schild = true } = {}) {
  svg.classList.add("laden"); svg.setAttribute("viewBox", "0 -60 720 460"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", sag); svg.replaceChildren();
  const add = e => (svg.append(e), e), g = (html, a = {}) => { const e = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", ...a }); e.innerHTML = html; return add(e); };
  g(`<rect y="-60" width="720" height="412" fill="#f6ecd6"/><rect y="352" width="720" height="48" fill="#c9a877"/><path d="M0 352H720" stroke="#8a6a3e" stroke-width="4"/><path d="M200 -36H620" stroke="#7a5230" stroke-width="14"/>`);
  g(`<path d="M62 352V268M232 352V268" stroke="#6f4a28" stroke-width="12"/><rect x="40" y="252" width="214" height="20" rx="4" fill="#8d6238" stroke="#5f3f20" stroke-width="3"/>`);
  const globus = g(`<path d="M122 250H172M147 250V234M147 234A60 60 0 0 0 196 140" fill="none" stroke="#5f3f20" stroke-width="7"/><circle cx="147" cy="177" r="46" fill="#4a9ad0" stroke="#2b5f86" stroke-width="3"/><path d="M118 152Q132 138 146 146Q150 162 138 172Q134 190 126 182Q112 170 118 152ZM158 160Q176 152 184 168Q186 190 170 202Q158 190 160 178Z" fill="#6fae52"/>`);
  const kunde = g(`<path d="M-8-46V-4M8-46V-4" stroke="#39424f" stroke-width="12"/><path d="M-17-94Q0-102 17-94L20-40H-20Z" fill="#2f7f6d"/><path d="M-12-86L-30-58" stroke="#2f7f6d" stroke-width="10"/><circle cy="-116" r="18" fill="#c98f63"/><path d="M-18-120Q-14-142 6-138Q22-132 18-112Q10-126-18-120Z" fill="#2a1d14"/><circle cx="-9" cy="-115" r="2.5" fill="#222"/>`);
  kunde.style.opacity = 0;
  const p = g(profBild("steht")); p.style.transform = ort(395, 372);
  const s = g(schild ? `<g class="seil" stroke="#a5814f" stroke-width="4"><path d="M-80-50V-600M80-50V-600"/></g><rect x="-105" y="-50" width="210" height="112" rx="6" fill="#fff" stroke="#24221f" stroke-width="4"/>
    <g class="zahl"><text y="-4" text-anchor="middle" dominant-baseline="middle" style="font-size:52px;font-weight:800;fill:#b84a00">50 €</text></g>
    <g class="rauf" opacity="0"><rect x="-101" y="32" width="98" height="27" fill="#ffd23f"/><text x="-52" y="47" text-anchor="middle" dominant-baseline="middle" style="font-size:23px;font-weight:800;stroke:none">+ 20 %</text></g>
    <g class="runter" opacity="0"><rect x="3" y="32" width="98" height="27" fill="#f7a8c4"/><text x="52" y="47" text-anchor="middle" dominant-baseline="middle" style="font-size:23px;font-weight:800;stroke:none">− 20 %</text></g>` : "");
  const hoch = y => { s.style.transform = ort(395, y); }; hoch(105);
  const q = x => svg.querySelector(x), an = k => q(k).setAttribute("opacity", 1);
  return { p, s, kunde, globus, hoch, q, an };
}
/* ---------- Film: Das geduldige Kind ----------
   Drehbuch: entwurf/drehbuecher/prozent-mehr.md. Gezeichnet in 390 × 314 Punkten, unten bleiben rund 58 für die Knöpfe frei.
   Der Balken ist immer genau: hoch heißt mal 1,2, runter heißt mal 0,8. 60 €, 48 €, 10 € und 12 € kommen nie vor, auch keine Zahl von Runden. */
const globusFilm = (() => {
  const R = "#3b2c21", D = "#24221f", LI = "#8a1660", ROT = "#c22a22", m0 = 720 / 390, Y = 222, E = 253, H = 126, BX = 192, mix = (a, b, u) => a + (b - a) * u;
  const G = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, F = (d, fill, a = {}) => el("path", { d, fill, ...a }), Z = (d, st = R, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const K = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), C = (cx, cy, r, fill, a = {}) => el("circle", { cx, cy, r, fill, ...a }), T = (x, y, t, gr, f = D) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
  const pfeil = (x, a, b, w = 5) => { const s = Math.sign(b - a); return Z(`M${x} ${a}V${b}M${x - 7} ${b - 8 * s}L${x} ${b}L${x + 7} ${b - 8 * s}`, D, w); };
  /* Augen, die wandern: dx, dy = Pupille. froh: 1 = breites Lächeln, 0 = der Mund hängt */
  const gesicht = (dx, dy, froh = 1) => { const r = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, a = x => `<ellipse cx="${x}" cy="-116" rx="6.6" ry="8" fill="#fff" stroke="${r}" stroke-width="1.2"/><circle cx="${x + dx}" cy="${-116 + dy}" r="2.3" fill="#1d1a19"/>`, q = (u, v) => mix(v, u, froh).toFixed(1);
    return a(-10.4) + a(4.8) + s(`M-17.6 ${q(-125.4, -122)}q4.6 ${q(-4, -3)} 9.6 ${q(-1.6, -5)}M.4 ${q(-129, -127.4)}q5.6 ${q(-4, 1)} 10.8 ${q(.6, 5)}`, "#8f8779", 2.8) + `<path d="M${q(-12.4, -8)} ${q(-102, -95.4)}Q-2 ${q(-97, -100.4)} ${q(11.4, 5.6)} ${q(-104.6, -96)}Q${q(8.6, 3)} ${q(-90.4, -97.4)} -1.6 ${q(-90.4, -98)}Q${q(-10, -5)} ${q(-91, -97.4)} ${q(-12.4, -8)} ${q(-102, -95.4)}Z" fill="#fff" stroke="${r}" stroke-width="1.5"/>`; };
  function prof({ x = 78, y = E, gr = 150, spiegel = true, ge, hand, hand2 }) {
    const m = gr / 160, o = { ...PROFFIGUR.HALTUNG.steht }; if (ge) { PROFFIGUR.GESICHT.film = PROFFIGUR.GESICHT[ge] || ge; o.gesicht = "film"; }
    const arm = (z, sx) => { const dx = (z[0] - x) / m * (spiegel ? -1 : 1) - sx, dy = (z[1] - y) / m + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI, l = Math.hypot(dx, dy) / 44, k = Math.acos(Math.min(1, l)) * 180 / Math.PI, s = sx < 0 ? 1 : -1; return [w - k * s, w + k * s, Math.max(1, l)]; };
    if (hand) o.arm = arm(hand, -10); if (hand2) o.arm2 = arm(hand2, 12); const g = G({ class: "prof-figur", transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
  }
  /* sitzt: 0 bis 1. dreh: Kopf schütteln, −1 bis 1. hand, hand2: Punkte für die Hände. schritt: Beine beim Gehen */
  function kind({ x = 350, y = E, gr = 104, blick = [0, 0], mund = "ernst", sitzt = 0, dreh = 0, hand, hand2, schritt = 0 }) {
    const m = gr / 102, p = (z, w) => z ? [(z[0] - x) / m, (z[1] - y) / m] : w, g = G({ transform: `translate(${x} ${y}) scale(${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: R, "stroke-width": 1.6 });
    g.append(...(sitzt ? [Z("M4-36H-20V-12", "#2f4870", 9), Z("M-20-8H-27", "#37312e", 7)] : [Z(`M-6-34L${-7 - schritt} 0M6-34L${7 + schritt} 0`, "#2f4870", 9), Z(`M${-7 - schritt}-2h${blick[0] > .5 ? 6 : -6}M${7 + schritt}-2h${blick[0] > .5 ? 6 : -6}`, "#37312e", 7)]), F("M-14-36Q-14-68 0-70Q14-68 14-36Z", "#e8730c"), C(0, -84, 15, "#f2c6a0"), F("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", "#6d431a"));
    for (const q of [-5.6, 5.6]) g.append(C(q + dreh * 4, -83, 4.3, "#fff", { "stroke-width": 1 }), C(q + dreh * 4 + blick[0] * 2.2, -83 + blick[1] * 2.2, 2, "#1d1a19", { stroke: "none" }));
    g.append(Z({ froh: "M-5-75.5Q0-71 5-75.5", ernst: "M-4-75H5", offen: "M-2-75.5a2.2 2.4 0 1 0 4 0z", traurig: "M-5-73.5Q0-77.5 5-73.5" }[mund], R, 1.6, { transform: `translate(${dreh * 4} 0)` }), Z(`M-11-60L${p(hand, [-24, -42])}M11-60L${p(hand2, [24, -42])}`, "#f2c6a0", 7)); return g;
  }
  const zettel = (x, y, auf, m = 1, dreh = 0) => G({ transform: `translate(${x} ${y}) rotate(${dreh}) scale(${m})` }, K(-36, -15, 72, 30, auf ? "#ffd23f" : "#f7a8c4", { rx: 5, stroke: D, "stroke-width": 2.2 }), T(0, .5, auf ? "+ 20 %" : "− 20 %", 19));
  const muenze = (x, y, r) => G({}, C(x, y, r, "#f0c04a", { stroke: "#8a6414", "stroke-width": 1.8 }), T(x, y + .5, "€", r * 1.25, "#6b4a08"));
  /* Globus mit Preisschild, x, y = Fuß. preis: Text auf dem Schild, „“ = ohne. dreht: 0 bis 1, das Schild wendet sich */
  function globus(x, y, m, preis, dreht = 1) {
    const g = el("g", { transform: `translate(${x} ${y}) scale(${m}) translate(-147 -254)`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = '<path d="M122 250H172M147 250V234M147 234A60 60 0 0 0 196 140" fill="none" stroke="#5f3f20" stroke-width="7"/><circle cx="147" cy="177" r="46" fill="#4a9ad0" stroke="#2b5f86" stroke-width="3"/><path d="M118 152Q132 138 146 146Q150 162 138 172Q134 190 126 182Q112 170 118 152ZM158 160Q176 152 184 168Q186 190 170 202Q158 190 160 178Z" fill="#6fae52"/>';
    if (!preis) return g; const b = preis.length > 5 ? 54 : 44; return G({}, g, G({ transform: `translate(${x} ${y - 38}) scale(${Math.max(.05, dreht)} 1)` }, K(-b / 2, -11, b, 22, "#fff", { rx: 3, stroke: D, "stroke-width": 1.8 }), T(0, .5, preis, 16, preis[0] === "?" ? LI : "#b84a00")));
  }
  const tisch = (x = 256, b = 64) => G({}, K(x + 6, 190, b - 12, 54, "#a56c39", { stroke: "#5f3f20", "stroke-width": 2.5 }), K(x, 182, b, 10, "#c98f56", { rx: 2, stroke: "#5f3f20", "stroke-width": 2.5 }));
  const stuhl = (x, y = E) => G({ transform: `translate(${x} ${y})` }, Z("M-14-28V0M14-62V0", "#7a4b2a", 6), K(-19, -34, 38, 8, "#c98f56", { rx: 2, stroke: "#5f3f20", "stroke-width": 2 }), Z("M14-60h-3M14-48h-3", "#7a4b2a", 5));
  const wolke = ({ x, y, b, h, kopf }, op, ...inhalt) => { const g = G({ opacity: op }); gedankenblase(e => g.append(G({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...inhalt); return g; };
  /* Fenster: lauf 0 bis 1 ist ein Tag und eine Nacht. So sieht man, dass viel Zeit vergeht */
  function fenster(lauf) { const nacht = lauf > .5, u = (lauf % .5) * 2, x = 318 + 58 * u, y = 62 - 34 * Math.sin(Math.PI * u); return G({}, K(312, 12, 70, 62, nacht ? "#27315f" : "#cdeafc", { stroke: "#8a6a3e", "stroke-width": 5 }), C(Math.min(373, Math.max(321, x)), y, 7, nacht ? "#f7ecb4" : "#ffc928"), Z("M347 12V74M312 43H382", "#8a6a3e", 2.5)); }
  const raum = () => G({}, K(0, 0, 390, 316, "#f6ecd6"), K(0, Y, 390, 316 - Y, "#c9a877"), Z(`M0 ${Y}H390`, "#8a6a3e", 3));
  /* p: Anteil vom Anfangspreis. alt: voriger Stand als leerer Rahmen. luecke: 0 bis 1, so deutlich ist das fehlende Stück. spur: Strich, wo er zuletzt stehen blieb */
  function balken(p, { alt, luecke = 0, marke = 1, spur } = {}) {
    const g = G({}), b = 46; if (alt) g.append(K(BX - b / 2, Y - H * alt, b, H * alt, "none", { rx: 2, stroke: "#8a5a2c", "stroke-width": 2, "stroke-dasharray": "5 4" }));
    g.append(K(BX - b / 2, Y - H * p, b, H * p, "#f2a33c", { rx: 1.5, stroke: "#8a4512", "stroke-width": 2 })); if (luecke) g.append(K(BX - b / 2, Y - H, b, H * (1 - p), LI, { opacity: luecke }));
    if (spur) g.append(Z(`M${BX - b / 2 - 15} ${Y - H * spur}h${b + 30}`, "#8a4512", 2, { "stroke-dasharray": "5 4" })); g.append(Z(`M${BX - 33} ${Y}H${BX + 33}`, R, 3)); if (marke) g.append(Z(`M${BX - 35} ${Y - H}h${70 * marke}`, ROT, 3.5)); if (marke === 1) g.append(T(BX + 54, Y - H, "50 €", 17, ROT)); return g;
  }
  const RAUF = [110, 36], RUNTER = [112, 71];
  /* Stände am Ende einer Runde im Zeitraffer, dazwischen fehlen Runden: nach 1, 5, 9, 14, 20, 28, 40, 60 und 96 */
  const STAND = [1, 5, 9, 14, 20, 28, 40, 60, 96].map(n => .96 ** n), TAKT = [520, 450, 390, 340, 300, 270, 250, 240];
  const TEIL = {
    /* Das Kind möchte den Globus, hat aber nur zwei Münzen */
    kind(add, t, ms) {
      add(raum()); add(fenster(.2)); add(balken(weich(t, 100, 400), { marke: weich(t, 350, 300) })); add(tisch()); add(globus(288, 182, .56, "50 €")); add(prof({ ge: "freundlich" }));
      const op = weich(t, 450, 250) * (1 - weich(t, ms - 200, 200)); add(kind({ blick: t > 1100 ? [-.6, 1] : [-1, -.4], mund: t > 1200 ? "traurig" : "froh", hand: [328, 206] })); add(muenze(322, 200, 7.5)); add(muenze(334, 207, 7.5));
      if (op) add(wolke({ x: 296, y: 6, b: 90, h: 92, kopf: [350, 140] }, op, globus(340, 84, .56, "")));
    },
    /* Er glaubt: rauf und runter, dann ist alles wie vorher */
    glaubt(add, t, ms) {
      add(raum()); add(fenster(.25)); add(balken(1)); add(tisch()); add(globus(288, 182, .56, "50 €")); add(kind({ blick: [-1, -.2], hand: [328, 206] })); add(muenze(322, 200, 7.5)); add(muenze(334, 207, 7.5)); add(prof({ gr: 142, ge: gesicht(-1, -4, .55) }));
      const inhalt = [], a = weich(t, 350, 300), b = weich(t, 850, 300); if (a) inhalt.push(zettel(54, 32, true, .82 * a), pfeil(54, 76, mix(74, 55, a))); if (b) inhalt.push(zettel(122, 32, false, .82 * b), pfeil(122, 52, mix(54, 74, b)));
      if (t > 1350) inhalt.push(T(167, 48, "=", 28), T(203, 40, "50 €", 20, ROT)); if (t > 1700) inhalt.push(T(203, 66, "?", 26, LI)); add(wolke({ x: 4, y: 4, b: 236, h: 90, kopf: [88, 116] }, weich(t, 0, 250) * (1 - weich(t, ms - 200, 200)), ...inhalt));
    },
    /* + 20 %: Der Balken steigt. Das Kind schüttelt den Kopf */
    rauf(add, t) {
      const h = weich(t, 0, 380), p = 1 + .2 * weich(t, 420, 600), s = t > 900 ? Math.sin((t - 900) / 95) : 0; add(raum()); add(fenster(.3)); add(balken(p, { alt: p > 1 ? 1 : 0 })); if (p > 1 && p < 1.2) add(pfeil(BX, 150, 118)); add(tisch()); add(globus(288, 182, .56, t < 420 ? "50 €" : "? €", Math.abs(Math.cos(Math.PI * weich(t, 300, 240)))));
      add(kind({ blick: [-1, -.8], mund: t > 700 ? "traurig" : "ernst", dreh: s })); const z = [mix(84, RAUF[0], h), mix(190, RAUF[1], h)]; add(prof({ ge: "stolz", hand: [z[0] - 6, z[1] + 16] })); add(zettel(z[0], z[1], true, 1, -5));
    },
    /* − 20 %: Der Balken endet unter der Marke. Nur das Kind sieht es */
    runter(add, t) {
      const h = weich(t, 0, 380), p = 1.2 - .24 * weich(t, 420, 650), da = t > 1070, blink = da ? .55 + .35 * Math.sin((t - 1070) / 110) : 0; add(raum()); add(fenster(.35)); add(balken(p, { alt: p < 1.2 ? 1.2 : 0, luecke: blink })); if (p < 1.2 && !da) add(pfeil(BX, 118, 150)); add(tisch()); add(globus(288, 182, .56, "? €"));
      add(kind({ blick: [-1, -.3], mund: da ? "offen" : "ernst" })); if (t > 1200) add(T(350, 122, "!", 36, LI)); const z = [mix(84, RUNTER[0], h), mix(190, RUNTER[1], h)], w = t > 1500 ? [RAUF[0] - 4, RAUF[1] + 14] : [z[0] - 8, z[1] + 15];
      add(prof({ ge: gesicht(-1, -4), hand: w })); add(zettel(...RAUF, true, t > 1500 ? 1 + .08 * Math.sin((t - 1500) / 60) : 1, -5)); add(zettel(z[0], z[1], false, 1, 4));
    },
    /* Ein einziger Balken, auf und ab, er endet immer tiefer. Das Kind wartet auf einem Stuhl */
    runden(add, t) {
      let i = 0, r = t; while (i < TAKT.length - 1 && r > TAKT[i]) r -= TAKT[i++]; const u = Math.min(1, r / TAKT[i]), auf = u < .45, p = auf ? STAND[i] * (1 + .2 * weich(u, 0, .4)) : mix(STAND[i] * 1.2, STAND[i + 1], weich(u, .45, .5)), sitz = t > 480, sx = mix(420, 352, weich(t, 60, 400));
      add(raum()); add(fenster(auf ? u / .9 : .5 + (u - .45) / 1.1)); add(balken(p, { spur: STAND[i] })); add(tisch()); add(globus(288, 182, .56, "? €")); add(stuhl(sx)); add(kind({ x: sitz ? 352 : 346, y: sitz ? E + 1 : E, blick: [-1, mix(-.4, .8, i / 7)], mund: i > 4 ? "froh" : "ernst", sitzt: sitz ? 1 : 0 }));
      const z = auf ? RAUF : RUNTER; add(prof({ ge: gesicht(-1, -4), hand: [z[0] - 34, z[1] + 8] })); add(zettel(...RAUF, true, auf ? 1.12 : .86, -5)); add(zettel(...RUNTER, false, auf ? .86 : 1.12, 4));
    },
    /* Stille. Das Schild zeigt den Preis von jetzt. Das Kind bezahlt und trägt den Globus hinaus */
    kauft(add, t) {
      const wende = weich(t, 150, 350), zahlt = weich(t, 700, 350), nimmt = weich(t, 1080, 260), geht = weich(t, 1650, 720), kx = mix(344, 334, nimmt) + 150 * geht, gx = mix(288, kx + 21, nimmt), gy = mix(182, 226, nimmt) - 14 * Math.sin(Math.PI * nimmt), w = 5 * Math.sin(t / 90);
      add(raum()); add(fenster(.2)); add(balken(STAND[8])); add(stuhl(372, E - 4)); add(tisch()); add(prof({ ge: "freundlich", hand: t > 900 ? [122 + w, 96] : null })); if (t > 900) add(Z(`M${134 + w} 84q7 7 4 16M${112 + w} 80q-7 1-11 7`, D, 2.6));
      const nah = zahlt * (1 - nimmt), k = kind({ x: kx, blick: geht ? [1, 0] : t > 700 ? [-1, .5] : [-1, .1], mund: "froh", hand: nimmt ? [gx - 14, gy - 8] : zahlt ? [mix(326, 312, nah), mix(208, 178, nah)] : [328, 206], hand2: nimmt > .5 ? [gx + 8, gy - 8] : null, schritt: geht && geht < 1 ? 7 * Math.sin(t / 75) : 0 });
      const kugel = globus(gx, gy, .56, wende < .5 ? "? €" : "0,99 €", Math.abs(Math.cos(Math.PI * wende))); add(kugel); add(k); if (nimmt > .4) add(kugel); const mz = zahlt < 1 ? [mix(322, 306, zahlt), mix(202, 174, zahlt)] : [mix(306, 280, weich(t, 1050, 200)), 174]; add(muenze(...mz, 8.5));
    },
    /* Nah: Er winkt noch, die Augen gehen zur Münze, erst dann fällt das Lächeln */
    merkt(add, t) {
      const a = weich(t, 550, 260), f = weich(t, 1150, 380), w = t < 1000 ? 9 * Math.sin(t / 95) : 0; add(K(0, 0, 390, 316, "#f6ecd6")); add(prof({ x: 252, y: 424, gr: 400, spiegel: false, ge: gesicht(mix(.6, -3.6, a), mix(-.6, 4.2, a), 1 - f), hand2: [mix(350 + w, 342, f), mix(92, 172, f)] }));
      if (t < 1000) add(Z("M376 62q9 8 7 20M330 56q-8 2-13 9", D, 4)); add(K(-20, 214, 206, 110, "#a56c39", { stroke: "#5f3f20", "stroke-width": 3 })); add(K(-24, 206, 218, 14, "#c98f56", { rx: 3, stroke: "#5f3f20", "stroke-width": 3 })); add(muenze(84, 181, 24));
    },
    /* Die Frage: Der rechte Balken hat oben kein Ende, er verrät nichts */
    schluss(add) {
      add(raum()); add(K(64, Y - H, 56, H, "#f2a33c", { rx: 2, stroke: "#8a4512", "stroke-width": 2.4 })); add(Z(`M50 ${Y}H134M258 ${Y}H358`, R, 3)); add(F(`M272 ${Y}V34H344V${Y}Z`, "#ecd9ee", { opacity: .8 })); add(Z(`M272 ${Y}V34M344 ${Y}V34`, LI, 3, { "stroke-dasharray": "7 6" }));
      add(Z(`M52 ${Y - H}H132`, ROT, 3.5)); add(Z(`M138 ${Y - H}H364`, ROT, 2.5, { "stroke-dasharray": "3 7" })); add(T(28, Y - H, "50 €", 18, ROT)); add(zettel(196, 130, true, 1.12)); add(zettel(196, 169, false, 1.12)); add(Z("M150 202H240M230 193L240 202L230 211", D, 6)); add(T(308, 156, "? €", 38, LI));
    }
  };
  return (svg, teil, t = 0, ms = 0) => { svg.setAttribute("viewBox", "0 0 720 580"); svg.replaceChildren(G({ transform: `scale(${m0})` })); const g = svg.firstChild; TEIL[teil](e => (g.append(e), e), t, ms); };
})();
const FILMTEXT = "Professor Daumen verkauft einen Globus für 50 Euro. Er macht ihn 20 Prozent teurer, dann 20 Prozent billiger. Der Preisbalken endet unter der Marke. Er merkt es nicht und macht weiter, der Balken wird immer kleiner. Ein Kind wartet auf einem Stuhl, legt am Ende eine einzige Münze hin und trägt den Globus hinaus. Der Professor winkt, sieht die Münze und hört auf zu lächeln. Am Ende steht da die Frage: Was kostet der Globus nach plus 20 Prozent und minus 20 Prozent?";
const FILMABLAUF = [["kind", 1850], ["glaubt", 2850], ["rauf", 1650], ["runter", 2150], ["runden", 2760], ["kauft", 2400], ["merkt", 2100], ["schluss", 900]];
async function szeneGlobus(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf; blase.hidden = true; ziel.innerHTML = `<svg role="img" aria-label="${FILMTEXT}"></svg>`; const svg = ziel.firstChild;
  if (ruhig) { globusFilm(svg, "schluss"); return fertig(); }
  for (const [teil, ms] of FILMABLAUF) {
    await new Promise(f => { const t0 = performance.now(); let vor = -99; (function s(jetzt) { const t = Math.min(Math.max(jetzt - t0, 0), ms); if (t - vor > 24 || t === ms) { globusFilm(svg, teil, t, ms); vor = t; } t < ms && !alt() ? requestAnimationFrame(s) : f(); })(t0); });
    if (alt()) return;
  }
  fertig();
}

/* ---------- 1 Der Globus ---------- */
beimZeigen["schild-1"] = einmal(filmBuehne($("schild-1"), szeneGlobus));
{ const z = laden($("b1"), { sag: "Professor Daumen steht neben dem Preisschild vom Globus. Auf dem Schild steht 50 €. Darunter kleben zwei Zettel: + 20 % und − 20 %." }); z.an(".rauf"); z.an(".runter"); z.hoch(120); z.p.style.transform = ort(600, 374) + " scale(1.4)"; }
/* Vermuten: Jede Antwort zählt, bewertet wird erst auf der übernächsten Seite */
let tipp = "";
{ const ziel = $("a-tipp"); ziel.innerHTML = `<div class="aufgabe"><p>Was vermutest du: Wie viel kostet der Globus nach der ersten Runde?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const aus = ziel.querySelector(".antwort");
  ["weniger als 50 €", "genau 50 €", "mehr als 50 €"].forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t[0].toUpperCase() + t.slice(1);
    b.onclick = () => { const neu = !tipp; tipp = t; ziel.querySelectorAll(".auswahl button").forEach(x => { x.style.borderColor = x === b ? "var(--akzent)" : ""; });
      aus.className = "antwort hinweis" + (neu ? "" : " mit-pfeil"); const p = aus.querySelector("p") || aus.appendChild(document.createElement("p")); p.innerHTML = `Du vermutest: <strong>${t}</strong>. Ob das stimmt, rechnest du jetzt selbst nach.`; if (neu) geloest(ziel, aus); inSicht(aus); };
    ziel.querySelector(".auswahl").append(b); }); }

const G1 = (s, n) => ({ p: 120, alt: "50 €", neu: n, stueck: [s, "+ 20 %"] });
reihe($("a-teurer"), [
  { text: "Die erste Runde beginnt: Der Globus kostet 50 €. Der Professor macht ihn 20 % teurer.", frage: "Schritt 1 von 2: Wie viel Euro sind 20 % von 50 €?", einheit: "€", wert: 10, auch: 60, tol: .004, weiter: "Schritt 2", vor: () => preis($("b2"), G1("?", "")), nach: () => preis($("b2"), G1("+ 10 €", "")),
    ok: "10 % sind 50 € : 10 = 5 €. Also sind 20 % zweimal so viel: 10 €.", fehler: [{ wert: 5, text: "5 € sind erst 10 %." }, { wert: 20, text: "20 % sind nicht 20 €. Das Ganze sind hier 50 €." }, { wert: 2.5, text: "Du hast durch 20 geteilt. 20 % sind 20 von 100 Stücken." }, { wert: .5, text: "0,50 € sind erst 1 %." }, { wert: 1000, text: "Du hast malgenommen, aber das Teilen durch 100 fehlt noch." }, { wert: 40, text: "40 € sind 80 % von 50 €. Gesucht sind 20 %." }],
    sonst: "Wie viel Euro sind 10 % von 50 €?", hilfen: ["Das Ganze sind 50 €. Das sind 100 %.", "10 % sind 50 € : 10 = 5 €.", "20 % sind 2 · 5 € = 10 €."] },
  { text: "20 % von 50 € sind 10 €. So viel kommt dazu.", frage: "Schritt 2 von 2: Wie viel kostet der Globus jetzt?", einheit: "€", wert: 60, tol: .004, vor: () => preis($("b2"), G1("+ 10 €", "?")), nach: () => bewegt($("b2"), G1("+ 10 €", "60 €")),
    ok: "50 € + 10 € = 60 €. Schau ins Bild: Das Stück ist aus dem alten Preis abgemessen und kommt hinten dran.", fehler: irrwege({ G: 50, N: 60, p: 20 }), sonst: "Zum alten Preis kommen 10 € dazu.", hilfen: ["Der alte Preis ist 50 €.", "Es kommen 10 € dazu.", "50 + 10 = 60."] }], false);

const K3 = (m = {}) => ({ werte: [50, 60, 48], text: ["am Anfang: 50 €", "teurer: 60 €", "billiger: 48 €"], links: ["", "+ 20 %", "− 20 %"], rechts: ["", "+ 10 €", "− 12 €"], linie0: true, ...m });
kette($("b3"), { ...K3({ linie0: false }), werte: [50, 60, null], text: ["am Anfang: 50 €", "teurer: 60 €", "billiger: ?"], rechts: ["", "+ 10 €"] });
aufgabe($("a-billiger"), { frage: "Jetzt macht der Professor den Globus 20 % billiger. Wie viel kostet er nach der ersten Runde?", einheit: "€", wert: 48, tol: .004,
  ok: "20 % von 60 € sind 12 €. Und 60 € − 12 € = 48 €.",
  fehler: [{ wert: 50, text: "Du hast wieder 10 € weggenommen. Vor dieser Änderung stand aber 60 € auf dem Schild. Rechne nach: Wie viel sind 20 % davon?" }, { wert: 40, text: "20 % sind nicht 20 €. Und die 20 % gelten für den Preis, der gerade auf dem Schild steht." }, { wert: 12, text: "12 € fallen weg. Wie viel kostet der Globus dann?" }, { wert: 72, text: "Du hast 12 € dazugezählt. Der Globus wird aber billiger." }, { wert: 54, text: "Du hast 10 % weggenommen. Es sind aber 20 %." }, { wert: 58, text: "2 € sind nicht 20 % von 60 €. Wie viel sind 10 % von 60 €?" }],
  sonst: "Wie viel Euro sind 20 % von 60 €? So viel fällt weg.", hilfen: ["Auf dem Schild stehen 60 €. Das ist jetzt das Ganze.", "10 % von 60 € sind 6 €. 20 % sind also 12 €.", "60 − 12 = 48."],
  dann: () => { ketteBewegt($("b3"), K3({ ab: 2 })); if (tipp) $("a-billiger").querySelector(".antwort p").insertAdjacentHTML("beforeend", ` Du hattest vermutet: ${tipp}. ${tipp === "weniger als 50 €" ? "Das stimmt." : "Es sind aber 2 € weniger als am Anfang."}`); else $("a-billiger").querySelector(".antwort p").insertAdjacentHTML("beforeend", " Das sind 2 € weniger als am Anfang."); } });

kette($("b4"), K3({ luecke: "2 €", faellt: false }));
auswahl($("a-warum"), { frage: "Warum ist der Globus nach der ersten Runde billiger als am Anfang?", dann: () => ketteBewegt($("b4"), K3({ luecke: "2 €" })), antworten: [
  ["Der Professor hat sich verrechnet.", false, "Beide Zahlen stimmen: 20 % von 50 € sind 10 €, und 20 % von 60 € sind 12 €."],
  ["Die zweiten 20 % sind 20 % von einem höheren Preis.", true, "Erst sind es 20 % von 50 €, dann 20 % von 60 €. Schau ins Bild: Das Stück mit 10 € deckt die weggefallenen 12 € nicht ganz zu. Es fehlen 2 €."],
  ["Beim Billigerwerden sind 20 % immer 12 €.", false, "Von 100 € wären 20 % zum Beispiel 20 €. Prozent sagt nie allein, wie viel Euro es sind. Frag: Prozent wovon?"]] });

/* ---------- 2 In einem Schritt ---------- */
const S1 = (p, pz) => ({ p, alt: "40 €", pz, stueck: ["", p > 100 ? `+ ${p - 100} %` : `− ${100 - p} %`] });
reihe($("a-hundert"), [
  { text: "Ein Rucksack kostet 40 €. Der Preis steigt um 30 %.", frage: "Wie viel Prozent vom alten Preis kostet der Rucksack dann?", einheit: "%", wert: 130, vor: () => preis($("s1"), S1(130, "? %")), nach: () => bewegt($("s1"), S1(130, "130 %")),
    ok: "Der alte Preis ist 100 %. 30 % kommen dazu: 100 + 30 = 130.", fehler: [{ wert: 30, text: "30 % kommen dazu. Der alte Preis gehört aber auch zum neuen." }, { wert: 70, text: "70 % wären weniger als vorher. Der Preis steigt aber." }, { wert: 52, text: "52 € ist der neue Preis in Euro. Gefragt sind hier Prozent." }, { wert: 100, text: "100 % ist der alte Preis. Es kommt noch etwas dazu." }],
    sonst: "Der alte Preis ist 100 %. Was kommt dazu?", hilfen: ["Der alte Preis ist 100 %.", "30 % kommen dazu.", "100 + 30 = 130."] },
  { text: "Ein anderer Rucksack kostet auch 40 €. Sein Preis sinkt um 30 %.", frage: "Wie viel Prozent vom alten Preis kostet er dann?", einheit: "%", wert: 70, vor: () => preis($("s1"), S1(70, "? %")), nach: () => bewegt($("s1"), S1(70, "70 %")),
    ok: "Von 100 % fallen 30 % weg: 100 − 30 = 70.", fehler: [{ wert: 30, text: "30 % fallen weg. Gefragt ist, was übrig bleibt." }, { wert: 130, text: "130 % wäre mehr als vorher. Der Preis sinkt aber." }, { wert: 28, text: "28 € ist der neue Preis in Euro. Gefragt sind hier Prozent." }, { wert: 10, text: "Du hast 40 − 30 gerechnet. 40 sind aber Euro, 30 sind Prozent." }],
    sonst: "Der alte Preis ist 100 %. Was fällt weg?", hilfen: ["Der alte Preis ist 100 %.", "30 % fallen weg.", "100 − 30 = 70."] }]);

reihe($("a-umauf"), [
  { text: "Ein Ball kostet 20 €. Der Preis sinkt <strong>auf</strong> 30 %.", frage: "Wie viel kostet der Ball dann?", einheit: "€", wert: 6, tol: .004, vor: () => umAuf($("s2")), nach: () => bewegt($("s2"), { p: 30, alt: "20 €", neu: "6 €", pz: "30 %" }),
    ok: "Es bleiben 30 % vom alten Preis übrig. 10 % sind 2 €, also sind 30 % zusammen 6 €.", fehler: [{ wert: 14, text: "14 € wäre richtig, wenn der Preis um 30 % sinkt. Hier steht „auf“." }, { wert: 10, text: "10 € sind die Hälfte, also 50 %." }, { wert: 2, text: "2 € sind erst 10 %." }],
    sonst: "„auf 30 %“ heißt: 30 % vom alten Preis bleiben übrig.", hilfen: ["„auf“ sagt, was am Ende da ist: 30 % vom alten Preis.", "10 % von 20 € sind 2 €.", "30 % sind 3 · 2 € = 6 €."] },
  { text: "Der Preis von einem Helm sinkt <strong>auf</strong> 60 %.", frage: "Um wie viel Prozent ist er gesunken?", einheit: "%", wert: 40, vor: () => preis($("s2"), { p: 60, pz: "60 %", stueck: ["", "− ? %"] }), nach: () => bewegt($("s2"), { p: 60, pz: "60 %", stueck: ["", "− 40 %"] }),
    ok: "60 % vom alten Preis bleiben übrig. Also sind 100 − 60 = 40 % weggefallen.", fehler: [{ wert: 60, text: "60 % sind noch da. Gefragt ist, wie viel Prozent weg sind." }, { wert: 160, text: "Der Preis ist gesunken. Von 100 % sind noch 60 % da." }], sonst: "Vorher waren es 100 %. Jetzt sind es 60 %.", hilfen: ["Vorher waren es 100 %.", "Jetzt sind noch 60 % da.", "100 − 60 = 40."] },
  { text: "Der Preis von einem Zelt steigt <strong>auf</strong> 130 %.", frage: "Um wie viel Prozent ist er gestiegen?", einheit: "%", wert: 30, vor: () => preis($("s2"), { p: 130, pz: "130 %", stueck: ["", "+ ? %"] }), nach: () => bewegt($("s2"), { p: 130, pz: "130 %", stueck: ["", "+ 30 %"] }),
    ok: "100 % waren es schon vorher. Dazugekommen sind 130 − 100 = 30 %.", fehler: [{ wert: 130, text: "130 % sind es am Ende. Davon waren 100 % schon vorher da." }, { wert: 70, text: "Rechne von 100 % aus: Wie viel fehlt bis 130 %?" }], sonst: "Vorher waren es 100 %. Jetzt sind es 130 %.", hilfen: ["Vorher waren es 100 %.", "Jetzt sind es 130 %.", "130 − 100 = 30."] }]);

/* ---------- Prozentpunkte: zwei Balken, gefärbt ist der Teil mit Rad. kinder: Anzahl dazuschreiben. mehr: Beschriftung für das neue Stück ---------- */
function radBalken(svg, { kinder = false, mehr = "" } = {}) {
  const S = 6.4, b = "var(--gross)", Y = [44, 152]; svg.setAttribute("viewBox", "0 0 720 246"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  [["Herbst", 20, 40], ["Frühling", 25, 50]].forEach(([n, p, k], i) => { const y = Y[i], teil = (a, z, op, m = {}) => add(el("rect", { x: X0 + a * S, y, width: (z - a) * S, height: 46, fill: b, "fill-opacity": op, stroke: b, "stroke-width": 3, ...m }));
    add(schrift([X0, y - 20], kinder ? `${n}: ${k} von 200 mit dem Rad` : `${n}: ${p} % mit dem Rad`, "", "start")); teil(0, 100, .05); teil(0, 20, .45); if (i) teil(20, 25, .9); });
  if (mehr) add(schrift([X0 + 25 * S + 12, Y[1] + 24], mehr, "t-gross", "start"));
  svg.setAttribute("aria-label", `Zwei Balken, jeder steht für alle Kinder. ${kinder ? "Im Herbst kommen 40 von 200 Kindern mit dem Rad, im Frühling 50." : "Im Herbst kommen 20 % mit dem Rad, im Frühling 25 %."}${mehr ? ` Dazugekommen: ${mehr.replace("?", "gesucht")}.` : ""}`);
}
reihe($("a-punkte"), [
  { frage: "Um wie viele Prozentpunkte ist die Zahl gestiegen?", einheit: "Prozentpunkte", wert: 5, vor: () => radBalken($("pp"), { mehr: "+ ?" }), nach: () => radBalken($("pp"), { mehr: "+ 5 Prozentpunkte" }),
    ok: "25 − 20 = 5. Es sind 5 Prozentpunkte mehr.", fehler: [{ wert: 45, text: "Du hast zusammengezählt. Gefragt ist der Unterschied." }, { wert: 25, text: "25 % sind es am Ende. Gefragt ist, wie viel seit dem Herbst dazugekommen ist." }], sonst: "Zieh die kleinere Prozentzahl von der größeren ab.", hilfen: ["Im Herbst waren es 20 %, im Frühling 25 %.", "25 − 20 = 5."] },
  { text: "Die Schule hat 200 Kinder. Im Herbst kamen 40 mit dem Rad, im Frühling 50.", frage: "Um wie viel Prozent ist die Zahl der Kinder mit Rad gestiegen?", einheit: "%", wert: 25, vor: () => radBalken($("pp"), { kinder: true, mehr: "+ ? %" }), nach: () => radBalken($("pp"), { kinder: true, mehr: "+ 10 Kinder, 25 % mehr" }),
    ok: "10 Kinder sind dazugekommen. Das Ganze sind die 40 Kinder vom Herbst: 10 : 40 = 0,25 = 25 %. Es sind also 5 Prozentpunkte mehr, aber 25 % mehr Kinder mit Rad.", fehler: [{ wert: 5, text: "5 ist der Unterschied zwischen 20 % und 25 %. Das sind Prozentpunkte. Rechne hier vom alten Wert aus: 40 Kinder sind 100 %." }, { wert: 20, text: "Du hast durch 50 geteilt. 100 % ist aber der alte Wert, also 40." }, { wert: 10, text: "10 Kinder sind dazugekommen. Wie viel Prozent von 40 sind das?" }, { wert: 125, text: "125 % sind es am Ende. Gefragt ist nur, was dazugekommen ist." }],
    sonst: "100 % sind die 40 Kinder vom Herbst. Wie viel Prozent davon sind die 10 neuen?", hilfen: ["Es sind 50 − 40 = 10 Kinder mehr.", "100 % sind die 40 Kinder vom Herbst.", "10 : 40 = 0,25, also 25 %."] }]);

const malFrage = (id, p, text, ok, mehr = {}) => ({ text, frage: malText, einheit: "-mal", wert: p / 100, tol: .001, vor: () => preis($(id), { p, pz: `${p} %`, mal: "?-mal" }), nach: () => bewegt($(id), { p, pz: `${p} %`, mal: `${zahl(p / 100)}-mal` }), ok, fehler: faktorFehler(p - 100), sonst: `100 % ist einmal der alte Preis. Wie oft sind dann ${p} %?`, hilfen: ["100 % ist einmal der alte Preis.", `Wie oft passen 100 in ${p}? Teile ${p} durch 100.`, `${p} : 100 = ${zahl(p / 100)}.`], ...mehr });
reihe($("a-mal"), [
  malFrage("s3", 200, "Ein altes Comicheft ist wertvoll geworden. Der neue Preis ist 200 % vom alten Preis.", "200 % ist zweimal 100 %. Also zweimal der alte Preis."),
  malFrage("s3", 150, "Bei einem anderen Heft ist der neue Preis 150 % vom alten.", "150 % ist einmal der alte Preis und noch die Hälfte davon: 1,5-mal. Rechne: 150 : 100 = 1,5."),
  malFrage("s3", 120, "Beim Globus ist der neue Preis 120 % vom alten.", "120 : 100 = 1,2. Probier es mit den 50 €: 50 € · 1,2 = 60 €. Dasselbe wie vorhin, aber in einem Schritt.")]);
reihe($("a-malklein"), [
  malFrage("s4", 50, "Eine Mütze ist im Angebot. Der neue Preis ist 50 % vom alten Preis, also die Hälfte. Einmal so hoch wäre: gleich viel. Die Hälfte ist weniger als einmal.", "50 % ist die Hälfte. Mal 0,5 heißt: die Hälfte davon.", { fehler: [{ wert: 2, text: "2-mal wäre doppelt so hoch. Die Mütze kostet aber nur noch die Hälfte. Die Hälfte ist 0,5-mal.", tol: .001 }, ...faktorFehler(-50).filter(f => f.wert !== 2 && f.wert !== .5)], sonst: "50 % ist die Hälfte. Wie schreibst du ein halbes Mal als Kommazahl?" }),
  malFrage("s4", 80, "Der Globus wird 20 % billiger. Der neue Preis ist also 80 % vom Preis davor.", "80 : 100 = 0,8. Probier es mit den 60 €: 60 € · 0,8 = 48 €. Bei einer Zahl kleiner als 1 wird der Preis kleiner.")]);

preis($("n1"), { p: 120, vorT: "G: alter Preis", nachT: "G_neu: neuer Preis", stueck: ["", "+ 20 %"], hin: "· q (Prozentfaktor)" });
/* Die Buchstaben fliegen einer nach dem anderen aus der Mitte an ihr Ding und blinken */
const FORMEL = "Zwei Balken. Oben G, der alte Preis, 100 %. Unten G neu, der neue Preis, 20 % länger. Dazwischen steht: mal q, der Prozentfaktor.";
function benennen(svg) {
  preis(svg, { p: 120, vorT: "G: alter Preis", nachT: "G_neu: neuer Preis", stueck: ["", "+ 20 %"], hin: "· q (Prozentfaktor)", sag: FORMEL }); if (ruhig) return;
  const t = [...svg.querySelectorAll("text")];
  [["G:", 150], ["·", -10], ["Gneu", -160]].forEach(([a, dy], i) => { const e = t.find(x => x.textContent.startsWith(a)), delay = 200 + i * 1300, von = `translate(150px,${dy}px)`; e.animate([{ transform: von, opacity: 0 }, { transform: von, opacity: 1, offset: .3 }, { transform: "none", opacity: 1 }], { duration: 1000, delay, ...WEICH }); e.animate([{ opacity: 1 }, { opacity: .15 }, { opacity: 1 }], { duration: 400, delay: delay + 1000, iterations: 2 }); });
}
beimZeigen.formel = einmal(() => { mitKnopf($("n1"), () => benennen($("n1"))); $("n1").closest(".rahmen").classList.remove("klebt"); });
const PU = m => ({ p: 60, stueck: ["", "− 40 %"], ...m });
preis($("n2"), PU({ hin: "· q = ?" }));
aufgabe($("a-name"), { frage: "Der Preis von einem Pulli sinkt um 40 %. Wie groß ist q? Schreib q als Kommazahl.", einheit: "", wert: .6, tol: .001, ok: "100 % − 40 % = 60 %, und 60 : 100 = 0,6. Also q = 0,6.", dann: () => bewegt($("n2"), PU({ hin: "· q = 0,6", pz: "60 %" })),
  fehler: [...faktorFehler(-40), { wert: .06, text: "Schau auf das Komma: 60 : 100 = ?", tol: .001 }], sonst: "Wie viel Prozent vom alten Preis bleiben übrig? Teile durch 100.", hilfen: faktorHilfe(-40) });

preis($("s5"), { p: 115, alt: "80 €", neu: "?", stueck: ["", "+ 15 %"] });
$("heft-1").innerHTML = heftSchritte([
  ["Der alte Preis ist 100 %. 15 % kommen dazu.", "100 % + 15 % = 115 %"], ["Teile die Zahl vor dem %-Zeichen durch 100. Das ist der Prozentfaktor q.", "q = 115 : 100 = 1,15"],
  ["Schreib die Formel hin: neuer Preis = alter Preis mal Prozentfaktor.", `${GN} = G · q`], ["G ist der alte Preis, 80 €. Setz die Zahlen ein und rechne.", `${GN} = 80 € · 1,15 = 92 €`], ["Schreib eine Antwort. Der Preis ist gestiegen, 92 € ist mehr als 80 €. Das passt.", "Der Helm kostet dann 92 €."]]);

const KH = (n, h = "") => ({ p: 75, alt: "120 €", neu: n, stueck: ["", "− 25 %"], hin: h });
reihe($("a-kopf"), [
  { frage: "Tipp zuerst die passende Rechnung für den neuen Preis an.", weiter: "Ausrechnen", vor: () => preis($("s6"), KH("?")), nach: () => preis($("s6"), KH("?", "· 0,75")), antworten: [
    ["120 € · 0,25", false, "0,25 gehört zu 25 %. So viel fällt weg. Gesucht ist, was die Kopfhörer noch kosten."], ["120 € · 0,75", true, "100 % − 25 % = 75 %. Und 75 : 100 = 0,75."], ["120 € · 1,25", false, "Mal 1,25 macht den Preis höher. Er sinkt aber."], ["120 € − 25 €", false, "Es fallen 25 % weg, nicht 25 €."]] },
  { frage: "Wie viel kosten die Kopfhörer jetzt?", einheit: "€", wert: 90, tol: .004, nach: () => bewegt($("s6"), KH("90 €", "· 0,75")), ok: "120 € · 0,75 = 90 €.", fehler: irrwege({ G: 120, N: 90, p: -25 }), sonst: "Rechne 120 · 0,75. Den Taschenrechner darfst du nehmen.", hilfen: ["75 % vom alten Preis bleiben übrig.", "Nimm 120 € mal 0,75.", "120 · 0,75 = 90."] }], false);
const MK = (n, h) => ({ p: 105, alt: "40 €", neu: n, stueck: ["", "+ 5 %"], hin: h });
reihe($("a-fuenf"), [
  { text: "Eine Monatskarte für den Bus kostet 40 €. Der Preis steigt um 5 %.", frage: "Schritt 1 von 2: " + faktorFrage, einheit: "", wert: 1.05, auch: 42, tol: .001, weiter: "Schritt 2", vor: () => preis($("s7"), MK("", "· ?")), nach: () => preis($("s7"), MK("", "· 1,05")), ok: "100 % + 5 % = 105 %. Und 105 : 100 = 1,05.",
    fehler: [{ wert: 1.5, text: "1,5-mal wären 150 %. Der Preis steigt aber nur auf 105 %.", tol: .001 }, ...faktorFehler(5).filter(f => f.wert !== 1.5)], sonst: "Wie viel Prozent vom alten Preis sind es danach? Teile durch 100.", hilfen: faktorHilfe(5) },
  { text: "Die Monatskarte kostete 40 €. Der Prozentfaktor ist q = 1,05.", frage: "Schritt 2 von 2: Wie viel kostet die Monatskarte jetzt?", einheit: "€", wert: 42, tol: .004, vor: () => preis($("s7"), MK("?", "· 1,05")), nach: () => bewegt($("s7"), MK("42 €", "· 1,05")), ok: "40 € · 1,05 = 42 €. Kurz geprüft: 10 % wären 4 €, also sind 5 % genau 2 €.", fehler: irrwege({ G: 40, N: 42, p: 5 }), sonst: "Nimm 40 € mal 1,05.", hilfen: ["Der alte Preis ist 40 €.", "Nimm ihn mal 1,05.", "40 · 1,05 = 42."] }], false);

/* ---------- 3 Hintereinander ---------- */
const K1 = (m = {}) => ({ werte: [50, 60, 48], text: ["am Anfang: 50 €", "teurer: 60 €", "billiger: 48 €"], links: ["", "· 1,2", "· 0,8"], bogen: "· ?", ...m });
reihe($("a-kette"), [
  { frage: "Schritt 1 von 2: Welche Zahl gehört an den langen Pfeil? Rechne 1,2 · 0,8.", einheit: "", wert: .96, auch: 4, tol: .001, weiter: "Schritt 2", vor: () => kette($("k1"), K1()), nach: () => ketteBewegt($("k1"), K1({ bogen: "· 0,96", bogenNeu: true })), ok: "1,2 · 0,8 = 0,96. Mit dieser einen Zahl kommst du direkt vom ersten zum letzten Preis: 50 € · 0,96 = 48 €.", fehler: [{ wert: 1, text: "Rechne genau: 12 · 8 = 96. Wo steht dann das Komma?", tol: .001 }, { wert: 9.6, text: "12 · 8 = 96. Zusammen gibt es zwei Stellen nach dem Komma.", tol: .001 }, { wert: 96, text: "12 · 8 = 96. Jetzt fehlt noch das Komma.", tol: .001 }, { wert: 2, text: "Du hast zusammengezählt. Hier wird malgenommen.", tol: .001 }, { wert: .4, text: "Du hast abgezogen. Hier wird malgenommen.", tol: .001 }],
    sonst: "Rechne zuerst 12 · 8. Dann setz das Komma.", hilfen: ["Rechne zuerst ohne Komma: 12 · 8 = 96.", "Bei 1,2 und 0,8 steht je eine Stelle nach dem Komma. Zusammen sind es zwei.", "1,2 · 0,8 = 0,96."] },
  { text: "Vom ersten zum letzten Preis geht es mal 0,96.", frage: "Schritt 2 von 2: Um wie viel Prozent ist der Globus nach der ersten Runde billiger als am Anfang?", einheit: "%", wert: 4, tol: .004, vor: () => kette($("k1"), K1({ bogen: "· 0,96" })), nach: () => ketteBewegt($("k1"), K1({ bogen: "· 0,96", text: ["am Anfang: 100 %", "teurer: 120 %", "nach Runde 1: 96 %"], luecke: "4 %" })),
    ok: "0,96 heißt: Es bleiben 96 % vom ersten Preis. Bis 100 % fehlen 4 %. Das gilt auch für andere Preise: Erst 20 % teurer, dann 20 % billiger macht zusammen 4 % billiger.",
    fehler: [{ wert: 96, text: "96 % vom ersten Preis sind am Ende noch da. Um wie viel Prozent ist der Globus billiger?" }, { wert: .04, text: "0,04 fehlen bis zur 1. Wie viel Prozent sind das?" }, { wert: 2, text: "2 € billiger, das stimmt. Gefragt sind aber Prozent vom ersten Preis." }, { wert: 0, text: "Am Ende kostet er 48 €, am Anfang 50 €. Das ist nicht gleich." }, { wert: 20, text: "20 % billiger als 60 €, das stimmt. Gefragt ist der Vergleich mit 50 €." }],
    sonst: "Wie viel Prozent sind 0,96? Nimm mal 100.", hilfen: ["0,96 sind 96 %.", "Am Anfang waren es 100 %.", "100 − 96 = 4."] }], false);

const JK = m => ({ werte: [100, null, null], text: ["heute: 100 %", "", "am Ende"], links: ["", "+ 10 %", "+ 10 %"], max: 126, ...m }), JKF = { werte: [100, 110, 121], text: ["heute: 100 %", "dann: 110 %", "am Ende: 121 %"], rechts: ["", "+ 10 %", "+ 11 %"], linie0: true };
reihe($("a-zweimal"), [
  { frage: "Schritt 1 von 2: Wie groß ist der Prozentfaktor für beide Erhöhungen zusammen? Schreib ihn als Kommazahl.", einheit: "", wert: 1.21, auch: 21, tol: .001, weiter: "Schritt 2", vor: () => kette($("k2"), JK({ bogen: "· ?" })), nach: () => ketteBewegt($("k2"), JK({ links: ["", "· 1,1", "· 1,1"], bogen: "· 1,21", bogenNeu: true })), ok: "10 % mehr heißt mal 1,1. Zweimal hintereinander: 1,1 · 1,1 = 1,21.",
    fehler: [{ wert: 2.2, text: "Du hast 1,1 + 1,1 gerechnet. Zwei Änderungen hintereinander heißt aber: malnehmen.", tol: .001 }, { wert: 1.2, text: "Mal 1,2 wären 20 % auf einmal. Die zweiten 10 % gelten aber für den schon erhöhten Preis. Nimm zweimal mit 1,1 mal.", tol: .001 }, { wert: 1.1, text: "1,1 ist der Prozentfaktor für eine Erhöhung. Es sind aber zwei.", tol: .001 }, { wert: 121, text: "121 % ist richtig. Jetzt fehlt nur noch die Kommazahl: Teile 121 durch 100.", tol: .001 }, { wert: .01, text: "Mal 0,1 gibt nur die 10 %, die dazukommen. Der alte Preis gehört auch dazu: mal 1,1.", tol: .001 }, { wert: 20, text: "Du hast 10 + 10 gerechnet. Die zweiten 10 % gelten aber für den schon erhöhten Preis. Rechne mit den Prozentfaktoren.", tol: .001 }],
    sonst: "Welchen Prozentfaktor hat eine Erhöhung um 10 %? Du brauchst ihn zweimal.", hilfen: ["10 % mehr: 110 % vom alten Preis, also mal 1,1.", "Das passiert zweimal. Rechne 1,1 · 1,1.", "11 · 11 = 121, also 1,1 · 1,1 = 1,21."] },
  { text: "Beide Erhöhungen zusammen sind mal 1,21.", frage: "Schritt 2 von 2: Um wie viel Prozent ist die Karte nach beiden Erhöhungen teurer als heute?", einheit: "%", wert: 21, tol: .004, vor: () => kette($("k2"), JK({ text: ["heute: 100 %", "", "am Ende: ? %"] })), nach: () => ketteBewegt($("k2"), JK({ ...JKF, ab: 1 })),
    ok: "1,21 sind 121 %, also 21 % mehr. Schau ins Bild: Beim zweiten Mal kommen 10 % von 110 % dazu, das sind 11 %. Zusammen: 10 % + 11 % = 21 %.",
    fehler: [{ wert: 20, text: "Du hast 10 + 10 gerechnet. Die zweiten 10 % gelten aber für den schon erhöhten Preis. Schau auf die 1,21." }, { wert: 121, text: "121 % sind es am Ende. Um wie viel Prozent ist die Karte teurer geworden?" }, { wert: 1.21, text: "1,21 ist der Prozentfaktor. Wie viel Prozent sind das? Und wie viel mehr als 100 %?" }, { wert: .21, text: "0,21 kommen zur 1 dazu. Wie viel Prozent sind das?" }],
    sonst: "Wie viel Prozent sind 1,21? Heute sind es 100 %.", hilfen: ["1,21 sind 121 % vom Preis heute.", "Heute sind es 100 %.", "121 − 100 = 21."] }], false);

/* ---------- 4 Rückwärts ---------- */
const SB = (a, m = {}) => ({ p: 150, alt: a, neu: "60 €", stueck: ["", "+ 50 %"], ...m });
reihe($("a-vorher"), [
  { frage: "Schritt 1 von 2: Wie viel Prozent vom alten Preis sind die 60 €?", einheit: "%", wert: 150, auch: 40, tol: .004, weiter: "Schritt 2", vor: () => preis($("r1"), SB("", { pz: "? %" })), nach: () => bewegt($("r1"), SB("", { pz: "150 %" })), ok: "Der alte Preis ist 100 %. 50 % kamen dazu, also sind 60 € jetzt 150 %.",
    fehler: [{ wert: 50, text: "50 % kamen dazu. Der alte Preis steckt aber auch in den 60 €." }, { wert: 100, text: "100 % ist der alte Preis. 60 € ist der Preis danach." }, { wert: 1.5, text: "1,5-mal so hoch, das stimmt. Wie viel Prozent sind das?" }, { wert: 30, text: "30 € ist die Hälfte von 60 €. Gefragt sind hier zuerst Prozent." }], sonst: "Der alte Preis ist 100 %. Was kam dazu?", hilfen: ["Der alte Preis ist 100 %.", "50 % kamen dazu.", "100 + 50 = 150."] },
  { text: "60 € sind 150 % vom alten Preis. Der alte Preis ist 100 %.", frage: "Schritt 2 von 2: Wie viel hat das Skateboard vorher gekostet?", einheit: "€", wert: 40, tol: .004, vor: () => preis($("r1"), SB("?", { pz: "150 %" })), nach: () => bewegt($("r1"), SB("40 €", { teile: 50, teilText: "20 €" }), "rueck"),
    ok: "150 % sind drei gleiche Stücke mit je 50 %. Ein Stück ist 60 € : 3 = 20 €. Der alte Preis sind zwei davon: 40 €. Probe: 40 € und die Hälfte dazu sind 60 €.",
    fehler: [{ wert: 30, text: "Mach die Probe: Von 30 € sind 50 % genau 15 €. 30 € + 15 € sind 45 €, nicht 60 €. Von welchem Preis wurden die 50 % gerechnet?" }, { wert: 20, text: "20 € sind 50 %. Der alte Preis ist 100 %." }, ...irrwege({ G: 40, N: 60, p: 50, rueck: true }).filter(f => f.wert !== 30 && f.wert !== 20)],
    sonst: n => n > 60 ? "Das Skateboard ist teurer geworden. Vorher hat es weniger als 60 € gekostet." : `Mach die Probe: Nimm ${geld(rund(n))} und zähl die Hälfte davon dazu. Kommen 60 € heraus?`,
    hilfen: ["150 % sind drei gleiche Stücke mit je 50 %. Zusammen sind sie 60 €.", "Ein Stück ist 60 € : 3 = 20 €.", "Der alte Preis ist 100 %, also zwei Stücke: 2 · 20 € = 40 €."] }], false);
preis($("r2"), { p: 70, alt: "?", neu: "63 €", stueck: ["", "− 30 %"], hin: "· 0,7", rueck: ": 0,7" });
$("heft-2").innerHTML = heftSchritte([
  ["Der alte Preis ist 100 %. 30 % sind weggefallen.", "100 % − 30 % = 70 %"], ["Teile die Zahl vor dem %-Zeichen durch 100. Das ist der Prozentfaktor q.", "q = 70 : 100 = 0,7"],
  ["Schreib die Formel hin. Gesucht ist G, der alte Preis.", `${GN} = G · q`], [`63 € ist der neue Preis, also ${GN}. Und q ist 0,7. Setz beides ein.`, "63 € = G · 0,7"],
  ["Du willst G allein haben. Das Gegenteil von mal ist geteilt. Den Taschenrechner darfst du nehmen.", "G = 63 € : 0,7 = 90 €"],
  ["Mach die Probe: Rechne vom alten Preis wieder vorwärts.", "90 € · 0,7 = 63 €"], ["Schreib eine Antwort.", "Der Schlafsack hat 90 € gekostet."]]);
const DR = (a, m = {}) => ({ p: 119, alt: a, neu: "238 €", vorT: "ohne Steuer", nachT: "mit Steuer", stueck: ["", "+ 19 %"], ...m });
reihe($("a-steuer"), [
  { frage: "Wie viel kostet der Drucker ohne Steuer? Tipp zuerst die passende Rechnung an.", weiter: "Ausrechnen", vor: () => preis($("r3"), DR("?")), nach: () => preis($("r3"), DR("?", { hin: "· 1,19", rueck: ": 1,19" })), antworten: [
    ["238 € · 0,81", false, "Damit nimmst du 19 % von 238 € weg. Die 19 % wurden aber vom Preis ohne Steuer gerechnet, und der ist kleiner."], ["238 € · 1,19", false, "Damit kommt noch einmal Steuer dazu. In den 238 € ist sie schon drin."], ["238 € − 19 €", false, "Es sind 19 %, nicht 19 €."], ["238 € : 1,19", true, "Preis ohne Steuer mal 1,19 ergibt 238 €. Zurück geht es mit geteilt durch 1,19."]] },
  { frage: "Wie viel kostet der Drucker ohne Mehrwertsteuer?", einheit: "€", wert: 200, tol: .004, nach: () => bewegt($("r3"), DR("200 €", { hin: "· 1,19", rueck: ": 1,19" }), "rueck"), ok: "238 € : 1,19 = 200 €. Probe: 200 € · 1,19 = 238 €. Die Steuer sind also 38 €.", fehler: irrwege({ G: 200, N: 238, p: 19, rueck: true }), sonst: "Rechne 238 : 1,19 mit dem Taschenrechner.", hilfen: ["238 € sind 119 % vom Preis ohne Steuer.", "Teile 238 € durch 1,19.", "238 : 1,19 = 200."] }], false);

/* ---------- 5 Üben ---------- */
const DINGE = ["Eine Jacke", "Ein Fahrrad", "Ein Tisch", "Eine Lampe", "Ein Handy", "Ein Rucksack", "Eine Uhr", "Ein Zelt"];
const PLAN = ["mehr", "zurueck", "weniger", "kette"]; let richtig = 0, nr = 0, fig = null;
const cent = n => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, ganz = n => Math.abs(n - Math.round(n)) < 1e-9;
function ueben() {
  const alt = fig, art = PLAN[nr] || wuerfel(PLAN), gefuehrt = nr < 2, glatt = nr < 4 || Math.random() < .6; nr++;
  const ding = wuerfel(DINGE), er = ding.startsWith("Eine") ? "sie" : ding.endsWith("Rucksack") || ding.endsWith("Tisch") ? "er" : "es", Er = er[0].toUpperCase() + er.slice(1);
  let G, p, r, N, M;
  do {
    G = wuerfel(glatt ? [30, 40, 50, 60, 80, 90, 120, 150, 200, 300] : [45, 70, 85, 110, 140, 160, 180, 240, 260, 350]);
    p = wuerfel(glatt ? [10, 20, 30, 40, 50] : [5, 15, 25, 35, 12, 8]); r = wuerfel([10, 20, 30, 40, 50]);
    if (art === "weniger" || (art !== "mehr" && Math.random() < .5)) p = -p; if (art === "kette") { p = Math.round(p / 10) * 10 || 10; if (Math.random() < .6) r = -p; else if (Math.random() < .5) r = -r; }
    M = rund(G * (1 + p / 100), 6); N = art === "kette" ? rund(M * (1 + r / 100), 6) : M;
  } while (!(glatt ? ganz(N) && ganz(M) : cent(N) && cent(M)) || G === Math.abs(p) || N === Math.abs(p) || Math.abs(M - G) === Math.abs(p) || (alt && alt.art === art && (alt.G === G || alt.p === p)));
  const f = rund(1 + p / 100, 4), f2 = rund(1 + r / 100, 4), ges = Math.round(f * f2 * 100), pct = art === "kette" && nr > 4 && Math.random() < .5, q = Math.abs(p), wort = x => `${Math.abs(x)} % ${x > 0 ? "teurer" : "billiger"}`, z = x => (x > 0 ? "+ " : "− ") + Math.abs(x) + " %", rueck = art === "zurueck";
  const l = art === "kette" ? (pct ? Math.abs(ges - 100) : N) : rueck ? G : N; fig = { art, G, p, l, f, erst: gefuehrt };
  const bild = stand => { const v = $("u1"), da = stand === "alles";
    if (art === "kette") { const o = { links: ["", z(p), z(r)], max: Math.max(G, M, N) * 1.02 }; return da ? ketteBewegt(v, { ...o, werte: [G, M, N], text: [`am Anfang: ${geld(G)}`, `dann: ${geld(M)}`, `am Ende: ${geld(N)}`], ab: 1, linie0: true }) : kette(v, { ...o, werte: [G, null, null], text: [`am Anfang: ${geld(G)}`, "", pct ? "am Ende: ? %" : "am Ende: ?"] }); }
    const o = { p: 100 + p, alt: rueck ? (da ? geld(G) : stand === "eins" ? "" : "?") : geld(G), neu: rueck ? geld(N) : da ? geld(N) : stand === "eins" ? "" : "?", stueck: ["", z(p)], ...(da || stand === "zwei" ? { hin: `· ${zahl(f)}`, rueck: rueck ? `: ${zahl(f)}` : "" } : stand === "eins" ? { hin: "· ?" } : {}) };
    da ? bewegt(v, o, rueck ? "rueck" : "vor") : preis(v, o); };
  const text = art === "kette" ? `${ding} kostet ${geld(G)}. Erst wird ${er} ${wort(p)}, danach ${wort(r)}.` : rueck ? `${ding} ist ${wort(p)} geworden. Jetzt kostet ${er} ${geld(N)}.` : `${ding} kostet ${geld(G)}. Dann wird ${er} ${wort(p)}.`;
  const frage = art === "kette" ? (pct ? `Um wie viel Prozent ist ${er} am Ende ${ges > 100 ? "teurer" : "billiger"} als am Anfang?` : `Wie viel kostet ${er} am Ende?`) : rueck ? `Wie viel hat ${er} vorher gekostet?` : `Wie viel kostet ${er} jetzt?`;
  $("ueb-gegeben").textContent = text; $("ueb-neu").classList.remove("haupt");
  const fz = faktorHilfe(p), kurz = `${100 + p} % vom alten Preis, also mal ${zahl(f)}.`;
  const loesung = art === "kette" ? (pct ? `${zahl(f)} · ${zahl(f2)} = ${zahl(ges / 100)}. Das sind ${ges} % vom ersten Preis. Der Unterschied zu 100 % ist ${l} %.` : `${geld(G)} · ${zahl(f)} = ${geld(M)}. Dann ${geld(M)} · ${zahl(f2)} = ${geld(N)}.`) : rueck ? `${geld(N)} : ${zahl(f)} = ${geld(G)}. Probe: ${geld(G)} · ${zahl(f)} = ${geld(N)}.` : `${geld(G)} · ${zahl(f)} = ${geld(N)}.`;
  const hilfen = art === "kette" ? [`Beide Änderungen haben einen Prozentfaktor: ${zahl(f)} und ${zahl(f2)}.`, pct ? "Nimm beide Prozentfaktoren mal. So siehst du, wie viel Prozent vom ersten Preis am Ende übrig sind." : "Nimm den Preis mal den ersten Prozentfaktor. Das Ergebnis nimmst du mal den zweiten.", loesung]
    : gefuehrt ? [rueck ? `${geld(N)} ist der neue Preis: ${GN} = G · ${zahl(f)}. Zurück teilst du durch ${zahl(f)}.` : `${GN} = G · q. Nimm also den alten Preis mal ${zahl(f)}.`, loesung] : [fz[1], rueck ? `Also q = ${zahl(f)}, und ${GN} = G · ${zahl(f)}. Zurück teilst du.` : `Also q = ${zahl(f)}. ${GN} = G · q: Nimm den alten Preis mal ${zahl(f)}.`, loesung];
  let fehler = irrwege({ G, N, p, rueck });
  if (art === "kette") { const gleich = p === -r; fehler = (pct ? [[Math.abs(p + r), "Prozent darfst du hier nicht zusammenzählen oder abziehen. Die zweiten Prozent gelten für einen anderen Preis als die ersten."], [ges, `${ges} % sind es am Ende. Gefragt ist der Unterschied zu 100 %.`], [ges / 100, `${zahl(ges / 100)} ist der Prozentfaktor für beide Änderungen. Wie viel Prozent Unterschied sind das?`], [Math.abs(N - G), "Das ist der Unterschied in Euro. Gefragt sind Prozent."]]
      : [[G * (1 + (p + r) / 100), gleich ? "Das ist wieder der erste Preis. Die zweiten Prozent gelten aber für den Preis nach der ersten Änderung." : "Du hast beide Prozent vom ersten Preis gerechnet. Die zweiten gelten aber für den Preis nach der ersten Änderung."], [M, "Das ist der Preis nach der ersten Änderung. Es kommt noch eine."], [G * f2, "Du hast nur die zweite Änderung gerechnet."]]).filter(([w], i, a) => Math.abs(w - l) > .03 && !a.slice(0, i).some(([v]) => Math.abs(v - w) < .03)).map(([wert, text]) => ({ wert, text, tol: .011 })); }
  const lang = () => aufgabe($("a-ueben"), { frage: (gefuehrt ? "Schritt 2 von 2: " : "") + frage, einheit: pct ? "%" : "€", offen: true, wert: l, tol: .004, hilfen, fehler, ok: (gefuehrt || art === "kette" ? "" : kurz + " ") + loesung,
    sonst: n => pct ? "Nimm die beiden Prozentfaktoren mal." : art === "kette" ? "Rechne eine Änderung nach der anderen." : rueck ? `Mach die Probe: Rechne von ${geld(rund(n))} aus vorwärts. Kommen ${geld(N)} heraus?` : p > 0 && n < G ? "Der Preis steigt. Er muss höher sein als vorher." : p < 0 && n > G ? "Der Preis sinkt. Er muss niedriger sein als vorher." : "Wie viel Prozent vom alten Preis sind es jetzt? Damit bekommst du den Prozentfaktor.",
    dann: (versuche, stufe) => {
      bild("alles");
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
  if (!gefuehrt) { bild("ziel"); return lang(); }
  bild("eins");
  aufgabe($("a-ueben"), { offen: true, auch: l, frage: "Schritt 1 von 2: " + faktorFrage, einheit: "", wert: f, tol: .001, ok: "", hilfen: fz, fehler: faktorFehler(p).filter(x => Math.abs(x.wert - l) > .01), sonst: "Wie viel Prozent vom alten Preis sind es jetzt? Teile durch 100.",
    dann: () => { const schon = nahe(lies($("a-ueben").querySelector("input").value), l, .006); fig.erst = false; bild("zwei"); $("ueb-gegeben").innerHTML = `${text} <strong class="gut">Richtig, der Prozentfaktor ist ${zahl(f)}.</strong>`; lang(); if (schon) return vorab($("a-ueben"), l); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.erst ? fig.f : fig.l; // für tools/pruefen.mjs

/* ---------- 6 Erwisch ihn ---------- */
const RA = (a, m = {}) => ({ p: 80, alt: a, neu: "120 €", stueck: ["", "− 20 %"], ...m });
preis($("e1"), RA("144 €?")); preis($("e2"), RA("?"));
erwisch([["Der alte Preis ist 100 %. Davon sind 20 % weggefallen.", "Diese Zeile stimmt. So steht es in der Aufgabe."], ["120 € sind also 80 % vom alten Preis.", "Diese Zeile stimmt: 100 % − 20 % = 80 %."], ["Weggefallen sind 20 % von 120 €, also 24 €.", null], ["Der alte Preis war 120 € + 24 € = 144 €.", "Falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Weggefallen sind 20 % vom alten Preis, nicht von 120 €. Ich rechne rückwärts: 120 € : 0,8.", 4: "" }, tipp: "Prozent wovon? Prüf in jeder Zeile, welcher Preis das Ganze ist.", ok: "Die 20 % wurden vom alten Preis weggenommen, nicht von 120 €. Probe: 144 € · 0,8 = 115,20 €, nicht 120 €." });
$("zeilen").children[2].addEventListener("click", () => { if (!$("e1").dataset.probe) { $("e1").dataset.probe = 1; bewegt($("e1"), { p: 80, alt: "144 €", neu: "115,20 €", nachT: "Probe", stueck: ["", "− 20 %"], hin: "· 0,8" }); } });
aufgabe($("a-erwisch"), { frage: "Wie viel hat das Radio vorher wirklich gekostet?", einheit: "€", wert: 150, tol: .004, dann: () => bewegt($("e2"), RA("150 €", { hin: "· 0,8", rueck: ": 0,8" }), "rueck"), ok: "120 € sind 80 % vom alten Preis. 120 € : 0,8 = 150 €. Probe: 150 € · 0,8 = 120 €.",
  fehler: [{ wert: 144, text: "Das ist sein Ergebnis. Die 20 % gelten aber für den alten Preis, nicht für 120 €." }, ...irrwege({ G: 150, N: 120, p: -20, rueck: true }).filter(f => f.wert !== 144)], sonst: "Vom alten zum neuen Preis ging es mal 0,8. Wie kommst du zurück?", hilfen: ["120 € sind 100 % − 20 % = 80 % vom alten Preis.", "Vom alten zum neuen Preis ging es mal 0,8. Zurück teilst du durch 0,8.", "120 : 0,8 = 150."] });
const FR = (l, m = {}) => ({ werte: [160, 200, 160], text: ["am Anfang: 160 €", "jetzt: 200 €", "wieder: 160 €"], links: ["", "+ 25 %", l], linie0: true, ...m });
kette($("z1"), FR("− ? %"));
aufgabe($("a-zurueck"), { frage: "Um wie viel Prozent muss er den Preis jetzt senken?", einheit: "%", wert: 20, tol: .004, dann: () => ketteBewegt($("z1"), FR("− 20 %", { ab: 2, rechts: ["", "", "− 40 €"] })), ok: "40 € müssen weg. Das Ganze sind jetzt 200 €: 1 % sind 2 €, und 40 : 2 = 20. Also 25 % rauf und 20 % runter. Probe: 200 € · 0,8 = 160 €.",
  fehler: [{ wert: 25, text: "Rechne nach: 25 % von 200 € sind 50 €. Dann kostet das Fernrohr nur noch 150 €." }, { wert: 40, text: "40 € müssen weg. Wie viel Prozent von 200 € sind das?" }, { wert: 80, text: "80 % sollen übrig bleiben. Gefragt ist, um wie viel Prozent er senken muss." }, { wert: .8, text: "0,8 ist der Prozentfaktor. Um wie viel Prozent wird es dann billiger?" }],
  sonst: "Wie viel Euro müssen weg? Und Prozent wovon?", hilfen: ["Von 200 € auf 160 € sind es 40 € weniger.", "Das Ganze ist jetzt 200 €. 1 % davon sind 2 €.", "40 : 2 = 20."] });

/* Schluss: Das Schild stimmt, er sucht die 2 € unter dem Tisch */
{ const s = $("szene-ende").appendChild(el("svg")), z = laden(s, { sag: "Auf dem Schild steht jetzt 48 €. Ein Kunde trägt den Globus weg. Professor Daumen kriecht auf dem Boden und sucht unter dem Tisch." });
  z.q(".zahl text").textContent = "48 €"; z.hoch(105); profHaltung(z.p, ["steht", { arm: [166, 172, 1.2], arm2: [120, 150], bein1: [24, -48], bein2: [-4, -16] }]); z.p.style.transform = ort(300, 345, -82); z.kunde.style.opacity = 1; z.kunde.style.transform = "translate(560px,372px) scale(-1,1)"; z.globus.style.transform = "translate(530px,192px) scale(.55)"; s.append(z.globus);
  $("blase-ende").textContent = "„Die 2 € müssen hier irgendwo liegen.“"; $("blase-ende").hidden = false; }

/* Rechnungen, „12 %“ und „60 €“ brechen nicht mitten in der Zeile um */
const fest = wo => { wo.querySelectorAll?.('input[aria-label="Deine Antwort in "]').forEach(e => e.setAttribute("aria-label", "Deine Antwort")); const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/(\d|€|G|%) ([+−·:=]) (?=[\dq?])/g, "$1\u00a0$2\u00a0").replace(/([\d?]) (?=€|%)/g, "$1\u00a0").replace(/-mal/g, "\u2011mal").replace(/\b([qWG]) = (?=[\d(])/g, "$1\u00a0=\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-warum", { satz: "„2 € billiger als am Anfang. Nach nur einer Runde.“" });
nachHilfe("a-name", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Bei mir fehlen 6 €. Ich habe schon unter dem Sofa gesucht.“" });
starten();
