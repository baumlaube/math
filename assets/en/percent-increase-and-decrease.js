/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const X0 = 40, BREIT = 640, H = 44;
const geld = n => "€" + (Number.isInteger(rund(n, 6)) ? zahl(n) : n.toFixed(2)), proz = p => zahl(p) + " %";
const farbe = (t, kl) => String(t).includes("?") ? "t-z" : kl;
const WEICH = { easing: "ease-in-out", fill: "backwards" };
let spielt = false;
const ohneKnopf = svg => { if (spielt) return; laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r?.classList.remove("klebt", "unten"); r?.querySelector(".ecke")?.remove(); };
function mitKnopf(svg, zeichne) {
  ohneKnopf(svg); const r = svg.closest(".rahmen"), neu = () => { spielt = true; zeichne(); spielt = false; }, alle = () => svg.getAnimations({ subtree: true });
  neu(); const ms = Math.max(1, ...alle().map(a => a.effect.getComputedTiming().endTime)); r.classList.toggle("unten", svg.dataset.art === "preis");
  bewegung(svg, ms, t => { if (!t || ruhig) neu(); alle().forEach(a => { a.pause(); a.currentTime = t; }); }, 91);
}
const GN = "P<sub>new</sub>";
function tief(svg) {
  svg.querySelectorAll("text").forEach(t => { const [a, b] = t.textContent.split("_new"); if (b === undefined) return;
    t.replaceChildren(a, el("tspan", { dy: 8, "font-size": "70%" }, "new"), el("tspan", { dy: -8 }, b)); });
}
function preis(svg, { p, alt = "", neu = "", pz = "", mal = "", stueck = ["", ""], hin = "", rueck = "", teile = 0, teilText = "", ani = "", vorT = "before", nachT = "after", sag }) {
  ohneKnopf(svg);
  const lang = t => String(t).length * 18, viel = Math.max(p, 100), frei = Math.max(lang(stueck[0]), lang(stueck[1])) + 14, schmal = Math.abs(p - 100) / viel * BREIT < frei;
  const S = (schmal ? BREIT - frei : BREIT) / viel, X = q => X0 + q * S, Y1 = 12, Y2 = 160, eur = "var(--klein)", blau = "var(--gross)";
  svg.dataset.art = "preis"; svg.setAttribute("viewBox", "0 0 720 350"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  const zwei = (von, bis, y, op, rand = {}) => { const g = el("g"); [[y, eur], [y + H, blau]].forEach(([y, f]) => g.append(el("rect", { x: X(von), y, width: (bis - von) * S, height: H, fill: "var(--papier)" }), el("rect", { x: X(von), y, width: (bis - von) * S, height: H, fill: f, "fill-opacity": op, stroke: f, "stroke-width": 3, ...rand }))); return g; };
  const oben = add(zwei(0, 100, Y1, .3)); let kopie = null;
  if (ani === "rueck" && !ruhig) {
    oben.lastChild.animate([{ fillOpacity: 0 }, { fillOpacity: 0 }], 2300); oben.children[1].animate([{ fillOpacity: 0 }, { fillOpacity: 0 }], 2300);
  }
  add(zwei(0, Math.min(p, 100), Y2, .3)); const d = [Math.min(p, 100), viel], st = el("g");
  if (p > 100) { st.append(zwei(...d, Y2, .7)); add(st); } else if (p < 100) add(zwei(...d, Y2, .04, { "stroke-dasharray": "9 8", "stroke-width": 2.5 }));
  if (teile) for (let q = teile; q <= viel; q += teile) { add(linie([X(q), Y2], [X(q), Y2 + H], { stroke: eur, "stroke-width": 3 })); add(schrift([X(q - teile / 2), Y2 + H / 2 + 1], teilText, "t-klein")); }
  if (ani === "rueck" && !ruhig) {
    kopie = add(zwei(0, Math.min(p, 100), Y1, .55)); kopie.animate([{ transform: `translate(0,${Y2 - Y1}px)`, opacity: 1 }, { transform: "none", opacity: 1 }], { duration: 1100, delay: 400, ...WEICH });
    if (p < 100) add(zwei(...d, Y1, .75)).animate([{ transform: `translate(0,${Y2 - Y1}px)`, opacity: 0 }, { transform: `translate(0,${Y2 - Y1}px)`, opacity: 1, offset: .2 }, { transform: "none", opacity: 1 }], { duration: 1000, delay: 1600, ...WEICH });
  }
  const v = add(schrift([X(50), Y1 + H / 2 + 1], alt ? vorT + ": " + alt : vorT, farbe(alt, "t-klein"))); add(schrift([X(50), Y1 + H * 1.5 + 1], "100%", "t-gross"));
  const m = (X(d[0]) + X(d[1])) / 2, stk = stueck.map((t, i) => t && add(schrift([schmal ? X(viel) + 12 : m, Y2 + H * (i + .5) + 1], t, farbe(t, i ? "t-gross" : "t-klein"), schmal ? "start" : "middle"))).filter(Boolean);
  const pf = (x, ab, t) => { const a = Y1 + 2 * H + 8, b = Y2 - 8, [s, z] = ab ? [a, b] : [b, a], q = ab ? -10 : 10; add(el("path", { d: `M${x} ${s}V${z}M${x - 9} ${z + q}L${x} ${z}L${x + 9} ${z + q}`, fill: "none", stroke: "var(--text)", "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round" })); const e = schrift([x + 18, (a + b) / 2 + 1], t, farbe(t, "t-gross"), "start"); e.classList.add("faktor"); add(e); };
  if (hin) pf(X0 + 24, true, hin); if (rueck) pf(X0 + 250, false, rueck);
  const u = Y2 + 2 * H, k = el("g", { class: "summe" }); k.append(el("path", { d: `M${X(0) + 2} ${u + 7}V${u + 18}H${X(p) - 2}V${u + 7}`, fill: "none", stroke: "var(--text)", "stroke-width": 3 }));
  const w = [neu || !pz ? [nachT + (neu ? ": " + neu : ""), farbe(neu, "t-klein")] : [`${nachT}: ${pz}`, "t-gross"], neu && pz && [pz, "t-gross"], mal && [mal, farbe(mal, "t-gross")]].filter(Boolean), br = w.map(a => a[0].length * 17), alles = br.reduce((a, b) => a + b, 0) + (w.length - 1) * 26;
  let x = Math.min(Math.max(X(p / 2) - alles / 2, 8), 712 - alles); w.forEach(([t, kl], i) => { k.append(schrift([x + br[i] / 2, u + 44], t, kl)); x += br[i] + 26; }); add(k);
  tief(svg); svg.setAttribute("aria-label", sag || `Two bars. Before${alt ? ` ${alt.replace("?", "unknown")}` : ""}, that is 100%. After${neu ? ` ${neu.replace("?", "unknown")}` : ""}${pz ? `, ${pz.replace("?", "unknown percent")}` : ""}.${stueck[1] ? ` Change: ${stueck[1]}.` : ""}${hin ? ` From before to after: ${hin}.` : ""}${rueck ? ` Back: ${rueck}.` : ""}`);
  if (ruhig || !ani) return;
  const spaet = (e, delay) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay, fill: "backwards" });
  if (ani === "rueck") return void spaet(v, 2500);
  if (p > 100) st.animate([{ transform: `translate(${-(p - 100) * S}px,${Y1 - Y2}px)` }, { transform: `translate(0,${Y1 - Y2}px)`, offset: .45 }, { transform: "none" }], { duration: 1500, delay: 400, ...WEICH });
  else { const f = zwei(...d, Y2, .7); svg.insertBefore(f, k); f.style.opacity = 0; f.animate([{ transform: "none", opacity: 1 }, { transform: "none", opacity: 1, offset: .3 }, { transform: "translate(30px,120px) rotate(4deg)", opacity: 0 }], { duration: 1600, delay: 300, fill: "backwards", easing: "ease-in" }); }
  stk.forEach(e => spaet(e, 1800)); spaet(k, 2100);
}
const bewegt = (svg, o, art = "vor") => mitKnopf(svg, () => preis(svg, { ...o, ani: art }));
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
  if (bogen) {
    const a = Y(0) + h / 2, b = Y(2) + h / 2; add(el("path", { d: `M${X(werte[0]) + 10} ${a}H590V${b}H${werte[2] === null ? 330 : 572}m11 -9l-11 9l11 9`, fill: "none", stroke: "var(--text)", "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    const t = add(schrift([602, (a + b) / 2], bogen, farbe(bogen, "t-gross"), "start"));
    if (bogenNeu && !ruhig) {
      svg.querySelectorAll("text.faktor").forEach((e, i) => { const k = add(e.cloneNode(true)), x = 602 - e.getAttribute("x"), y = (a + b) / 2 - e.getAttribute("y"); k.style.opacity = 0; k.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${x}px,${y}px)`, opacity: 1, offset: .9 }, { transform: `translate(${x}px,${y}px)`, opacity: 0 }], { duration: 1300, delay: 300 + i * 500, ...WEICH }); });
      t.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: .2 }, { opacity: 1 }], { duration: 900, delay: 2100, fill: "backwards" });
    }
  }
  if (luecke) {
    const [a, b, c] = werte, s = faellt && add(kasten(a, b, Y(2), .75)); if (s && !ruhig) s.animate([{ transform: "translate(0,-108px)", opacity: 0 }, { transform: "translate(0,-108px)", opacity: 1, offset: .1 }, { transform: "none", opacity: 1 }], { duration: 1200, delay: 500, ...WEICH });
    const l = add(el("rect", { x: X(c), y: Y(2), width: (a - c) * S, height: h, fill: "var(--z)" })), t = add(schrift([X(c) - 6, Y(2) + h + 30], luecke, "t-z"));
    if (s && !ruhig) { l.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }], { duration: 1600, delay: 1800, fill: "backwards" }); t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 1900, fill: "backwards" }); }
  }
  svg.setAttribute("aria-label", "Three rows, one below the other. " + text.map((t, i) => `${links[i] ? `Then ${links[i]}. ` : ""}${t.replace("?", "unknown")}${rechts[i] ? `, ${rechts[i].replace("?", "unknown")}` : ""}.`).join(" ") + (luecke ? ` A difference of ${luecke} is left.` : ""));
}
const ketteBewegt = (svg, o) => mitKnopf(svg, () => kette(svg, o));
function umAuf(svg) {
  const S = 6.4, y = [44, 142, 240], b = "var(--gross)"; svg.setAttribute("viewBox", "0 0 720 292"); svg.replaceChildren(); const add = e => svg.append(e);
  const k = (a, z, y, op, m = {}) => add(el("rect", { x: X0 + a * S, y, width: (z - a) * S, height: 42, fill: b, "fill-opacity": op, stroke: b, "stroke-width": 3, ...m }));
  const weg = { "stroke-dasharray": "9 8", "stroke-width": 2.5 };
  [["before", 100], ["down by 30%", 70], ["down to 30%", 30]].forEach(([t, p], i) => { add(schrift([X0, y[i] - 22], t, "", "start")); k(0, p, y[i], .35); if (p < 100) k(p, 100, y[i], .03, weg); });
  add(schrift([X0 + 50 * S, y[0] + 22], "100%", "t-gross")); add(schrift([X0 + 85 * S, y[1] + 22], "30% gone", "t-gross")); add(schrift([X0 + 15 * S, y[2] + 22], "30% left", "t-gross"));
  svg.setAttribute("aria-label", "Three bars. Before, 100%. Down by 30%: 30% is gone. Down to 30%: 30% is still there.");
}
const vorab = (ziel, n) => { ziel.querySelector("input").value = zahl(n, 4); ziel.querySelector("form").requestSubmit(); };
function reihe(ziel, schritte, zaehlen = true) {
  let i = 0;
  const los = () => {
    const s = schritte[i], letzte = i === schritte.length - 1; s.vor?.();
    const frage = (zaehlen ? `<span class="neben">Question ${i + 1} of ${schritte.length}</span><br>` : "") + (s.text ? `<span class="story">${s.text}</span>` : "") + s.frage;
    const geschafft = () => {
      if (!letzte && s.auch != null && nahe(liesEn(ziel.querySelector("input").value), s.auch, .0006)) { i++; los(); return vorab(ziel, s.auch); }
      s.nach?.(); if (letzte) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = s.weiter || "Next question";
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
        aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${r}</p>`;
        if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; geschafft(); if (letzte) geloest(ziel, aus); } inSicht(aus);
      };
      box.querySelector(".auswahl").append(b);
    });
  };
  los();
}
function irrwege({ G, N, p, rueck = false }) {
  const q = Math.abs(p), plus = p > 0, f = 1 + p / 100, D = Math.abs(N - G), wort = plus ? "up" : "down", soll = rueck ? G : N;
  const probe = z => ` Check it: ${geld(z)} and then ${wort} ${q}% gives ${Math.abs(rund(z * f, 2) - z * f) < 1e-6 ? "" : "≈ "}${geld(rund(z * f))}. But it has to be ${geld(N)}.`;
  const alle = rueck ? [
    [N * (1 - p / 100), `You took ${q}% of ${geld(N)}. But the ${q}% was based on the old price.` + probe(rund(N * (1 - p / 100)))],
    [N * f, `You worked forward again. ${geld(N)} is already the new price. We want the old one.`], [plus ? N - q : N + q, `${q}% is not the same as €${q}.`],
    [N * q / 100, `That is ${q}% of ${geld(N)}. We want the whole old price.`], [D, "That is how much the price changed. We want the whole old price."], [N * q, "The old price can’t be that high."], [N / (q / 100), `You divided by ${zahl(q / 100)}. But ${geld(N)} is ${100 + p}% of the old price, not ${q}%.`], [N, `${geld(N)} is the new price. We want the old one.`]
  ] : [
    [D, plus ? "That is how much is added. We want the new price." : "That is how much comes off. We want the new price."], [plus ? G - D : G + D, `The price goes ${wort}. You calculated in the other direction.`], [plus ? G + q : G - q, `You used €${q}. But it is ${q}%, not €${q}.`],
    [G / f, `You divided. To get the new price, multiply the old one by ${zahl(f)}.`], [G * (plus ? 1 + q / 10 : 1 - q / 10), `Watch the decimal point: ${100 + p} ÷ 100 = ${zahl(f)}.`], [G, `${geld(G)} is the old price.`], [100 + p, `${100 + p}% of the old price, that is right. How many euros is that?`]];
  return alle.filter(([w], i) => w > 0 && Math.abs(w - soll) > .03 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) < 1e-6)).map(([wert, text]) => ({ wert, text, tol: .011 }));
}
const malText = "The new price is … times the old price. Which number is missing?", faktorFrage = "What is the multiplier m? Write m as a decimal.";
function faktorFehler(p) {
  const f = 1 + p / 100, q = Math.abs(p), alle = [[100 + p, `${100 + p}% is right. Now you just need the decimal: divide ${100 + p} by 100.`], [100 / (100 + p), `You calculated 100 ÷ ${100 + p}. The old price is 100%, so it goes the other way around: ${100 + p} ÷ 100.`], [q / 100, p > 0 ? `Multiplying by ${zahl(q / 100)} only gives the piece that is added. The new price includes the old price, too.` : `Multiplying by ${zahl(q / 100)} only gives the piece that comes off. How much is left?`],
    [1 - p / 100, p > 0 ? "A number less than 1 makes the price lower. But it goes up." : "A number greater than 1 makes the price higher. But it goes down."], [1 + p / 10, `Watch the decimal point: ${100 + p} ÷ 100 = ?`], [q, `The price changes by ${q}%. What percent of the old price is it after that?`], [(100 + p) / 10, `You divided by 10. Divide ${100 + p} by 100.`]];
  return alle.filter(([w], i) => Math.abs(w - f) > .001 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) < 1e-6)).map(([wert, text]) => ({ wert, text, tol: .001 }));
}
const faktorHilfe = p => ["The old price is 100%.", p > 0 ? `${p}% is added: 100 + ${p} = ${100 + p}%.` : `${-p}% comes off: 100 − ${-p} = ${100 + p}%.`, `Divide by 100: ${100 + p} ÷ 100 = ${zahl(1 + p / 100)}.`];
const NAME = "Professor Thumb sells a globe. The price tag hangs above him: €50.";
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
    <g class="zahl"><text y="-4" text-anchor="middle" dominant-baseline="middle" style="font-size:52px;font-weight:800;fill:#b84a00">€50</text></g>
    <g class="rauf" opacity="0"><rect x="-101" y="32" width="98" height="27" fill="#ffd23f"/><text x="-52" y="47" text-anchor="middle" dominant-baseline="middle" style="font-size:23px;font-weight:800;stroke:none">+ 20%</text></g>
    <g class="runter" opacity="0"><rect x="3" y="32" width="98" height="27" fill="#f7a8c4"/><text x="52" y="47" text-anchor="middle" dominant-baseline="middle" style="font-size:23px;font-weight:800;stroke:none">− 20%</text></g>` : "");
  const hoch = y => { s.style.transform = ort(395, y); }; hoch(105);
  const q = x => svg.querySelector(x), an = k => q(k).setAttribute("opacity", 1);
  return { p, s, kunde, globus, hoch, q, an };
}
const FILMTEXT = "Professor Thumb sells a globe for 50 euros. A child has only two coins. The professor first makes the globe 20 percent more expensive, then 20 percent cheaper. He thinks: in the end it is 50 euros again. But he takes 20 percent off the higher price. That is more than what was added. The price is now less than 50 euros, so his guess was wrong. He keeps going, and round after round it gets lower. The child waits, puts down a single coin at the end and carries the globe outside. The professor waves and gets a shock. The question: what does the globe cost after the first round?";
beimZeigen["schild-1"] = einmal(filmBuehne($("schild-1"), szeneFilm("prozent-mehr-1", FILMTEXT)));
{ const z = laden($("b1"), { sag: "Professor Thumb stands next to the price tag of the globe. The tag says €50. Below it are two stickers: + 20% and − 20%." }); z.an(".rauf"); z.an(".runter"); z.hoch(120); z.p.style.transform = ort(600, 374) + " scale(1.4)"; }
let tipp = "";
{ const ziel = $("a-tipp"); ziel.innerHTML = `<div class="aufgabe"><p>Compare the price at the start with the price after the first round. What is your guess: how big is the difference?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const aus = ziel.querySelector(".antwort");
  ["no difference", "about €2", "about €5", "about €10"].forEach(t => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", false); b.textContent = t[0].toUpperCase() + t.slice(1);
    b.onclick = () => { const neu = !tipp; tipp = t; ziel.querySelectorAll(".auswahl button").forEach(x => { x.setAttribute("aria-pressed", x === b); x.style.borderColor = x === b ? "var(--akzent)" : ""; });
      aus.className = "antwort hinweis" + (neu ? "" : " mit-pfeil"); const p = aus.querySelector("p") || aus.appendChild(document.createElement("p")); p.innerHTML = `Your guess: <strong>${t}</strong>. Now you will check for yourself whether that is right.`; if (neu) geloest(ziel, aus); inSicht(aus); };
    ziel.querySelector(".auswahl").append(b); }); }
const G1 = (s, n) => ({ p: 120, alt: "€50", neu: n, stueck: [s, "+ 20%"] });
reihe($("a-teurer"), [
  { text: "The first round starts: the globe costs €50. The professor raises the price by 20%.", frage: "Step 1 of 2: How many euros is 20% of €50?", einheit: "€", wert: 10, auch: 60, tol: .004, weiter: "Step 2", vor: () => preis($("b2"), G1("?", "")), nach: () => preis($("b2"), G1("+ €10", "")),
    ok: "10% is €50 ÷ 10 = €5. So 20% is twice as much: €10.", fehler: [{ wert: 5, text: "€5 is only 10%." }, { wert: 20, text: "20% is not €20. Here the whole is €50." }, { wert: 2.5, text: "You divided by 20. 20% is 20 out of 100 pieces." }, { wert: .5, text: "€0.50 is only 1%." }, { wert: 1000, text: "You multiplied, but you still have to divide by 100." }, { wert: 40, text: "€40 is 80% of €50. We want 20%." }],
    sonst: "How many euros is 10% of €50?", hilfen: ["The whole is €50. That is 100%.", "10% is €50 ÷ 10 = €5.", "20% is 2 × €5 = €10."] },
  { text: "20% of €50 is €10. That is how much is added.", frage: "Step 2 of 2: What does the globe cost now?", einheit: "€", wert: 60, tol: .004, vor: () => preis($("b2"), G1("+ €10", "?")), nach: () => bewegt($("b2"), G1("+ €10", "€60")),
    ok: "€50 + €10 = €60. Look at the picture: the piece is measured from the old price and goes on at the end.", fehler: irrwege({ G: 50, N: 60, p: 20 }), sonst: "€10 is added to the old price.", hilfen: ["The old price is €50.", "€10 is added.", "50 + 10 = 60."] }], false);
const K3 = (m = {}) => ({ werte: [50, 60, 48], text: ["at the start: €50", "raised: €60", "lowered: €48"], links: ["", "+ 20%", "− 20%"], rechts: ["", "+ €10", "− €12"], linie0: true, ...m });
kette($("b3"), { ...K3({ linie0: false }), werte: [50, 60, null], text: ["at the start: €50", "raised: €60", "lowered: ?"], rechts: ["", "+ €10"] });
aufgabe($("a-billiger"), { frage: "Now the professor lowers the price of the globe by 20%. What does it cost after the first round?", einheit: "€", wert: 48, tol: .004,
  ok: "20% of €60 is €12. And €60 − €12 = €48.",
  fehler: [{ wert: 50, text: "You took off €10 again. But before this change the tag said €60. Check: how much is 20% of that?" }, { wert: 40, text: "20% is not €20. And the 20% is based on the price that is on the tag right now." }, { wert: 12, text: "€12 comes off. What does the globe cost then?" }, { wert: 72, text: "You added €12. But the globe gets cheaper." }, { wert: 54, text: "You took off 10%. But it is 20%." }, { wert: 58, text: "€2 is not 20% of €60. How much is 10% of €60?" }],
  sonst: "How many euros is 20% of €60? That is how much comes off.", hilfen: ["The tag says €60. That is the whole now.", "10% of €60 is €6. So 20% is €12.", "60 − 12 = 48."],
  dann: () => { ketteBewegt($("b3"), K3({ ab: 2 })); if (tipp) $("a-billiger").querySelector(".antwort p").insertAdjacentHTML("beforeend", ` Your guess was: ${tipp}. ${tipp === "about €2" ? "That is right: it is €2 less than at the start." : tipp === "no difference" ? "But it is €2 less than at the start." : "But it is only €2 less than at the start."}`); else $("a-billiger").querySelector(".antwort p").insertAdjacentHTML("beforeend", " That is €2 less than at the start."); } });
kette($("b4"), K3({ luecke: "€2", faellt: false }));
auswahl($("a-warum"), { frage: "Why is the globe cheaper after the first round than at the start?", dann: () => ketteBewegt($("b4"), K3({ luecke: "€2" })), antworten: [
  ["The second 20% is 20% of a higher price.", true, "First it is 20% of €50, then 20% of €60. Look at the picture: the €10 piece does not quite cover the €12 that came off. €2 is missing."],
  ["The professor made a calculation mistake.", false, "Both numbers are right: 20% of €50 is €10, and 20% of €60 is €12."],
  ["When a price goes down, 20% is always €12.", false, "For example, 20% of €100 would be €20. A percent alone never tells you how many euros it is. Ask: percent of what?"]] });
const S1 = (p, pz) => ({ p, alt: "€40", pz, stueck: ["", p > 100 ? `+ ${p - 100}%` : `− ${100 - p}%`] });
reihe($("a-hundert"), [
  { text: "A backpack costs €40. The price goes up by 30%.", frage: "What percent of the old price does the backpack cost then?", einheit: "%", wert: 130, vor: () => preis($("s1"), S1(130, "?%")), nach: () => bewegt($("s1"), S1(130, "130%")),
    ok: "The old price is 100%. 30% is added: 100 + 30 = 130.", fehler: [{ wert: 30, text: "30% is added. But the old price is also part of the new one." }, { wert: 70, text: "70% would be less than before. But the price goes up." }, { wert: 52, text: "€52 is the new price in euros. Here the question asks for a percent." }, { wert: 100, text: "100% is the old price. Something is still added." }],
    sonst: "The old price is 100%. What is added?", hilfen: ["The old price is 100%.", "30% is added.", "100 + 30 = 130."] },
  { text: "Another backpack also costs €40. Its price goes down by 30%.", frage: "What percent of the old price does it cost then?", einheit: "%", wert: 70, vor: () => preis($("s1"), S1(70, "?%")), nach: () => bewegt($("s1"), S1(70, "70%")),
    ok: "30% comes off 100%: 100 − 30 = 70.", fehler: [{ wert: 30, text: "30% comes off. The question asks what is left." }, { wert: 130, text: "130% would be more than before. But the price goes down." }, { wert: 28, text: "€28 is the new price in euros. Here the question asks for a percent." }, { wert: 10, text: "You calculated 40 − 30. But 40 is in euros and 30 is a percent." }],
    sonst: "The old price is 100%. What comes off?", hilfen: ["The old price is 100%.", "30% comes off.", "100 − 30 = 70."] }]);
reihe($("a-umauf"), [
  { text: "A ball costs €20. The price drops <strong>to</strong> 30%.", frage: "What does the ball cost then?", einheit: "€", wert: 6, tol: .004, vor: () => umAuf($("s2")), nach: () => bewegt($("s2"), { p: 30, alt: "€20", neu: "€6", pz: "30%" }),
    ok: "30% of the old price is left. 10% is €2, so 30% is €6 altogether.", fehler: [{ wert: 14, text: "€14 would be right if the price dropped by 30%. Here it says “to.”" }, { wert: 10, text: "€10 is half, so it is 50%." }, { wert: 2, text: "€2 is only 10%." }],
    sonst: "“to 30%” means: 30% of the old price is left.", hilfen: ["“to” tells you what is there at the end: 30% of the old price.", "10% of €20 is €2.", "30% is 3 × €2 = €6."] },
  { text: "The price of a helmet drops <strong>to</strong> 60%.", frage: "By what percent did it go down?", einheit: "%", wert: 40, vor: () => preis($("s2"), { p: 60, pz: "60%", stueck: ["", "− ?%"] }), nach: () => bewegt($("s2"), { p: 60, pz: "60%", stueck: ["", "− 40%"] }),
    ok: "60% of the old price is left. So 100 − 60 = 40% came off.", fehler: [{ wert: 60, text: "60% is still there. The question asks what percent is gone." }, { wert: 160, text: "The price went down. Out of 100%, 60% is still there." }], sonst: "Before it was 100%. Now it is 60%.", hilfen: ["Before it was 100%.", "Now 60% is still there.", "100 − 60 = 40."] },
  { text: "The price of a tent goes up <strong>to</strong> 130%.", frage: "By what percent did it go up?", einheit: "%", wert: 30, vor: () => preis($("s2"), { p: 130, pz: "130%", stueck: ["", "+ ?%"] }), nach: () => bewegt($("s2"), { p: 130, pz: "130%", stueck: ["", "+ 30%"] }),
    ok: "The 100% was already there before. What got added is 130 − 100 = 30%.", fehler: [{ wert: 130, text: "130% is what you have at the end. 100% of that was already there before." }, { wert: 70, text: "Start from 100%: how much is missing to get to 130%?" }], sonst: "Before it was 100%. Now it is 130%.", hilfen: ["Before it was 100%.", "Now it is 130%.", "130 − 100 = 30."] }]);
function radBalken(svg, { kinder = false, mehr = "" } = {}) {
  const S = 6.4, b = "var(--gross)", Y = [44, 152]; svg.setAttribute("viewBox", "0 0 720 246"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  [["Fall", 20, 40], ["Spring", 25, 50]].forEach(([n, p, k], i) => { const y = Y[i], teil = (a, z, op, m = {}) => add(el("rect", { x: X0 + a * S, y, width: (z - a) * S, height: 46, fill: b, "fill-opacity": op, stroke: b, "stroke-width": 3, ...m }));
    add(schrift([X0, y - 20], kinder ? `${n}: ${k} of 200 come by bike` : `${n}: ${p}% come by bike`, "", "start")); teil(0, 100, .05); teil(0, 20, .45); if (i) teil(20, 25, .9); });
  if (mehr) add(schrift([X0 + 25 * S + 12, Y[1] + 24], mehr, "t-gross", "start"));
  svg.setAttribute("aria-label", `Two bars, and each one stands for all the children. ${kinder ? "In the fall 40 out of 200 children come by bike, in the spring 50." : "In the fall 20% come by bike, in the spring 25%."}${mehr ? ` Added: ${mehr.replace("?", "unknown")}.` : ""}`);
}
reihe($("a-punkte"), [
  { frage: "By how many percentage points did the number go up?", einheit: "percentage points", wert: 5, vor: () => radBalken($("pp"), { mehr: "+ ?" }), nach: () => radBalken($("pp"), { mehr: "+ 5 percentage points" }),
    ok: "25 − 20 = 5. It is 5 percentage points more.", fehler: [{ wert: 45, text: "You added. The question asks for the difference." }, { wert: 25, text: "25% is what you have at the end. The question asks how much was added since the fall." }], sonst: "Subtract the smaller percent from the bigger one.", hilfen: ["In the fall it was 20%, in the spring 25%.", "25 − 20 = 5."] },
  { text: "The school has 200 children. In the fall 40 came by bike, in the spring 50.", frage: "By what percent did the number of children on bikes go up?", einheit: "%", wert: 25, vor: () => radBalken($("pp"), { kinder: true, mehr: "+ ?%" }), nach: () => radBalken($("pp"), { kinder: true, mehr: "+ 10 children, 25% more" }),
    ok: "10 children were added. The whole is the 40 children from the fall: 10 ÷ 40 = 0.25 = 25%. So it is 5 percentage points more, but 25% more children on bikes.", fehler: [{ wert: 5, text: "5 is the difference between 20% and 25%. Those are percentage points. Here, start from the old value: 40 children are 100%." }, { wert: 20, text: "You divided by 50. But 100% is the old value, so 40." }, { wert: 10, text: "10 children were added. What percent of 40 is that?" }, { wert: 125, text: "125% is what you have at the end. The question only asks what was added." }],
    sonst: "100% is the 40 children from the fall. What percent of them are the 10 new ones?", hilfen: ["There are 50 − 40 = 10 more children.", "100% is the 40 children from the fall.", "10 ÷ 40 = 0.25, so 25%."] }]);
const malFrage = (id, p, text, ok, mehr = {}) => ({ text, frage: malText, einheit: "times", wert: p / 100, tol: .001, vor: () => preis($(id), { p, pz: `${p}%`, mal: "?\u00a0times" }), nach: () => bewegt($(id), { p, pz: `${p}%`, mal: `${zahl(p / 100)} times` }), ok, fehler: faktorFehler(p - 100), sonst: `100% is one times the old price. So how many times is ${p}%?`, hilfen: ["100% is one times the old price.", `How many times does 100 fit into ${p}? Divide ${p} by 100.`, `${p} ÷ 100 = ${zahl(p / 100)}.`], ...mehr });
reihe($("a-mal"), [
  malFrage("s3", 200, "An old comic book has become valuable. The new price is 200% of the old price.", "200% is two times 100%. So it is two times the old price."),
  malFrage("s3", 150, "For another comic, the new price is 150% of the old one.", "150% is the old price once, plus another half of it: 1.5 times. Calculate: 150 ÷ 100 = 1.5."),
  malFrage("s3", 120, "For the globe, the new price is 120% of the old one.", "120 ÷ 100 = 1.2. Try it with the €50: €50 × 1.2 = €60. The same as before, but in one step.")]);
reihe($("a-malklein"), [
  malFrage("s4", 50, "A hat is on sale. The new price is 50% of the old price, so half. One times the old price would be the same price. Half is less than that.", "50% is one half. Times 0.5 means half of it.", { fehler: [{ wert: 2, text: "2 times would be double. But the hat costs only half now. Half is 0.5 times.", tol: .001 }, ...faktorFehler(-50).filter(f => f.wert !== 2 && f.wert !== .5)], sonst: "50% is one half. How do you write “half a time” as a decimal?" }),
  malFrage("s4", 80, "The globe gets 20% cheaper. So the new price is 80% of the price before.", "80 ÷ 100 = 0.8. Try it with the €60: €60 × 0.8 = €48. With a number less than 1, the price gets smaller.")]);
preis($("n1"), { p: 120, vorT: "P: old price", nachT: "P_new: new price", stueck: ["", "+ 20%"], hin: "× m (multiplier)" });
const FORMEL = "Two bars. On top P, the old price, 100%. Below it P new, the new price, 20% longer. Between them it says: times m, the multiplier.";
function benennen(svg) {
  preis(svg, { p: 120, vorT: "P: old price", nachT: "P_new: new price", stueck: ["", "+ 20%"], hin: "× m (multiplier)", sag: FORMEL }); if (ruhig) return;
  const t = [...svg.querySelectorAll("text")];
  [["P:", 150], ["×", -10], ["Pnew", -160]].forEach(([a, dy], i) => { const e = t.find(x => x.textContent.startsWith(a)), delay = 200 + i * 1300, von = `translate(150px,${dy}px)`; e.animate([{ transform: von, opacity: 0 }, { transform: von, opacity: 1, offset: .3 }, { transform: "none", opacity: 1 }], { duration: 1000, delay, ...WEICH }); e.animate([{ opacity: 1 }, { opacity: .15 }, { opacity: 1 }], { duration: 400, delay: delay + 1000, iterations: 2 }); });
}
beimZeigen.formel = einmal(() => { mitKnopf($("n1"), () => benennen($("n1"))); $("n1").closest(".rahmen").classList.remove("klebt"); });
const PU = m => ({ p: 60, stueck: ["", "− 40%"], ...m });
preis($("n2"), PU({ hin: "× m = ?" }));
aufgabe($("a-name"), { frage: "The price of a sweater drops by 40%. What is m? Write m as a decimal.", einheit: "", wert: .6, tol: .001, ok: "100% − 40% = 60%, and 60 ÷ 100 = 0.6. So m = 0.6.", dann: () => bewegt($("n2"), PU({ hin: "× m = 0.6", pz: "60%" })),
  fehler: [...faktorFehler(-40), { wert: .06, text: "Watch the decimal point: 60 ÷ 100 = ?", tol: .001 }], sonst: "What percent of the old price is left? Divide by 100.", hilfen: faktorHilfe(-40) });
preis($("s5"), { p: 115, alt: "€80", neu: "?", stueck: ["", "+ 15%"] });
$("heft-1").innerHTML = heftSchritte([
  ["The old price is 100%. 15% is added.", "100% + 15% = 115%"], ["Divide the number before the % sign by 100. That is the multiplier m.", "m = 115 ÷ 100 = 1.15"],
  ["Write down the formula: new price = old price times multiplier.", `${GN} = P × m`], ["P is the old price, €80. Put in the numbers and calculate.", `${GN} = €80 × 1.15 = €92`], ["Write an answer. The price went up, and €92 is more than €80. That fits.", "Then the helmet costs €92."]]);
const KH = (n, h = "") => ({ p: 75, alt: "€120", neu: n, stueck: ["", "− 25%"], hin: h });
reihe($("a-kopf"), [
  { frage: "First tap the calculation that gives the new price.", weiter: "Work it out", vor: () => preis($("s6"), KH("?")), nach: () => preis($("s6"), KH("?", "× 0.75")), antworten: [
    ["€120 × 0.25", false, "0.25 goes with 25%. That is how much comes off. We want what the headphones still cost."], ["€120 × 0.75", true, "100% − 25% = 75%. And 75 ÷ 100 = 0.75."], ["€120 × 1.25", false, "Multiplying by 1.25 makes the price higher. But it goes down."], ["€120 − €25", false, "25% comes off, not €25."]] },
  { frage: "What do the headphones cost now?", einheit: "€", wert: 90, tol: .004, nach: () => bewegt($("s6"), KH("€90", "× 0.75")), ok: "€120 × 0.75 = €90.", fehler: irrwege({ G: 120, N: 90, p: -25 }), sonst: "Work out 120 × 0.75. You may use a calculator.", hilfen: ["75% of the old price is left.", "Multiply €120 by 0.75.", "120 × 0.75 = 90."] }], false);
const MK = (n, h) => ({ p: 105, alt: "€40", neu: n, stueck: ["", "+ 5%"], hin: h });
reihe($("a-fuenf"), [
  { text: "A monthly bus pass costs €40. The price goes up by 5%.", frage: "Step 1 of 2: " + faktorFrage, einheit: "", wert: 1.05, auch: 42, tol: .001, weiter: "Step 2", vor: () => preis($("s7"), MK("", "× ?")), nach: () => preis($("s7"), MK("", "× 1.05")), ok: "100% + 5% = 105%. And 105 ÷ 100 = 1.05.",
    fehler: [{ wert: 1.5, text: "1.5 times would be 150%. But the price only goes up to 105%.", tol: .001 }, ...faktorFehler(5).filter(f => f.wert !== 1.5)], sonst: "What percent of the old price is it after that? Divide by 100.", hilfen: faktorHilfe(5) },
  { text: "The monthly pass cost €40. The multiplier is m = 1.05.", frage: "Step 2 of 2: What does the monthly pass cost now?", einheit: "€", wert: 42, tol: .004, vor: () => preis($("s7"), MK("?", "× 1.05")), nach: () => bewegt($("s7"), MK("€42", "× 1.05")), ok: "€40 × 1.05 = €42. Quick check: 10% would be €4, so 5% is exactly €2.", fehler: irrwege({ G: 40, N: 42, p: 5 }), sonst: "Multiply €40 by 1.05.", hilfen: ["The old price is €40.", "Multiply it by 1.05.", "40 × 1.05 = 42."] }], false);
const K1 = (m = {}) => ({ werte: [50, 60, 48], text: ["at the start: €50", "raised: €60", "lowered: €48"], links: ["", "× 1.2", "× 0.8"], bogen: "× ?", ...m });
reihe($("a-kette"), [
  { frage: "Step 1 of 2: Which number belongs on the long arrow? Calculate 1.2 × 0.8.", einheit: "", wert: .96, auch: 4, tol: .001, weiter: "Step 2", vor: () => kette($("k1"), K1()), nach: () => ketteBewegt($("k1"), K1({ bogen: "× 0.96", bogenNeu: true })), ok: "1.2 × 0.8 = 0.96. With this one number you get straight from the first price to the last: €50 × 0.96 = €48.", fehler: [{ wert: 1, text: "Calculate exactly: 12 × 8 = 96. So where does the decimal point go?", tol: .001 }, { wert: 9.6, text: "12 × 8 = 96. Together there are two decimal places.", tol: .001 }, { wert: 96, text: "12 × 8 = 96. Now you just need the decimal point.", tol: .001 }, { wert: 2, text: "You added. Here you need to multiply.", tol: .001 }, { wert: .4, text: "You subtracted. Here you need to multiply.", tol: .001 }],
    sonst: "First calculate 12 × 8. Then place the decimal point.", hilfen: ["First calculate without the decimal points: 12 × 8 = 96.", "1.2 and 0.8 each have one decimal place. Together that makes two.", "1.2 × 0.8 = 0.96."] },
  { text: "From the first price to the last, you multiply by 0.96.", frage: "Step 2 of 2: By what percent is the globe cheaper after the first round than at the start?", einheit: "%", wert: 4, tol: .004, vor: () => kette($("k1"), K1({ bogen: "× 0.96" })), nach: () => ketteBewegt($("k1"), K1({ bogen: "× 0.96", text: ["at the start: 100%", "raised: 120%", "after round 1: 96%"], luecke: "4%" })),
    ok: "0.96 means: 96% of the first price is left. That is 4% short of 100%. This works for other prices too: 20% more and then 20% less makes 4% less altogether.",
    fehler: [{ wert: 96, text: "96% of the first price is left at the end. By what percent is the globe cheaper?" }, { wert: .04, text: "0.04 is missing to get to 1. What percent is that?" }, { wert: 2, text: "€2 cheaper, that is right. But the question asks for a percent of the first price." }, { wert: 0, text: "At the end it costs €48, at the start €50. That is not the same." }, { wert: 20, text: "20% cheaper than €60, that is right. But the question compares with €50." }],
    sonst: "What percent is 0.96? Multiply by 100.", hilfen: ["0.96 is 96%.", "At the start it was 100%.", "100 − 96 = 4."] }], false);
const JK = m => ({ werte: [100, null, null], text: ["today: 100%", "", "at the end"], links: ["", "+ 10%", "+ 10%"], max: 126, ...m }), JKF = { werte: [100, 110, 121], text: ["today: 100%", "then: 110%", "at the end: 121%"], rechts: ["", "+ 10%", "+ 11%"], linie0: true };
reihe($("a-zweimal"), [
  { frage: "Step 1 of 2: What is the multiplier for both increases together? Write it as a decimal.", einheit: "", wert: 1.21, auch: 21, tol: .001, weiter: "Step 2", vor: () => kette($("k2"), JK({ bogen: "× ?" })), nach: () => ketteBewegt($("k2"), JK({ links: ["", "× 1.1", "× 1.1"], bogen: "× 1.21", bogenNeu: true })), ok: "10% more means times 1.1. Twice in a row: 1.1 × 1.1 = 1.21.",
    fehler: [{ wert: 2.2, text: "You calculated 1.1 + 1.1. But two changes in a row means you multiply.", tol: .001 }, { wert: 1.2, text: "Multiplying by 1.2 would be 20% all at once. But the second 10% is based on the price that already went up. Multiply by 1.1 twice.", tol: .001 }, { wert: 1.1, text: "1.1 is the multiplier for one increase. But there are two.", tol: .001 }, { wert: 121, text: "121% is right. Now you just need the decimal: divide 121 by 100.", tol: .001 }, { wert: .01, text: "Multiplying by 0.1 only gives the 10% that is added. The new price includes the old price, too: times 1.1.", tol: .001 }, { wert: 20, text: "You calculated 10 + 10. But the second 10% is based on the price that already went up. Use the multipliers.", tol: .001 }],
    sonst: "What is the multiplier for a 10% increase? You need it twice.", hilfen: ["10% more: 110% of the old price, so times 1.1.", "That happens twice. Calculate 1.1 × 1.1.", "11 × 11 = 121, so 1.1 × 1.1 = 1.21."] },
  { text: "Both increases together are times 1.21.", frage: "Step 2 of 2: By what percent is the pass more expensive than today after both increases?", einheit: "%", wert: 21, tol: .004, vor: () => kette($("k2"), JK({ text: ["today: 100%", "", "at the end: ?%"] })), nach: () => ketteBewegt($("k2"), JK({ ...JKF, ab: 1 })),
    ok: "1.21 is 121%, so 21% more. Look at the picture: the second time, 10% of 110% is added, which is 11%. Together: 10% + 11% = 21%.",
    fehler: [{ wert: 20, text: "You calculated 10 + 10. But the second 10% is based on the price that already went up. Look at the 1.21." }, { wert: 121, text: "121% is what you have at the end. By what percent did the pass get more expensive?" }, { wert: 1.21, text: "1.21 is the multiplier. What percent is that? And how much more than 100%?" }, { wert: .21, text: "0.21 is added to 1. What percent is that?" }],
    sonst: "What percent is 1.21? Today’s price is 100%.", hilfen: ["1.21 is 121% of today’s price.", "Today’s price is 100%.", "121 − 100 = 21."] }], false);
const SB = (a, m = {}) => ({ p: 150, alt: a, neu: "€60", stueck: ["", "+ 50%"], ...m });
reihe($("a-vorher"), [
  { frage: "Step 1 of 2: What percent of the old price is the €60?", einheit: "%", wert: 150, auch: 40, tol: .004, weiter: "Step 2", vor: () => preis($("r1"), SB("", { pz: "?%" })), nach: () => bewegt($("r1"), SB("", { pz: "150%" })), ok: "The old price is 100%. 50% was added, so €60 is now 150%.",
    fehler: [{ wert: 50, text: "50% was added. But the old price is also inside the €60." }, { wert: 100, text: "100% is the old price. €60 is the price after." }, { wert: 1.5, text: "1.5 times as much, that is right. What percent is that?" }, { wert: 30, text: "€30 is half of €60. Here the question asks for a percent first." }], sonst: "The old price is 100%. What was added?", hilfen: ["The old price is 100%.", "50% was added.", "100 + 50 = 150."] },
  { text: "€60 is 150% of the old price. The old price is 100%.", frage: "Step 2 of 2: What did the skateboard cost before?", einheit: "€", wert: 40, tol: .004, vor: () => preis($("r1"), SB("?", { pz: "150%" })), nach: () => bewegt($("r1"), SB("€40", { teile: 50, teilText: "€20" }), "rueck"),
    ok: "150% is three equal pieces of 50% each. One piece is €60 ÷ 3 = €20. The old price is two of them: €40. Check: €40 plus half of it is €60.",
    fehler: [{ wert: 30, text: "Check it: 50% of €30 is exactly €15. €30 + €15 is €45, not €60. Which price was the 50% based on?" }, { wert: 20, text: "€20 is 50%. The old price is 100%." }, ...irrwege({ G: 40, N: 60, p: 50, rueck: true }).filter(f => f.wert !== 30 && f.wert !== 20)],
    sonst: n => n > 60 ? "The skateboard got more expensive. It cost less than €60 before." : `Check it: take ${geld(rund(n))} and add half of it. Do you get €60?`,
    hilfen: ["150% is three equal pieces of 50% each. Together they are €60.", "One piece is €60 ÷ 3 = €20.", "The old price is 100%, so two pieces: 2 × €20 = €40."] }], false);
preis($("r2"), { p: 70, alt: "?", neu: "€63", stueck: ["", "− 30%"], hin: "× 0.7", rueck: "÷ 0.7" });
$("heft-2").innerHTML = heftSchritte([
  ["The old price is 100%. 30% came off.", "100% − 30% = 70%"], ["Divide the number before the % sign by 100. That is the multiplier m.", "m = 70 ÷ 100 = 0.7"],
  ["Write down the formula. We want P, the old price.", `${GN} = P × m`], [`€63 is the new price, so ${GN}. And m is 0.7. Put both in.`, "€63 = P × 0.7"],
  ["You want P by itself. The opposite of multiplying is dividing. You may use a calculator.", "P = €63 ÷ 0.7 = €90"],
  ["Check it: calculate forward again from the old price.", "€90 × 0.7 = €63"], ["Write down an answer.", "The sleeping bag cost €90."]]);
const DR = (a, m = {}) => ({ p: 119, alt: a, neu: "€238", vorT: "without tax", nachT: "with tax", stueck: ["", "+ 19%"], ...m });
reihe($("a-steuer"), [
  { frage: "What does the printer cost without tax? First tap the calculation that works.", weiter: "Work it out", vor: () => preis($("r3"), DR("?")), nach: () => preis($("r3"), DR("?", { hin: "× 1.19", rueck: "÷ 1.19" })), antworten: [
    ["€238 × 0.81", false, "That takes 19% of €238 away. But the 19% was based on the price without tax, and that is smaller."], ["€238 × 1.19", false, "That adds tax one more time. It is already in the €238."], ["€238 − €19", false, "It is 19%, not €19."], ["€238 ÷ 1.19", true, "The price without tax times 1.19 gives €238. To go back, divide by 1.19."]] },
  { frage: "What does the printer cost without VAT?", einheit: "€", wert: 200, tol: .004, nach: () => bewegt($("r3"), DR("€200", { hin: "× 1.19", rueck: "÷ 1.19" }), "rueck"), ok: "€238 ÷ 1.19 = €200. Check: €200 × 1.19 = €238. So the tax is €38.", fehler: irrwege({ G: 200, N: 238, p: 19, rueck: true }), sonst: "Calculate 238 ÷ 1.19 with a calculator.", hilfen: ["€238 is 119% of the price without tax.", "Divide €238 by 1.19.", "238 ÷ 1.19 = 200."] }], false);
const DINGE = ["jacket", "bike", "table", "lamp", "phone", "backpack", "watch", "tent"];
const PLAN = ["mehr", "zurueck"], UEBEN = sortenZiel({ weniger: "Cheaper", mehr: "More expensive", kette: "Two changes in a row", zurueck: "Find the old price" }); let nr = 0, fig = null;
const cent = n => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, ganz = n => Math.abs(n - Math.round(n)) < 1e-9;
function ueben() {
  const alt = fig, art = PLAN[nr] || UEBEN.naechste() || wuerfel(["mehr", "zurueck", "weniger", "kette"]), gefuehrt = nr < 2, glatt = nr < 4 || Math.random() < .6; nr++;
  const ding = wuerfel(DINGE), er = "it";
  let G, p, r, N, M;
  do {
    G = wuerfel(glatt ? [30, 40, 50, 60, 80, 90, 120, 150, 200, 300] : [45, 70, 85, 110, 140, 160, 180, 240, 260, 350]);
    p = wuerfel(glatt ? [10, 20, 30, 40, 50] : [5, 15, 25, 35, 12, 8]); r = wuerfel([10, 20, 30, 40, 50]);
    if (art === "weniger" || (art !== "mehr" && Math.random() < .5)) p = -p; if (art === "kette") { p = Math.round(p / 10) * 10 || 10; if (Math.random() < .6) r = -p; else if (Math.random() < .5) r = -r; }
    M = rund(G * (1 + p / 100), 6); N = art === "kette" ? rund(M * (1 + r / 100), 6) : M;
  } while ((art === "kette" ? Math.abs(Math.abs(p + r) - Math.abs(p + r + p * r / 100)) < .01 : p === -50) || !(glatt ? ganz(N) && ganz(M) : cent(N) && cent(M)) || G === Math.abs(p) || N === Math.abs(p) || Math.abs(M - G) === Math.abs(p) || (alt && alt.art === art && (alt.G === G || alt.p === p)));
  const f = rund(1 + p / 100, 4), f2 = rund(1 + r / 100, 4), ges = Math.round(f * f2 * 100), pct = art === "kette" && nr > 4 && Math.random() < .5, q = Math.abs(p), wort = x => `${x > 0 ? "up" : "down"} ${Math.abs(x)}%`, z = x => (x > 0 ? "+ " : "− ") + Math.abs(x) + " %", rueck = art === "zurueck";
  const l = art === "kette" ? (pct ? Math.abs(ges - 100) : N) : rueck ? G : N; fig = { art, G, p, l, f, erst: gefuehrt };
  const bild = stand => { const v = $("u1"), da = stand === "alles";
    if (art === "kette") { const o = { links: ["", z(p), z(r)], max: Math.max(G, M, N) * 1.02 }; return da ? ketteBewegt(v, { ...o, werte: [G, M, N], text: [`at the start: ${geld(G)}`, `then: ${geld(M)}`, `at the end: ${geld(N)}`], ab: 1, linie0: true }) : kette(v, { ...o, werte: [G, null, null], text: [`at the start: ${geld(G)}`, "", pct ? "at the end: ?%" : "at the end: ?"] }); }
    const o = { p: 100 + p, alt: rueck ? (da ? geld(G) : stand === "eins" ? "" : "?") : geld(G), neu: rueck ? geld(N) : da ? geld(N) : stand === "eins" ? "" : "?", stueck: ["", z(p)], ...(da || stand === "zwei" ? { hin: `× ${zahl(f)}`, rueck: rueck ? `: ${zahl(f)}` : "" } : stand === "eins" ? { hin: "× ?" } : {}) };
    da ? bewegt(v, o, rueck ? "rueck" : "vor") : preis(v, o); };
  const text = art === "kette" ? `A ${ding} costs ${geld(G)}. First the price goes ${wort(p)}, then ${wort(r)}.` : rueck ? `The price of a ${ding} went ${wort(p)}. Now ${er} costs ${geld(N)}.` : `A ${ding} costs ${geld(G)}. Then the price goes ${wort(p)}.`;
  const frage = art === "kette" ? (pct ? `By what percent is ${er} ${ges > 100 ? "more expensive" : "cheaper"} at the end than at the start?` : `What does ${er} cost at the end?`) : rueck ? `What did ${er} cost before?` : `What does ${er} cost now?`;
  $("ueb-gegeben").textContent = text; $("ueb-neu").classList.remove("haupt");
  const fz = faktorHilfe(p), kurz = `${100 + p}% of the old price, so times ${zahl(f)}.`;
  const loesung = art === "kette" ? (pct ? `${zahl(f)} × ${zahl(f2)} = ${zahl(ges / 100)}. That is ${ges}% of the first price. The difference from 100% is ${l}%.` : `${geld(G)} × ${zahl(f)} = ${geld(M)}. Then ${geld(M)} × ${zahl(f2)} = ${geld(N)}.`) : rueck ? `${geld(N)} ÷ ${zahl(f)} = ${geld(G)}. Check: ${geld(G)} × ${zahl(f)} = ${geld(N)}.` : `${geld(G)} × ${zahl(f)} = ${geld(N)}.`;
  const hilfen = art === "kette" ? [`Each of the two changes has a multiplier: ${zahl(f)} and ${zahl(f2)}.`, pct ? "Multiply the two multipliers. Then you see what percent of the first price is left at the end." : "Multiply the price by the first multiplier. Then multiply the result by the second one.", loesung]
    : gefuehrt ? [rueck ? `${geld(N)} is the new price: ${GN} = P × ${zahl(f)}. To go back, divide by ${zahl(f)}.` : `${GN} = P × m. So multiply the old price by ${zahl(f)}.`, loesung] : [fz[1], rueck ? `So m = ${zahl(f)}, and ${GN} = P × ${zahl(f)}. To go back, divide.` : `So m = ${zahl(f)}. ${GN} = P × m: multiply the old price by ${zahl(f)}.`, loesung];
  let fehler = irrwege({ G, N, p, rueck });
  if (art === "kette") { const gleich = p === -r; fehler = (pct ? [[Math.abs(p + r), "You can’t add or subtract the percents here. The second percent is based on a different price than the first."], [ges, `${ges}% is what you have at the end. The question asks for the difference from 100%.`], [ges / 100, `${zahl(ges / 100)} is the multiplier for both changes. What percent difference is that?`], [Math.abs(N - G), "That is the difference in euros. The question asks for a percent."]]
      : [[G * (1 + (p + r) / 100), gleich ? "That is the first price again. But the second percent is based on the price after the first change." : "You took both percents of the first price. But the second one is based on the price after the first change."], [M, "That is the price after the first change. There is one more."], [G * f2, "You only did the second change."]]).filter(([w], i, a) => Math.abs(w - l) > .0051 && !a.slice(0, i).some(([v]) => Math.abs(v - w) < 1e-6)).map(([wert, text]) => ({ wert, text, tol: .011 })); }
  const lang = () => aufgabe($("a-ueben"), { frage: (gefuehrt ? "Step 2 of 2: " : "") + frage, einheit: pct ? "%" : "€", offen: true, wert: l, tol: .004, hilfen, fehler, ok: (gefuehrt || art === "kette" ? "" : kurz + " ") + loesung,
    sonst: n => pct ? "Multiply the two multipliers." : art === "kette" ? "Do one change after the other." : rueck ? `Check it: start from ${geld(rund(n))} and calculate forward. Do you get ${geld(N)}?` : p > 0 && n < G ? "The price goes up. It has to be higher than before." : p < 0 && n > G ? "The price goes down. It has to be lower than before." : "What percent of the old price is it now? That gives you the multiplier.",
    dann: (versuche, stufe) => {
      bild("alles");
      UEBEN.erledigt(art, { gefuehrt });
    } });
  if (!gefuehrt) { bild("ziel"); return lang(); }
  bild("eins");
  aufgabe($("a-ueben"), { offen: true, auch: l, tolAuch: .006, frage: "Step 1 of 2: " + faktorFrage, einheit: "", wert: f, tol: .001, ok: "", hilfen: fz, fehler: faktorFehler(p).filter(x => Math.abs(x.wert - l) > .01), sonst: "What percent of the old price is it now? Divide by 100.",
    dann: () => { const schon = nahe(liesEn($("a-ueben").querySelector("input").value), l, .006); fig.erst = false; bild("zwei"); $("ueb-gegeben").innerHTML = `${text} <strong class="gut">Correct, the multiplier is ${zahl(f)}.</strong>`; lang(); if (schon) return vorab($("a-ueben"), l); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.erst ? fig.f : fig.l;
const RA = (a, m = {}) => ({ p: 80, alt: a, neu: "€120", stueck: ["", "− 20%"], ...m });
preis($("e1"), RA("€144 ✗ wrong")); preis($("e2"), RA("?"));
erwisch([["The old price is 100%. 20% of it came off.", "This line is right. That is what the problem says."], ["So €120 is 80% of the old price.", "This line is right: 100% − 20% = 80%."], ["What came off is 20% of €120, so €24.", null], ["The old price was €120 + €24 = €144.", "Wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "What came off is 20% of the old price, not of €120. I work backward: €120 ÷ 0.8.", 4: "" }, tipp: "Percent of what? Check in each line which price is the whole.", ok: "The 20% was taken off the old price, not off €120. Check: €144 × 0.8 = €115.20, not €120." });
$("zeilen").children[2].addEventListener("click", () => { if (!$("e1").dataset.probe) { $("e1").dataset.probe = 1; bewegt($("e1"), { p: 80, alt: "€144", neu: "€115.20", nachT: "Check", stueck: ["", "− 20%"], hin: "× 0.8" }); } });
aufgabe($("a-erwisch"), { frage: "What did the radio really cost before?", einheit: "€", wert: 150, tol: .004, dann: () => bewegt($("e2"), RA("€150", { hin: "× 0.8", rueck: "÷ 0.8" }), "rueck"), ok: "€120 is 80% of the old price. €120 ÷ 0.8 = €150. Check: €150 × 0.8 = €120.",
  fehler: [{ wert: 144, text: "That is his answer. But the 20% is based on the old price, not on €120." }, ...irrwege({ G: 150, N: 120, p: -20, rueck: true }).filter(f => f.wert !== 144)], sonst: "To get from the old price to the new one, you multiply by 0.8. How do you get back?", hilfen: ["€120 is 100% − 20% = 80% of the old price.", "To get from the old price to the new one, you multiply by 0.8. To go back, divide by 0.8.", "120 ÷ 0.8 = 150."] });
const FR = (l, m = {}) => ({ werte: [160, 200, 160], text: ["at the start: €160", "now: €200", "again: €160"], links: ["", "+ 25%", l], linie0: true, ...m });
kette($("z1"), FR("− ?%"));
aufgabe($("a-zurueck"), { frage: "By what percent does he have to lower the price now?", einheit: "%", wert: 20, tol: .004, dann: () => ketteBewegt($("z1"), FR("− 20%", { ab: 2, rechts: ["", "", "− €40"] })), ok: "€40 has to come off. The whole is now €200: 1% is €2, and 40 ÷ 2 = 20. So 25% up and 20% down. Check: €200 × 0.8 = €160.",
  fehler: [{ wert: 25, text: "Check: 25% of €200 is €50. Then the telescope would cost only €150." }, { wert: 40, text: "€40 has to come off. What percent of €200 is that?" }, { wert: 80, text: "80% should be left. The question asks by what percent he has to lower it." }, { wert: .8, text: "0.8 is the multiplier. By what percent does it get cheaper then?" }],
  sonst: "How many euros have to come off? And percent of what?", hilfen: ["From €200 to €160 is €40 less.", "The whole is now €200. 1% of that is €2.", "40 ÷ 2 = 20."] });
{ const s = $("szene-ende").appendChild(el("svg")), z = laden(s, { sag: "The tag now says €48. A customer carries the globe away. Professor Thumb crawls on the floor and looks under the table." });
  z.q(".zahl text").textContent = "€48"; z.hoch(105); profHaltung(z.p, ["steht", { arm: [166, 172, 1.2], arm2: [120, 150], bein1: [24, -48], bein2: [-4, -16] }]); z.p.style.transform = ort(300, 345, -82); z.kunde.style.opacity = 1; z.kunde.style.transform = "translate(560px,372px) scale(-1,1)"; z.globus.style.transform = "translate(530px,192px) scale(.55)"; s.append(z.globus);
  $("blase-ende").textContent = "“Those €2 have to be around here somewhere.”"; $("blase-ende").hidden = false; }
const fest = wo => { wo.querySelectorAll?.('input[aria-label$="\u0020in\u0020"]').forEach(e => e.setAttribute("aria-label", "Your answer")); const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/(\d|€|P|%) ([+−×÷=]) (?=[\dm€?])/g, "$1\u00a0$2\u00a0").replace(/([\d?]) (?=€|%)/g, "$1\u00a0").replace(/-mal/g, "\u2011mal").replace(/\b([mWP]) = (?=[\d(€])/g, "$1\u00a0=\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
nachAntwort("a-warum", { satz: "“€2 cheaper than at the start. After just one round.”" });
nachHilfe("a-name", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“I’m missing €6. I already looked under the couch.”" });
starten();
