"use strict";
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
const mitFrage = (id, frage, stufen = 0) => schattenszene($(id), { seite: 1, masse: true, stufen, frage });
mitFrage("s2-1", { bis: 20, lang: "?" }); mitFrage("s2-2", { bis: 10, lang: "10 m", hoch: "?" }); mitFrage("s2-3", { bis: 20, lang: "20 m", baum: "?" }, 2);
aufgabe($("a-schatten"), {
  frage: "Von der Schattenspitze bis zum Baum sind es", wert: 20,
  ok: "5 + 15 = 20. Gemessen wird ab der Schattenspitze.", dann: () => mitFrage("s2-1", { bis: 20, lang: "20 m" }),
  fehler: [{ wert: 15, text: "15 m sind es nur vom Stab bis zum Baum. Der Schatten geht aber weiter, bis zur Schattenspitze ganz links." },
    { wert: 10, text: "Du hast 15 minus 5 gerechnet. Schau ins Bild: Die beiden Strecken liegen hintereinander." }],
  sonst: "Schau auf die Linie unter dem Bild. Sie geht von der Schattenspitze bis zum Baum.",
  hilfen: ["Leg den Finger auf die Schattenspitze ganz links. Fahr damit bis zum Baum.", "An welchen zwei Zahlen bist du vorbeigekommen?", "5 + 15 = 20."]
});
  aufgabe($("a-zehn"), {
    frage: "Die Laterne steht 10 m von der Schattenspitze weg. Wie hoch ist sie?", wert: 4,
    ok: "Ihr Schatten ist doppelt so lang wie der vom Stab. Also ist sie doppelt so hoch: 2 · 2 m.", dann: () => mitFrage("s2-2", { bis: 10, lang: "10 m", hoch: "4 m" }, 2),
    fehler: [{ wert: 7, text: "Du hast 5 dazugezählt, weil der Schatten 5 m länger ist. Aber zu 5 m Schatten gehören nur 2 m Höhe." }, { wert: 2, text: "2 m ist der Stab. Die Laterne hat einen längeren Schatten, also ist sie höher." }],
    sonst: "Vergleiche die Schatten: 5 m beim Stab, 10 m bei der Laterne.",
    hilfen: ["Der Stab hat 5 m Schatten. Die Laterne hat 10 m Schatten.", "10 m sind zweimal 5 m. Der Schatten ist doppelt so lang. Und die Laterne?", "Doppelt so hoch wie der Stab: 2 · 2 = 4."]
  });
  aufgabe($("a-baum"), {
    frage: "Der Schatten vom Baum ist 20 m lang. Der Baum ist so hoch:", wert: 8,
    ok: "In 20 m stecken vier Stücke mit 5 m. Also 4 · 2 m.",
    fehler: [{ wert: 6, text: "6 m gehören zu 15 m Schatten. Der Baum steht aber 20 m von der Schattenspitze weg." },
      { wert: 50, text: "Dann wäre der Baum höher, als sein Schatten lang ist. Der Stab ist aber kürzer als sein Schatten. Also muss es beim Baum auch so sein." },
      { wert: 17, text: "Du hast 15 dazugezählt. Die Höhe wächst aber langsamer: 2 m auf 5 m Schatten." }],
    sonst: "Wie viele Stücke mit 5 m stecken in 20 m? So oft kommen 2 m Höhe.",
    hilfen: ["Teile den Schatten in Stücke zu 5 m. Wie viele Stücke sind es?", "Zu jedem Stück gehören 2 m Höhe. Wie viel ist das zusammen?", "Es sind 4 Stücke: 4 · 2 = 8."],
    dann: () => mitFrage("s2-3", { bis: 20, lang: "20 m", baum: "8 m" }, 4)
  });

/* ---------- 3 Zwei Wege ---------- */
mitFrage("s3-1", { bis: 20, lang: "20 m", kurz: true });
/* Der Schatten vom Stab passt 4-mal in den Schatten vom Baum. In der Szene von der Seite ist 1 m = 27 Pixel, die Schattenspitze liegt bei 65. */
const BODEN = x => 65 + 27 * x;
function schattenAnlegen(t) {
  const svg = $("s3-1"), k = { stroke: "var(--klein)", "stroke-width": 5 }, orte = [], da = anlegen(t, 4, 400, 900, (i, wo) => orte.push(wo));
  mitFrage("s3-1", { bis: 20, lang: "20 m", kurz: true }, da);
  for (const wo of orte) {
    const [a, b] = [BODEN(wo * 5), BODEN(wo * 5 + 5)]; svg.append(linie([a, 318], [b, 318], k)); for (const x of [a, b]) svg.append(linie([x, 309], [x, 327], k));
    if (wo && Number.isInteger(wo)) svg.append(schrift([(a + b) / 2, 342], "5 m", "t-klein"));
  }
}
/* Der Stab passt 4-mal übereinander in die Höhe vom Baum. */
function staebeStapeln(t) {
  const svg = $("s3-1b"), f = i => weich(t, 400 + i * 800, 750), fertig = f(3) === 1;
  mitFrage("s3-1b", { bis: 20, lang: "20 m", baum: fertig ? "8 m" : "?", kurz: true, stapel: fertig ? 4 : -1 }); // -1: noch kein Stab, aber schon Platz dafür
  if (!fertig) for (let i = 0; i < 4; i++) if (f(i)) { const [x, y] = misch([BODEN(5), 258], [BODEN(20) + 56, 258 - 54 * i], f(i)); svg.append(linie([x, y - 22], [x, y + 22], { stroke: "var(--klein)", "stroke-width": 10 })); }
}
aufgabe($("a-oft"), {
  frage: "Der Schatten vom Baum ist so viel Mal so lang wie der Schatten vom Stab:", einheit: "mal", wert: 4,
  ok: "5 m passen 4-mal in 20 m: 20 : 5 = 4.", dann: () => bewegung($("s3-1"), 3300, schattenAnlegen),
  fehler: [{ wert: 15, text: "Du hast minus gerechnet. Gefragt ist: Wie oft passen 5 m in 20 m?" }, { wert: 3, text: "Du hast mit 15 m gerechnet. Der ganze Schatten ist 20 m lang." }, { wert: .25, text: "Du hast andersherum geteilt. Gefragt ist: Wie oft passen 5 m in 20 m?" }, { wert: 100, text: "Du hast malgenommen. Gefragt ist: Wie oft passen 5 m in 20 m?" }, { wert: 10, text: "Du hast mit der Höhe vom Stab gerechnet. Vergleiche hier nur die beiden Schatten: 5 m und 20 m." }],
  sonst: "Vergleiche nur die beiden Schatten: 5 m und 20 m. Wie oft passt der kleine in den großen?",
  hilfen: ["Der Schatten vom Stab ist 5 m lang, der vom Baum 20 m.", "Zähl in 5er-Schritten bis 20: 5, 10, 15, 20.", "Das sind 4 Schritte: 20 : 5 = 4."]
});
mitFrage("s3-1b", { bis: 20, lang: "20 m", baum: "?", kurz: true });
auswahl($("a-hoch"), { frage: "Was gilt dann für die Höhe vom Baum?", dann: () => bewegung($("s3-1b"), 3700, staebeStapeln), antworten: [
  ["Er ist 4-mal so hoch wie der Stab.", true, "Schatten 4-mal so lang, Höhe 4-mal so hoch. Du nimmst die Höhe vom Stab einfach mal 4: 4 · 2 m = 8 m."],
  ["Er ist 4 m höher als der Stab.", false, "Dann wäre er 6 m hoch. Der Schatten ist aber nicht 4 m länger, sondern 4-mal so lang."],
  ["Er ist 4-mal so hoch wie sein Schatten.", false, "Dann wäre er 80 m hoch. Vergleiche den Baum mit dem Stab, nicht mit seinem Schatten."]] });
mitFrage("s3-2", { bis: 20, lang: "20 m", baum: "?", kurz: true });
meterbild($("s3-m"), "?");
aufgabe($("a-meter"), {
  frage: "Wie viel Höhe gehört zu 1 m Schatten?", wert: .4, tol: .001,
  ok: "Die 2 m Höhe verteilen sich gleichmäßig auf 5 Stücke: 2 : 5 = 0,4.",
  dann: () => meterbild($("s3-m"), "0,4 m"),
  fehler: [{ wert: 2.5, text: "Du hast 5 : 2 gerechnet. 2,5 m wäre höher als der Stab. Verteil die 2 m Höhe auf 5 Stücke." }, { wert: 2, text: "2 m Höhe gehören zum ganzen Schatten, also zu 5 m." }, { wert: 1, text: "Dann wäre der Stab 5 m hoch. Er ist aber nur 2 m hoch." }, { wert: .5, text: "Fast. Dann wäre der Stab 2,5 m hoch. Teile genau: 2 : 5." }, { wert: 4, text: "Das Komma fehlt: 4 m wäre höher als der Stab." }],
  sonst: "Im Bild sind es 5 gleiche Stücke Schatten. Zusammen gehören 2 m Höhe dazu.",
  hilfen: ["Der Schatten ist in 5 gleiche Stücke geteilt. Zu jedem Stück gehört gleich viel Höhe.", "Zusammen sind es 2 m Höhe. Verteil sie auf 5 Stücke.", "2 m sind 200 cm. 200 : 5 = 40 cm. Das sind 0,4 m."]
});
aufgabe($("a-zwanzig"), {
  frage: "Der Schatten vom Baum ist 20 m lang. Wie hoch ist der Baum?", wert: 8,
  ok: "20-mal 0,4 m: 20 · 0,4 = 8. Dasselbe wie bei Weg 1. Nimm den Weg, der dir leichter fällt.",
  dann: () => mitFrage("s3-2", { bis: 20, lang: "20 m", baum: "8 m", kurz: true }),
  fehler: [{ wert: 6, text: "Du hast mit 15 m gerechnet. Bis zur Schattenspitze sind es 20 m." }, { wert: 80, text: "Das Komma ist verrutscht. 0,4 ist weniger als 1, also kommt weniger als 20 heraus." }, { wert: .8, text: "Das Komma ist verrutscht. Zu 2 m Schatten gehören 0,8 m. Der Schatten ist aber 20 m lang." }, { wert: 50, text: "Du hast geteilt. Zu jedem Meter gehören aber 0,4 m, und es sind 20 Meter." }, { wert: 20.4, text: "Du hast dazugezählt. Die 0,4 m gehören aber zu jedem Meter, also 20-mal." }],
  sonst: "Zu jedem Meter gehören 0,4 m Höhe. Wie viele Meter Schatten sind es?",
  hilfen: ["Zu 1 m Schatten gehören 0,4 m. Zu 2 m gehören 0,8 m.", "Zu 10 m gehören 4 m. Und zu 20 m?", "20 · 0,4 = 8."]
});
mitFrage("s3-3", { bis: 20, lang: "20 m", baum: "?", kurz: true });
auswahl($("a-mal"), { frage: "Der Schatten vom Baum ist 20 m lang. Wie rechnest du die Höhe aus?", dann: () => mitFrage("s3-3", { bis: 20, lang: "20 m", baum: "8 m", kurz: true }), antworten: [
  ["20 · 2,5 = 50", false, "Dann wäre der Baum höher, als sein Schatten lang ist. Der Stab ist aber kürzer als sein Schatten. Also muss es beim Baum auch so sein."],
  ["20 : 2,5 = 8", true, "Die Höhe ist kürzer als der Schatten. Also geteilt. Zum Schatten hin wäre es mal."]] });
dachbild($("s3-d"), "?");
aufgabe($("a-dach"), {
  frage: "Wie hoch ist die Dachschräge 1 m von der linken Dachkante entfernt?", wert: .2, tol: .001,
  ok: "1 m Höhe verteilt sich auf 5 Stücke: 1 : 5 = 0,2. Das sind 20 cm. Es geht also mit jeder geraden Schräge.",
  dann: () => dachbild($("s3-d"), "0,2 m"),
  fehler: [{ wert: 20, text: "20 cm stimmt. Schreib es in Metern: 100 cm sind 1 m." }, { wert: 5, text: "Du hast 5 : 1 gerechnet. Dann wäre das Dach am Anfang höher als am Giebel." }, { wert: .4, text: "0,4 m war es beim Stab. Das Dach ist flacher: nur 1 m Höhe auf 5 m." }, { wert: 1, text: "1 m hoch ist das Dach erst am Giebel, nach 5 m." }, { wert: 2, text: "Das Komma fehlt. 2 m wäre höher als der Giebel." }],
  sonst: "Teile die 5 m in 5 gleiche Stücke. Zusammen geht es 1 m nach oben.",
  hilfen: ["Das Dach steigt überall gleich steil. Teile die 5 m in 5 gleiche Stücke.", "Zusammen steigt es 1 m. Verteil das auf die 5 Stücke.", "1 m sind 100 cm. 100 : 5 = 20 cm. Das sind 0,2 m."]
});
aufgabe($("a-mast"), {
  frage: "Wie hoch ist der Fahnenmast?", wert: 7.5,
  ok: "Der ganze Schatten ist 2 + 8 = 10 m lang. Das ist 5-mal so lang wie beim Stab. Also ist der Mast 5-mal so hoch wie der Stab: 5 · 1,5 m = 7,5 m.",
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
    ["Stab und Baum müssen gleich lang sein.", false, "Dann bräuchtest du nicht mehr zu rechnen. Schau dir an, was passiert, wenn nur der Baum kippt."],
    ["Stab und Baum müssen parallel sein, also gleich schief.", true, "Gleich schief heißt: parallel. Dann stimmt die Rechnung."]]
});

/* ---------- 5 Buchstaben ---------- */
const s5 = (id, baum, gross = false) => figur($(id), { gross, za: 5, zc: 20, zb: Math.sqrt(29), ab: 2, baum, text: { ZA: "5", AC: "15", AB: "2", CD: "8" } });
s5("s5-1", true); s5("s5-2", true); s5("s5-3", false); s5("s5-4", false, true);
function zentrum(t) {
  const svg = $("s5-1"), Z = s5("s5-1", true).Z, name = schrift([14, Z[1] - 52], "Zentrum", "t-z", "start"); svg.append(name);
  nameFliegt(name, t, 300, [300, 80], [svg.querySelector('circle[fill="var(--z)"]')]);
  for (const l of svg.querySelectorAll('line[stroke="var(--text)"]')) blinkt(l, t, 2100); // dort beginnen beide Linien
}
auswahl($("a-buch1"), { frage: "Welcher Buchstabe steht an der Schattenspitze?", dann: () => bewegung($("s5-1"), 3000, zentrum),
  antworten: [["A", false, "Bei A steht der Stab auf dem Boden."], ["Z", true, "Z steht für Zentrum. Dort beginnen beide Linien."], ["D", false, "D ist ganz oben, an der Spitze vom Baum."]] });
auswahl($("a-buch2"), { frage: "Welche Strecke ist der Baum?",
  antworten: [["AB", false, "AB ist kurz und steht näher bei Z. Das ist der Stab."], ["ZD", false, "ZD ist die lange schräge Linie, der Sonnenstrahl."], ["CD", true, "C ist unten am Boden, D ist die Spitze."]] });
auswahl($("a-buch3"), { frage: "CD ist der Baum. Welche Strecke ist sein ganzer Schatten?",
  antworten: [["ZC", true, "Von der Schattenspitze Z bis zum Fuß vom Baum. Also 5 + 15 = 20."], ["AC", false, "AC geht nur vom Stab bis zum Baum. Der Schatten reicht bis zur Schattenspitze."], ["ZA", false, "ZA ist der Schatten vom Stab."]] });

const eine = id => figur($(id), { za: 4, zc: 12, zb: 5, ab: 2, text: { ZA: "4", AC: "8", ZB: "5", BD: "y", AB: "2", CD: "x" } });
const bild = (id, text, gross = false) => figur($(id), { za: 4, zc: 12, zb: 5, ab: 2, text, gross, hoehe: text.ZC ? 480 : 380 });
bild("s6-0", { ZA: "4", AC: "8", ZC: "?" }, true); bild("s6-1", { ZA: "4", ZC: "12" }, true);
bild("s6-2", { AB: "2", CD: "x" }); bild("s6-3", { ZB: "5", BD: "y" }); eine("s6-4");
aufgabe($("a-zc"), { frage: "Wie lang ist die untere Seite vom großen Dreieck, also ZC?", einheit: "cm", wert: 12,
    ok: "Sie geht von Z bis C: 4 + 8 = 12.", dann: () => bild("s6-0", { ZA: "4", AC: "8", ZC: "12" }, true),
    fehler: [{ wert: 8, text: "8 ist nur das Stück von A bis C. Das große Dreieck beginnt aber schon bei Z." }, { wert: 4, text: "4 ist ZA, die untere Seite vom kleinen Dreieck. Das große geht bis C." }, { wert: 32, text: "Du hast malgenommen. Die beiden Stücke liegen hintereinander." }],
    sonst: "Fahr mit dem Finger von Z bis C. An welchen zwei Zahlen kommst du vorbei?",
    hilfen: ["Fahr mit dem Finger von Z nach rechts bis C.", "Du kommst an zwei Stücken vorbei: 4 und 8.", "4 + 8 = 12."] });
aufgabe($("a-k"), { frage: "ZC ist so viel Mal so lang wie ZA:", einheit: "mal", wert: 3,
    ok: "4 passt 3-mal in 12: 12 : 4 = 3.", dann: () => bewegung($("s6-1"), 2600, t => {
      const svg = $("s6-1"), p = bild("s6-1", { ZA: "4", ZC: "12" }, true), d = [p.A[0] - p.Z[0], p.A[1] - p.Z[1]], l = Math.hypot(...d), n = [-d[1] / l, d[0] / l], ort = q => [p.Z[0] + d[0] * q, p.Z[1] + d[1] * q];
      const da = anlegen(t, 3, 400, 1000, (i, q) => {
        svg.append(linie(ort(q), ort(q + 1), { stroke: "var(--klein)", "stroke-width": 11, "stroke-linecap": "butt" })); if (i && Number.isInteger(q)) svg.append(schrift([ort(q + .5)[0] + n[0] * 32, ort(q + .5)[1] + n[1] * 32], "4"));
      });
      for (const q of [1, 2]) if (q < da) naht(e => svg.append(e), ort(q), n);
    }),
    fehler: [{ wert: 2, text: "Du hast 8 : 4 gerechnet. 8 ist nur das Stück von A bis C. ZC ist 12 lang." }, { wert: 8, text: "Du hast minus gerechnet. Gefragt ist: Wie oft passt 4 in 12?" }],
    sonst: "ZA ist 4 und ZC ist 12. Wie oft passt 4 in 12?",
    hilfen: ["ZA ist die untere Seite vom kleinen Dreieck, ZC die vom großen.", "Wie oft passt 4 in 12?", "12 : 4 = 3."] });
aufgabe($("a-x"), { frage: "Wie lang ist x?", einheit: "cm", wert: 6,
      ok: "x ist CD, und AB ist 2 cm lang: 3 · 2 = 6.",
      fehler: [{ wert: 3, text: "3 ist nicht die Länge. CD ist 3-mal so lang wie AB. Und AB ist 2 cm lang." }, { wert: 4, text: "Du hast 2-mal gerechnet. CD ist aber 3-mal so lang wie AB." }, { wert: 5, text: "Du hast 3 dazugezählt. Es heißt aber 3-mal, also malnehmen." }],
      sonst: "x ist die Strecke CD. Sie ist 3-mal so lang wie AB. Wie lang ist AB?",
      hilfen: ["Welche Strecke im kleinen Dreieck ist parallel zu x?", "Das ist AB mit 2 cm. CD ist 3-mal so lang wie AB.", "3 · 2 = 6."] });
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
  aus.textContent = "Links oben: Welche Strecke im großen Dreieck passt zu AB?";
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
      aus.className = "antwort ok"; aus.textContent = i === 1 ? "Genau, groß durch klein. Jetzt rechts oben: Welche Strecke im großen Dreieck passt zu ZA?" : "Fertig. Links groß durch klein, rechts groß durch klein.";
      if (i === 2) {
        geloest(ziel, aus);
      }
    };
    ziel.querySelector(".knoepfe").append(b);
  }
}

bruchBauen();
figur($("s6-5"), { za: 4, zc: 12, zb: 5, ab: 2, text: { ZA: "4", AC: "8", AB: "2", CD: "x" } }); figur($("s6-6"), { za: 4, zc: 12, zb: 5, ab: 2, text: { ZA: "4", AC: "8", ZB: "5", BD: "y" } });
/* Die beiden Sätze: verglichene Strecken dick hinterlegt */
const satzbild = (id, paare, text) => { const s = $(id), p = figur(s, { za: 4, zc: 12, zb: 5, ab: 2, text, hoehe: 330 });
  for (const [a, b] of paare) s.children[1].after(linie(p[a], p[b], { stroke: "var(--z)", "stroke-width": 20, opacity: .3 })); };
satzbild("s6-7", ["ZC", "ZD"], { BD: "y" }); satzbild("s6-8", ["AB", "CD", "ZC"], { CD: "x" });
$("satz-1").innerHTML = `${bruch(L("ZD"), L("ZB"))} = ${bruch(L("ZC"), L("ZA"))}`; $("satz-2").innerHTML = `${bruch(L("CD"), L("AB"))} = ${bruch(L("ZC"), L("ZA"))}`;
figur($("s6-9"), { za: 3, zc: 9, zb: 5, ab: 4, text: { ZA: "3", AC: "6", CD: "12", AB: "?" } });
auswahl($("a-satz"), { frage: "Du suchst AB. Gegeben sind ZA, AC und CD. Welchen Strahlensatz nimmst du?", antworten: [
  ["Den 1. Strahlensatz", false, "Im 1. Strahlensatz kommen nur Strecken auf den beiden Strahlen vor. Liegt AB auf einem Strahl?"],
  ["Den 2. Strahlensatz", true, "AB und CD sind die Parallelen. Sie kommen nur im 2. Strahlensatz vor."]] });
$("heft-x").innerHTML = heftSchritte([
  ["Teile lang durch kurz: CD durch AB und ZC durch ZA. Beide Male kommt dasselbe heraus.", `${bruch(L("CD"), L("AB"))} = ${bruch(L("ZC"), L("ZA"))}`],
  ["Setz die Zahlen ein. ZC ist die ganze Strecke: 4 + 8 = 12.", `${bruch("x", "2")} = ${bruch("12", "4")}`],
  ["Rechne die rechte Seite aus: 12 : 4 = 3.", `${bruch("x", "2")} = 3`],
  ["Links steht noch „geteilt durch 2“. Das hebst du mit „mal 2“ auf, und zwar links und rechts vom Gleichheitszeichen.", "x = 3 · 2 = 6"]]);
$("heft-y").innerHTML = heftSchritte([
  ["Teile lang durch kurz: ZD durch ZB und ZC durch ZA. Miss immer ab Z.", `${bruch(L("ZD"), L("ZB"))} = ${bruch(L("ZC"), L("ZA"))}`],
  ["Setz die Zahlen ein.", `${bruch(L("ZD"), "5")} = ${bruch("12", "4")}`],
  ["Rechne die rechte Seite aus: 12 : 4 = 3.", `${bruch(L("ZD"), "5")} = 3`],
  ["Links steht noch „geteilt durch 5“. Rechne links und rechts mal 5.", `${L("ZD")} = 3 · 5 = 15`],
  ["y ist nur das Stück von B bis D. Zieh ZB ab.", "y = 15 − 5 = 10"]]);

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
      { wert: ab + ac, text: "Du hast dazugezählt. Gefragt ist aber: Wie viel Mal so lang?" }],
    y: [{ wert: zb * k, text: `${z(zb * k)} ist die ganze Strecke von Z bis D. y beginnt erst bei B. Was musst du noch wegnehmen?` },
      { wert: za * zb / ac, text: "Du hast andersherum geteilt. Rechne zuerst: Wie viel Mal so lang wie ZA ist ZC?" },
      { wert: ac + zb - za, text: "Du hast mit plus und minus gerechnet. Gefragt ist aber: Wie viel Mal so lang?" }],
    ab: [{ wert: cd * k, text: "Du hast malgenommen. AB ist aber im kleinen Dreieck. Vom großen zum kleinen geht es zurück, also geteilt." },
      { wert: cd * za / ac, text: `Du hast mit AC = ${z(ac)} gerechnet. AC beginnt nicht bei Z. Wie weit ist es von Z bis C?` }],
    ac: [{ wert: zc, text: `${z(zc)} ist die ganze Strecke von Z bis C. Gesucht ist nur das Stück von A bis C.` },
      { wert: za / k, text: "Du hast geteilt. Von ZA zu ZC wird es aber größer." }]
  }[art];
  return alle.filter((f, i) => !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));
}
const PLAN = [["x", "leicht"], ["y", "leicht", "gleich"], ["x", "leicht", "dreh"], ["y", "mittel", "dreh"], ["ab", "mittel", "dreh"], ["ac", "mittel", "dreh"]];
let richtig = 0, nr = 0, fig = null;
function ueben(versuch = 0) {
  const [art, stufe, wie] = PLAN[nr] || (Math.random() < .3 ? [wuerfel(["x", "y"]), "krumm", "dreh"] : [wuerfel(["x", "y", "ab", "ac"]), "mittel", "dreh"]);
  const gefuehrt = nr < 3; nr++;
  const gleich = wie === "gleich" && fig && !irrwege("y", fig.a).some(f => Math.abs(f.wert - LOESUNG.y(fig.a)) < .11);
  if (!gleich) fig = { a: neueZahlen(art, stufe), dreh: wie === "dreh" ? wuerfel(DREHUNGEN) : 0, spiegel: wie === "dreh" && Math.random() < .5 };
  fig.art = art; const a = fig.a, z = n => zahl(n, 1), l = LOESUNG[art](a), kk = z(a.k) === zahl(a.k, 6) ? z(a.k) : `(${z(a.zc)} : ${z(a.za)})`;
  const ganz = nr > 4 && art !== "ac" && Math.random() < .5; // ZC direkt gegeben statt AC
  const text = { ZA: z(a.za) }, gegeben = [["AB und CD sind parallel"], ["ZA", a.za]];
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
      hilfen: ["Such Z. Wie viel Mal so lang wie ZA ist ZC?", `${summe}. Das ist ${kk}-mal so lang wie ZA. Wie lang ist dann die ganze Strecke ZD?`, "Welches Stück von ZD gehört nicht zu y?", `ZD ${gl} ${z(a.zb * a.k)}. Minus ZB: y ${gl} ${z(l)}.`] },
    ab: { frage: "Wie lang ist x, also AB?", ok: `${summe}. Also ist CD ${kk}-mal so lang wie AB. Zurück zu AB: ${z(a.cd)} : ${kk} = ${z(l)}.` + heft("x", z(a.cd), z(a.za), z(a.zc), `x = ${z(l)}`),
      sonst: n => n >= a.cd ? "AB gehört zum kleinen Dreieck. Es muss kürzer sein als CD." : "Rechne zuerst: Wie viel Mal so lang wie ZA ist ZC?",
      hilfen: ["Diesmal ist die kleine Strecke gesucht. Wird x größer oder kleiner als CD?", "Wie viel Mal so lang wie ZA ist ZC?", `${summe}. Das ist ${kk}-mal so lang wie ZA. Vom großen zum kleinen Dreieck geht es zurück. Mal oder geteilt?`, `${z(a.cd)} : ${kk} = ${z(l)}.`] },
    ac: { frage: "Wie lang ist y, also das Stück von A bis C?", ok: `CD ist ${kk}-mal so lang wie AB. Also ist ZC = ${kk} · ${z(a.za)} = ${z(a.zc)}. Davon ZA weg: y = ${z(l)}.` + heft("|<span class='ol'>ZC</span>|", z(a.za), z(a.cd), z(a.ab), `ZC = ${z(a.zc)} und y = ${z(l)}`),
      sonst: "Diesmal zeigen dir AB und CD, wie viel Mal so lang jede Seite im großen Dreieck ist.",
      hilfen: ["Welche zwei Seiten von den Dreiecken kennst du beide?", "Wie oft passt AB in CD?", `CD ist ${kk}-mal so lang wie AB. Wie lang ist dann ZC?`, `ZC = ${z(a.zc)}. Minus ZA: y = ${z(l)}.`] }
  }[art];
  const rundHinweis = gl === "≈" ? " Runde auf eine Stelle nach dem Komma." : "";
  const lang = () => aufgabe($("a-ueben"), { ...S, offen: true, frage: S.frage + rundHinweis, einheit: "cm", wert: gl === "≈" ? r1 : l, auch: l, tol: .02, fehler: irrwege(art, a).map(f => ({ ...f, tol: .055 })),
    dann: (versuche, stufe) => {
      if (stufe >= S.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++;
      $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, kommen jetzt schwerere.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit(seite("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
  if (!gefuehrt || gleich) return lang();
  aufgabe($("a-ueben"), { offen: true, frage: "Zuerst: ZC ist so viel Mal so lang wie ZA:", einheit: "mal", wert: a.k,
    ok: `${summe}, und ${z(a.zc)} : ${z(a.za)} = ${kk}.`,
    fehler: [{ wert: a.ac / a.za, text: `Du hast ${z(a.ac)} : ${z(a.za)} gerechnet. AC beginnt aber nicht bei Z. Wie weit ist es von Z bis C?` }],
    sonst: "Vergleiche zwei Strecken, die beide bei Z beginnen und auf derselben Linie liegen.",
    hilfen: ["Such Z. Wie weit ist es von Z bis C?", "Wie oft passt ZA in diese Strecke?", `${summe}. Und ${z(a.zc)} : ${z(a.za)} = ${kk}.`],
    dann: () => { const w = $("ueb-gegeben"); w.insertAdjacentHTML("beforeend", `<br><strong>Richtig.</strong> Genauso ist CD ${kk}-mal so lang wie AB und ZD ${kk}-mal so lang wie ZB.`); lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
window.pruefLoesung = () => { const { za, zb, zc, ab, cd } = fig.a, k = zc / za; return /^Zuerst/.test($("a-ueben").querySelector(".aufgabe>p").textContent) ? k : { x: ab * k, y: zb * k - zb, ab: cd / k, ac: za * cd / ab - za }[fig.art]; }; // für tools/pruefen.mjs, eigener Rechenweg

/* ---------- 8 Erwisch ihn ---------- */
const ZEILEN = [["Der Schatten vom Stab ist 3 : 2 = 1,5-mal so lang wie der Stab.", "Diese Zeile stimmt."],
  ["Der ganze Schatten von der Tanne ist 3 + 12 = 15 m lang.", "Diese Zeile stimmt."],
  ["Also rechne ich für die Tanne 15 · 1,5.", null],
  ["Die Tanne ist 22,5 m hoch.", "Falsch, ja. Aber der Fehler passiert schon vorher."]];
for (const i of ["e0", "e00"]) figur($(i), { za: 3, zc: 15, zb: Math.hypot(3, 2), ab: 2, baum: true, namen: false, text: { ZA: "3 m", AC: "12 m", AB: "\u00a0\u00a02 m", CD: "?" }, hoehe: 440 });
erwisch(ZEILEN, { richtig: { 3: "Also rechne ich für die Tanne 15 : 1,5.", 4: "" }, tipp: "Ist der Stab kürzer oder länger als sein Schatten?", ok: "Mal 1,5 geht von der Höhe zum Schatten. Er sucht die Höhe. Also muss er teilen." });
aufgabe($("a-erwisch"), {
  frage: "Die Tanne ist so hoch:", wert: 10,
  ok: "15 : 1,5 = 10. Probe: Der Stab ist kürzer als sein Schatten, die Tanne mit 10 m auch.",
  fehler: [{ wert: 22.5, text: "Das ist sein Ergebnis. Teile durch 1,5 statt malzunehmen." }, { wert: 8, text: "Du hast mit 12 m gerechnet. Der ganze Schatten ist 15 m lang." }],
  sonst: "Der Schatten ist 15 m lang. Er ist 1,5-mal so lang wie die Tanne hoch ist.",
  hilfen: ["Der ganze Schatten der Tanne ist 3 + 12 = 15 m lang.", "Beim Stab ist der Schatten 3 : 2 = 1,5-mal so lang wie der Stab.", "Es ist dieselbe Sonne. Also ist auch der Schatten der Tanne 1,5-mal so lang wie die Tanne. Von der Höhe zum Schatten: mal 1,5. Zurück: geteilt durch 1,5.", "15 : 1,5 = 10."],
  
});

/* ---------- Wörter zum Antippen ---------- */
woerterAntippen({
  parallel: ["Zwei Linien laufen in dieselbe Richtung, wie Schienen. Sie treffen sich nie.", bildchen('<path d="M20 60L50 10M70 60L100 10"/>')],
  Striche: ["|<span class='ol'>CD</span>| heißt: die Länge von C bis D. Der Strich darüber sagt „Strecke“, die Striche daneben sagen „Länge“.", bildchen('<path d="M15 40H105M15 30v20M105 30v20"/>')],
  Geodreieck: ["Ein Lineal in Dreiecksform. Damit misst du Winkel und zeichnest parallele Linien.", bildchen('<path d="M10 60H110L60 10Z"/><path d="M30 50H90M42 40H78" stroke-width="2"/>')]
});

/* ---------- Start ---------- */
beimZeigen["schatten-1"] = einmal(filmBuehne($("schatten-1"), szeneFilm("teich-1", "Professor Daumen will wissen, wie hoch ein Baum ist. Er streckt den Daumen aus und geht rückwärts, bis der Baum so klein aussieht wie sein Daumen. Dabei fällt er in einen Teich. Er taucht mit einer Ente auf dem Kopf wieder auf und peilt weiter.")));
beimZeigen["schatten-2"] = einmal(drehStart);
beimZeigen["baum-4"] = einmal(() => szeneRettung($("szene-rettung"), $("blase-rettung"), "„Acht Meter. Und du bist trocken geblieben.“"));
beimZeigen["ende"] = einmal(() => szeneEnde($("szene-ende"), $("blase-ende"), "„Die Tanne ist zehn Meter hoch. Das wusste ich. Ich wollte nur sehen, ob du es auch weißt.“"));
beimZeigen["ueben"] = einmal(() => ueben()); // erst sichtbar lassen sich Beschriftungen messen
$("stab").oninput(); drehen(0); kipp(); bauen();
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-dach", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Bis 22,5 m muss die Tanne noch 12,5 m wachsen. Ich warte.“" });
nachAntwort("a-papier", { satz: "„Bei mir auch 5 cm. Das Papier ist jetzt nass.“" });
starten();
