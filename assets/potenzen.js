"use strict";
/* Lektion Potenzen. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: Grundzahl orange, Hochzahl blau, Gesuchtes lila. Schreibweise in den Texten hier: 2^3 oder 2^{10}.
   Jedes Bild ist eine Funktion von t: t < 0 heißt „Aufgabe noch offen“, danach läuft die Bewegung bis zum Endbild. */
const GRUND = "var(--klein)", HOCH = "var(--gross)", LILA = "var(--z)", TXT = "var(--text)";
const HM = /\^(\{[^}]*\}|[\da-z?])/g, ohne = s => s.replace(/[{}]/g, "");
/* Kurze Ketten wie 5 · 5 · 5 und Zahlen mit Einheit brechen nicht um */
const fest = s => s.replace(/[^\s<>]+(?: · [^\s<>]+)+/g, k => k.split(" · ").length < 4 ? k.replaceAll(" ", "\u00a0") : k).replace(/(\d) (mm|cm)\b/g, "$1\u00a0$2");
const H = s => typeof s === "string" ? fest(s).replace(HM, (_, e) => `<sup>${ohne(e)}</sup>`) : s;
const leeren = (svg, h, oben = 14) => { svg.setAttribute("viewBox", `0 ${-oben} 720 ${h + oben}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const zeigt = (e, u) => (e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)), e);
const verteilt = (n, abst, mitte = 360) => i => mitte + (i - (n - 1) / 2) * abst;

/* Text mit Hochzahlen in der Zeichnung. farbig: Grundzahl orange, Hochzahl blau. ? ist immer lila. */
function term(p, src, { g = 44, anker = "middle", kl = "", farbig = true } = {}) {
  const e = schrift(p, "", kl, anker); e.style.fontSize = g + "px";
  const teil = (t, k, mehr = {}) => t.split(/(\?)/).forEach(s => { if (s) { e.append(el("tspan", { ...mehr, class: s === "?" ? "t-z" : k }, s)); mehr = {}; } });
  let zurueck = 0;
  src.split(/(\^\{[^}]*\}|\^[\da-z?])/).forEach((s, i, alle) => {
    if (!s) return;
    if (s[0] === "^") { teil(ohne(s.slice(1)), farbig ? "t-gross" : kl, { dy: -g * .38, style: `font-size:${g * .66}px` }); [...e.children].slice(-1)[0].style.fontSize = g * .66 + "px"; zurueck = g * .38; return; }
    const m = farbig && alle[i + 1] && s.match(/^(.*?)(\([^()]*\)|[\dab]+|\?)$/s), dy = zurueck ? { dy: zurueck } : {}; zurueck = 0;
    if (m) { if (m[1]) { teil(m[1], kl, dy); teil(m[2], "t-klein"); } else teil(m[2], "t-klein", dy); } else teil(s, kl, dy);
  });
  return e;
}
/* Kästchen mit einem Faktor */
function faktor(x, y, t, { b = 62, g = 40, op = 1, farbe = GRUND, kl = "t-klein" } = {}) {
  const k = el("g", { opacity: op }); k.append(el("rect", { x: x - b / 2, y: y - 31, width: b, height: 62, rx: 8, fill: farbe, "fill-opacity": .15, stroke: farbe, "stroke-width": 3.5 }), term([x, y + 2], t, { g, kl })); return k;
}
const punkt = (x, y, u = 1) => zeigt(el("circle", { cx: x, cy: y, r: 5, fill: TXT }), u);
/* Klammer über oder unter einer Gruppe */
const spange = (x1, x2, y, h = 12) => el("path", { d: `M${x1} ${y + h}V${y}H${x2}V${y + h}`, fill: "none", stroke: HOCH, "stroke-width": 4, "stroke-linecap": "round" });
/* Bild offen zeigen und beschreiben. Nach der Antwort läuft es ab. */
const offen = (id, sag, bild) => { $(id).setAttribute("aria-label", sag); bild(-1); };
const laeuft = (id, ms, bild, sag, links = null) => () => { if (sag) $(id).setAttribute("aria-label", sag); bewegung($(id), ms, bild, links); };

/* ---------- Aufgaben mit Hochzahlen im Text ---------- */
const rechne = (ziel, o) => { aufgabe(ziel, { ...o, frage: H(o.frage), ok: H(o.ok), sonst: typeof o.sonst === "function" ? z => H(o.sonst(z)) : H(o.sonst), hilfen: (o.hilfen || []).map(H), fehler: (o.fehler || []).map(f => ({ ...f, text: H(f.text) })) });
  if (o.zeichen) ziel.querySelector("input").setAttribute("inputmode", "text"); }; // Minus und Bruchstrich fehlen auf der Zahlentastatur vom Handy
/* weiter: Schritt 1 von 2, die Seite ist danach noch nicht fertig */
function waehle(ziel, { frage, antworten, dann, weiter = false, hilfe = "" }) {
  if (!weiter) auswahl(ziel, { frage: H(frage), antworten: antworten.map(([t, s, r]) => [t, s, H(r)]), dann });
  else {
    ziel.innerHTML = `<div class="aufgabe"><p>${H(frage)}</p><div class="auswahl"></div>${hilfe && '<p><button type="button" class="hilfe" data-symbol="lightbulb">Hilf mir</button></p>'}<div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"); if (h) h.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${H(hilfe)}</p>`; h.hidden = true; inSicht(aus); };
    antworten.forEach(([t, stimmt, r]) => { const b = document.createElement("button"); b.type = "button"; box.querySelector(".auswahl").append(b);
      b.onclick = () => { if (box.classList.contains("geloest")) return; aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${H(r)}</p>`; if (stimmt) { box.classList.add("geloest"); if (h) h.hidden = true; b.style.borderColor = "var(--gut)"; dann(); } inSicht(aus); }; });
  }
  ziel.querySelectorAll(".auswahl button").forEach((b, i) => { b.innerHTML = H(antworten[i][0]); });
}
const HOCHFRAGE = "Welche Hochzahl steht statt „?“";

/* ---------- Das Zimmer: Film und Schluss ---------- */
const BODEN = 420, WAND = "#e9e2f3", DIELE = "#c9a27a", HOLZ = "#9a6a3c";
/* 1 m sind 150 Pixel. kipp: Grad, der Tisch dreht um den Fuß links vorn. stapel: Höhe der Papierstapel in Pixeln */
function zimmer(add, { kipp = 0, stapel = 0, tasse = null, blatt = null }) {
  add(el("rect", { width: 720, height: 480, fill: WAND })); add(el("rect", { y: BODEN - 14, width: 720, height: 80, fill: DIELE })); add(linie([0, BODEN - 14], [720, BODEN - 14], { stroke: "#a37c55", "stroke-width": 4 }));
  add(el("rect", { x: 470, y: 60, width: 150, height: 120, fill: "#cdeafc", stroke: "#fff", "stroke-width": 9 })); add(linie([545, 60], [545, 180], { stroke: "#fff", "stroke-width": 6 }));
  const y = BODEN - stapel, k = add(el("g", { transform: `rotate(${kipp} 440 ${y})` }));
  if (stapel) for (const x of [440, 640]) { add(el("rect", { x: x - 18, y, width: 36, height: stapel, fill: "#fff", stroke: "#77706a", "stroke-width": 1.5 })); for (let i = 3; i < stapel; i += 3) add(linie([x - 17, y + i], [x + 17, y + i], { stroke: "#c9c3b8", "stroke-width": 1 })); }
  for (const x of [440, 640]) k.append(el("rect", { x: x - 7, y: y - 104, width: 14, height: x === 640 ? 102 : 104, fill: HOLZ }));
  k.append(el("rect", { x: 415, y: y - 113, width: 250, height: 12, rx: 3, fill: "#b9834d" }));
  if (tasse) { const g = el("g", { transform: `translate(${tasse.x} ${tasse.y}) rotate(${tasse.w || 0})` }); g.append(el("path", { d: "M12 -20q14 0 12 9q-2 7 -13 6", fill: "none", stroke: "#b3261e", "stroke-width": 4 }), el("path", { d: "M-13 -26H13L10 0H-10Z", fill: "#d6402b" })); (tasse.frei ? { append: add } : k).append(g); }
  if (blatt) add(blatt);
}
function figur(svg, wie = "steht") { const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(wie); svg.append(g); return g; }
const stelle = (g, x, y, w = 0, blick = -1) => g.setAttribute("transform", `translate(${x} ${y}) rotate(${w}) scale(${1.62 * blick} 1.62)`);

/* ---------- Der Fuß vom Tisch, ganz nah: 2,4 Pixel je mm, solange die Dicke gesucht ist 3,4, dann ragen die 102,4 mm oben aus dem Bild ----------
   k: so oft ist gefaltet (null = unbekannt, dann steht dort ein Fragezeichen) */
/* 10-mal gefaltetes Papier im echten Maßstab: Es ist höher als das Bild, darum ist kein Ende zu sehen. frage: eine oder zwei Zeilen, links daneben */
function offenesPapier(add, x, y, frage) {
  add(el("rect", { x: x - 72, y: -10, width: 144, height: y + 10, fill: "#fff" })); add(el("path", { d: `M${x - 72} -10V${y}H${x + 72}V-10`, stroke: "#55504a", "stroke-width": 3, fill: "none" }));
  for (let i = 9; i < y; i += 9) add(linie([x - 69, y - i], [x + 69, y - i], { stroke: "#cfc9bd", "stroke-width": 2 }));
  frage.forEach((s, i) => { add(schrift([x - 220, 62 + i * 44], s, "t-z")).style.fontSize = "38px"; });
}
function fuss(svg, k = null, text = "", frage = ["Wie dick?"]) {
  const add = leeren(svg, 372, 0), y = 312, m = k === null ? 3.4 : 2.4;
  add(el("rect", { y, width: 720, height: 60, fill: DIELE })); add(linie([0, y], [720, y], { stroke: "#a37c55", "stroke-width": 3 }));
  add(el("rect", { x: 50, y: 0, width: 120, height: y - 2 * m, fill: HOLZ })); const h = add(schrift([110, 206], "Tischbein")); h.style.cssText = "fill:#fff;stroke:none"; h.setAttribute("transform", "rotate(-90 110 206)");
  add(schrift([194, 218], "Hier fehlen", "", "start")); add(schrift([194, 256], "2 mm", "", "start")); add(el("path", { d: `M220 276L182 ${y - 5}m4 -17l-4 17l17 -5`, fill: "none", stroke: TXT, "stroke-width": 4, "stroke-linecap": "round" }));
  const u = add(schrift([540, y + 32], `${k === null ? 10 : Math.floor(k)}‑mal gefaltet`)); u.style.cssText = "fill:#24221f;stroke:#fff";
  if (k === null) return offenesPapier(add, 540, y, frage);
  const d = .1 * 2 ** k * m; add(el("rect", { x: 468, y: y - d, width: 144, height: d, fill: "#fff", stroke: "#55504a", "stroke-width": Math.min(3, d) }));
  for (let i = 5; i < d - 3; i += 5) add(linie([471, y - i], [609, y - i], { stroke: "#cfc9bd", "stroke-width": 1.5 }));
  if (text) add(schrift([540, y - d - 26], text, "t-klein"));
}
const FUSS = "Ein Tischbein ganz nah. Bis zum Boden fehlen 2 Millimeter. Daneben liegt Papier, 10‑mal gefaltet. Es ragt oben aus dem Bild. Wie dick ist es?";

/* ---------- 1 Das Papier ----------
   Der Film ist gerechnet: assets/filme/potenzen-1, Quelle entwurf/3d/szenen/potenzen */
$("p1").setAttribute("aria-label", FUSS); fuss($("p1"));
beimZeigen["papier-1"] = einmal(filmBuehne($("papier-1"), szeneFilm("potenzen-1", "Professor Daumen hält ein Blatt Papier. Sein Tisch wackelt, unter einem Bein fehlen 2 Millimeter. Er fragt sich, wie dick das Papier ist, wenn er es 10-mal faltet. Er denkt: Jedes Falten macht es gleich viel dicker, nach 10-mal sind es genau 2 Millimeter. Er faltet. Von der Seite sieht man: Das Papier wird jedes Mal doppelt so dick. Bald ist es höher als 2 Millimeter, aber er faltet weiter. Nach 7-mal geht es nicht mehr. Er schiebt es unter das Bein, Lücke und Stapel sind gleich stark vergrößert gezeichnet. Der Tisch steht schief, und die Tasse rutscht ihm auf die Schuhe. Gefragt ist, wie dick das Papier nach 10-mal falten wäre.")));
let tipp = "";
{ const ziel = $("a-tipp"); ziel.innerHTML = '<div class="aufgabe"><p>Was schätzt du: Wie dick wäre das Papier, wenn man es 10‑mal in der Mitte falten könnte?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>'; const aus = ziel.querySelector(".antwort");
  ["genau 2 mm", "ungefähr 1 cm", "ungefähr 10 cm", "ungefähr 1 m"].forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t[0].toUpperCase() + t.slice(1);
    b.onclick = () => { const neu = !tipp; tipp = t; ziel.querySelectorAll(".auswahl button").forEach(x => { x.style.borderColor = x === b ? "var(--akzent)" : ""; });
      aus.className = "antwort hinweis" + (neu ? "" : " mit-pfeil"); const p = aus.querySelector("p") || aus.appendChild(document.createElement("p")); p.innerHTML = `Du schätzt: <strong>${t}</strong>. Ob das stimmt, rechnest du am Ende selbst aus.`; if (neu) geloest(ziel, aus); inSicht(aus); };
    ziel.querySelector(".auswahl").append(b); }); }

/* Ein Stapel wird in der Mitte gefaltet: Die rechte Hälfte klappt nach oben auf die linke. k = schon gefaltet, u = so weit ist das nächste Mal */
let gefaltet = 0;
function falten(k, u = 0, ergebnis = "?") {
  const add = leeren($("p2"), 330), x = 40, y = 290, d = 17, n = 2 ** k, w = 330 / n, h = n * d;
  const lagen = (g, x0, b) => { for (let i = 0; i < n; i++) g.append(el("rect", { x: x0, y: y - (i + 1) * d, width: b, height: d, fill: "#fff", stroke: "#55504a", "stroke-width": 2.5 })); };
  add(linie([20, y + 2], [400, y + 2], { stroke: "var(--leise)", "stroke-width": 4 }));
  const g = add(el("g")); if (!u) lagen(g, x, w); else { lagen(g, x, w / 2); const r = add(el("g", { transform: `rotate(${-180 * u} ${x + w / 2} ${y - h})` })); lagen(r, x + w / 2, w / 2); }
  for (let i = 0; i < 4; i++) { const da = i <= k, t = `${i}‑mal: `; const e = add(schrift([440, 60 + i * 66], t, i === 3 ? "t-z" : "", "start")); e.append(el("tspan", { class: i === 3 && !da ? "t-z" : "t-klein" }, i === 3 && !da ? "? Lagen" : da ? `${2 ** i} ${i ? "Lagen" : "Lage"}` : "…")); if (!da && i < 3) e.setAttribute("opacity", .5); if (da && i === 3) e.setAttribute("class", ""); }
}
offen("p2", "Ein Blatt Papier von der Seite. Rechts eine Liste: 0‑mal gefaltet 1 Lage, 3‑mal gefaltet Fragezeichen.", () => falten(0));
$("falten").onclick = () => { const k = gefaltet; if (k >= 2) return; gefaltet++; if (gefaltet === 2) $("falten").hidden = true;
  const t0 = performance.now(); $("falten").disabled = true;
  (function s(t) { const u = ruhig ? 1 : weich(t - t0, 0, 900); if (gefaltet > 2) return; falten(k, u); if (u < 1) requestAnimationFrame(s); else { falten(k + 1); $("falten").disabled = false; $("falten").textContent = "Noch einmal falten"; $("p2").setAttribute("aria-label", `Das Papier ist ${k + 1}‑mal gefaltet und hat ${2 ** (k + 1)} Lagen. Gesucht: Lagen nach 3‑mal falten.`); } })(t0); };
rechne($("a-lagen3"), { frage: "Stell dir vor, du faltest das Blatt insgesamt 3‑mal, immer in der Mitte. Wie viele Lagen sind es dann?", einheit: "Lagen", wert: 8, tol: .01,
  dann: () => { gefaltet = 3; $("falten").hidden = true; laeuft("p2", 5200, t => { const i = Math.min(2, Math.floor(Math.max(t - 300, 0) / 1600)), u = weich(t, 300 + i * 1600, 1000); t >= 5000 || (i === 2 && u === 1) ? falten(3) : u === 1 ? falten(i + 1) : falten(i, u); }, "Das Papier ist 3‑mal gefaltet und hat 8 Lagen.", 33)(); },
  ok: "Bei jedem Falten werden es doppelt so viele Lagen: 1, 2, 4, 8. Man rechnet also 2 · 2 · 2 = 8. So wächst auch die Dicke: jedes Mal das Doppelte.",
  fehler: [{ wert: 6, text: "Du hast 2 · 3 gerechnet oder jedes Mal 2 dazugezählt. Schau dir das Bild an: Jede Lage liegt nach dem Falten zweimal da." }, { wert: 4, text: "4 Lagen sind es nach 2‑mal falten. Jetzt wird noch einmal gefaltet." }, { wert: 3, text: "Schon nach 2‑mal falten sind es 4 Lagen. Beim dritten Mal werden es mehr." }, { wert: 16, text: "16 Lagen sind es erst nach 4‑mal falten." }],
  sonst: "Falte im Bild oder mit einem echten Blatt. Was passiert jedes Mal mit den Lagen?", hilfen: ["Nach 1‑mal falten sind es 2 Lagen, nach 2‑mal sind es 4.", "Beim Falten liegt jede Lage danach zweimal da. Es werden also doppelt so viele.", "4 · 2 = 8."] });

/* ---------- 2 Kurz schreiben ---------- */
function kurz(t, namen = 1e6) {
  const add = leeren($("k1"), 340), y = 116;
  for (let i = 0; i < 3; i++) { const x = 130 + i * 84; add(term([x, y], "2", { g: 58, kl: "t-klein" })); if (i) add(punkt(x - 42, y + 2)); zeigt(add(schrift([x, y + 54], i + 1, "t-gross")), (namen - 1300 - i * 400) / 200); } add(term([366, y], "=", { g: 58 })); const a = add(term([412, y], "2", { g: 84, anker: "start", kl: "t-klein" })), b = add(term([462, y - 36], "3", { g: 54, anker: "start", kl: "t-gross" }));
  const h = add(schrift([510, 58], "Hochzahl", "t-gross", "start")), g = add(schrift([436, y + 66], "Grundzahl", "t-klein"));
  nameFliegt(g, namen, 400, [170, 36]); nameFliegt(h, namen, 2600, [170, 36]);
  add(linie([30, 214], [690, 214], { stroke: "var(--linie)", "stroke-width": 3 }));
  const X = i => 90 + i * 88; for (let i = 0; i < 4; i++) { add(term([X(i), 266], "7", { g: 54, kl: "t-klein" })); if (i) add(punkt(X(i) - 44, 268)); if (t >= 0) zeigt(add(schrift([X(i), 316], i + 1, "t-gross")), (t - 300 - i * 350) / 200); }
  add(term([424, 266], "=", { g: 54 })); add(t > 1800 ? term([500, 266], "7^4", { g: 64 }) : term([500, 266], "?", { g: 64 }));
}
offen("k1", "2 mal 2 mal 2 gleich 2 hoch 3. Die 2 heißt Grundzahl, die 3 heißt Hochzahl. Darunter: 7 mal 7 mal 7 mal 7 gleich Fragezeichen.", kurz);
beimZeigen["kurz-1"] = einmal(() => { if (!$("a-kurz").querySelector(".geloest")) bewegung($("k1"), 3900, t => kurz(-1, t)); });
waehle($("a-kurz"), { frage: "Wie schreibt man 7 · 7 · 7 · 7 kurz?", dann: laeuft("k1", 2300, t => kurz(t), "7 mal 7 mal 7 mal 7 gleich 7 hoch 4"), antworten: [
  ["7 · 4", false, "7 · 4 heißt 7 + 7 + 7 + 7. Hier wird aber malgenommen."], ["4^7", false, "Hier ist die 4 die Grundzahl. Das wäre 4 · 4 · 4 · 4 · 4 · 4 · 4. Malgenommen wird aber die 7."],
  ["7^4", true, "Die 7 wird malgenommen, sie ist die Grundzahl. Sie steht 4‑mal da, also ist 4 die Hochzahl. Man liest „7 hoch 4“."], ["28", false, "28 ist 7 · 4, also 7 + 7 + 7 + 7. Hier wird aber malgenommen."]] });

/* Kette: Jeder neue Faktor rutscht aus dem vorigen heraus, darunter steht das Zwischenergebnis */
function kette(add, t, { y, t0 = 0, ms = 600, basis, n, abst = 100, mitte = 360, b = 62, werte = [], g = 40 }) {
  const X = verteilt(n, abst, mitte);
  for (let i = 0; i < n; i++) { const ab = t0 + i * ms, u = i ? weich(t, ab, ms * .6) : 1; if (t < ab && i) break; if (t < t0) break; add(faktor(X(i) - (1 - u) * abst, y, basis, { b, g })); if (i) add(punkt(X(i) - abst / 2, y, (u - .7) * 4)); if (werte[i]) zeigt(add(schrift([X(i), y + 58], werte[i], i === n - 1 ? "t-gross" : "")), (t - ab - ms * .6) / 150); }
}
function fuenf(t) {
  const add = leeren($("k2"), 330);
  if (t < 0) return void add(term([360, 170], "5^3 = ?", { g: 110 }));
  add(term([360, 50], t > 2100 ? "5^3 = 125" : "5^3 = ?", { g: 64 })); kette(add, t, { y: 140, t0: 200, basis: "5", n: 3, abst: 130, werte: ["5", "25", "125"] });
  if (t > 2700) zeigt(add(term([360, 282], "5 · 3 = 5 + 5 + 5 = 15", { g: 40, kl: "" })), (t - 2700) / 300);
}
offen("k2", "5 hoch 3 gleich Fragezeichen", fuenf);
rechne($("a-wert"), { frage: "Wie viel ist 5^3?", einheit: "", wert: 125, tol: .01, dann: laeuft("k2", 3200, fuenf, "5 hoch 3 ist 5 mal 5 mal 5 gleich 125. Dagegen ist 5 mal 3 gleich 15."),
  ok: "5^3 = 5 · 5 · 5. Zuerst 5 · 5 = 25, dann 25 · 5 = 125. 5 · 3 ist etwas anderes: Das ist 5 + 5 + 5 = 15.",
  fehler: [{ wert: 15, text: "Du hast 5 · 3 gerechnet. Die Hochzahl sagt aber, wie oft die 5 dasteht, mit Malzeichen dazwischen." }, { wert: 243, text: "Du hast 3^5 gerechnet. Die große Zahl wird malgenommen, hier also die 5." }, { wert: 25, text: "25 ist 5 · 5, also 5^2. Bei 5^3 steht noch eine 5 mehr da." }, { wert: 8, text: "Du hast 5 + 3 gerechnet. Die Hochzahl sagt, wie oft die 5 dasteht, mit Malzeichen dazwischen." }, { wert: 625, text: "625 ist 5^4. Da ist eine 5 zu viel." }],
  sonst: "Schreib die Potenz aus: Wie oft steht die 5 da?", hilfen: ["Die Hochzahl ist 3. Die 5 steht also 3‑mal da: 5 · 5 · 5.", "5 · 5 = 25.", "25 · 5 = 125."] });

function vergleich(t) {
  const add = leeren($("k3"), 330, t < 0 ? 14 : 64); // oben Platz für den Wiederholknopf
  if (t < 0) { add(term([190, 160], "2^5", { g: 120 })); add(term([540, 160], "5^2", { g: 120 })); const o = add(schrift([360, 165], "oder")); add(term([360, 270], "Was ist mehr?", { g: 40, kl: "t-z" })); return o; }
  add(term([70, 80], "2^5", { g: 60 })); kette(add, t, { y: 70, t0: 300, ms: 450, basis: "2", n: 5, abst: 94, mitte: 360, werte: ["2", "4", "8", "16", "32"] });
  add(term([70, 240], "5^2", { g: 60 })); kette(add, t, { y: 230, t0: 2900, ms: 450, basis: "5", n: 2, abst: 94, mitte: 219, werte: ["5", "25"] });
  if (t > 2600) add(term([640, 72], "= 32", { g: 46 })); if (t > 3900) add(term([640, 232], "= 25", { g: 46 }));
}
offen("k3", "2 hoch 5 oder 5 hoch 2: Was ist mehr?", vergleich);
waehle($("a-vergleich"), { frage: "Was ist mehr?", dann: laeuft("k3", 4300, vergleich, "2 hoch 5 ist 32, 5 hoch 2 ist 25"), antworten: [
  ["2^5", true, "2^5 = 2 · 2 · 2 · 2 · 2 = 32 und 5^2 = 5 · 5 = 25. Grundzahl und Hochzahl darfst du also nicht einfach vertauschen."], ["5^2", false, "5^2 = 5 · 5 = 25. Schreib jetzt 2^5 aus: Wie oft steht die 2 da?"],
  ["Beides ist gleich viel", false, "Bei 2 · 5 und 5 · 2 kommt dasselbe heraus. Hier geht es aber um Hochzahlen. Schreib beide aus."]] });

/* ---------- 3 Minus ---------- */
function minusKlammer(t) {
  const add = leeren($("m1"), 300); add(term([360, 66], t > 3200 ? "(−2)^4 = 16" : "(−2)^4 = ?", { g: 76 }));
  if (t < 0) { const X = verteilt(4, 166); for (let i = 0; i < 4; i++) { add(faktor(X(i), 190, "(−2)", { b: 112 })); if (i) add(punkt(X(i) - 83, 190)); } } else kette(add, t, { y: 190, t0: 200, ms: 750, basis: "(−2)", n: 4, abst: 166, b: 112, werte: ["−2", "4", "−8", "16"] });
}
offen("m1", "Minus 2 in Klammern hoch 4 gleich Fragezeichen. Ausgeschrieben: minus 2 mal minus 2 mal minus 2 mal minus 2.", minusKlammer);
rechne($("a-minus1"), { frage: "Wie viel ist (−2)^4?", einheit: "", zeichen: true, wert: 16, tol: .01, dann: laeuft("m1", 3600, minusKlammer, "Zwischenergebnisse: minus 2, 4, minus 8, 16"),
  ok: "Schritt für Schritt: −2, dann 4, dann −8, dann 16. Das Vorzeichen wechselt jedes Mal. Steht eine Minuszahl in der Klammer, dann gilt: gerade Hochzahl (2, 4, 6 …) Plus, ungerade Hochzahl (1, 3, 5 …) Minus.",
  fehler: [{ wert: -16, text: "Die Zahl 16 stimmt. Prüf das Vorzeichen: Je zwei Minus ergeben zusammen Plus. Hier sind es vier." }, { wert: -8, text: "Entweder hast du −2 · 4 gerechnet, oder es fehlt noch ein (−2). Es steht 4‑mal da." }, { wert: 8, text: "Es steht 4‑mal (−2) da, mit Malzeichen dazwischen. Rechne Schritt für Schritt." }],
  sonst: "Rechne Schritt für Schritt: Zuerst (−2) · (−2), dann das Ergebnis wieder mal (−2).", hilfen: ["(−2) · (−2) = 4. Minus mal minus ergibt plus.", "4 · (−2) = −8.", "−8 · (−2) = 16."] });

function minusOhne(t) {
  const add = leeren($("m2"), 300);
  if (t < 0) { add(term([360, 80], "(−2)^4 = 16", { g: 60 })); return void add(term([360, 210], "−2^4 = ?", { g: 100 })); }
  add(term([360, 66], t > 3300 ? "−2^4 = −16" : "−2^4 = ?", { g: 76 })); kette(add, t, { y: 190, t0: 200, ms: 550, basis: "2", n: 4, abst: 104, mitte: 390, werte: ["2", "4", "8", "16"] });
  if (t > 2500) { const u = weich(t, 2500, 600), x = 60 + 100 * u; add(term([x, 190], "−", { g: 64 })); if (u === 1) { add(term([190, 190], "(", { g: 76 })); add(term([590, 190], ")", { g: 76 })); } }
}
offen("m2", "Zum Vergleich: minus 2 in Klammern hoch 4 gleich 16. Gefragt: minus, 2 hoch 4, ohne Klammer, gleich Fragezeichen.", minusOhne);
rechne($("a-minus2"), { frage: "Wie viel ist −2^4?", einheit: "", zeichen: true, wert: -16, tol: .01, dann: laeuft("m2", 3700, minusOhne, "Minus, Klammer auf, 2 mal 2 mal 2 mal 2, Klammer zu, gleich minus 16"),
  ok: "Direkt vor der Hochzahl steht nur die 2. Also erst 2^4 = 16, dann das Minus davor: −16. Mit Klammer ist es 16, ohne Klammer −16.",
  fehler: [{ wert: 16, text: "16 ist (−2)^4, mit Klammer. Was steht hier direkt vor der Hochzahl: −2 oder nur 2?" }, { wert: -8, text: "Du hast −2 · 4 gerechnet. 2^4 heißt aber 2 · 2 · 2 · 2." }, { wert: 8, text: "2^4 heißt 2 · 2 · 2 · 2. Und das Minus davor gehört auch noch dazu." }],
  sonst: "Rechne zuerst 2^4 aus. Das Minus kommt danach.", hilfen: ["Direkt vor der Hochzahl steht nur die 2. Das Minus gehört nicht dazu.", "2^4 = 2 · 2 · 2 · 2 = 16.", "Jetzt das Minus davor: −16."] });

/* ---------- 4 Regeln ---------- */
const zaehler = (add, x, y, i, t, ab, ms = 260) => zeigt(add(schrift([x, y], i + 1, "t-gross")), (t - ab - i * ms) / 150);
function malnehmen(t) {
  const add = leeren($("r1"), 300), u = t < 0 ? 0 : weich(t, 300, 900), X = i => verteilt(6, 96)(i) + (i < 2 ? -22 : 22) * (1 - u), y = 190;
  add(term([360, 44], t > 3300 ? "3^2 · 3^4 = 3^6" : "3^2 · 3^4 = 3^?", { g: 58 }));
  for (const [a, b, s] of [[0, 1, "3^2"], [2, 5, "3^4"]]) { add(zeigt(spange(X(a) - 28, X(b) + 28, 142), 1 - u)); zeigt(add(term([(X(a) + X(b)) / 2, 114], s, { g: 38 })), 1 - u); }
  for (let i = 0; i < 6; i++) { add(faktor(X(i), y, "3")); if (i) add(punkt((X(i) + X(i - 1)) / 2, y)); if (t >= 0) zaehler(add, X(i), 254, i, t, 1300); }
}
offen("r1", "3 hoch 2 mal 3 hoch 4 gleich 3 hoch Fragezeichen. Ausgeschrieben: zwei Dreien, dann vier Dreien.", malnehmen);
const HF = (wert, text) => ({ wert, text });
rechne($("a-mal"), { frage: "3^2 · 3^4 = 3^{?}<br>" + HOCHFRAGE, einheit: "", wert: 6, tol: .01, dann: laeuft("r1", 3700, malnehmen, "Sechs Dreien in einer Reihe: 3 hoch 6"),
  ok: "2 Dreien und noch 4 Dreien sind zusammen 6 Dreien. Bei gleicher Grundzahl zählst du beim Malnehmen die Hochzahlen zusammen: <span class=\"regel\">a<sup>m</sup> · a<sup>n</sup> = a<sup>m + n</sup></span>",
  fehler: [HF(8, "Du hast 2 · 4 gerechnet. Zähl nach: Wie viele Dreien stehen im Bild da?"), HF(729, "729 ist der Wert, das stimmt. Gefragt ist aber nur die Hochzahl."), HF(2, "2 ist nur die erste Hochzahl. Zähl alle Dreien.")],
  sonst: "Zähl im Bild, wie oft die 3 dasteht.", hilfen: ["3^2 heißt 3 · 3. Das sind 2 Dreien.", "3^4 heißt 3 · 3 · 3 · 3. Das sind noch 4 Dreien.", "2 + 4 = 6. Zusammen sind es 6 Dreien, also 3^6."] });

function teilen(t) {
  const add = leeren($("r2"), 330), X = verteilt(6, 100), Y = 130, Z = 236;
  add(term([360, 44], t > 3200 ? "5^6 : 5^2 = 5^4" : "5^6 : 5^2 = 5^?", { g: 58 })); add(linie([X(0) - 40, 183], [X(5) + 40, 183], { stroke: TXT, "stroke-width": 5 }));
  for (let i = 0; i < 6; i++) for (const y of i < 2 ? [Y, Z] : [Y]) { const u = i === 0 ? 1 : t < 0 || i > 1 ? 0 : weich(t, 500, 700); add(faktor(X(i), y, "5", { op: 1 - .65 * u })); if (u) add(linie([X(i) - 30 , y + 30], [X(i) - 30 + 60 * u, y + 30 - 60 * u], { stroke: LILA, "stroke-width": 6 })); if (i) add(punkt(X(i) - 50, y)); }
  add(schrift([X(0), 294], "5 : 5 = 1", "t-z")); if (t > 1100) zeigt(add(schrift([X(1) + 66, 294], "und noch einmal 1", "t-z", "start")), (t - 1100) / 200);
  if (t >= 0) for (let i = 2; i < 6; i++) zeigt(add(schrift([X(i), 224], i - 1, "t-gross")), (t - 1900 - (i - 2) * 260) / 150);
}
offen("r2", "5 hoch 6 geteilt durch 5 hoch 2 gleich 5 hoch Fragezeichen. Als Bruch: oben sechs Fünfen, unten zwei Fünfen. Ein Paar ist schon durchgestrichen, 5 geteilt durch 5 ergibt 1.", teilen);
rechne($("a-geteilt"), { frage: "5^6 : 5^2 = 5^{?}<br>" + HOCHFRAGE, einheit: "", wert: 4, tol: .01, dann: laeuft("r2", 3500, teilen, "Zwei Fünfen sind gekürzt. Oben bleiben vier Fünfen: 5 hoch 4"),
  ok: "Von 6 Fünfen kürzen sich 2 weg. 4 bleiben übrig. Bei gleicher Grundzahl ziehst du beim Teilen die Hochzahlen ab: <span class=\"regel\">a<sup>m</sup> : a<sup>n</sup> = a<sup>m − n</sup></span>",
  fehler: [HF(3, "Du hast 6 : 2 gerechnet. Kürze im Bild: Wie viele Fünfen bleiben oben übrig?"), HF(8, "Du hast die Hochzahlen zusammengezählt. Das passt beim Malnehmen. Hier wird geteilt."), HF(625, "625 ist der Wert, das stimmt. Gefragt ist aber nur die Hochzahl.")],
  sonst: "Kürze jede 5 unten mit einer 5 oben. Wie viele bleiben oben?", hilfen: ["Ein Paar ist schon durchgestrichen. Unten steht noch eine 5. Streich auch sie mit einer 5 oben durch.", "Unten stehen 2 Fünfen. Also fallen oben auch 2 weg.", "6 − 2 = 4. Es bleibt 5^4."] });

function hochhoch(t) {
  const add = leeren($("r3"), 300), y = 176, C = [190, 530];
  add(term([360, 44], t > 3300 ? "(4^3)^2 = 4^6" : "(4^3)^2 = 4^?", { g: 58 })); add(punkt(360, y));
  C.forEach((c, j) => { const u = t < 0 ? 0 : weich(t, 400 + j * 500, 800), k = el("g"); zeigt(k, 1 - 3 * u); k.append(el("rect", { x: c - 95, y: y - 44, width: 190, height: 88, rx: 10, fill: HOCH, "fill-opacity": .12, stroke: HOCH, "stroke-width": 4 }), term([c, y + 2], "4^3", { g: 58 })); add(k);
    if (u) for (let i = 0; i < 3; i++) { const x = c + (i - 1) * 96 * u; zeigt(add(faktor(x, y, "4")), u * 2); if (i && u === 1) add(punkt(x - 48, y)); zaehler(add, x, 244, j * 3 + i, t, 1700); } });
}
offen("r3", "4 hoch 3 in Klammern, hoch 2, gleich 4 hoch Fragezeichen. Darunter zwei gleiche Blöcke: 4 hoch 3 mal 4 hoch 3.", hochhoch);
rechne($("a-hoch"), { frage: "(4^3)^2 = 4^{?}<br>" + HOCHFRAGE, einheit: "", wert: 6, tol: .01, dann: laeuft("r3", 3700, hochhoch, "Jeder Block hat drei Vieren, zusammen sechs: 4 hoch 6"),
  ok: "Es sind 2 Blöcke mit je 3 Vieren, also 3 · 2 = 6 Vieren. Bei „hoch und noch einmal hoch“ nimmst du die Hochzahlen mal: <span class=\"regel\">(a<sup>m</sup>)<sup>n</sup> = a<sup>m · n</sup></span>",
  fehler: [HF(5, "Du hast 3 + 2 gerechnet. Schreib beide Blöcke aus: Wie viele Vieren sind es?"), HF(9, "Du hast 3 · 3 gerechnet. Es sind aber 2 Blöcke mit je 3 Vieren."), HF(4096, "4096 ist der Wert, das stimmt. Gefragt ist aber nur die Hochzahl.")],
  sonst: "Schreib beide Blöcke aus und zähl die Vieren.", hilfen: ["(4^3)^2 heißt 4^3 · 4^3. Das sind 2 Blöcke.", "In jedem Block stehen 3 Vieren.", "2 Blöcke mit je 3 Vieren: 3 · 2 = 6. Also 4^6."] });

function paare(t) {
  const add = leeren($("r4"), 310), y = 170, A = i => verteilt(6, 100)(i), Z = i => { const j = i % 3; return 360 + (j - 1) * 222 + (i < 3 ? -43 : 43); }, u = t < 0 ? 0 : weich(t, 400, 1500);
  add(term([360, 48], t > 3100 ? "2^3 · 5^3 = 10^3" : "2^3 · 5^3 = ?^3", { g: 58 }));
  const W = Array.from({ length: 6 }, (_, i) => A(i) + (Z(i) - A(i)) * u), hub = Math.sin(Math.PI * u) * 34;
  for (let i = 0; i < 6; i++) add(faktor(W[i], y - (i < 3 ? 0 : hub), i < 3 ? "2" : "5"));
  if (!u) for (let i = 1; i < 6; i++) add(punkt(A(i) - 50, y));
  if (u === 1) for (let j = 0; j < 3; j++) { const c = 360 + (j - 1) * 222; add(punkt(c, y)); if (j) add(punkt(c - 111, y)); zeigt(add(el("path", { d: `M${c - 74} 212v12h148v-12`, fill: "none", stroke: HOCH, "stroke-width": 4 })), (t - 2000 - j * 300) / 200); zeigt(add(term([c, 258], "10", { g: 44, kl: "t-klein" })), (t - 2100 - j * 300) / 200); }
}
offen("r4", "2 hoch 3 mal 5 hoch 3 gleich Fragezeichen hoch 3. Ausgeschrieben: drei Zweien, dann drei Fünfen.", paare);
rechne($("a-klammer"), { frage: "2^3 · 5^3 = ?^3<br>Welche Grundzahl steht statt „?“", einheit: "", wert: 10, tol: .01, dann: laeuft("r4", 3600, paare, "Immer eine 2 und eine 5 bilden ein Paar. Drei Paare: 10 mal 10 mal 10"),
  ok: "Immer eine 2 mal eine 5 ist 10. Die 10 steht also 3‑mal da, mit Malzeichen: 10 · 10 · 10 = 10^3 = 1000. Bei gleicher Hochzahl nimmst du die Grundzahlen mal: <span class=\"regel\">(a · b)<sup>n</sup> = a<sup>n</sup> · b<sup>n</sup></span>",
  fehler: [HF(7, "Du hast 2 + 5 gerechnet. Zwischen den Zahlen stehen aber Malzeichen."), HF(1000, "1000 ist der Wert, das stimmt. Gefragt ist die Grundzahl: Welche Zahl hoch 3 ergibt 1000?")],
  sonst: "Bilde Paare: immer eine 2 und eine 5.", hilfen: ["Stell um: 2 · 5 · 2 · 5 · 2 · 5. Beim Malnehmen darfst du das.", "Jedes Paar ist 2 · 5 = 10. Es sind 3 Paare.", "10 · 10 · 10 = 10^3."] });

{ const svg = $("r5"), add = leeren(svg, 548); svg.setAttribute("aria-label", "Vier Regeln. a hoch m mal a hoch n gleich a hoch m plus n. a hoch m geteilt durch a hoch n gleich a hoch m minus n. a hoch m, in Klammern, hoch n gleich a hoch m mal n. a mal b, in Klammern, hoch n gleich a hoch n mal b hoch n. Rechts steht jeweils das Beispiel mit Zahlen.");
  [["Malnehmen: Hochzahlen plus", "a^m · a^n = a^{m + n}", "3^2 · 3^4 = 3^6"], ["Teilen: Hochzahlen minus", "a^m : a^n = a^{m − n}", "5^6 : 5^2 = 5^4"], ["Hoch und noch einmal hoch: mal", "(a^m)^n = a^{m · n}", "(4^3)^2 = 4^6"], ["Gleiche Hochzahl: Grundzahlen mal", "a^n · b^n = (a · b)^n", "2^3 · 5^3 = 10^3"]].forEach(([w, f, b], i) => { const y = i * 136; if (i) add(linie([30, y + 4], [690, y + 4], { stroke: "var(--linie)", "stroke-width": 3 })); add(schrift([36, y + 36], w, "", "start")); add(term([198, y + 98], f, { g: 46 })); add(term([556, y + 98], b, { g: 38 })); }); }
{ const add = leeren($("h1"), 130); $("h1").setAttribute("aria-label", "5 hoch 2 mal 5 hoch 4 geteilt durch 5 hoch 3 gleich Fragezeichen"); add(term([360, 72], "5^2 · 5^4 : 5^3 = ?", { g: 62 })); }
$("heft-1").innerHTML = heftSchritte([["Schau auf die Grundzahlen. Überall steht die 5, also darfst du die Hochzahlen verrechnen.", "5^2 · 5^4 : 5^3"], ["Malnehmen: Zähl die Hochzahlen zusammen, 2 + 4 = 6.", "= 5^6 : 5^3"], ["Teilen: Zieh die Hochzahlen ab, 6 − 3 = 3.", "= 5^3"], ["Schreib die Potenz aus und rechne.", "= 5 · 5 · 5 = 125"]].map(z => z.map(H)));

function plus(t) {
  const add = leeren($("s1"), 300);
  if (t < 0) return void add(term([360, 150], "2^2 + 2^3 = ?", { g: 92 }));
  add(term([360, 50], t > 2600 ? "2^2 + 2^3 = 12" : "2^2 + 2^3 = ?", { g: 60 })); const u = weich(t, 1000, 1200), k = 44, A = i => i < 4 ? 70 + i * k : 316 + (i - 4) * k, y = 130;
  for (let i = 0; i < 12; i++) add(el("rect", { x: A(i) + (96 + i * k - A(i)) * u, y, width: k - 5, height: k - 5, rx: 5, fill: i < 4 ? GRUND : HOCH, "fill-opacity": .4, stroke: i < 4 ? GRUND : HOCH, "stroke-width": 3 }));
  zeigt(add(schrift([156, 210], "4", "t-klein")), 1 - u); zeigt(add(schrift([490, 210], "8", "t-gross")), 1 - u); zeigt(add(schrift([360, 210], "4 + 8 = 12")), (t - 2300) / 300); zeigt(add(term([360, 262], "2^5 = 32", { g: 38 })), (t - 3000) / 300);
}
offen("s1", "2 hoch 2 plus 2 hoch 3 gleich Fragezeichen", plus);
rechne($("a-plus"), { frage: "Stimmt das? Wie viel ist 2^2 + 2^3?", einheit: "", wert: 12, tol: .01, dann: laeuft("s1", 3500, plus, "4 und 8 sind zusammen 12. 2 hoch 5 wäre 32."),
  ok: "2^2 = 4 und 2^3 = 8, zusammen 12. 2^5 wäre 32. Der Professor liegt also falsch: Hochzahlen zählst du nur beim Malnehmen zusammen. a^2 + a^3 bleibt so stehen, das kannst du nicht zusammenfassen.",
  fehler: [HF(32, "32 ist 2^5, so rechnet auch der Professor. Zwischen den Potenzen steht aber ein Plus. Rechne beide einzeln aus."), HF(64, "Du hast die Hochzahlen malgenommen: 2^6. Zwischen den Potenzen steht aber ein Plus. Rechne beide einzeln aus."), HF(1024, "Du hast 4^5 gerechnet. Rechne 2^2 und 2^3 einzeln aus."), HF(10, "Du hast bei einer Potenz mal statt hoch gerechnet. 2^3 heißt 2 · 2 · 2.")],
  sonst: "Rechne 2^2 und 2^3 einzeln aus. Dann zähl zusammen.", hilfen: ["2^2 = 2 · 2 = 4.", "2^3 = 2 · 2 · 2 = 8.", "4 + 8 = 12."] });

/* ---------- 5 Hoch 0 ---------- */
/* Zeilen untereinander. Nach der Antwort zeigen Bögen links „−1“ und rechts „: 2“ */
function muster(id, zeilen, loesung) {
  return t => {
    const n = zeilen.length, add = leeren($(id), n * 78 + 20), Y = i => 48 + i * 78, da = t > 600 * n;
    zeilen.forEach(([a, b], i) => { const letzte = i === n - 1; add(term([318, Y(i)], a, { g: 56, anker: "end" })); add(term([350, Y(i)], "=", { g: 50 })); add(term([384, Y(i)], letzte ? da ? loesung : "?" : b, { g: 56, anker: "start" })); });
    if (t >= 0) for (let i = 0; i < n - 1; i++) { const u = (t - 200 - i * 600) / 250, m = (Y(i) + Y(i + 1)) / 2;
      for (const [x, r, s, kl] of [[190, -1, "− 1", "t-gross"], [510, 1, ": 2", "t-klein"]]) { zeigt(add(el("path", { d: `M${x} ${Y(i) + 8}q${r * 34} 31 0 62m${r * 17} -4l${-r * 17} 4l${r * 3} -17`, fill: "none", stroke: TXT, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" })), u); zeigt(add(schrift([x + r * 32, m + 2], s, kl, r < 0 ? "end" : "start")), u); } }
  };
}
const n1 = muster("n1", [["2^3", "8"], ["2^2", "4"], ["2^1", "2"], ["2^0", ""]], "1"), n2 = muster("n2", [["2^3", "8"], ["2^2", "4"], ["2^1", "2"], ["2^0", "1"], ["2^{−1}", ""]], "½");
offen("n1", "2 hoch 3 gleich 8, 2 hoch 2 gleich 4, 2 hoch 1 gleich 2, 2 hoch 0 gleich Fragezeichen", n1); offen("n2", "2 hoch 3 gleich 8, 2 hoch 2 gleich 4, 2 hoch 1 gleich 2, 2 hoch 0 gleich 1, 2 hoch minus 1 gleich Fragezeichen", n2);
rechne($("a-null"), { frage: "Wie viel ist 2^0?", einheit: "", wert: 1, tol: .001, dann: laeuft("n1", 2700, n1, "Von Zeile zu Zeile wird die Hochzahl um 1 kleiner und das Ergebnis durch 2 geteilt. 2 hoch 0 ist 1."),
  ok: "Von Zeile zu Zeile wird durch 2 geteilt: 8, 4, 2, 1. Beim Papier passt es auch: 0‑mal gefaltet ist 1 Lage. Das geht mit jeder Grundzahl außer 0, denn durch 0 kann man nicht teilen: <span class=\"regel\">a<sup>0</sup> = 1</span>",
  fehler: [HF(0, "Das denken viele. Schau auf die Ergebnisse: Von 8 zu 4 zu 2, was wird da jedes Mal gerechnet?"), HF(2, "2 ist 2^1. Die nächste Zeile ist noch kleiner."), HF(.5, "Du bist eine Zeile zu weit. Was kommt direkt nach der 2?")],
  sonst: "Schau auf die Ergebnisse: 8, 4, 2. Was wird von Zeile zu Zeile gerechnet?", hilfen: ["Von 8 zu 4 und von 4 zu 2: Jedes Mal wird halbiert.", "Halbiere noch einmal: 2 : 2.", "2 : 2 = 1. Also 2^0 = 1."] });
rechne($("a-eins"), { frage: "Wie viel ist 2^{−1}? Du darfst eine Kommazahl eintippen oder einen Bruch wie 3/4.", einheit: "", zeichen: true, wert: .5, tol: .001, dann: laeuft("n2", 3300, n2, "Von Zeile zu Zeile wird durch 2 geteilt. 2 hoch minus 1 ist ein Halb."),
  ok: "1 : 2 = ½ = 0,5. Ein Minus in der Hochzahl macht das Ergebnis also nicht zu einer Minuszahl. Für jede Grundzahl außer 0 gilt: <span class=\"regel\">a<sup>−1</sup> = <span class=\"bruch\"><i>1</i><i>a</i></span></span>",
  fehler: [HF(-2, "Du hast 2 · (−1) gerechnet. Die Hochzahl ist aber keine Zahl zum Malnehmen. Schau auf das Muster 8, 4, 2, 1."), HF(-1, "Im Muster wird nichts abgezogen. 8, 4, 2, 1: Was wird jedes Mal gerechnet?"), HF(0, "Von 2 zu 1 sieht es aus wie „1 weniger“. Von 8 zu 4 sind es aber 4 weniger. Was wird wirklich gerechnet?"), HF(-.5, "Die Zahl ist fast richtig. Wird aus 1 etwas mit Minus, wenn du halbierst?"), HF(.25, "Das ist eine Zeile zu weit. Was kommt direkt nach der 1?")],
  sonst: "Schau auf die Ergebnisse: 8, 4, 2, 1. Was wird von Zeile zu Zeile gerechnet?", hilfen: ["Von 8 zu 4, von 4 zu 2 und von 2 zu 1: Jedes Mal wird durch 2 geteilt.", "Die nächste Zeile ist 1 : 2.", "1 : 2 = 0,5. Das ist ein Halb."] });

/* ---------- 6 Mit Buchstaben ---------- */
/* Mehrere Schritte an derselben Stelle, das Richtige vom Schritt davor steht darüber. fehler: [Zahl, Text] */
function folge(ziel, schritte, i = 0, schon = "") {
  const s = schritte[i], letzter = i === schritte.length - 1, kopf = `${schon ? `<span class="schon"><strong>Richtig.</strong> ${schon}</span>` : ""}Schritt ${i + 1} von ${schritte.length}: `;
  const dann = () => { s.dann?.(); if (letzter) return; folge(ziel, schritte, i + 1, s.ok || s.antworten.find(a => a[1])[2]); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel.firstChild); };
  if (s.antworten) return waehle(ziel, { frage: kopf + s.frage, antworten: s.antworten, dann, weiter: !letzter, hilfe: s.hilfe });
  rechne(ziel, { ...s, frage: kopf + s.frage, einheit: "", tol: .01, zeichen: true, offen: !letzter, fehler: treffer(s.fehler, s.wert), dann });
}
/* Ein Denkfehler zählt nur, wenn er nicht zufällig richtig ist oder schon dasteht */
const treffer = (alle, l) => alle.filter((f, i) => Math.abs(f[0] - l) > .002 && !alle.slice(0, i).some(g => g[0] === f[0])).map(([w, t]) => HF(w, t));
const br = (o, u) => `<span class="bruch"><i>${o}</i><i>${u}</i></span>`, MZ = n => String(n).replace("-", "−"), kl = n => n < 0 ? `(${MZ(n)})` : MZ(n);
/* Bruch links, dahinter „= …“ */
function bruchBild(id, o, u, rechts) {
  const add = leeren($(id), 210), g = 56; add(term([210, 58], o, { g, farbig: false })); add(linie([50, 106], [370, 106], { stroke: TXT, "stroke-width": 5 })); add(term([210, 162], u, { g, farbig: false })); add(term([400, 108], "= " + rechts, { g: Math.min(g, 560 / rechts.replace(/[\^{}]/g, "").length), anker: "start", farbig: false }));
}

function sortiert(t) {
  const add = leeren($("b1"), 250), u = t < 0 ? 0 : weich(t, 300, 1300), y = 170, teile = ["3", "x", "x", "4", "x", "x", "x", "x", "x"], platz = [0, 2, 3, 1, 4, 5, 6, 7, 8], X = verteilt(9, 77);
  add(term([360, 50], t > 1700 ? "3x^2 · 4x^5 = 12x^7" : "3x^2 · 4x^5 = ?x^?", { g: 56, farbig: false }));
  teile.forEach((s, i) => { const x = X(i) + (X(platz[i]) - X(i)) * u, zahl = i % 3 === 0 && i < 4; add(faktor(x, y - (i === 3 ? Math.sin(Math.PI * u) * 66 : 0), s, { b: 54, farbe: zahl ? LILA : GRUND, kl: zahl ? "t-z" : "t-klein" })); if (i && (!u || u === 1)) add(punkt(X(i) - 38.5, y)); });
}
offen("b1", "3 x hoch 2 mal 4 x hoch 5. Ausgeschrieben: 3 mal x mal x mal 4 mal x mal x mal x mal x mal x.", sortiert);
folge($("a-buch1"), [
  { frage: "3x^2 · 4x^5<br>Nimm zuerst nur die Zahlen mal. Was kommt heraus?", wert: 12, ok: "3 · 4 = 12.", fehler: [[7, "Du hast 3 + 4 gerechnet. Zwischen ihnen steht aber ein Malzeichen."]], sonst: "Die Zahlen sind 3 und 4. Nimm sie mal.", hilfen: ["Die Zahlen vor den Buchstaben sind 3 und 4.", "3 · 4 = 12."] },
  { frage: "3x^2 · 4x^5 = 12x^{?}<br>" + HOCHFRAGE, wert: 7, dann: laeuft("b1", 2000, sortiert, "Die Zahlen stehen vorne, dahinter siebenmal x: 12 x hoch 7"), ok: "2 + 5 = 7. Also ist 3x^2 · 4x^5 = 12x^7. Zahlen nimmst du mal, Hochzahlen von gleichen Buchstaben zählst du zusammen.", fehler: [[10, "Du hast 2 · 5 gerechnet. Zähl im Bild: Wie oft steht x da?"], [12, "12 ist die Zahl vorne. Gefragt ist, wie oft x dasteht."]], sonst: "Zähl im Bild, wie oft x dasteht.", hilfen: ["Bei 3x^2 steht x 2‑mal, bei 4x^5 steht es 5‑mal.", "2 + 5 = 7."] }]);

function unten(t) {
  const add = leeren($("b2"), 250), X = i => 176 + i * 68, Y = 60, Z = 168; add(linie([138, 114], [486, 114], { stroke: TXT, "stroke-width": 5 }));
  for (let i = 0; i < 5; i++) for (const y of i < 3 ? [Y, Z] : [Z]) { const u = t < 0 || i > 2 ? 0 : weich(t, 300 + i * 400, 400); add(faktor(X(i), y, "x", { b: 50, op: 1 - .65 * u })); if (u) add(linie([X(i) - 27, y + 28], [X(i) - 27 + 54 * u, y + 28 - 56 * u], { stroke: LILA, "stroke-width": 6 })); if (i) add(punkt(X(i) - 34, y)); }
  if (t > 1700) { add(term([530, 116], "=", { g: 50 })); add(term([620, 74], "1", { g: 50 })); add(linie([570, 114], [670, 114], { stroke: TXT, "stroke-width": 5 })); add(term([620, 168], "x^2", { g: 50, farbig: false })); }
}
offen("b2", "x hoch 3 geteilt durch x hoch 5 als Bruch: oben dreimal x, unten fünfmal x.", unten);
folge($("a-buch2"), [
  { frage: "Nimm die Regel fürs Teilen: x^3 : x^5 = x^{?}<br>" + HOCHFRAGE, wert: -2, ok: "3 − 5 = −2, also x^{−2}. Was das bedeutet, siehst du gleich am Bruch.", fehler: [[2, "Zieh die zweite Hochzahl von der ersten ab: 3 − 5. Das ist kleiner als 0."], [8, "Du hast die Hochzahlen zusammengezählt. Das passt beim Malnehmen. Hier wird geteilt."]], sonst: "Beim Teilen ziehst du die Hochzahlen ab: erste minus zweite.", hilfen: ["Erste Hochzahl minus zweite Hochzahl.", "3 − 5 = −2."] },
  { frage: "Schau auf den Bruch im Bild. Du streichst immer ein x oben und ein x unten zusammen weg. Was bleibt übrig?", hilfe: "Oben stehen 3 x, unten 5. Drei Paare fallen weg. Jedes Paar ergibt 1.", dann: laeuft("b2", 2300, unten, "Drei Paare sind gekürzt. Oben bleibt 1, unten x hoch 2."), antworten: [
    [br(1, "x^2"), true, `Oben bleibt 1, unten bleiben 2 x. x^{−2} und ${br(1, "x^2")} sind also dasselbe. Das gilt für jede Grundzahl a außer 0: <span class="regel">a<sup>−n</sup> = ${br(1, "a<sup>n</sup>")}</span>`], ["x^2", false, "2 x bleiben übrig, das stimmt. Sie stehen aber unten im Bruch."], ["−x^2", false, "Beim Kürzen entsteht kein Minus. Schau, wo die 2 x übrig bleiben: oben oder unten?"]] }]);

function klammerBuch(t) { const add = leeren($("b3"), 200); add(term([360, 56], t < 0 ? "(5x^3)^2 = ?x^?" : "(5x^3)^2 = 25x^6", { g: 60, farbig: false })); add(term([360, 146], "(5 · x · x · x) · (5 · x · x · x)", { g: 42, farbig: false })); }
offen("b3", "5 x hoch 3 in Klammern, hoch 2. Darunter zwei Klammern: 5 mal x mal x mal x, mal 5 mal x mal x mal x.", klammerBuch);
folge($("a-buch3"), [
  { frage: "(5x^3)^2<br>Welche Zahl steht am Ende vor dem x?", wert: 25, ok: "Auch die 5 steht in der Klammer, also 5 · 5 = 25.", fehler: [[5, "„Hoch 2“ gilt für die ganze Klammer, auch für die 5."], [10, "Du hast 5 · 2 gerechnet. 5^2 heißt 5 · 5."]], sonst: "Schau im Bild: Die 5 steht 2‑mal da, mit Malzeichen dazwischen.", hilfen: ["In jeder Klammer steht eine 5.", "5 · 5 = 25."] },
  { frage: "(5x^3)^2 = 25x^{?}<br>" + HOCHFRAGE, wert: 6, ok: "3 · 2 = 6. Also ist (5x^3)^2 = 25x^6.", dann: laeuft("b3", 300, klammerBuch, "5 x hoch 3 in Klammern, hoch 2, gleich 25 x hoch 6"), fehler: [[5, "Du hast 3 + 2 gerechnet. Es sind 2 Klammern mit je 3 x."], [9, "Du hast 3 · 3 gerechnet. Es sind aber 2 Klammern mit je 3 x."]], sonst: "Zähl alle x in den beiden Klammern.", hilfen: ["In jeder Klammer steht x 3‑mal.", "Es sind 2 Klammern: 3 · 2 = 6."] }]);

bruchBild("b4", "12x^5y^2", "4x^2y^{−3}", "?"); $("b4").setAttribute("aria-label", "Bruch: oben 12 x hoch 5 y hoch 2, unten 4 x hoch 2 y hoch minus 3");
$("heft-2").innerHTML = heftSchritte([["Teil den Bruch auf: Zahlen, x und y bekommen je einen eigenen Bruch.", `${br("12x^5y^2", "4x^2y^{−3}")} = ${br("12", "4")} · ${br("x^5", "x^2")} · ${br("y^2", "y^{−3}")}`], ["Teile die Zahlen.", "12 : 4 = 3"], ["Bei x: Zieh die Hochzahlen ab, oben minus unten.", "5 − 2 = 3, also x^3"], ["Bei y genauso. Unten steht −3, also ziehst du −3 ab. Minus minus wird plus.", "2 − (−3) = 2 + 3 = 5, also y^5"], ["Schreib alles zusammen.", '<span class="t2">= 3x^3y^5</span>']].map(z => z.map(H)));

const B5 = ["15x^4y^{−1}", "5x^{−2}y^2"]; bruchBild("b5", ...B5, "?"); $("b5").setAttribute("aria-label", "Bruch: oben 15 x hoch 4 y hoch minus 1, unten 5 x hoch minus 2 y hoch 2");
folge($("a-buch4"), [
  { frage: "Teile die Zahlen. Was steht vorne?", wert: 3, ok: "15 : 5 = 3.", dann: () => bruchBild("b5", ...B5, "3x^?y^?"), fehler: [[10, "Du hast 15 − 5 gerechnet. Der Bruchstrich heißt aber geteilt."]], sonst: "Vor den Buchstaben stehen 15 und 5. Rechne 15 : 5.", hilfen: ["Oben steht 15, unten 5.", "15 : 5 = 3."] },
  { frage: "Welche Hochzahl bekommt x?", wert: 6, ok: "4 − (−2) = 4 + 2 = 6.", dann: () => bruchBild("b5", ...B5, "3x^6y^?"), fehler: [[2, "Unten steht −2, nicht 2. Rechne 4 − (−2)."], [-8, "Beim Teilen ziehst du die Hochzahlen ab, du nimmst sie nicht mal."], [-2, "Das ist nur die Hochzahl von unten. Rechne oben minus unten."]], sonst: "Oben minus unten: 4 − (−2).", hilfen: ["Oben steht x^4, unten x^{−2}.", "4 − (−2): Minus minus wird plus.", "4 + 2 = 6."] },
  { frage: "Welche Hochzahl bekommt y?", wert: -3, ok: `−1 − 2 = −3. Der Bruch ist also 3x^6y^{−3}. Du kannst auch ${br("3x^6", "y^3")} schreiben, das ist dasselbe.`, dann: () => { bruchBild("b5", ...B5, "3x^6y^{−3}"); $("b5").setAttribute("aria-label", "Der Bruch ist gleich 3 x hoch 6 y hoch minus 3"); }, fehler: [[1, "Du hast −1 + 2 gerechnet. Du ziehst 2 aber ab."], [3, "−1 − 2 ist kleiner als 0."], [-2, "Du hast −1 · 2 gerechnet. Beim Teilen ziehst du die Hochzahlen ab."]], sonst: "Oben minus unten: −1 − 2.", hilfen: ["Oben steht y^{−1}, unten y^2.", "−1 − 2 = −3."] }]);

/* Eigenes Üben für diesen Abschnitt: Wer noch keine Buchstaben kennt, bekommt sie beim Üben am Ende nicht */
const BARTEN = ["mal", "bruch", "klammer"], von = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), hz = n => `^{${MZ(n)}}`, tn = (v, n) => n === 1 ? v : v + hz(n);
let bNr = 0, bRichtig = 0, bAlt = "";
/* o, u: oben und unten im Bruch. q: Zeile statt Bruch, r: rechte Seite mit „?“, voll: rechte Seite fertig */
function buchAufgabe(art) {
  if (art === "mal") { const a = von(2, 7), b = von(2, 7), m = von(2, 6), n = wuerfel([-4, -3, -2, 2, 3, 4, 5]), vorn = Math.random() < .35, e = m + n; if (!e || e === 1) return buchAufgabe(art);
    return { q: `${a}x${hz(m)} · ${b}x${hz(n)}`, r: vorn ? `?x${hz(e)}` : `${a * b}x^?`, voll: `${a * b}x${hz(e)}`, l: vorn ? a * b : e, ok: vorn ? `${a} · ${b} = ${a * b}.` : `${m} + ${kl(n)} = ${MZ(e)}.`, sonst: vorn ? "Nimm die Zahlen vor den Buchstaben mal." : "Zähl die Hochzahlen von x zusammen.", hilfen: vorn ? [`Die Zahlen vorne sind ${a} und ${b}.`, `${a} · ${b} = ${a * b}.`] : [`Die Hochzahlen sind ${m} und ${MZ(n)}.`, `${m} + ${kl(n)} = ${MZ(e)}.`],
      fehler: vorn ? [[a + b, `Du hast ${a} + ${b} gerechnet. Hier wird malgenommen.`]] : [[m * n, "Du hast die Hochzahlen malgenommen. Beim Malnehmen von Potenzen zählst du sie zusammen."], [m - n, n < 0 ? "Achte auf das Minus in der zweiten Hochzahl." : "Abziehen passt beim Teilen. Hier wird malgenommen."], [-e, "Achte auf das Vorzeichen."]] }; }
  if (art === "klammer") { const a = von(2, 5), m = wuerfel([-3, -2, 2, 3, 4, 5]), n = a < 4 ? wuerfel([2, 3]) : 2, vorn = Math.random() < .5, w = a ** n, e = m * n;
    return { q: `(${a}x${hz(m)})^${n}`, r: vorn ? `?x${hz(e)}` : `${w}x^?`, voll: `${w}x${hz(e)}`, l: vorn ? w : e, ok: vorn ? `Auch die ${a} steht in der Klammer: ${a}^${n} = ${w}.` : `${MZ(m)} · ${n} = ${MZ(e)}.`, sonst: vorn ? `„Hoch ${n}“ gilt auch für die ${a}.` : "Bei „hoch und noch einmal hoch“ nimmst du die Hochzahlen mal.", hilfen: vorn ? [`Schreib die Klammer ${n}‑mal hin. Dann steht auch die ${a} ${n}‑mal da.`, `${Array(n).fill(a).join(" · ")} = ${w}.`] : [`Die Hochzahlen sind ${MZ(m)} und ${n}.`, `${MZ(m)} · ${n} = ${MZ(e)}.`],
      fehler: vorn ? [[a, `„Hoch ${n}“ gilt für die ganze Klammer, auch für die ${a}.`], [a * n, `Du hast ${a} · ${n} gerechnet. ${a}^${n} heißt ${Array(n).fill(a).join(" · ")}.`]] : [[m + n, "Du hast die Hochzahlen zusammengezählt. Das passt beim Malnehmen zweier Potenzen."], [m, `Schreib die Klammer ${n}‑mal hin. Dann zählt die Hochzahl ${MZ(m)} auch ${n}‑mal.`], [-e, "Achte auf das Vorzeichen."]] }; }
  let c, d, m, n, p, q; do { c = von(2, 6); d = von(2, 6); m = von(2, 7); n = wuerfel([-3, -2, -1, 2, 3, 4]); p = wuerfel([-3, -2, -1, 2, 3, 4]); q = wuerfel([-4, -3, -2, 2, 3, 5]); } while ([0, 1].includes(m - n) || [0, 1].includes(p - q));
  const wo = von(0, 2), ex = m - n, ey = p - q, l = [c, ex, ey][wo], [h, k] = wo === 1 ? [m, n] : [p, q], v = "xy"[wo - 1];
  return { o: `${c * d}${tn("x", m)}${tn("y", p)}`, u: `${d}${tn("x", n)}${tn("y", q)}`, r: `${wo ? c : "?"}x${wo === 1 ? "^?" : hz(ex)}y${wo === 2 ? "^?" : hz(ey)}`, voll: `${c}x${hz(ex)}y${hz(ey)}`, l,
    ok: wo ? `Bei ${v}: ${MZ(h)} − ${kl(k)} = ${MZ(l)}.` : `${c * d} : ${d} = ${c}.`, sonst: wo ? `Schau nur auf ${v}. Rechne: Hochzahl oben minus Hochzahl unten.` : "Teile nur die Zahlen vor den Buchstaben.", hilfen: wo ? [`Oben hat ${v} die Hochzahl ${MZ(h)}, unten ${MZ(k)}.`, `${MZ(h)} − ${kl(k)} = ${MZ(l)}.`] : [`Oben steht ${c * d}, unten ${d}.`, `${c * d} : ${d} = ${c}.`],
    fehler: wo ? [[h + k, k < 0 ? `Unten steht ein Minus in der Hochzahl. Rechne ${MZ(h)} − ${kl(k)}.` : "Du hast die Hochzahlen zusammengezählt. Beim Teilen ziehst du sie ab."], [k - h, "Rechne oben minus unten, nicht umgekehrt."], [h * k, "Beim Teilen ziehst du die Hochzahlen ab, du nimmst sie nicht mal."]] : [[c * d - d, "Der Bruchstrich heißt geteilt, nicht minus."], [c * d, `Teile noch durch die ${d} von unten.`]] };
}
function buchUeben() {
  const art = BARTEN[bNr] || wuerfel(["mal", "bruch", "bruch", "klammer"]); bNr++; let a; do a = buchAufgabe(art); while ((a.q || a.o + a.u) === bAlt || a.fehler.some(f => f[0] === a.l)); bAlt = a.q || a.o + a.u;
  const bild = r => { if (a.o) bruchBild("b6", a.o, a.u, r); else { const add = leeren($("b6"), 150), s = `${a.q} = ${r}`; add(term([360, 80], s, { g: Math.min(66, 1250 / s.replace(/[\^{}]/g, "").length), farbig: false })); } $("b6").setAttribute("aria-label", alsText((a.o ? `Bruch: oben ${a.o}, unten ${a.u}` : a.q) + ` = ${r}`)); };
  bild(a.r); $("buch-neu").classList.remove("haupt");
  rechne($("a-buch5"), { frage: `${a.o ? br(a.o, a.u) : a.q} = ${a.r.replace("^?", "^{?}")}<br>Welche Zahl steht statt „?“`, einheit: "", zeichen: true, offen: true, wert: a.l, tol: .01, ok: a.ok + ` Das Ergebnis ist ${a.voll}.`, sonst: a.sonst, hilfen: a.hilfen, fehler: treffer(a.fehler, a.l), dann: (v, stufe) => {
    bild(a.voll); if (stufe >= a.hilfen.length) { $("buch-neu").classList.add("haupt"); $("buch-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${bRichtig} von 3 Aufgaben richtig.`; return; }
    bRichtig++; $("buch-stand").textContent = bRichtig >= 3 ? `${bRichtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${bRichtig} von 3 Aufgaben richtig.`; if (bRichtig >= 3) fertigMit($("buch-ueben")); else $("buch-neu").classList.add("haupt"); } });
}
$("buch-neu").onclick = () => { buchUeben(); $("b6").scrollIntoView({ block: "center" }); };

/* ---------- 7 Im Alltag ---------- */
/* Eine Reihe mit n Leuten, je mehr, desto kleiner */
function leute(add, y, n, u = 1, farbe = GRUND) { const s = 400 / n, r = Math.max(.6, Math.min(11, s * .38)), g = el("g", { fill: farbe }); for (let i = 0; i < n; i++) g.append(n > 100 ? el("rect", { x: 170 + i * s, y: y - 12, width: s * .6, height: 24 }) : el("circle", { cx: 170 + (i + .5) * s, cy: y, r })); return zeigt(add(g), u); }
function runden(t) {
  const add = leeren($("t1"), 392);
  for (let i = 0; i < 6; i++) { const y = 36 + i * 64, n = 3 ** i, u = i < 3 ? 1 : t < 0 ? 0 : (t - 300 - (i - 3) * 800) / 300; add(schrift([20, y], i ? `Runde ${i}` : "Du", "", "start")); if (u > 0) leute(add, y, n, u);
    if (i && i < 3) add(schrift([696, y], n, "t-klein", "end")); else if (i && u > 0) zeigt(add(schrift([696, y], n, i === 5 ? "t-gross" : "t-klein", "end")), u); else if (i === 5) { const f = add(schrift([370, y], "Wie viele?", "t-z")); f.style.fontSize = "38px"; } else if (i) add(schrift([370, y], "…")); }
}
offen("t1", "Du schickst die Nachricht an 3 Personen. In Runde 2 bekommen sie 9 Personen. Gesucht ist Runde 5.", runden);
waehle($("a-nachricht1"), { frage: "Schritt 1 von 2: Wie rechnest du aus, wie viele in Runde 5 die Nachricht bekommen?", weiter: true, dann: () => { $("a-nachricht2").hidden = false; }, antworten: [
  ["3^5", true, "In jeder Runde sind es 3‑mal so viele wie davor. In Runde 5 steht die 3 also 5‑mal da."], ["3 · 5", false, "Dann kämen in jeder Runde nur 3 dazu. Aber in Runde 2 sind es schon 3 · 3 = 9."], ["5^3", false, "Malgenommen wird immer die 3, denn jeder schickt an 3 Personen. Die 5 zählt nur die Runden."]] });
rechne($("a-nachricht2"), { frage: "Schritt 2 von 2: Wie viele Personen bekommen die Nachricht in Runde 5 neu?", einheit: "Personen", wert: 243, tol: .01, dann: laeuft("t1", 2600, runden, "Runde 3: 27, Runde 4: 81, Runde 5: 243 Personen", 92),
  ok: "3^5 = 3 · 3 · 3 · 3 · 3 = 243. In Runde 10 wären es schon 59 049. Beim Taschenrechner heißt die Taste für „hoch“ x^y, y^x oder ^. Du tippst: 3, dann diese Taste, dann 5.",
  fehler: [HF(15, "Du hast 3 · 5 gerechnet. In jeder Runde sind es aber 3‑mal so viele wie davor."), HF(125, "Du hast 5^3 gerechnet. Malgenommen wird die 3."), HF(81, "81 sind es in Runde 4. Rechne noch eine Runde weiter."), HF(363, "Das sind alle aus den Runden 1 bis 5 zusammen. Gefragt sind nur die neuen in Runde 5."), HF(364, "Das sind alle zusammen, mit dir. Gefragt sind nur die neuen in Runde 5."), HF(729, "729 sind es in Runde 6. Das ist eine Runde zu viel.")],
  sonst: "Rechne Runde für Runde: 3, dann 9, dann immer wieder mal 3.", hilfen: ["Runde 1: 3. Runde 2: 3 · 3 = 9. Runde 3: 9 · 3 = 27.", "Runde 4: 27 · 3 = 81.", "Runde 5: 81 · 3 = 243."] });
$("a-nachricht2").hidden = true;

function turnier(t) {
  if (t < 0) { const add = leeren($("t2"), 300); add(schrift([20, 60], "Anfang", "", "start")); leute(add, 60, 32); add(schrift([696, 60], "32", "t-klein", "end")); add(el("path", { d: "M370 92V208m-14 -16l14 16l14 -16", fill: "none", stroke: LILA, "stroke-width": 5, "stroke-linecap": "round" })); for (const [y, s] of [[128, "Wie viele"], [170, "Runden?"]]) add(schrift([400, y], s, "t-z", "start")).style.fontSize = "38px"; add(schrift([20, 246], "Ende", "", "start")); leute(add, 246, 1); add(schrift([696, 246], "1", "t-klein", "end")); return; }
  const add = leeren($("t2"), 392, 84); for (let i = 0; i < 6; i++) { const y = 36 + i * 64, n = 32 / 2 ** i, u = i ? (t - i * 600) / 300 : 1; if (u <= 0) break; zeigt(add(schrift([20, y], i ? `Runde ${i}` : "Anfang", i === 5 ? "t-gross" : "", "start")), u); leute(add, y, n, u); zeigt(add(schrift([696, y], n, "t-klein", "end")), u); }
}
offen("t2", "Am Anfang sind 32 Leute dabei, am Ende bleibt 1 Person. Wie viele Runden liegen dazwischen?", turnier);
waehle($("a-turnier1"), { frage: "Schritt 1 von 2: Mit welcher Aufgabe findest du die Zahl der Runden? Das ? steht für die Runden.", hilfe: "Denk rückwärts, vom Ende zum Anfang: Am Ende ist 1 Person da, davor waren es 2, davor 4 …", weiter: true, dann: () => { $("a-turnier2").hidden = false; }, antworten: [
  ["2 · ? = 32", false, "Dann kämen von Runde zu Runde immer 2 dazu. Rückwärts werden es aber jedes Mal doppelt so viele."], ["?^2 = 32", false, "Hier wäre die Grundzahl gesucht. Verdoppelt wird aber immer mit 2. Gesucht ist, wie oft."], ["2^? = 32", true, "Rückwärts werden es in jeder Runde doppelt so viele. Gesucht ist, wie oft: „2 hoch wie viel ist 32?“"]] });
rechne($("a-turnier2"), { frage: "Schritt 2 von 2: Wie viele Runden hat das Turnier?", einheit: "Runden", wert: 5, tol: .01, dann: laeuft("t2", 3500, turnier, "32, 16, 8, 4, 2, 1: Das sind 5 Runden.", 92),
  ok: "2 · 2 · 2 · 2 · 2 = 32, also 2^5 = 32. Die Hochzahl ist die Zahl der Runden: 5.",
  fehler: [HF(16, "Du hast 32 durch 2 geteilt. Das sind die Leute, die nach Runde 1 noch dabei sind. Wie oft geht es so weiter?"), HF(6, "Zähl nur die Schritte von 1 bis 32: 1 auf 2, 2 auf 4 und so weiter."), HF(4, "2^4 = 16. Es fehlt noch einmal Verdoppeln."), HF(31, "31 Spiele sind es zusammen. Gefragt sind die Runden.")],
  sonst: "Verdopple so lange, bis du bei 32 bist. Zähl mit.", hilfen: ["Verdopple: 2, 4, 8 …", "2, 4, 8, 16, 32. Zähl, wie viele Zahlen das sind.", "Es sind 5 Zahlen, also 2^5 = 32."] });
$("a-turnier2").hidden = true;

/* ---------- 8 Üben ---------- */
const PLAN = ["wert", "rueck", "mal"], ARTEN = ["wert", "rueck", "mal", "geteilt", "hoch", "minus", "minus", "null", "basis", "summe"];
const WERTE = [[2, 3], [2, 4], [2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3], [6, 3], [10, 3], [10, 4]];
let richtig = 0, nr = 0, fig = {};
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), aus = (a, n) => Array(n).fill(a).join(" · "), Z = n => zahl(n, 4);
const pot = (a, n) => `${a}^{${n}}`, sauber = (alle, l) => alle.filter((f, i) => Math.abs(f[0] - l) > .002 && !alle.slice(0, i).some(g => Math.abs(g[0] - f[0]) < 1e-6)).map(([wert, text]) => ({ wert, text, tol: .001 }));
/* q: Bild und Frage mit „?“, l: Lösung, wie: so steht die Rechnung nach der Antwort darunter */
function neueAufgabe(art) {
  if (art === "wert") { const [a, n] = wuerfel(WERTE), l = a ** n; return { l, q: `${pot(a, n)} = ?`, frage: `Wie viel ist ${pot(a, n)}?`, wie: aus(a, n), ok: `${pot(a, n)} = ${aus(a, n)} = ${l}.`, sonst: `Schreib die Potenz aus: Wie oft steht die ${a} da?`,
    hilfen: [`Die ${a} steht ${n}‑mal da: ${aus(a, n)}.`, `${a} · ${a} = ${a * a}. Dann immer wieder mal ${a}.`, `${aus(a, n)} = ${l}.`],
    fehler: [[a * n, `Du hast ${a} · ${n} gerechnet. Die Hochzahl sagt, wie oft die ${a} dasteht, mit Malzeichen dazwischen.`], ...(a === n ? [] : [[n ** a, `Du hast ${pot(n, a)} gerechnet. Die große Zahl wird malgenommen, hier die ${a}.`]]), [a ** (n - 1), `Das ist ${pot(a, n - 1)}. Es fehlt noch einmal mal ${a}.`], [a ** (n + 1), `Das ist ${pot(a, n + 1)}. Da ist eine ${a} zu viel.`], [a + n, `Du hast ${a} + ${n} gerechnet. Hier wird malgenommen.`]],
    vor: { l: a * a, bild: [`${pot(a, n)} = ${aus(a, n)}`, `${a} · ${a} = ?`], frage: `Schritt 1 von 2: Wie viel ist ${a} · ${a}?`, ok: `${a} · ${a} = ${a * a}. ${pot(a, n)} heißt ${aus(a, n)}.`, hilfen: [`${pot(a, n)} heißt ${aus(a, n)}.`, `Die ersten beiden: ${a} · ${a} = ${a * a}.`], fehler: [[2 * a, `Das ist ${a} + ${a}. Gefragt ist ${a} · ${a}.`], [a * n, `Du hast ${a} · ${n} gerechnet. Gefragt ist ${a} · ${a}.`]], sonst: `Rechne nur ${a} · ${a}.` } }; }
  if (art === "rueck") { const [a, n] = wuerfel(WERTE), w = a ** n; return { l: n, q: `${a}^? = ${w}`, frage: `${a} hoch wie viel ist ${w}?`, wie: `${aus(a, n)} = ${w}`, ok: `${aus(a, n)} = ${w}. Die ${a} steht ${n}‑mal da, also ${pot(a, n)} = ${w}.`, sonst: `Mach die Probe: Nimm die ${a} so oft mal, wie deine Zahl sagt. Kommt ${w} heraus?`,
    hilfen: [`Fang klein an: ${a} · ${a} = ${a * a}. Nimm immer wieder mal ${a}, bis ${w} dasteht.`, `Die Ergebnisse sind: ${Array.from({ length: n }, (_, i) => a ** (i + 1)).join(", ")}.`, `Das sind ${n} Zahlen, also ${pot(a, n)}.`],
    fehler: [[w / a, `Du hast ${w} : ${a} gerechnet. Gesucht ist, wie oft die ${a} dasteht.`], [n - 1, `${pot(a, n - 1)} ist erst ${a ** (n - 1)}.`], [n + 1, `${pot(a, n + 1)} ist schon ${a ** (n + 1)}.`], [w, "Das ist der Wert. Gesucht ist die Hochzahl."]] }; }
  if (art === "mal") { const a = zwischen(2, 9), m = zwischen(2, 5), n = zwischen(2, 5), l = m + n; return { l, q: `${pot(a, m)} · ${pot(a, n)} = ${a}^?`, frage: HOCHFRAGE, wie: `${m} + ${n} = ${l}`, ok: `${m}‑mal die ${a} und noch ${n}‑mal die ${a}: ${m} + ${n} = ${l}.`, sonst: `Wie oft steht die ${a} insgesamt da?`,
    hilfen: [`${pot(a, m)} heißt: ${aus(a, m)}.`, `${pot(a, n)} heißt: ${aus(a, n)}.`, `Zusammen steht die ${a} ${m} + ${n} = ${l}‑mal da.`], fehler: [[m * n, `Du hast ${m} · ${n} gerechnet. Schreib beide Potenzen aus und zähl die ${a}.`], [a ** l, "Das ist der Wert. Gefragt ist nur die Hochzahl."], [Math.abs(m - n), "Du hast abgezogen. Das passt beim Teilen. Hier wird malgenommen."]] }; }
  if (art === "geteilt") { const a = zwischen(2, 9), n = zwischen(2, 4), l = zwischen(2, 4), m = n + l; return { l, q: `${pot(a, m)} : ${pot(a, n)} = ${a}^?`, frage: HOCHFRAGE, wie: `${m} − ${n} = ${l}`, ok: `Von ${m}‑mal der ${a} kürzen sich ${n} weg: ${m} − ${n} = ${l}.`, sonst: `Schreib es als Bruch und kürze. Wie oft bleibt die ${a} übrig?`,
    hilfen: [`Oben steht die ${a} ${m}‑mal, unten ${n}‑mal.`, `${n} davon kürzen sich weg.`, `${m} − ${n} = ${l}.`], fehler: [[m / n, `Du hast ${m} : ${n} gerechnet. Schreib es als Bruch und kürze.`], [m + n, "Du hast zusammengezählt. Das passt beim Malnehmen. Hier wird geteilt."], [a ** l, "Das ist der Wert. Gefragt ist nur die Hochzahl."]] }; }
  if (art === "hoch") { const a = zwischen(2, 9), m = zwischen(2, 5), n = zwischen(2, 4), l = m * n; return { l, q: `(${pot(a, m)})^{${n}} = ${a}^?`, frage: HOCHFRAGE, wie: `${m} · ${n} = ${l}`, ok: `Das sind ${n} Blöcke, in jedem steht die ${a} ${m}‑mal: ${m} · ${n} = ${l}.`, sonst: "Schreib die Blöcke aus und zähl nach.",
    hilfen: [`Die Klammer steht ${n}‑mal da: ${aus(pot(a, m), n)}.`, `In jedem Block steht die ${a} ${m}‑mal.`, `${m} · ${n} = ${l}.`], fehler: [[m + n, `Du hast ${m} + ${n} gerechnet. Es sind aber ${n} Blöcke mit je ${m}‑mal der ${a}.`], [m ** n, `Du hast ${pot(m, n)} gerechnet. Zähl die ${a} in allen Blöcken.`]] }; }
  if (art === "minus") { const [a, n] = wuerfel([[2, 3], [2, 4], [3, 2], [3, 3], [4, 2], [5, 2], [10, 2], [10, 3]]), kl = Math.random() < .6, w = a ** n, l = kl && n % 2 === 0 ? w : -w, s = kl ? `(−${a})^{${n}}` : `−${pot(a, n)}`; return { l, zeichen: true, q: `${s} = ?`, frage: `Wie viel ist ${s}?`, wie: kl ? aus(`(−${a})`, n) : `−(${aus(a, n)})`, ok: kl ? `Die Klammer steht ${n}‑mal da. ${n % 2 ? "Die Hochzahl ist ungerade, also bleibt ein Minus übrig" : "Die Hochzahl ist gerade, also wird es Plus"}: ${Z(l)}.` : `Ohne Klammer gehört die Hochzahl nur zur ${a}: ${pot(a, n)} = ${w}, dann das Minus davor: ${Z(l)}.`, sonst: "Was steht direkt vor der Hochzahl: eine Klammer oder nur die Zahl?",
    hilfen: [kl ? "Die Hochzahl gehört zur ganzen Klammer, mit dem Minus." : `Die Hochzahl gehört nur zur ${a}. Das Minus kommt danach.`, kl ? `Ausgeschrieben: ${aus(`(−${a})`, n)}.` : `${aus(a, n)} = ${w}.`, `Das ergibt ${Z(l)}.`],
    fehler: [[-l, kl ? "Die Zahl stimmt. Prüf das Vorzeichen: Je zwei Minus ergeben zusammen Plus." : "Die Zahl stimmt. Prüf das Vorzeichen: Hier ist keine Klammer."], [-a * n, `Du hast −${a} · ${n} gerechnet. Die Hochzahl sagt, wie oft die Zahl dasteht.`], [a * n, `Du hast ${a} · ${n} gerechnet. Die Hochzahl sagt, wie oft die Zahl dasteht.`]] }; }
  if (art === "null") { const eins = Math.random() < .5, a = eins ? wuerfel([2, 4, 5, 10]) : zwischen(3, 12), l = eins ? 1 / a : 1, s = eins ? `${a}^{−1}` : `${a}^0`; return { l, zeichen: true, q: `${s} = ?`, frage: `Wie viel ist ${s}?${eins ? " Du darfst eine Kommazahl oder einen Bruch eintippen." : ""}`, wie: eins ? `1 : ${a}` : `${a} : ${a}`, ok: eins ? `Von ${a}^0 = 1 geht es noch einmal durch ${a}: 1 : ${a} = 1/${a} = ${Z(l)}.` : `Von ${a}^1 = ${a} geht es einmal durch ${a}: ${a} : ${a} = 1.`, sonst: `Schreib das Muster auf: ${a}^2 = ${a * a}, ${a}^1 = ${a}. Was wird jedes Mal gerechnet?`,
    hilfen: [`Das Muster: ${a}^2 = ${a * a}, ${a}^1 = ${a}. Jedes Mal wird durch ${a} geteilt.`, `${a}^0 = ${a} : ${a} = 1.`, eins ? `${a}^{−1} = 1 : ${a} = ${Z(l)}.` : "Also 1."], fehler: [[0, `Teile im Muster weiter durch ${a}. Null kommt dabei nie heraus.`], [-a, `Du hast ${a} · (−1) gerechnet. Ein Minus in der Hochzahl heißt: noch einmal durch ${a} teilen.`], [a, `${a} ist ${a}^1.`], ...(eins ? [[1, `1 ist ${a}^0. Es geht noch einen Schritt weiter.`]] : []), [-1 / a, "Das Ergebnis ist keine Minuszahl. Du teilst 1 durch eine Zahl größer als 0."]] }; }
  if (art === "basis") { const [a, b] = wuerfel([[2, 5], [3, 2], [4, 5], [2, 4], [4, 25], [3, 10], [5, 6]]), n = zwischen(2, 4), l = a * b; return { l, q: `${pot(a, n)} · ${pot(b, n)} = ?^{${n}}`, frage: "Welche Grundzahl steht statt „?“", wie: `${a} · ${b} = ${l}`, ok: `Immer eine ${a} und eine ${b} bilden ein Paar: ${a} · ${b} = ${l}.`, sonst: `Bilde Paare: immer eine ${a} und eine ${b}.`,
    hilfen: ["Beide Hochzahlen sind gleich. Du darfst Paare bilden.", `Jedes Paar ist ${a} · ${b}.`, `${a} · ${b} = ${l}.`], fehler: [[a + b, `Du hast ${a} + ${b} gerechnet. Zwischen den Zahlen stehen Malzeichen.`], [l ** n, "Das ist der Wert. Gefragt ist nur die Grundzahl."]] }; }
  const a = wuerfel([2, 3, 4, 5, 10]), l = a * a + a ** 3; return { l, q: `${a}^2 + ${a}^3 = ?`, frage: `Wie viel ist ${a}^2 + ${a}^3?`, wie: `${a * a} + ${a ** 3}`, ok: `${a}^2 = ${a * a} und ${a}^3 = ${a ** 3}, zusammen ${l}. Bei Plus darfst du die Hochzahlen nicht zusammenzählen.`, sonst: "Rechne beide Potenzen einzeln aus. Dann zähl zusammen.",
    hilfen: [`${a}^2 = ${a} · ${a} = ${a * a}.`, `${a}^3 = ${a} · ${a} · ${a} = ${a ** 3}.`, `${a * a} + ${a ** 3} = ${l}.`], fehler: [[a ** 5, `Das ist ${a}^5. Zwischen den Potenzen steht aber ein Plus. Rechne beide einzeln aus.`], [a ** 6, `Das ist ${a}^6. Zwischen den Potenzen steht aber ein Plus. Rechne beide einzeln aus.`], [5 * a, "Die Hochzahl ist keine Zahl zum Malnehmen. Schreib beide Potenzen aus."]] };
}
function uebBild(a, geloest = false) {
  const add = leeren($("s7"), 230), lang = a.q.replace(/\^|[{}]/g, "").length, t = geloest ? a.q.replace("?", Z(a.l)) : a.q;
  if (geloest) { const hoch = a.q.includes("^?"); add(term([360, 90], hoch ? a.q.replace("^?", `^{${a.l}}`) : t, { g: Math.min(84, 1000 / lang) })); add(schrift([360, 184], a.wie, "")).style.fontSize = "44px"; } else add(term([360, 118], a.q, { g: Math.min(96, 1100 / lang) }));
}
/* Schritt 1: oben die ganze Aufgabe, groß darunter das, was jetzt gefragt ist */
function schrittBild([oben, jetzt]) { const add = leeren($("s7"), 230); add(term([360, 44], oben, { g: 44 })); add(term([360, 150], jetzt, { g: 92 })); $("s7").setAttribute("aria-label", alsText(jetzt)); }
let letzte = "";
const zufall = a => a.fehler.some(([w]) => Math.abs(w - a.l) < 1e-6); // ein Denkfehler ergibt zufällig die richtige Zahl: neu auslosen
const alsText = s => s.replace(/\^/g, " hoch ").replace(/[{}]/g, "").replace("?", "Fragezeichen");
function ueben() {
  const art = PLAN[nr] || wuerfel(ARTEN), gefuehrt = nr === 0; let a; nr++;
  do a = neueAufgabe(art); while (a.q === letzte || (gefuehrt && a.l > 300) || zufall(a) || (gefuehrt && a.vor && zufall(a.vor)));
  letzte = a.q; $("ueb-gegeben").textContent = ""; $("ueb-neu").classList.remove("haupt");
  const zaehlen = verraten => {
    uebBild(a, true);
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  const ganz = (schritt = "") => { uebBild(a); $("s7").setAttribute("aria-label", alsText(a.q)); fig = { l: a.l }; rechne($("a-ueben"), { frage: schritt + a.frage, einheit: "", zeichen: a.zeichen, offen: true, wert: a.l, tol: .0011, ok: a.ok, hilfen: a.hilfen, fehler: sauber(a.fehler, a.l), sonst: a.sonst, dann: (v, stufe) => zaehlen(stufe >= a.hilfen.length) }); };
  if (!gefuehrt) return ganz();
  const v = a.vor; fig = { l: v.l }; schrittBild(v.bild);
  rechne($("a-ueben"), { ...v, einheit: "", offen: true, wert: v.l, auch: a.l, tol: .001, fehler: sauber(v.fehler, v.l), dann: () => {
    if (Math.abs(lies($("a-ueben").querySelector("input").value) - v.l) > .01) { $("a-ueben").querySelector(".antwort").innerHTML = `<p><strong>Richtig.</strong> Das ist schon das Endergebnis: ${H(a.ok)}</p>`; return zaehlen(false); }
    $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> ${H(v.ok)}`; ganz("Schritt 2 von 2: "); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben); beimZeigen["buch-ueben"] = einmal(buchUeben);
window.pruefLoesung = () => fig.l; // für tools/pruefen.mjs

/* ---------- 9 Erwisch ihn ---------- */
fuss($("e1"), null, "", ["Wo steckt", "der Fehler?"]); $("e1").setAttribute("aria-label", "Ein Tischbein ganz nah. Bis zum Boden fehlen 2 Millimeter. Daneben liegt gefaltetes Papier. Wo steckt der Fehler in der Rechnung?");
fuss($("e2"), null, "", ["Wie viele", "Lagen?"]); $("e2").setAttribute("aria-label", "Ein Tischbein ganz nah. Daneben liegt Papier, 10‑mal gefaltet. Wie viele Lagen sind es?");
erwisch([["Nach 1‑mal falten sind es 2 Lagen.", "Diese Zeile stimmt. Jede Lage liegt danach zweimal da."], ["Nach 2‑mal falten sind es 2 · 2 = 4 Lagen.", "Diese Zeile stimmt. Aus 2 Lagen werden 4."], ["Nach 10‑mal falten sind es 2 · 10 = 20 Lagen.", null], ["20 Lagen sind 20 · 0,1 mm = 2 mm dick.", "2 mm ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: H("Nach 10‑mal falten sind es 2^{10} Lagen. Die 2 steht 10-mal da, immer mit mal."), 4: 0 }, tipp: "Rechne nach, wie viele Lagen es nach 3‑mal falten sind. Passt seine Rechnung dazu?", ok: H("Er hat 2 · 10 gerechnet statt 2^{10}. Es kommen nicht jedes Mal 2 Lagen dazu. Es werden jedes Mal doppelt so viele.") });
const waechst = t => { const k = Math.min(10, Math.floor(Math.max(0, t - 300) / 420)); fuss($("e2"), k, k === 10 ? "102,4 mm" : ""); };
rechne($("a-lagen10"), { frage: "Schritt 1 von 2: Wie viele Lagen sind es nach 10‑mal falten?", einheit: "Lagen", wert: 1024, auch: 102.4, tol: .01, offen: true, ok: "2^{10} = 1024 Lagen.",
  dann: () => { const e = $("a-lagen10").querySelector("input"); if (Math.abs(lies(e.value) - 102.4) > 1) { $("a-dick").hidden = false; fuss($("e2"), null, "", ["1024 Lagen:", "Wie dick?"]); $("e2").setAttribute("aria-label", FUSS); return; }
    const r = $("a-lagen10").querySelector(".antwort"); r.innerHTML = `<p><strong>Richtig.</strong> Das ist schon die Dicke in mm: ${H("2^{10} = 1024 Lagen")}, und 1024 · 0,1 mm = 102,4 mm. Das sind rund 10 cm.</p>`; geloest($("a-lagen10"), r); laeuft("e2", 4900, waechst, "Das 10‑mal gefaltete Papier ist 102,4 Millimeter dick.", 33)(); },
  fehler: [HF(20, "So hat der Professor gerechnet: 2 · 10. Es werden aber jedes Mal doppelt so viele."), HF(100, "Du hast 10^2 gerechnet. Verdoppelt wird mit 2, und zwar 10‑mal."), HF(512, "512 Lagen sind es nach 9‑mal falten."), HF(2048, "2048 Lagen sind es nach 11‑mal falten."), HF(128, "128 Lagen sind es nach 7‑mal falten."), HF(1.024, "Schreib die Zahl bitte ohne Punkt.")],
  sonst: "Verdopple 10‑mal hintereinander. Fang bei 1 an.", hilfen: ["Es werden jedes Mal doppelt so viele. Also steht die 2 in der Rechnung 10‑mal da: 2^{10}.", "Verdopple: 2, 4, 8, 16, 32. Das war 5‑mal.", "Weiter: 64, 128, 256, 512, 1024. Das war 10‑mal."] });
rechne($("a-dick"), { frage: "Schritt 2 von 2: Eine Lage ist 0,1 mm dick. Wie dick sind 1024 Lagen zusammen?", einheit: "mm", wert: 102.4, tol: .01,
  dann: () => laeuft("e2", 4900, waechst, "Das 10‑mal gefaltete Papier ist 102,4 Millimeter dick.", 33)(),
  ok: "1024 · 0,1 mm = 102,4 mm. Das sind rund 10 cm. Du hast die Aufgabe vom Professor gelöst.",
  fehler: [HF(10.24, "10,24 cm stimmt. Gefragt ist die Dicke in mm."), HF(1024, "So viele Lagen sind es. Jede ist aber nur 0,1 mm dick."), HF(10240, "Du hast durch 0,1 geteilt oder mal 10 gerechnet. Eine Lage ist dünner als 1 mm."), HF(2, "2 mm hat der Professor ausgerechnet. Er kam aber nur auf 20 Lagen."), HF(102, "Fast. Rechne genau, mit der Stelle nach dem Komma.")],
  sonst: "Jede Lage ist 0,1 mm dick. Nimm das mal 1024.", hilfen: ["10 Lagen sind zusammen 1 mm dick, denn 10 · 0,1 mm = 1 mm.", "Du musst also 1024 durch 10 teilen.", "1024 : 10 = 102,4. Das Papier ist 102,4 mm dick."] });
$("a-dick").hidden = true;
beimZeigen.ende = () => { const o = $("schaetzung"); if (tipp && o) o.textContent = `Geschätzt hattest du: ${tipp}.`; };

{ const svg = $("szene-ende").appendChild(el("svg", { viewBox: "110 100 600 380", role: "img", "aria-label": "Unter den Tischbeinen liegen Papierstapel, jeder rund 10 Zentimeter hoch. Der Tisch ist höher als vorher und steht trotzdem schief. Professor Daumen steht daneben, die Tasse hängt umgedreht auf seinem Kopf." }));
  zimmer(e => (svg.append(e), e), { stapel: 15, kipp: 1.6 }); const p = figur(svg, ["steht", { gesicht: "verlegen" }]); stelle(p, 210, BODEN);
  const c = el("g", { transform: `translate(212 ${BODEN - 268}) rotate(172) scale(1.5)` }); c.append(el("path", { d: "M12 -20q14 0 12 9q-2 7 -13 6", fill: "none", stroke: "#b3261e", "stroke-width": 4 }), el("path", { d: "M-13 -26H13L10 0H-10Z", fill: "#d6402b" })); svg.append(c);
  const y = BODEN - 15, hell = (p, t, a) => { const s = schrift(p, t, "", a); s.style.cssText = "fill:#24221f;stroke:#fff;font-size:28px"; svg.append(s); };
  svg.append(el("path", { d: `M500 ${y}V${y - 98}m-9 0h18m-18 98h18M676 ${BODEN}V${y}m-8 0h16m-16 15h16`, fill: "none", stroke: "#24221f", "stroke-width": 3 })); hell([514, y - 46], "75 cm", "start"); hell([696, BODEN + 34], "Stapel: 102,4 mm", "end");
  $("blase-ende").textContent = "Professor Daumen: „Vier Stapel. Er wackelt wie vorher.“"; $("blase-ende").hidden = false; }
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-lagen3", { satz: "„3-mal geht leicht. Ab 7-mal wird es Sport.“" });
nachHilfe("a-minus1", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen" });
starten();
