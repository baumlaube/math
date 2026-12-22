"use strict";
let profAn = true;
const seite = id => $(id);

/* ---------- 1 Schatten ---------- */
$("stab").oninput = () => {
  const roh = +$("stab").value, x = Math.abs(roh - 5) <= .5 ? 5 : roh, t = $("stab-text"); // rastet ein, am Handy ist genaues Schieben schwer
  schattenszene($("s1"), { stab: x, seite: 0 });
  t.classList.toggle("gut", x === 5); $("stab").setAttribute("aria-valuetext", x < 5 ? "Schatten zu weit links" : x > 5 ? "zu weit rechts" : "passt");
  t.innerHTML = x < 5 ? "Der Schatten vom Stab ist noch zu weit links." : x > 5 ? "Zu weit. Die Sonne trifft den Stab nicht mehr." : 'Genau. Dieser Punkt heißt <strong class="z">Schattenspitze</strong>.';
  if (x === 5) fertigMit(seite("schatten-1"));
};
const drehen = w => schattenszene($("s1b"), { stab: 5, seite: w });
/* Dreht sich beim Aufschlagen von selbst, ein Extra-Klick wäre einer zu viel. */
let drehLauf = 0;
const drehStart = () => {
  const lauf = ++drehLauf, ende = () => { drehen(1); $("nach-drehen").hidden = false; fertigMit(seite("schatten-2")); };
  if (ruhig) return ende();
  drehen(0);
  const start = performance.now() + 700; // kurz stehen lassen, damit man das alte Bild wiedererkennt
  (function schritt(nun) {
    if (lauf !== drehLauf) return;
    const t = Math.min(Math.max((nun - start) / 2600, 0), 1);
    drehen(t * t * (3 - 2 * t));
    t < 1 ? requestAnimationFrame(schritt) : ende();
  })(0);
};
$("drehen").onclick = drehStart;

/* ---------- 2 Baum ---------- */
const s2 = (id, stufen, hoehe) => schattenszene($(id), { seite: 1, masse: true, stufen, hoehe });
s2("s2-1", 0); s2("s2-2", 1); s2("s2-3", 2); s2("s3-1", 4, 8); s2("s3-2", 0, 8);
aufgabe($("a-schatten"), {
  frage: "Von der Schattenspitze bis zum Baum sind es", wert: 20,
  ok: "5 + 15 = 20. Gemessen wird ab der Schattenspitze.",
  fehler: [{ wert: 15, text: "15 m sind es nur vom Stab bis zum Baum. Der Schatten geht aber weiter, bis zur Schattenspitze ganz links." },
    { wert: 10, text: "Du hast 15 minus 5 gerechnet. Schau ins Bild: Die beiden Strecken liegen hintereinander." }],
  sonst: "Schau auf die Linie unter dem Bild. Sie geht von der Schattenspitze bis zum Baum.",
  hilfen: ["Leg den Finger auf die Schattenspitze ganz links. Fahr damit bis zum Baum.", "An welchen zwei Zahlen bist du vorbeigekommen?", "5 + 15 = 20."]
});
  aufgabe($("a-zehn"), {
    frage: "Nach 5 m ist der Sonnenstrahl 2 m hoch. Und nach 10 m?", wert: 4,
    ok: "Pro 5 m Schatten kommen 2 m Höhe dazu.",
    fehler: [{ wert: 7, text: "Du hast 5 dazugezählt, weil der Schatten um 5 länger wird. Die Höhe wächst aber langsamer: 2 m auf 5 m Schatten." }],
    sonst: "10 m sind zweimal 5 m. Wie oft kommen dann die 2 m Höhe?",
    hilfen: ["Die Linie steigt überall gleich steil.", "Bei den ersten 5 m steigt sie um 2 m. Um wie viel steigt sie bei den nächsten 5 m?", "2 + 2 = 4."]
  });
  aufgabe($("a-baum"), {
    frage: "Der Schatten ist 20 m lang. Und der Baum?", wert: 8,
    ok: "In 20 m stecken vier Stücke mit 5 m. Also 4 · 2 m.",
    fehler: [{ wert: 6, text: "6 m gehören zu 15 m Schatten. Der Baum steht aber 20 m von der Schattenspitze weg." },
      { wert: 50, text: "50 m ist zu hoch. Der Stab ist kürzer als sein Schatten, der Baum auch." },
      { wert: 17, text: "Du hast 15 dazugezählt. Die Höhe wächst aber langsamer: 2 m auf 5 m Schatten." }],
    sonst: "Wie viele Stücke mit 5 m stecken in 20 m? So oft kommen 2 m Höhe.",
    hilfen: ["Teil den Schatten in Stücke zu 5 m. Wie viele Stücke sind es?", "Zu jedem Stück gehören 2 m Höhe. Wie viel ist das zusammen?", "Es sind 4 Stücke: 4 · 2 = 8."],
    dann: () => s2("s2-3", 4, 8)
  });
schattenszene($("s2b"), { seite: 1, masse: true, hoehe: 8, marke: 15 });
auswahl($("a-warum"), { frage: "Welche Höhe sind die 6 m?",
  antworten: [["Die Höhe vom Baum", false, "Schau auf den lila Strich. Er steht nicht beim Baum."],
    ["Die Höhe vom Sonnenstrahl vor dem Baum", true, "Das Dreieck beginnt an der Schattenspitze. Von dort sind es 20 m bis zum Baum, nicht 15."],
    ["Die Höhe vom Stab", false, "Der Stab ist 2 m hoch."]] });

/* ---------- 3 Zwei Wege ---------- */
aufgabe($("a-mast"), {
  frage: "Wie hoch ist der Fahnenmast?", wert: 7.5,
  ok: "Schatten: 2 + 8 = 10 m. Das ist 5-mal so lang wie beim Stab. Und 5 · 1,5 = 7,5.",
  dann: () => { const s = el("svg", { role: "img", "aria-label": "So kann deine Skizze aussehen." }); figur(s, { za: 2, zc: 10, zb: 2.5, ab: 1.5, namen: false, text: { ZA: "2 m", AC: "8 m", AB: "1,5 m", CD: "7,5 m" } }); s.style.width = "100%"; $("a-mast").firstChild.append(s); },
  fehler: [{ wert: 6, text: "Du hast mit 8 m gerechnet. Das ist nur die Strecke vom Stab zum Mast. Wie lang ist der ganze Schatten ab der Schattenspitze?" },
    { wert: 13.3, tol: .1, text: "Mach die Probe: Der Stab ist kürzer als sein Schatten. Dein Mast ist aber länger als sein Schatten von 10 m. Wahrscheinlich hast du malgenommen statt geteilt." },
    { wert: 10.7, tol: .1, text: "Zwei Dinge: Der ganze Schatten ist länger als 8 m. Und mach die Probe: Der Mast muss kürzer sein als sein Schatten." },
    { wert: 6.67, tol: .08, text: "Der ganze Schatten mit 10 m stimmt. Aber 10 : 1,5 vergleicht Schatten mit Höhe. Vergleiche Schatten mit Schatten: Wie oft passen 2 m in 10 m?" },
    { wert: 10, text: "10 m ist der ganze Schatten. Guter Zwischenschritt. Jetzt fehlt noch die Höhe." },
    { wert: 9.5, text: "Du hast 8 dazugezählt. Hier wird aber vergrößert: Wie oft passt der kleine Schatten in den großen?" }],
  sonst: n => n > 10 ? "Mach die Probe: Der Stab ist kürzer als sein Schatten. Dann muss auch der Mast kürzer sein als sein Schatten." : "Such in deiner Skizze zuerst den ganzen Schatten vom Mast.",
  hilfen: ["Zeichne den Boden. Mach links einen Punkt: Das ist die Schattenspitze. Wo steht der Stab? Wo steht der Mast?", "Wie weit ist es von der Schattenspitze bis zum Mast?", "Wie oft passt der kleine Schatten in den großen? So oft passt auch der Stab in den Mast.", "2 + 8 = 10. Und 10 : 2 = 5. Also 5 · 1,5 = 7,5."]
});

/* ---------- 4 Schief ---------- */
function kipp() {
  const svg = $("s4"), w = +$("kippen").value * Math.PI / 180, nurBaum = document.querySelector("[name=was]:checked").value === "baum";
  const m = 23, P = (x, y) => [90 + x * m, 325 - y * m], wa = nurBaum ? Math.PI / 2 : w;
  const B = [5 + 2 * Math.cos(wa), 2 * Math.sin(wa)], st = B[1] / B[0];
  const l = 20 * st / (Math.sin(w) - st * Math.cos(w)), D = [20 + l * Math.cos(w), l * Math.sin(w)];
  svg.setAttribute("viewBox", "0 0 720 380"); svg.replaceChildren();
  const add = e => svg.append(e), Z = P(0, 0);
  add(el("polygon", { points: punkte([Z, P(20, 0), P(...D)]), fill: "var(--gross)", opacity: .1 }));
  add(el("polygon", { points: punkte([Z, P(5, 0), P(...B)]), fill: "var(--klein)", opacity: .25 }));
  add(linie(P(-1, 0), P(24, 0), { stroke: "#6d8f55", "stroke-width": 4 }));
  add(linie(Z, P(D[0] * 1.06, D[1] * 1.06), { stroke: "#d99a00", "stroke-width": 3 }));
  add(linie(P(5, 0), P(...B), { stroke: "var(--klein)", "stroke-width": 9 }));
  add(linie(P(20, 0), P(...D), { stroke: "var(--gross)", "stroke-width": 9 }));
  add(el("circle", { cx: Z[0], cy: Z[1], r: 7, fill: "var(--z)" }));
  add(schrift([P(5, 0)[0], 354], "Stab", "t-klein")); add(schrift([P(20, 0)[0], 354], "Baum", "t-gross"));
  const passt = Math.abs(l - 8) < .05; $("kippen").setAttribute("aria-valuetext", passt ? "Rechnung stimmt" : "Rechnung stimmt nicht");
  $("kipp-werte").innerHTML = `<span>Vom Schatten her: 20 : 5 = <strong>4</strong></span><span>Baum : Stab = ${zahl(l, 1)} : 2 = <strong>${zahl(+l.toFixed(1) / 2, 2)}</strong></span><span>${passt ? "Beide Male 4. Die Rechnung stimmt." : "Nicht dasselbe. Die Rechnung stimmt nicht mehr."}</span>`;
}
$("kippen").oninput = kipp;
document.querySelectorAll("[name=was]").forEach(r => r.onchange = () => { if (r.value === "baum" && r.checked && Math.abs($("kippen").value - 90) < 10) $("kippen").value = 65; kipp(); });
auswahl($("a-schief"), {
  frage: "Was muss stimmen, damit du so rechnen darfst?",
  antworten: [["Stab und Baum müssen einen rechten Winkel zum Boden haben.", false, "Kipp beide zusammen. Der rechte Winkel ist weg, und die Rechnung stimmt trotzdem."],
    ["Stab und Baum müssen parallel sein, also gleich schief.", true, "Gleich schief heißt: parallel. Dann stimmt die Rechnung."],
    ["Stab und Baum müssen gleich lang sein.", false, "Dann bräuchtest du nicht mehr zu rechnen. Schau dir an, was passiert, wenn nur der Baum kippt."]]
});

/* ---------- 5 Buchstaben ---------- */
const s5 = (id, baum) => figur($(id), { za: 5, zc: 20, zb: Math.sqrt(29), ab: 2, baum, text: { ZA: "5", AC: "15", AB: "2", CD: "8" } });
s5("s5-1", true); s5("s5-2", true); s5("s5-3", false); s5("s5-4", false);
auswahl($("a-buch1"), { frage: "Welcher Buchstabe ist die Schattenspitze?",
  antworten: [["A", false, "Bei A steht der Stab auf dem Boden."], ["Z", true, "Z steht für Zentrum. Dort beginnen beide Linien."], ["D", false, "D ist ganz oben, an der Spitze vom Baum."]] });
auswahl($("a-buch2"), { frage: "Welche Strecke ist der Baum?",
  antworten: [["AB", false, "AB ist kurz und steht näher bei Z. Das ist der Stab."], ["ZD", false, "ZD ist die lange schräge Linie, der Sonnenstrahl."], ["CD", true, "C ist unten am Boden, D ist die Spitze."]] });
auswahl($("a-buch3"), { frage: "Jetzt ohne Baum. Welche Strecke ist der ganze Schatten?",
  antworten: [["AC", false, "AC geht nur vom Stab bis zum Baum. Der Schatten reicht bis zur Schattenspitze."], ["ZC", true, "Von der Schattenspitze Z bis zum Fuß vom Baum. Also 5 + 15 = 20."], ["ZA", false, "ZA ist der Schatten vom Stab."]] });

const L = s => `|<span class="ol">${s}</span>|`;
const bruch = (o, u) => `<span class="bruch"><i>${o}</i><i>${u}</i></span>`;
const eine = id => figur($(id), { za: 4, zc: 12, zb: 5, ab: 3, text: { ZA: "4", AC: "8", ZB: "5", BD: "y", AB: "3", CD: "x" } });
eine("s6-1"); eine("s6-2"); eine("s6-3"); eine("s6-4");
aufgabe($("a-k"), { frage: "Wie viel Mal so groß ist das große Dreieck?", einheit: "mal", wert: 3,
    ok: "Ab Z gemessen: ZC = 4 + 8 = 12 und ZA = 4. Und 12 : 4 = 3.",
    fehler: [{ wert: 2, text: "Du hast 8 : 4 gerechnet. Die 8 geht aber nur von A bis C. Beide Dreiecke beginnen bei Z. Wie weit ist es von Z bis C?" }],
    sonst: "Vergleiche zwei Strecken, die beide bei Z beginnen: ZA und ZC.",
    hilfen: ["Wo beginnen beide Dreiecke?", "Wie weit ist es von Z bis C? Du musst zwei Zahlen zusammenzählen.", "Wie oft passt ZA in ZC?", "ZC = 4 + 8 = 12. Und 12 : 4 = 3."] });
aufgabe($("a-x"), { frage: "Wie lang ist x?", einheit: "cm", wert: 9,
      ok: "x ist die große Seite CD, also 3-mal so lang wie AB: 3 · 3 = 9.",
      fehler: [{ wert: 6, text: "Du hast 2-mal gerechnet, mit dem Stück AC. Das große Dreieck ist aber 3-mal so groß." }],
      sonst: "x ist „der Baum“. Welche Strecke ist „der Stab“?",
      hilfen: ["Welche Strecke im kleinen Dreieck ist parallel zu x?", "Das ist AB mit 3 cm. Das große Dreieck ist 3-mal so groß.", "3 · 3 = 9."] });
aufgabe($("a-y"), { frage: "Wie lang ist y? Es geht nur von B bis D.", einheit: "cm", wert: 10,
        ok: "Ab Z gemessen: ZD = 3 · 5 = 15. Davon ist ZB schon 5. Also 15 − 5 = 10.",
        fehler: [{ wert: 15, text: "15 stimmt für die ganze Strecke von Z bis D. y beginnt aber erst bei B." }],
        sonst: "Rechne zuerst die ganze Strecke von Z bis D aus.",
        hilfen: ["Wie lang ist die ganze Strecke von Z bis D? Sie ist 3-mal so lang wie ZB.", "Welches Stück davon gehört nicht zu y?", "3 · 5 = 15. Und 15 − 5 = 10."] });
function bruchBauen() {
  const ziel = $("a-bruch");
  ziel.innerHTML = `<div class="aufgabe"><div class="bau"><span class="bruch"><i><span class="platz"></span></i><i>${L("AB")}</i></span> = <span class="bruch"><i><span class="platz"></span></i><i>${L("ZA")}</i></span></div><div class="knoepfe"></div><div class="antwort" role="status"></div></div>`;
  const plaetze = ziel.querySelectorAll(".platz"), aus = ziel.querySelector(".antwort"), soll = ["CD", "ZC"];
  let i = 0;
  aus.textContent = "Links oben: Welche Strecke gehört zu AB?";
  for (const n of ["AC", "CD", "ZC"]) {
    const b = document.createElement("button"); b.type = "button"; b.innerHTML = L(n);
    b.onclick = () => {
      if (i > 1) return;
      if (n !== soll[i]) {
        aus.className = "antwort hinweis";
        aus.textContent = n === "AC" ? "AC beginnt nicht bei Z und ist keine Seite vom großen Dreieck." : i === 0 ? "ZC gehört zu ZA, die liegen beide unten. Zu AB gehört die parallele Strecke." : "CD hast du schon. Zu ZA gehört die lange Strecke auf derselben Linie.";
        return;
      }
      plaetze[i].innerHTML = L(n); plaetze[i].style.borderStyle = "solid"; b.disabled = true; i++;
      aus.className = "antwort ok"; aus.textContent = i === 1 ? "Genau, groß durch klein. Jetzt rechts oben: Welche Strecke gehört zu ZA?" : "Fertig. Links groß durch klein, rechts groß durch klein.";
      if (i === 2) {
        geloest(ziel, aus);
      }
    };
    ziel.querySelector(".knoepfe").append(b);
  }
}

bruchBauen();
const zeileHeft = (a, b = "") => `<p>${a}${b && ` <span class="neben">${b}</span>`}</p>`;
$("heft-x").innerHTML = zeileHeft(`${bruch(L("CD"), L("AB"))} = ${bruch(L("ZC"), L("ZA"))}`) + zeileHeft(`${bruch("x", "3")} = ${bruch("12", "4")}`, "ZC = 4 + 8 = 12") + zeileHeft("x = 3 · 3 = <strong>9</strong>", "beide Seiten mal 3");
$("heft-y").innerHTML = zeileHeft(`${bruch(L("ZD"), L("ZB"))} = ${bruch(L("ZC"), L("ZA"))}`) + zeileHeft(`${bruch(L("ZD"), "5")} = ${bruch("12", "4")}`) + zeileHeft(`${L("ZD")} = 3 · 5 = 15`, "beide Seiten mal 5") + zeileHeft("y = 15 − 5 = <strong>10</strong>", "ohne ZB");

/* ---------- Zeichnen ---------- */
const BAU = [["Zeichne eine Linie, mindestens 12 cm lang. Mach fast ganz links einen Punkt und schreib Z daran."],
  ["Miss von Z aus 4 cm. Dort ist A. Miss noch einmal von Z aus, jetzt 10 cm. Dort ist C."],
  ["Zeichne bei A einen Strich nach oben, genau 2 cm lang. Er darf ein bisschen schief sein, aber nicht flach. Am Ende ist B.", "Geh bei A auf der Kästchenlinie genau 2 cm nach oben. Das sind 4 Kästchen. Am Ende ist B."],
  ["Zeichne eine lange Linie von Z durch B."],
  ["Leg die lange Kante vom Geodreieck an AB. Schieb es nach rechts bis C. Die parallelen Hilfslinien auf dem Geodreieck müssen dabei zu AB passen. Zieh den Strich. Wo er die obere Linie trifft, ist D.", "Geh bei C auf der Kästchenlinie gerade nach oben, bis zur oberen Linie. Dort ist D."],
  ["Miss jetzt auf deinem Papier von C bis D."]];
const karo = () => document.querySelector("[name=papier]:checked").value === "karo";
let bau = 0;
function bauen() {
  const svg = $("s6"), m = 50, P = (x, y) => [80 + x * m, 330 - y * m], w = (karo() ? 90 : 72) * Math.PI / 180;
  const A = [4, 0], C = [10, 0], B = [4 + 2 * Math.cos(w), 2 * Math.sin(w)], D = B.map(v => v * 2.5);
  svg.setAttribute("viewBox", "0 0 720 440"); svg.replaceChildren();
  const add = e => svg.append(e), neu = i => ({ stroke: bau === i ? "var(--klein)" : "var(--text)", "stroke-width": bau === i ? 5 : 3 });
  const pkt = (p, n, dx, dy) => { const q = P(...p); add(el("circle", { cx: q[0], cy: q[1], r: 5, fill: "var(--text)" })); add(schrift([q[0] + dx, q[1] + dy], n)); };
  add(linie(P(0, 0), P(12, 0), neu(0)));
  if (bau >= 3) add(linie(P(0, 0), P(D[0] * 1.08, D[1] * 1.08), neu(3)));
  if (bau >= 2) add(linie(P(...A), P(...B), neu(2)));
  if (bau === 4) for (const u of [.25, .5, .75]) { const x = 4 + 6 * u; add(linie(P(x, 0), P(x + 2.2 * Math.cos(w), 2.2 * Math.sin(w)), { stroke: "var(--klein)", "stroke-width": 2, "stroke-dasharray": "5 7", opacity: .7 })); }
  if (bau >= 4) add(linie(P(...C), P(...D), neu(4)));
  pkt([0, 0], "Z", -24, 0);
  if (bau >= 1) { pkt(A, "A", 0, 30); pkt(C, "C", 0, 30); }
  if (bau === 1) { add(schrift(P(2, .45), "4 cm")); add(linie(P(0, -1.5), P(10, -1.5), { stroke: "var(--klein)", "stroke-width": 2 })); for (const x of [0, 10]) add(linie(P(x, -1.35), P(x, -1.65), { stroke: "var(--klein)", "stroke-width": 2 })); add(schrift(P(5, -1.5), "10 cm", "t-klein")); }
  if (bau >= 2) pkt(B, "B", -8, -28);
  if (bau >= 4) pkt(D, "D", -8, -28);
  if (bau === 2) add(schrift([P(4.3, 1)[0] + 40, P(0, 1)[1]], "2 cm"));
  if (bau === 5) add(schrift([P(10.8, 0)[0] + 38, P(0, 2.4)[1]], "? cm", "t-gross"));
  $("bau-text").textContent = `${bau + 1} von ${BAU.length}: ${BAU[bau][karo() ? 1 : 0] || BAU[bau][0]}`;
  $("bau-zurueck").disabled = bau === 0; $("bau-weiter").hidden = bau === BAU.length - 1;
  if (bau === BAU.length - 1 && $("a-papier").hidden) aufgabe($("a-papier"), {
    frage: "Wie lang ist CD auf deinem Papier?", einheit: "cm", wert: 5, tol: .2,
    ok: "Es kommt immer 5 cm heraus, auch wenn AB schief steht. Rechnung: 10 : 4 = 2,5 und 2,5 · 2 cm = 5 cm.",
    fehler: [{ wert: 3, tol: .25, text: "Bei 3 cm liegt C vielleicht nur 6 cm von Z weg. Miss nach: Von Z bis C müssen es 10 cm sein." },
      { wert: 7, tol: .25, text: "Bei 7 cm liegt C wahrscheinlich 14 cm von Z weg. Die 10 cm misst man ab Z, nicht ab A." },
      { wert: 2, tol: .2, text: "2 cm ist die Strecke AB. Gesucht ist die lange Strecke von C bis D." },
      { wert: 5, tol: .7, text: "Ganz nah dran. Meistens ist die Parallele ein bisschen verrutscht. Leg das Geodreieck noch einmal an AB an und schieb es zu C." }],
    sonst: "Prüf drei Dinge: Von Z bis A sind es 4 cm. Von Z bis C sind es 10 cm. AB und CD sind parallel.",
    hilfen: ["Miss nach: Von Z bis A 4 cm, von Z bis C 10 cm, von A bis B 2 cm.", "Prüf mit dem Geodreieck, ob CD parallel zu AB ist.", "Du kannst auch rechnen: 10 : 4 = 2,5. Also ist CD 2,5-mal so lang wie AB. Das sind 5 cm."],
    
  });
}
document.querySelectorAll("[name=papier]").forEach(x => x.onchange = bauen);
$("bau-weiter").onclick = () => { bau++; bauen(); };
$("bau-zurueck").onclick = () => { bau--; bauen(); };

/* ---------- Üben ---------- */
const wuerfel = a => a[Math.floor(Math.random() * a.length)];
const rund = (n, st = 2) => Math.round(n * 10 ** st + 1e-7) / 10 ** st;
/* Gesucht: x = CD, y = BD, ab = AB (rückwärts), ac = AC (Parallelen gegeben). */
const LOESUNG = { x: a => a.ab * a.k, y: a => a.zb * (a.k - 1), ab: a => a.ab, ac: a => a.za * (a.k - 1) };
function neueZahlen(art, stufe) {
  for (;;) {
    const za = wuerfel([2, 3, 4, 5, 6]), ac = wuerfel(stufe === "leicht" ? [2, 3, 4, 5, 6, 8, 9, 10, 12] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
    const zc = za + ac, k = zc / za, halb = stufe === "leicht" ? 0 : wuerfel([0, .5]);
    const zb = za + wuerfel([-1, 1, 2]) + halb, ab = wuerfel([2, 3, 4, 5]) + halb, cd = ab * k;
    const c = (za * za + zb * zb - ab * ab) / (2 * za * zb), beiA = (za * za + ab * ab - zb * zb) / (2 * za * ab);
    if (zc > 16 || zb < 2 || ab === za || c < Math.cos(1.05) || c > Math.cos(.42) || Math.abs(beiA) > Math.cos(50 * Math.PI / 180)) continue;
    const a = { za, ac, zc, k, zb, ab, cd }, l = LOESUNG[art](a), glatt = n => Math.abs(n * 10 - Math.round(n * 10)) < 1e-9;
    if (stufe === "leicht" ? k % 1 || k > 4 || !glatt(l) : stufe === "krumm" ? glatt(l) || art === "ab" || art === "ac" : !glatt(k * 10) || !glatt(l) || !glatt(cd)) continue;
    // Kein typischer Irrweg darf zufällig die richtige Lösung treffen
    if (irrwege(art, a).some(f => Math.abs(f.wert - l) < .11)) continue;
    return a;
  }
}
function irrwege(art, a) {
  const z = n => zahl(n, 1), { za, ac, zc, k, zb, ab, cd } = a;
  const alle = {
    x: [{ wert: ab * ac / za, text: `Du hast mit AC = ${z(ac)} gerechnet. AC beginnt nicht bei Z. Wie weit ist es von Z bis C?` },
      { wert: zc * za / ab, text: "Vergleiche ZC mit ZA, also zwei Strecken auf derselben Linie. Und mach die Probe: Passt die Größe?" },
      { wert: ab / k, text: "Du hast geteilt. CD ist aber im großen Dreieck, also länger als AB." },
      { wert: zc, text: `${z(zc)} ist die ganze Strecke von Z bis C. Guter Zwischenschritt. Wie oft passt ZA hinein?` },
      { wert: ab + ac, text: "Du hast dazugezählt. Gefragt ist aber: Wie viel Mal so groß?" }],
    y: [{ wert: zb * k, text: `${z(zb * k)} ist die ganze Strecke von Z bis D. y beginnt erst bei B. Was musst du noch wegnehmen?` },
      { wert: za * zb / ac, text: "Du hast andersherum geteilt. Rechne zuerst: Wie viel Mal so lang wie ZA ist ZC?" },
      { wert: ac + zb - za, text: "Du hast mit plus und minus gerechnet. Gefragt ist aber: Wie viel Mal so groß?" }],
    ab: [{ wert: cd * k, text: "Du hast malgenommen. AB ist aber im kleinen Dreieck. Vom großen zum kleinen geht es zurück, also geteilt." },
      { wert: cd * za / ac, text: `Du hast mit AC = ${z(ac)} gerechnet. AC beginnt nicht bei Z. Wie weit ist es von Z bis C?` }],
    ac: [{ wert: zc, text: `${z(zc)} ist die ganze Strecke von Z bis C. Gesucht ist nur das Stück von A bis C.` },
      { wert: za / k, text: "Du hast geteilt. Von ZA zu ZC wird es aber größer." }]
  }[art];
  return alle.filter((f, i) => !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .11));
}
const PLAN = [["x", "leicht"], ["y", "leicht", "gleich"], ["x", "leicht", "dreh"], ["y", "mittel", "dreh"], ["ab", "mittel", "dreh"], ["ac", "mittel", "dreh"]];
let richtig = 0, nr = 0, fig = null;
const DREHUNGEN = [20, 90, 150, 180, 200, 270, 330];
function zuEng(svg) {
  const k = [...svg.querySelectorAll("text")].map(t => t.getBBox());
  return k.some((p, i) => k.slice(i + 1).some(q => p.x < q.x + q.width && q.x < p.x + p.width && p.y + 6 < q.y + q.height - 6 && q.y + 6 < p.y + p.height - 6));
}
function ueben(versuch = 0) {
  const [art, stufe, wie] = PLAN[nr] || (Math.random() < .3 ? [wuerfel(["x", "y"]), "krumm", "dreh"] : [wuerfel(["x", "y", "ab", "ac"]), "mittel", "dreh"]);
  const gefuehrt = nr < 3; nr++;
  const gleich = wie === "gleich" && fig && !irrwege("y", fig.a).some(f => Math.abs(f.wert - LOESUNG.y(fig.a)) < .11);
  if (!gleich) fig = { a: neueZahlen(art, stufe), dreh: wie === "dreh" ? wuerfel(DREHUNGEN) : 0, spiegel: wie === "dreh" && Math.random() < .5 };
  const a = fig.a, z = n => zahl(n, 1), l = LOESUNG[art](a), kk = z(a.k) === zahl(a.k, 6) ? z(a.k) : `(${z(a.zc)} : ${z(a.za)})`;
  const ganz = nr > 4 && art !== "ac" && Math.random() < .5; // ZC direkt gegeben statt AC
  const text = { ZA: z(a.za) }, gegeben = [["AB ∥ CD"], ["ZA", a.za]];
  if (art !== "ac") { text[ganz ? "ZC" : "AC"] = ganz ? z(a.zc) : z(a.ac); gegeben.push(ganz ? ["ZC", a.zc] : ["AC", a.ac]); }
  if (art === "x") { text.AB = z(a.ab); text.CD = "x"; gegeben.push(["AB", a.ab]); }
  if (art === "y") { text.ZB = z(a.zb); text.BD = "y"; gegeben.push(["ZB", a.zb]); }
  if (art === "ab") { text.AB = "x"; text.CD = z(a.cd); gegeben.push(["CD", a.cd]); }
  if (art === "ac") { text.AC = "y"; text.AB = z(a.ab); text.CD = z(a.cd); gegeben.push(["AB", a.ab], ["CD", a.cd]); }
  // Beschriftungen dürfen sich nicht berühren: sonst anders drehen, notfalls neue Zahlen
  const male = () => figur($("s7"), { za: a.za, zc: a.zc, zb: a.zb, ab: a.ab, text, dreh: fig.dreh, spiegel: fig.spiegel, hoehe: ganz ? 460 : 400 });
  male();
  for (let i = 0; i < 12 && wie === "dreh" && zuEng($("s7")); i++) { fig.dreh = wuerfel(DREHUNGEN); fig.spiegel = Math.random() < .5; male(); }
  if (!gleich && versuch < 25 && zuEng($("s7"))) { nr--; return ueben(versuch + 1); }
  const satz = gegeben.map(([n, w]) => w == null ? n : `${n} = ${z(w)} cm`).join(", ");
  $("ueb-gegeben").textContent = (gleich ? "Noch einmal dieselbe Figur, andere Frage. " : "") + "Gegeben: " + satz + "."; $("s7").setAttribute("aria-label", "Strahlensatz-Figur. " + satz);
  $("ueb-neu").classList.remove("haupt");
  const summe = ganz ? `ZC = ${z(a.zc)}` : `ZC = ${z(a.za)} + ${z(a.ac)} = ${z(a.zc)}`;
  const heft = (o1, u1, o2, u2, erg) => `<br>Im Heft: ${bruch(o1, u1)} = ${bruch(o2, u2)}, also ${erg}.`;
  const r1 = rund(l, 1), gl = Math.abs(l - r1) < 1e-9 ? "=" : "≈";
  const S = {
    x: { frage: "Wie lang ist x, also CD?", ok: `${summe}. CD ist ${kk}-mal so lang wie AB: ${kk} · ${z(a.ab)} ${gl} ${z(l)}.` + heft("x", z(a.ab), z(a.zc), z(a.za), `x ${gl} ${z(l)}`),
      sonst: n => n <= a.ab ? "CD gehört zum großen Dreieck. Es muss länger sein als AB." : "Such zuerst die ganze Strecke von Z bis C.",
      hilfen: ["Such Z. Dort beginnen beide Dreiecke. Welche Strecke ist parallel zu x?", ganz ? "Wie oft passt ZA in ZC?" : "Wie weit ist es von Z bis C? Und wie oft passt ZA hinein?", `${summe}. Das ist ${kk}-mal so lang wie ZA. Also ist auch x ${kk}-mal so lang wie AB.`, `${kk} · ${z(a.ab)} ${gl} ${z(l)}.`] },
    y: { frage: "Wie lang ist y, also das Stück von B bis D?", ok: `ZD ist ${kk}-mal so lang wie ZB: ${kk} · ${z(a.zb)} ${gl} ${z(a.zb * a.k)}. Davon ZB weg: y ${gl} ${z(l)}.` + heft("|<span class='ol'>ZD</span>|", z(a.zb), z(a.zc), z(a.za), `ZD ${gl} ${z(a.zb * a.k)} und y ${gl} ${z(l)}`),
      sonst: "Rechne zuerst die ganze Strecke von Z bis D aus. y ist ein Teil davon.",
      hilfen: ["Such Z. Wie viel Mal so groß ist das große Dreieck?", `${summe}. Das ist ${kk}-mal so lang wie ZA. Wie lang ist dann die ganze Strecke ZD?`, "Welches Stück von ZD gehört nicht zu y?", `ZD ${gl} ${z(a.zb * a.k)}. Minus ZB: y ${gl} ${z(l)}.`] },
    ab: { frage: "Wie lang ist x, also AB?", ok: `${summe}. Das große Dreieck ist ${kk}-mal so groß. Zurück zum kleinen: ${z(a.cd)} : ${kk} = ${z(l)}.` + heft("x", z(a.cd), z(a.za), z(a.zc), `x = ${z(l)}`),
      sonst: n => n >= a.cd ? "AB gehört zum kleinen Dreieck. Es muss kürzer sein als CD." : "Rechne zuerst: Wie viel Mal so groß ist das große Dreieck?",
      hilfen: ["Diesmal ist die kleine Strecke gesucht. Wird x größer oder kleiner als CD?", "Wie viel Mal so lang wie ZA ist ZC?", `${summe}. Das ist ${kk}-mal so lang wie ZA. Vom großen zum kleinen Dreieck geht es zurück. Mal oder geteilt?`, `${z(a.cd)} : ${kk} = ${z(l)}.`] },
    ac: { frage: "Wie lang ist y, also das Stück von A bis C?", ok: `CD ist ${kk}-mal so lang wie AB. Also ist ZC = ${kk} · ${z(a.za)} = ${z(a.zc)}. Davon ZA weg: y = ${z(l)}.` + heft("|<span class='ol'>ZC</span>|", z(a.za), z(a.cd), z(a.ab), `ZC = ${z(a.zc)} und y = ${z(l)}`),
      sonst: "Diesmal zeigen dir AB und CD, wie viel Mal so groß das große Dreieck ist.",
      hilfen: ["Welche zwei Seiten von den Dreiecken kennst du beide?", "Wie oft passt AB in CD?", `CD ist ${kk}-mal so lang wie AB. Wie lang ist dann ZC?`, `ZC = ${z(a.zc)}. Minus ZA: y = ${z(l)}.`] }
  }[art];
  const rundHinweis = gl === "≈" ? " Runde auf eine Stelle nach dem Komma." : "";
  const lang = () => aufgabe($("a-ueben"), { ...S, offen: true, frage: S.frage + rundHinweis, einheit: "cm", wert: gl === "≈" ? r1 : l, auch: l, tol: .02, fehler: irrwege(art, a).map(f => ({ ...f, tol: .055 })),
    dann: () => {
      richtig++;
      $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, kommen jetzt schwerere.` : `${richtig} von 3 richtig.`;
      if (richtig >= 3) fertigMit(seite("ueben"));
      $("ueb-neu").classList.add("haupt");
    } });
  if (!gefuehrt || gleich) return lang();
  aufgabe($("a-ueben"), { offen: true, frage: "Zuerst: Wie viel Mal so groß ist das große Dreieck?", einheit: "mal", wert: a.k,
    ok: `${summe}, und ${z(a.zc)} : ${z(a.za)} = ${kk}.`,
    fehler: [{ wert: a.ac / a.za, text: `Du hast ${z(a.ac)} : ${z(a.za)} gerechnet. AC beginnt aber nicht bei Z. Wie weit ist es von Z bis C?` }],
    sonst: "Vergleiche zwei Strecken, die beide bei Z beginnen und auf derselben Linie liegen.",
    hilfen: ["Such Z. Wie weit ist es von Z bis C?", "Wie oft passt ZA in diese Strecke?", `${summe}. Und ${z(a.zc)} : ${z(a.za)} = ${kk}.`],
    dann: () => { const w = $("ueb-gegeben"); w.textContent += ` Das große Dreieck ist ${kk}-mal so groß.`; lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };

/* ---------- 8 Erwisch ihn ---------- */
const ZEILEN = [["Der Schatten vom Stab ist 3 : 2 = 1,5-mal so lang wie der Stab.", "Diese Zeile stimmt."],
  ["Der ganze Schatten von der Tanne ist 3 + 12 = 15 m lang.", "Diese Zeile stimmt."],
  ["Also rechne ich für die Tanne 15 · 1,5.", null],
  ["Die Tanne ist 22,5 m hoch.", "Falsch, ja. Aber der Fehler passiert schon vorher."]];
let daneben = 0;
ZEILEN.forEach(([t, r], i) => {
  const li = document.createElement("li"), b = document.createElement("button");
  b.type = "button"; b.textContent = `${i + 1}. ${t}`;
  b.onclick = () => {
    const m = $("zeilen-text");
    if (m.classList.contains("ok")) return;
    if (r) { daneben++; m.className = "antwort hinweis"; m.textContent = r + (daneben >= 2 ? " Tipp: Ist der Stab kürzer oder länger als sein Schatten?" : ""); return; }
    b.className = "falsch"; b.textContent = "✗ " + b.textContent; m.className = "antwort ok";
    m.innerHTML = "<p><strong>Erwischt!</strong> Mal 1,5 geht von der Höhe zum Schatten. Er sucht die Höhe. Also muss er teilen.</p>";
    geloest($("zeilen"), m);
  };
  li.append(b); $("zeilen").append(li);
});
aufgabe($("a-erwisch"), {
  frage: "Wie hoch ist die Tanne?", wert: 10,
  ok: "15 : 1,5 = 10. Probe: Der Stab ist kürzer als sein Schatten, die Tanne mit 10 m auch.",
  fehler: [{ wert: 22.5, text: "Das ist sein Ergebnis. Teile durch 1,5 statt malzunehmen." }, { wert: 8, text: "Du hast mit 12 m gerechnet. Der ganze Schatten ist 15 m lang." }],
  sonst: "Der Schatten ist 15 m lang. Er ist 1,5-mal so lang wie die Tanne hoch ist.",
  hilfen: ["Der Schatten ist 15 m lang.", "Der Schatten ist immer 1,5-mal so lang wie die Höhe. Von der Höhe zum Schatten: mal 1,5. Zurück: geteilt durch 1,5.", "15 : 1,5 = 10."],
  
});

/* ---------- Wörter zum Antippen ---------- */
woerterAntippen({
  parallel: ["Zwei Linien laufen in dieselbe Richtung, wie Schienen. Sie treffen sich nie.", bildchen('<path d="M20 60L50 10M70 60L100 10"/>')],
  Striche: ["|<span class='ol'>CD</span>| heißt: die Länge von C bis D. Der Strich darüber sagt „Strecke“, die Striche daneben sagen „Länge“.", bildchen('<path d="M15 40H105M15 30v20M105 30v20"/>')],
  Geodreieck: ["Ein Lineal in Dreiecksform. Damit misst du Winkel und zeichnest parallele Linien.", bildchen('<path d="M10 60H110L60 10Z"/><path d="M30 50H90M42 40H78" stroke-width="2"/>')]
});

/* ---------- Start ---------- */
/* Erste Seite: Auf derselben Bühne läuft erst der Film, dann ist der Schüler mit dem Stab dran. */
const s1Seite = $("schatten-1"), filmPfeil = document.createElement("button");
filmPfeil.type = "button"; filmPfeil.className = "pfeil nur-film"; s1Seite.querySelector(".rahmen").append(filmPfeil);
const stabDran = () => { teichLauf++; s1Seite.classList.remove("film"); };
$("film-weiter").onclick = filmPfeil.onclick = () => { stabDran(); $("stab-auftrag").focus({ preventScroll: true }); };
const teich = () => {
  if (!profAn) return stabDran();
  s1Seite.classList.add("film"); $("zwischen").hidden = true; stellen(filmPfeil, false);
  szeneTeich($("szene-teich"), $("blase-teich"), () => { $("zwischen").hidden = false; });
  const bild = $("szene-teich").firstChild; bild.setAttribute("viewBox", "0 -60 720 360"); bild.style.background = "#cdeafc"; // gleich groß wie die Stab-Szene
};
$("teich-nochmal").onclick = $("film-nochmal").onclick = teich;
$("prof-aus").onclick = e => {
  profAn = !profAn; document.body.classList.toggle("ohne-prof", !profAn);
  const b = e.currentTarget; b.dataset.symbol = profAn ? "x" : "chalkboard-teacher"; b.title = profAn ? "Professor ausblenden" : "Professor einblenden"; b.setAttribute("aria-label", b.title);
  symboleSetzen(b.parentNode); teich();
};
const einmal = f => Object.assign(f, { einmal: true });
beimZeigen["schatten-1"] = einmal(teich);
beimZeigen["schatten-2"] = einmal(drehStart);
beimZeigen["baum-4"] = einmal(() => szeneRettung($("szene-rettung"), $("blase-rettung"), "„Acht Meter. Und du bist trocken geblieben.“"));
beimZeigen["ende"] = einmal(() => szeneEnde($("szene-ende"), $("blase-ende"), "„Zehn Meter. Das wusste ich. Ich wollte nur sehen, ob du es auch weißt.“"));
beimZeigen["ueben"] = einmal(() => ueben()); // erst sichtbar lassen sich Beschriftungen messen
$("stab").oninput(); drehen(0); kipp(); bauen();
starten();
