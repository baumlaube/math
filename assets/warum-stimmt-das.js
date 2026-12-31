"use strict";
/* Freiwillige Seite „Warum stimmt das immer?“: drei Beweise in Bildern. Keine Lektion.
   Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, weich und misch in bewegung.js.
   Orange und Blau unterscheiden sich auch bei Rot-Grün-Schwäche. Jeder zweite Winkel aus Plättchen ist zusätzlich ein Ring. */
const OR = "var(--klein)", BL = "var(--gross)", LI = "var(--z)", TX = "var(--text)", LE = "var(--leise)", PA = "var(--papier)", GUT = "var(--gut)", ROT = "var(--falsch)";
const male = (svg, h, teile, b = 360) => { svg.setAttribute("viewBox", `0 0 ${b} ${h}`); svg.replaceChildren(...teile.flat(9).filter(Boolean)); };
const kreis = (p, r, a = {}) => el("circle", { cx: p[0], cy: p[1], r, ...a });
const kasten = (x, y, b, h, a = {}) => el("rect", { x, y, width: b, height: h, rx: 8, fill: "none", stroke: LE, "stroke-width": 2, ...a });
const text = (x, y, t, kl = "", anker = "middle", op = 1) => { const e = schrift([x, y], t, kl, anker); if (op < 1) e.setAttribute("opacity", op); return e; };
const strecke = (a, b, f = TX, w = 3, mehr = {}) => linie(a, b, { stroke: f, "stroke-width": w, ...mehr });

/* Ein Bild in mehreren Ständen. teile: { ms, bild(t), satz, knopf }. Jeder Stand bleibt, bis man weitertippt, der Knopf nennt die nächste Handlung.
   Wer während der Bewegung tippt, sieht zuerst ihren fertigen Stand. */
function staende(id, teile) {
  const s = $(id), box = document.createElement("div"), leisteK = document.createElement("p"); let i = 0, lauf = 0, laeuft = false, war = false;
  box.className = "antwort stand"; box.setAttribute("role", "status"); box.innerHTML = '<p class="satz"></p>'; leisteK.className = "knoepfe schrittknopf";
  leisteK.innerHTML = `<button type="button" class="haupt"></button><button type="button" hidden>${symbol("arrow-clockwise")} Noch mal von vorn</button>`;
  s.querySelector(".rahmen").after(box, leisteK); const [weiterK, nochmal] = leisteK.children, satz = box.firstChild;
  function stand(n) {
    i = n; const { ms = 0, bild, satz: worte, knopf } = teile[i], mein = ++lauf, ende = i === teile.length - 1;
    satz.innerHTML = worte; weiterK.hidden = ende; nochmal.hidden = !ende; if (knopf) weiterK.textContent = knopf;
    const schluss = () => { laeuft = false; bild(ms); if (ende && !war) { war = true; box.classList.add("ok"); geloest(satz, box); }
      if (ende && document.activeElement === document.body) box.querySelector(".pfeil")?.focus({ preventScroll: true }); if (ende) inSicht(box); };
    if (ruhig || !ms) return schluss();
    laeuft = true; let start = null; bild(0);
    requestAnimationFrame(function f(t) { if (mein !== lauf) return; start ??= t; if (t - start >= ms) return schluss(); bild(t - start); requestAnimationFrame(f); });
  }
  weiterK.onclick = () => { if (laeuft) { lauf++; laeuft = false; return teile[i].bild(teile[i].ms); } if (i + 2 === teile.length) weiterK.blur(); stand(i + 1); if (!weiterK.hidden) inSicht(leisteK); };
  nochmal.onclick = () => { stand(0); weiterK.focus({ preventScroll: true }); };
  beimZeigen[id] = einmal(() => stand(0));
}
/* Sprechblase mit Zeilen, die Spitze zeigt auf [zx, zy] */
const blaseBild = (x, y, b, zeilen, [zx, zy]) => { const h = zeilen.length * 21 + 16, m = zx > x + b ? x + b : Math.min(Math.max(zx, x + 24), x + b - 24), r = zx > x + b;
  return [el("rect", { x, y, width: b, height: h, rx: 12, fill: PA, stroke: TX, "stroke-width": 2.5 }), el("path", { d: r ? `M${m - 2} ${y + h * .4}L${zx} ${zy}L${m - 2} ${y + h * .4 + 16}` : `M${m - 9} ${y + h - 2}L${zx} ${zy}L${m + 9} ${y + h - 2}`, fill: PA, stroke: TX, "stroke-width": 2.5, "stroke-linejoin": "round" }), zeilen.map((z, i) => text(x + b / 2, y + 19 + i * 21, z, "kl"))]; };
const prof = (x, y, gr, h) => { const g = el("g", { transform: `translate(${x} ${y}) scale(${gr})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(h); return g; };
const stempel = (x, y) => [el("rect", { x: x - 48, y: y - 16, width: 96, height: 32, rx: 7, fill: "#b3261e", stroke: "#fff", "stroke-width": 2 }), (() => { const w = text(x, y, "✗ falsch"); w.style.cssText = "fill:#fff;stroke:none;font-weight:700"; return w; })()];

/* ================= 1 Ungerade Zahlen ================= */
/* Plättchen in Spalte x und Reihe y (ab 0, von unten links). ring: der wievielte Winkel, gerade Nummern sind Ringe */
const platte = (o, c, x, y, f, voll, a = {}) => kreis([o[0] + (x + .5) * c, o[1] - (y + .5) * c], c * (voll ? .4 : .34), { fill: voll ? f : PA, stroke: f, "stroke-width": voll ? 0 : c * .13, ...a });
const farbeVon = k => k % 2 ? OR : BL;
/* k-ter Winkel: rechte Spalte von unten nach oben, Ecke, obere Reihe. u: 0 = noch draußen, 1 = liegt */
function winkelBild(o, c, k, u = 1, f = farbeVon(k), voll = k % 2 === 1) {
  const n = k - 1, weg = (1 - u) * 1.6, a = u < 1 ? { opacity: Math.min(1, u * 1.6) } : {};
  return [...Array.from({ length: n }, (_, i) => platte(o, c, n + weg, i, f, voll, a)), platte(o, c, n + weg, n + weg, f, voll, a), ...Array.from({ length: n }, (_, i) => platte(o, c, i, n + weg, f, voll, a))];
}
{ const O = [70, 268], c = 41, MAX = 6, svg = $("b-u1"), dazu = $("u1-dazu"), weg = $("u1-weg"); let k = 1, lauf = 0, fertigDa = false;
  const bild = (n, u = 1) => male(svg, 280, Array.from({ length: n }, (_, i) => { const da = i + 1 < n ? 1 : u; return [winkelBild(O, c, i + 1, da), text(O[0] - 12, O[1] - (i + .5) * c, (i ? "+ " : "") + (2 * i + 1), i % 2 ? "t-gross" : "t-klein", "end", da)]; }));
  const zeig = neu => { const mein = ++lauf; svg.setAttribute("aria-label", `${k * k} Plättchen liegen als Quadrat mit ${k} in jeder Reihe.`);
    $("u1-rechnung").innerHTML = k === 1 ? `1<br><span class="kl">Am Anfang liegt 1 Plättchen.</span>` : `${Array.from({ length: k }, (_, i) => 2 * i + 1).join(" + ")} = ${k * k}<br><span class="kl">${k * k} = ${k} · ${k}, ein Quadrat</span>`;
    dazu.hidden = k === MAX; dazu.textContent = `${2 * k + 1} dazulegen`; weg.hidden = k === 1;
    if (!neu || ruhig) return bild(k); let start = null; bild(k, 0);
    requestAnimationFrame(function f(t) { if (mein !== lauf) return; start ??= t; const u = weich(t - start, 0, 800); bild(k, u); if (u < 1) requestAnimationFrame(f); }); };
  dazu.onclick = () => { k++; zeig(true); if (k === MAX) weg.focus({ preventScroll: true });
    if (k >= 4 && !fertigDa) { fertigDa = true; const f = $("u1-fertig"); f.className = "antwort ok"; f.innerHTML = "<p>1, 4, 9 und 16 sind Quadratzahlen: eine Zahl mal sich selbst. Bisher klappt es jedes Mal. Ist das Zufall?</p>"; geloest(f, f); inSicht(f); } };
  weg.onclick = () => { k--; zeig(false); if (k === 1) dazu.focus({ preventScroll: true }); };
  zeig(false); }

{ const svg = $("b-u2"), bild = ende => { svg.setAttribute("aria-label", `Professor Daumen sagt: 3, 5, 7 sind alles Primzahlen. Also sind alle ungeraden Zahlen ab 3 Primzahlen.${ende ? " Das ist falsch, denn 9 ist 3 mal 3." : ""}`);
    male(svg, 200, [blaseBild(8, 10, 232, ["3, 5, 7: alles Primzahlen!", "Also sind alle ungeraden", "Zahlen ab 3 Primzahlen."], [276, 66]), prof(306, 192, 1, ["steht", { gesicht: ende ? "verlegen" : "stolz" }]),
      ende && [stempel(62, 116), text(8, 160, "✓ 9 = 3 · 3", "t-gut gross", "start"), text(8, 184, "9 ist keine Primzahl.", "", "start")]]); };
  bild(false);
  auswahl($("a-u2"), { frage: "Bei 3, 5 und 7 stimmt seine Regel. Welche Zahl zeigt, dass er sich irrt?", antworten: [
    ["11", false, "11 passt zu seiner Regel: 11 ist eine Primzahl. Such eine ungerade Zahl, die in der Dreierreihe steht."],
    ["9", true, "Seine Regel stimmte dreimal und ist trotzdem falsch. Beispiele reichen also nicht, auch nicht bei den Plättchen. Wir brauchen einen Grund, der bei jeder Zahl gilt."],
    ["13", false, "13 passt zu seiner Regel: 13 ist eine Primzahl. Such eine ungerade Zahl, die in der Dreierreihe steht."]], dann: () => bild(true) }); }

{ const svg = $("b-u3"), O = [62, 262], c = 35, n = 4, H = 292;
  svg.setAttribute("aria-label", "Ein Quadrat aus Plättchen. Rechts, oben und in der Ecke kommen Plättchen dazu, bis wieder ein Quadrat daliegt.");
  const X = i => O[0] + i * c, Y = i => O[1] - i * c, quad = (m, f = LE) => Array.from({ length: m * m }, (_, i) => platte(O, c, i % m, Math.floor(i / m), f, true, { opacity: .75 }));
  const rechts = (m, u, f, voll) => Array.from({ length: m }, (_, i) => platte(O, c, m + (1 - u) * 1.5, i, f, voll, { opacity: u })), oben = (m, u, f, voll) => Array.from({ length: m }, (_, i) => platte(O, c, i, m + (1 - u) * 1.5, f, voll, { opacity: u })), ecke = (m, u, f, voll) => platte(O, c, m + (1 - u), m + (1 - u), f, voll, { opacity: u });
  const masse = [text(X(n / 2), O[1] + 18, "n"), text(X(0) - 18, Y(n / 2), "n")], S = (r, o, e) => [quad(n), rechts(n, r, OR, true), oben(n, o, BL, false), ecke(n, e, LI, true), masse,
    text(X(n + 1) + 12, Y(n / 2), "n", "t-klein gross", "start", r), text(X(n / 2), Y(n + 1) - 14, "n", "t-gross gross", "middle", o), text(X(n + 1) + 12, Y(n + .5), "1", "t-z gross", "start", e)];
  const naechster = u => [quad(n + 1), text(X((n + 1) / 2), O[1] + 18, "n + 1"), text(X(0) - 8, Y((n + 1) / 2), "n + 1", "kl", "end"),
    Array.from({ length: n + 1 }, (_, i) => platte(O, c, n + 1 + (1 - u) * 1.5, i, i === n ? LI : OR, true, { opacity: u })), Array.from({ length: n + 1 }, (_, i) => platte(O, c, i, n + 1 + (1 - u) * 1.5, i === n ? LI : BL, i === n, { opacity: u })), platte(O, c, n + 1 + 1 - u, n + 1 + 1 - u, LE, true, { opacity: u }),
    text(X(n + 2) + 6, Y(n + .5), "+ 1", "t-z", "start", u), text(X(n + .5), Y(n + 2) - 11, "+ 1", "t-z", "middle", u)];
  const alle = t => Array.from({ length: 6 }, (_, i) => { const u = weich(t, i * 450, 600); return u > 0 && [winkelBild(O, c, i + 1, i ? u : 1), text(O[0] - 10, Y(i + .5), 2 * i + 1, i % 2 ? "t-gross" : "t-klein", "end", i ? u : 1)]; });
  staende("ungerade-3", [
    { bild: () => male(svg, H, S(0, 0, 0)), satz: "Hier liegt ein Quadrat: n Reihen mit je n Plättchen. n steht für irgendeine Zahl. Im Bild ist n = 4.", knopf: "Rechts eine Spalte anlegen" },
    { ms: 900, bild: t => male(svg, H, S(weich(t, 0, 800), 0, 0)), satz: "Rechts passen n Plättchen hin, eins neben jede Reihe.", knopf: "Oben eine Reihe anlegen" },
    { ms: 900, bild: t => male(svg, H, S(1, weich(t, 0, 800), 0)), satz: "Oben passen auch n Plättchen hin. In der Ecke ist noch ein Loch.", knopf: "Die Ecke füllen" },
    { ms: 900, bild: t => male(svg, H, S(1, 1, weich(t, 0, 800))), satz: "In die Ecke passt genau 1. Der ganze Winkel hat n + n + 1 Plättchen, und es liegt wieder ein Quadrat.", knopf: "Den nächsten Winkel anlegen" },
    { ms: 1000, bild: t => male(svg, H, naechster(weich(t, 0, 900))), satz: "Der nächste Winkel braucht rechts 1 mehr und oben 1 mehr. Das sind immer genau 2 mehr als beim Winkel davor.", knopf: "Von Anfang an legen" },
    { ms: 3000, bild: t => male(svg, H, alle(t)), satz: "Der erste Winkel um das eine Plättchen hat 3, jeder weitere 2 mehr: 3, 5, 7, 9 … Das sind genau die ungeraden Zahlen. Darum ergibt sich jedes Mal ein Quadrat." }]); }

{ const svg = $("b-u4"), O = [122, 172], c = 28, n = 4; svg.setAttribute("aria-label", "Ein Quadrat mit n mal n Plättchen. Darum liegt ein Winkel: rechts n, oben n, in der Ecke 1.");
  male(svg, 200, [Array.from({ length: n * n }, (_, i) => platte(O, c, i % n, Math.floor(i / n), LE, true, { opacity: .75 })), Array.from({ length: n }, (_, i) => [platte(O, c, n, i, OR, true), platte(O, c, i, n, BL, false)]), platte(O, c, n, n, LI, true),
    text(O[0] + 2 * c, O[1] + 15, "n"), text(O[0] - 14, O[1] - 2 * c, "n"), text(O[0] + 5 * c + 12, O[1] - 2 * c, "n", "t-klein", "start"), text(O[0] + 2 * c, O[1] - 5 * c - 12, "n", "t-gross"), text(O[0] + 5 * c + 12, O[1] - 4.5 * c, "1", "t-z", "start")]);
  $("u4-heft").innerHTML = heftSchritte([
    ["Am Anfang liegt 1 Plättchen. Das ist schon ein Quadrat.", "1 = 1 · 1"],
    ["Um ein Quadrat aus n · n Plättchen kommt ein Winkel: rechts n, oben n, in der Ecke 1. Dann liegt wieder ein Quadrat da.", "n² + (n + n + 1) = (n + 1)²"],
    ["Der erste Winkel hat 3 Plättchen, denn 1 + 1 + 1 = 3. Jeder weitere hat 2 mehr: rechts 1 und oben 1. So wachsen auch die ungeraden Zahlen.", "3, 5, 7, 9, …"],
    ["Also liegt nach jeder ungeraden Zahl wieder ein Quadrat da. Jede Zahl bringt eine Reihe mehr. Nach n Zahlen sind es n Reihen.", "1 + 3 + 5 + … = n²<br><small>(links stehen n Zahlen)</small>"]]); }

{ const svg = $("b-u5"), O = [60, 230], c = 20; svg.setAttribute("aria-label", "Zehn Winkel ergeben ein Quadrat mit 100 Plättchen. Professor Daumen staunt.");
  const bild = t => male(svg, 274, [Array.from({ length: 10 }, (_, i) => { const u = i ? weich(t, i * 260, 420) : 1; return u > 0 && winkelBild(O, c, i + 1, u); }), t >= 2900 && [text(O[0] + 5 * c, O[1] + 26, "1 + 3 + 5 + … + 19 = 100", ""), text(O[0] - 8, O[1] - 5 * c, "10", "", "end"), text(O[0] + 5 * c, O[1] - 10 * c - 10, "10")], prof(312, 238, .85, "steht")]);
  beimZeigen["ungerade-5"] = einmal(() => { if (ruhig) return bild(9999); let s = null; bild(0); requestAnimationFrame(function f(t) { s ??= t; bild(t - s); if (t - s < 3000) requestAnimationFrame(f); }); }); }

/* ================= 2 Primzahlen ================= */
const kleinsterTeiler = n => { for (let t = 2; t * t <= n; t++) if (n % t === 0) return t; return n; };
const karte = (x, y, b, t, f = BL, mehr = {}) => [kasten(x, y, b, 40, { stroke: f, fill: PA, "stroke-width": 3, ...mehr }), text(x + b / 2, y + 21, t, "gross")];
{ const svg = $("b-p1"), liste = [2, 3, 5, 7], RUNDEN = [[8, 9, 10, 11, 12, 13], [12, 13, 14, 15, 16, 17], [14, 15, 16, 17, 18, 19]], wahl = $("p1-wahl"), aus = $("p1-text"); let r = 0;
  const bild = () => { svg.setAttribute("aria-label", "Liste der Primzahlen: " + liste.join(", "));
    male(svg, 74, [liste.map((p, i) => karte(8 + i * 45, 18, 39, p, i > 3 ? LI : BL)), text(8 + liste.length * 45 + 8, 42, "…", "gross", "start")]); };
  const runde = () => { $("p1-auftrag").textContent = `Welche Primzahl kommt als nächste nach der ${liste.at(-1)}? Tipp sie an.`;
    wahl.replaceChildren(...RUNDEN[r].map(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.onclick = () => tipp(n, b); return b; })); };
  function tipp(n, b) { const ziel = [11, 13, 17][r], t = kleinsterTeiler(n);
    if (n !== ziel) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${t < n ? `${n} = ${t} · ${n / t}. Also ist ${n} keine Primzahl. Such eine Zahl, die du nicht so zerlegen kannst.` : `${n} ist eine Primzahl. Davor kommt aber noch eine kleinere. Such weiter vorn.`}</p>`; if (t < n) { b.classList.add("nein"); b.textContent = `✗ ${n}`; b.setAttribute("aria-label", n + ", keine Primzahl"); } return inSicht(aus); }
    liste.push(n); bild(); r++;
    if (r < 3) { runde(); wahl.firstChild.focus({ preventScroll: true }); aus.className = "antwort ok"; aus.innerHTML = `<p>${n} ist eine Primzahl. Die Liste wird länger.</p>`; return inSicht(aus); }
    wahl.hidden = true; $("p1-auftrag").hidden = true; aus.className = "antwort ok"; aus.innerHTML = "<p>17 ist eine Primzahl. Bisher hast du immer noch eine gefunden. Geht das ewig so weiter, oder ist irgendwann Schluss?</p>"; geloest(aus, aus); inSicht(aus); }
  bild(); runde(); }

{ const svg = $("b-p2"); svg.setAttribute("aria-label", "Die Zahlen 113 bis 127. 113 und 127 sind Primzahlen, alle dazwischen lassen sich zerlegen.");
  const bild = (bis, t, p) => male(svg, 312, [Array.from({ length: 15 }, (_, i) => { const n = 113 + i, x = 6 + i % 5 * 70, y = 6 + Math.floor(i / 5) * 58, prim = n === 113 || n === 127, da = n <= bis[0] ? 1 : n <= bis[1] ? weich(t, (n - bis[0] - 1) * 220, 250) : 0;
    return [kasten(x, y, 66, 52, { stroke: da && prim ? LI : "var(--linie)", "stroke-width": da && prim ? 4 : 2 }), text(x + 33, y + 17, n, da && prim ? "t-z" : ""), da > 0 && text(x + 33, y + 38, prim ? "Primzahl" : `${kleinsterTeiler(n)} · ${n / kleinsterTeiler(n)}`, prim ? "mini t-z" : "kl", "middle", da)]; }),
    p && [prof(312, 306, .76, ["steht", { gesicht: p[1] }]), p[0] && blaseBild(66, 200, 186, p[0], [284, 228])], p && p[2] && stempel(110, 268)]);
  staende("primzahlen-2", [
    { bild: () => bild([113, 113], 0, [["Wie geht es weiter?"], "freundlich"]), satz: "113 ist eine Primzahl. Professor Daumen prüft jetzt jede Zahl danach.", knopf: "Die nächsten sieben prüfen" },
    { ms: 1800, bild: t => bild([113, 120], t, t >= 1800 ? [["Hm. Wieder keine."], "freundlich"] : [null, "freundlich"]), satz: "114 bis 120 lassen sich alle zerlegen. Keine davon ist eine Primzahl.", knopf: "Die nächsten sechs prüfen" },
    { ms: 1600, bild: t => bild([120, 126], t, t >= 1600 ? [["Schluss! Da kommt", "keine Primzahl mehr."], "stolz"] : [null, "freundlich"]), satz: "13 Zahlen hintereinander, keine einzige Primzahl. Der Professor hört auf.", knopf: "Nur noch eine Zahl prüfen" },
    { ms: 500, bild: t => bild([126, 127], t, [["Schluss! Da kommt", "keine Primzahl mehr."], "erschrocken", t >= 500]), satz: "127 ist wieder eine Primzahl. Er hat genau eine Zahl zu früh aufgehört. Solange du keine findest, weißt du nicht, ob noch eine kommt. Wir brauchen einen Grund." }]); }

{ const svg = $("b-p3"), H = 200, c = 20.5, y0 = 160; svg.setAttribute("aria-label", "31 Plättchen, in gleich große Gruppen gelegt. Immer bleibt genau eines übrig.");
  /* Plättchen i in Gruppen zu d: jede Gruppe eine Spalte */
  const ort = (i, d) => { const g = 30 / d, ab = Math.min(330 / (g + 1), 44); return i === 30 ? [14 + g * ab, y0 - 10] : [14 + Math.floor(i / d) * ab, y0 - 10 - i % d * c]; }, block = i => [40 + Math.floor(i / 5) * c * 1.2, y0 - 10 - i % 5 * c * 1.2];
  const stein = (p, eins, op = 1) => kreis(p, 8.2, { fill: eins ? LI : BL, stroke: eins ? TX : "none", "stroke-width": 2, opacity: op });
  const liste = (hell = 0) => [2, 3, 5].map((p, i) => [kasten(10 + i * 44, 4, 38, 30, { stroke: hell === p ? LI : LE, "stroke-width": hell === p ? 4 : 2 }), text(29 + i * 44, 20, p)]);
  const legen = (von, d) => t => { const u = weich(t, 0, 1100), g = 30 / d, ab = Math.min(330 / (g + 1), 44);
    male(svg, H, [liste(d), text(352, 20, `31 = ${g} · ${d} + 1`, "", "end", u), u === 1 && Array.from({ length: g }, (_, k) => kasten(14 + k * ab - 10, y0 - 10 - (d - 1) * c - 10, 20, (d - 1) * c + 20, { rx: 10, "stroke-width": 1.5 })),
      Array.from({ length: 31 }, (_, i) => stein(misch(von(i), ort(i, d), u), i === 30)), u === 1 && text(Math.min(14 + g * ab, 330), y0 + 20, "Rest 1", "t-z")]); };
  const eins = [40 + 6 * c * 1.2 + 14, y0 - 10], vorher = i => i === 30 ? eins : block(i);
  const viele = neu => male(svg, H, [["2", "3", "5", "7", "…"].map((p, i) => [karte(8 + i * 56, 52, 48, p), text(32 + i * 56, 112, "Rest 1", "t-z kl")]), text(144, 26, "alle mal, plus 1", ""), neu && [karte(296, 52, 48, "?", LI, { "stroke-dasharray": "7 5" }), text(352, 135, "teilt die neue Zahl", "t-z kl", "end"), text(180, 165, "Eine Primzahl fehlt in der Liste.", "t-z")]]);
  staende("primzahlen-3", [
    { bild: () => male(svg, H, [liste(), text(352, 20, "2 · 3 · 5 = 30", "", "end"), Array.from({ length: 30 }, (_, i) => stein(block(i)))]), satz: "Jemand sagt: „Es gibt nur die Primzahlen 2, 3 und 5.“ Wir nehmen alle drei mal. Das sind 30 Plättchen.", knopf: "1 dazulegen" },
    { ms: 700, bild: t => male(svg, H, [liste(), text(352, 20, "30 + 1 = 31", "", "end"), Array.from({ length: 30 }, (_, i) => stein(block(i))), stein([eins[0], eins[1] - 60 * (1 - weich(t, 0, 600))], true, weich(t, 0, 300))]), satz: "Jetzt sind es 31. Lässt sich 31 durch 2, durch 3 oder durch 5 teilen? Leg gleich große Gruppen.", knopf: "Immer 2 zusammenlegen" },
    { ms: 1200, bild: legen(vorher, 2), satz: "30 geht durch 2 auf. Das eine Plättchen bleibt übrig: Rest 1.", knopf: "Immer 3 zusammenlegen" },
    { ms: 1200, bild: legen(i => ort(i, 2), 3), satz: "30 geht auch durch 3 auf. Wieder bleibt das eine übrig: Rest 1.", knopf: "Immer 5 zusammenlegen" },
    { ms: 1200, bild: legen(i => ort(i, 3), 5), satz: "Bei 5 ist es genauso: Rest 1. Keine Zahl aus der Liste teilt die 31.", knopf: "Und bei einer längeren Liste?" },
    { bild: () => viele(false), satz: "Das geht mit jeder Liste, die ein Ende hat. „Alle mal“ lässt sich durch jede Zahl der Liste teilen. Die 1 dazu bleibt jedes Mal übrig.", knopf: "Was folgt daraus?" },
    { bild: () => viele(true), satz: "Jede Zahl ab 2 ist selbst eine Primzahl oder lässt sich in Primzahlen zerlegen. Eine Primzahl teilt also auch die neue Zahl. Diese Primzahl steht nicht in der Liste, denn bei jeder Zahl der Liste bleibt Rest 1." }]); }

{ const svg = $("b-p4"), Z = [["2 + 1", 3], ["2 · 3 + 1", 7], ["2 · 3 · 5 + 1", 31], ["2 · 3 · 5 · 7 + 1", 211], ["2 · 3 · 5 · 7 · 11 + 1", "2311"]]; svg.setAttribute("aria-label", "Fünfmal ergibt alle mal plus 1 eine Primzahl. Mit der 13 ergibt es 30031, und das ist 59 mal 509.");
  const bild = (n, t, letzte, fehlt) => male(svg, 262, [Z.slice(0, n).map(([r, e], i) => { const u = weich(t, i * 300, 300); return u > 0 && [text(8, 18 + i * 30, `${r} = ${e}`, "", "start", u), text(352, 18 + i * 30, "Primzahl", "t-gross kl", "end", u)]; }),
    letzte && [strecke([8, 162], [352, 162], "var(--linie)", 2), text(8, 182, "2 · 3 · 5 · 7 · 11 · 13 + 1 = 30 031", "", "start"), !fehlt && [text(8, 212, "✗ keine Primzahl", "t-falsch", "start"), text(8, 242, "30 031 = 59 · 509", "gross", "start")]],
    fehlt && [text(8, 214, "30 031 = 59 · 509", "", "start"), text(8, 244, "59 und 509 fehlen in der Liste.", "t-z", "start")]]);
  staende("primzahlen-4", [
    { ms: 600, bild: t => bild(2, t), satz: "Bei 2, 3 und 5 war die neue Zahl 31. Das ist selbst eine Primzahl. Ist das immer so? Fangen wir klein an.", knopf: "Listen länger machen" },
    { ms: 1600, bild: t => bild(5, t), satz: "Fünfmal kommt eine Primzahl heraus. Das sieht nach einer Regel aus.", knopf: "Noch die 13 dazunehmen" },
    { bild: () => bild(5, 9999, true), satz: "30 031 ist keine Primzahl, denn 59 · 509 = 30 031. „Es kommt immer eine Primzahl heraus“ ist also falsch.", knopf: "Ist der Beweis jetzt kaputt?" },
    { bild: () => bild(5, 9999, true, true), satz: "Nein. Der Beweis sagt nur: In der Liste fehlt eine Primzahl. Hier fehlen 59 und 509. Manchmal fehlt die neue Zahl selbst, manchmal eine Primzahl, die in ihr steckt." }]); }

{ const svg = $("b-p5"); svg.setAttribute("aria-label", "Eine Liste 2, 3, 5 bis p. Daneben eine Karte mit Fragezeichen: Diese Primzahl fehlt.");
  male(svg, 104, [["2", "3", "5", "…", "p"].map((p, i) => karte(12 + i * 52, 14, 46, p)), karte(294, 14, 46, "?", LI, { "stroke-dasharray": "7 5" }), text(140, 80, "Liste mit einem Ende"), text(317, 80, "fehlt", "t-z")]);
  $("p5-heft").innerHTML = heftSchritte([
    ["Angenommen, es gibt eine größte Primzahl p. Dann stehen in dieser Liste alle Primzahlen.", "2, 3, 5, …, p"],
    ["Nimm alle Zahlen der Liste mal und zähl 1 dazu. Das Ergebnis heißt N.", "N = 2 · 3 · 5 · … · p + 1"],
    ["Teile N durch eine Zahl der Liste. Es bleibt immer Rest 1.", "Keine Zahl der Liste teilt N."],
    ["N ist größer als 1. Also ist N selbst eine Primzahl oder lässt sich in Primzahlen zerlegen. Eine Primzahl teilt also N.", "Diese Primzahl fehlt in der Liste."],
    ["In der Liste sollten aber alle stehen. Beides zusammen geht nicht. Also war die Annahme falsch.", "Es gibt keine größte Primzahl."]]); }

/* ================= 3 Thales ================= */
const TM = [180, 184], TR = 142, TA = [TM[0] - TR, TM[1]], TB = [TM[0] + TR, TM[1]];
const auf = (w, r = TR, m = TM) => [m[0] + r * Math.cos(w * Math.PI / 180), m[1] - r * Math.sin(w * Math.PI / 180)];
const richtung = (p, q) => Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI;
/* Winkel bei p zwischen den Strahlen nach a und b, mit Beschriftung im Abstand weit */
function winkelMal(p, a, b, f, r, t, weit = r + 16, op = 1) {
  let v = richtung(p, a), d = ((richtung(p, b) - v) % 360 + 540) % 360 - 180; const [x, y] = [auf(v, r, p), auf(v + d, r, p)];
  return [el("path", { d: `M${p[0]} ${p[1]}L${x}A${r} ${r} 0 0 ${d > 0 ? 0 : 1} ${y}Z`, fill: f, "fill-opacity": .25 * op, stroke: f, "stroke-width": 2.5, opacity: op }), t && text(...auf(v + d / 2, weit, p), t, f === OR ? "t-klein" : f === BL ? "t-gross" : f === LI ? "t-z" : "", "middle", op)];
}
const rechtMal = (p, a, b, f = LI) => { const e = q => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l * 20, (q[1] - p[1]) / l * 20]; }, u = e(a), v = e(b); return el("path", { d: `M${p[0] + u[0]} ${p[1] + u[1]}l${v[0]} ${v[1]}L${p[0] + v[0]} ${p[1] + v[1]}`, fill: "none", stroke: f, "stroke-width": 3 }); };
const bogen = () => el("path", { d: `M${TA}A${TR} ${TR} 0 0 1 ${TB}`, fill: "none", stroke: LE, "stroke-width": 2.5 });
const punktAB = () => [kreis(TA, 4, { fill: TX }), kreis(TB, 4, { fill: TX }), text(TA[0] - 8, TA[1] + 20, "A"), text(TB[0] + 8, TB[1] + 20, "B")], punktM = () => [kreis(TM, 4, { fill: TX }), text(TM[0], TM[1] + 20, "M")];

{ const svg = $("b-t1"), hinten = el("g"), griff = el("g", { class: "griff", tabindex: 0, role: "slider", "aria-label": "Punkt C auf dem Halbkreis", "aria-valuemin": 16, "aria-valuemax": 164 }), aus = $("t1-text"), stellen_ = [50]; let w = 50, fertigDa = false;
  svg.setAttribute("viewBox", "0 0 360 216"); griff.append(kreis([0, 0], 26, { fill: "transparent" }), kreis([0, 0], 11, { class: "ring", fill: LI, stroke: PA, "stroke-width": 3 })); svg.replaceChildren(hinten, griff);
  const bild = () => { const C = auf(w), a = w / 2; griff.setAttribute("transform", `translate(${C})`); griff.setAttribute("aria-valuenow", w); griff.setAttribute("aria-valuetext", `Winkel bei C: 90 Grad, bei A: ${a} Grad, bei B: ${90 - a} Grad`);
    hinten.replaceChildren(...[bogen(), stellen_.map(v => kreis(auf(v), 5, { fill: LE })), el("polygon", { points: punkte([TA, TB, C]), fill: LI, opacity: .08 }), winkelMal(TA, TB, C, OR, 34, ""), winkelMal(TB, C, TA, BL, 34, ""), rechtMal(C, TA, TB), strecke(TA, TB), strecke(TA, C), strecke(TB, C), kreis(TA, 4, { fill: TX }), kreis(TB, 4, { fill: TX }), text(...auf(w, TR + 26), "C")].flat(9),
      text(TA[0], 204, `A: ${a}°`, "t-klein"), text(TB[0] - 4, 204, `B: ${90 - a}°`, "t-gross"), text(...auf(w, TR - 48), "90°", "t-z gross")); };
  const merken = () => { if (stellen_.every(v => Math.abs(v - w) >= 10)) stellen_.push(w); else if (stellen_.length < 4) return; bild(); if (fertigDa) return; const n = stellen_.length - 1;
    if (n < 3) { aus.className = "antwort"; aus.innerHTML = `<p>Auch hier sind es 90° bei C. Noch ${n === 1 ? "zwei andere Stellen" : "eine andere Stelle"}.</p>`; return; }
    fertigDa = true; aus.className = "antwort ok"; aus.innerHTML = "<p>Die Winkel bei A und B ändern sich. Bei C bleiben es 90°. Ist das Zufall?</p>"; geloest(aus, aus); inSicht(aus); };
  const setze = v => { w = Math.min(164, Math.max(16, Math.round(v / 2) * 2)); bild(); };
  griff.addEventListener("pointerdown", e => { e.preventDefault(); griff.setPointerCapture(e.pointerId); griff.focus({ preventScroll: true }); });
  griff.addEventListener("pointermove", e => { if (!griff.hasPointerCapture(e.pointerId)) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); const v = Math.atan2(TM[1] - p.y, p.x - TM[0]) * 180 / Math.PI; setze(v < -90 ? 164 : v < 0 ? 16 : v); });
  griff.addEventListener("pointerup", merken); griff.addEventListener("pointercancel", merken);
  griff.addEventListener("keydown", e => { const d = { ArrowLeft: 4, ArrowUp: 4, ArrowRight: -4, ArrowDown: -4 }[e.key]; if (!d) return; e.preventDefault(); setze(w + d); merken(); });
  /* Am Rand kehrt der Knopf nicht um, er bleibt dort stehen. */
  $("t1-links").onclick = () => { setze(w + 18); merken(); }; $("t1-rechts").onclick = () => { setze(w - 18); merken(); };
  bild(); }

{ const svg = $("b-t2"), H = 330, stufe = [[30, 60, 90, 120, 150]]; for (let i = 0; i < 2; i++) { const l = stufe[i], neu = []; for (let j = 0; j < l.length - 1; j++) neu.push((l[j] + l[j + 1]) / 2); stufe.push([...l, ...neu].sort((a, b) => a - b)); }
  svg.setAttribute("aria-label", "Ein Halbkreis über AB mit immer mehr Messpunkten. Zwischen zwei Punkten ist immer noch Platz.");
  const bild = (k, t, p) => male(svg, H, [bogen(), strecke(TA, TB), punktAB(), stufe[k].map((w, i) => { const alt = k && stufe[k - 1].includes(w), u = alt || !k ? 1 : weich(t, i * 60, 300), C = auf(w); return u > 0 && [k < 2 && [strecke(TA, C, LE, 1.2, { opacity: .5 * u }), strecke(TB, C, LE, 1.2, { opacity: .5 * u })], kreis(C, 5.5 * u, { fill: alt || !k ? LI : PA, stroke: LI, "stroke-width": 2.5 })]; }),
    prof(306, 324, .72, ["steht", { gesicht: p[1] }]), blaseBild(40, 226, 206, p[0], [280, 252])]);
  staende("thales-2", [
    { bild: () => bild(0, 0, [["5-mal gemessen,", "5-mal 90°. Fertig!"], "stolz"]), satz: "Professor Daumen misst den Winkel an 5 Stellen. Jedes Mal liest er 90° ab.", knopf: "Dazwischen messen" },
    { ms: 900, bild: t => bild(1, t, [["Gut, noch 4-mal.", "Jetzt aber fertig!"], "freundlich"]), satz: "Zwischen zwei Stellen passt immer noch eine. Also misst er dort auch.", knopf: "Wieder dazwischen messen" },
    { ms: 1200, bild: t => bild(2, t, [["Das hört ja", "nie auf!"], "erschrocken"]), satz: "Auf dem Halbkreis liegen unendlich viele Punkte. Alle messen kann niemand. Wir brauchen einen Grund, der für jeden Punkt gilt." }]); }

/* Die Figur zum Beweis. o: was zu sehen ist, Zahlen von 0 bis 1 sind Deckkraft */
function thalesBild(svg, h, w, o) {
  const C = auf(w), a = w / 2; male(svg, h, [bogen(), o.links && el("polygon", { points: punkte([TA, TM, C]), fill: OR, opacity: .16 * o.links }), o.rechts && el("polygon", { points: punkte([TB, TM, C]), fill: BL, opacity: .16 * o.rechts }),
    o.alpha && [winkelMal(TA, TM, C, OR, 36, "α", 52, o.alpha), winkelMal(C, TA, TM, OR, 36, "α", 52, o.alpha)], o.beta && [winkelMal(TB, C, TM, BL, 30, "β", 45, o.beta), winkelMal(C, TM, TB, BL, 30, "β", 45, o.beta)],
    strecke(TA, TB), strecke(TA, C), strecke(TB, C), o.mc && strecke(TM, misch(TM, C, o.mc), GUT, 5), o.radien && [strecke(TM, TA, GUT, 5, { opacity: o.radien }), strecke(TM, TB, GUT, 5, { opacity: o.radien }), text(TM[0] - 72, TM[1] + 17, "r", "t-gut", "middle", o.radien), text(TM[0] + 72, TM[1] + 17, "r", "t-gut", "middle", o.radien), text(...[(TM[0] + C[0]) / 2 + 12, (TM[1] + C[1]) / 2 + 6], "r", "t-gut", "middle", o.radien)],
    o.recht && rechtMal(C, TA, TB), punktAB(), punktM(), kreis(C, 5, { fill: LI }), text(...auf(w, TR + 17), "C"), o.zeile && text(180, h - 16, o.zeile, "gross")]); }
{ const svg = $("b-t3"), H = 246, W = 76, B = o => thalesBild(svg, H, W, o); svg.setAttribute("aria-label", "Das Dreieck ABC im Halbkreis. Die Strecke MC teilt es in zwei gleichschenklige Dreiecke.");
  const V = { mc: 1, radien: 1, links: 1, rechts: 1, alpha: 1, beta: 1 };
  staende("thales-3", [
    { bild: () => B({}), satz: "C ist irgendein Punkt auf dem Halbkreis, nur nicht A oder B. M ist die Mitte von AB.", knopf: "M mit C verbinden" },
    { ms: 1500, bild: t => B({ mc: weich(t, 0, 800), radien: weich(t, 900, 500) }), satz: "MA, MB und MC gehen alle von der Mitte bis zum Kreis. Sie sind Radien, also gleich lang.", knopf: "Das linke Dreieck ansehen" },
    { ms: 900, bild: t => B({ mc: 1, radien: 1, links: weich(t, 0, 400), alpha: weich(t, 300, 500) }), satz: "Im Dreieck AMC sind zwei Seiten gleich lang. Darum sind auch die Winkel bei A und bei C gleich groß. Beide heißen α (Alpha).", knopf: "Das rechte Dreieck ansehen" },
    { ms: 900, bild: t => B({ mc: 1, radien: 1, links: 1, alpha: 1, rechts: weich(t, 0, 400), beta: weich(t, 300, 500) }), satz: "Im Dreieck MBC ist es genauso. Die Winkel bei B und bei C sind gleich groß. Beide heißen β (Beta).", knopf: "Alle Winkel addieren" },
    { bild: () => B({ ...V, zeile: "α + α + β + β = 180°" }), satz: "Im großen Dreieck ABC sind alle Winkel zusammen 180°. Darin steckt α zweimal und β zweimal.", knopf: "Durch 2 teilen" },
    { ms: 5200, bild: t => { const u = Math.min(Math.max((t - 1400) / 3700, 0), 1); thalesBild(svg, H, W + 34 * Math.sin(u * 2 * Math.PI), { ...V, zeile: "α + β = 90°" }); }, satz: "α und β sind zusammen 90°. Und α + β ist genau der ganze Winkel bei C. Wandert C, ändern sich α und β, aber ihre Summe nicht." }]); }
{ const svg = $("b-t4"); svg.setAttribute("aria-label", "Dreieck ABC im Halbkreis mit der Strecke MC. Bei A und links bei C steht Alpha, bei B und rechts bei C steht Beta."); thalesBild(svg, 220, 76, { mc: 1, radien: 1, links: 1, rechts: 1, alpha: 1, beta: 1 });
  $("t4-heft").innerHTML = heftSchritte([
    ["C liegt auf dem Halbkreis über AB, aber nicht auf A oder B. M ist die Mitte von AB. Verbinde M mit C.", `${L("MA")} = ${L("MB")} = ${L("MC")} = r`],
    ["Im Dreieck AMC sind MA und MC gleich lang. Es ist gleichschenklig. Also sind die Winkel bei A und C gleich groß.", "bei A: α, bei C links: α"],
    ["Im Dreieck MBC sind MB und MC gleich lang. Also sind auch die Winkel bei B und C gleich groß.", "bei B: β, bei C rechts: β"],
    ["Im Dreieck ABC sind alle Winkel zusammen 180°.", "α + α + β + β = 180°"],
    ["Teile durch 2. Bei C liegen α und β nebeneinander.", "α + β = 90°<br>Bei C ist ein rechter Winkel."]]); }
{ const svg = $("b-t5"); svg.setAttribute("aria-label", "Vier verschiedene Dreiecke in einem Halbkreis. Alle haben oben einen rechten Winkel.");
  male(svg, 220, [bogen(), [[34, OR], [68, BL], [108, LI], [146, TX]].map(([w, f]) => { const C = auf(w); return [strecke(TA, C, f, 2.5), strecke(TB, C, f, 2.5), rechtMal(C, TA, TB, f), kreis(C, 5, { fill: f })]; }), strecke(TA, TB), punktAB()]); }

/* ================= Auswahl ================= */
{ const o = [22, 66]; male($("k1"), 70, [1, 2, 3, 4].map(k => winkelBild(o, 15, k)), 104);
  male($("k2"), 70, [["2", "3", "5"].map((p, i) => [kasten(3 + i * 25, 20, 22, 30, { stroke: BL, rx: 5 }), text(14 + i * 25, 36, p)]), text(90, 36, "…", "gross")], 104);
  const m = [52, 62], r = 46, C = auf(65, r, m), A = [6, 62], B = [98, 62]; male($("k3"), 70, [el("path", { d: `M${A}A${r} ${r} 0 0 1 ${B}Z`, fill: "none", stroke: LE, "stroke-width": 2 }), strecke(A, C, LI, 3), strecke(B, C, LI, 3), strecke(A, B, TX, 3)], 104); }

starten();
