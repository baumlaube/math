"use strict";
/* Lektion X-Figur: Inhalt. Gerüst in kurs.js, Zeichnungen in figuren.js, Professor in professor.js. */
const seite = id => $(id);

/* ---------- 1 Die Hütte ---------- */
$("punkt").oninput = () => {
  const h = +$("punkt").value, t = $("punkt-text"), oben = h >= 5.75;
  huette($("h1"), { punkte: oben ? [6] : [h], bild: oben ? 1 : .8, loch: true });
  t.classList.toggle("gut", oben);
  t.textContent = oben ? "Licht läuft geradeaus durch das Loch. Von oben am Baum kommt es unten an der Wand an. Darum steht das Bild auf dem Kopf." : h < 1 ? "Das Licht von unten am Baum kommt oben an der Wand an." : "Der Punkt am Baum steigt. Der Punkt an der Wand sinkt.";
  $("punkt").setAttribute("aria-valuetext", zahl(h) + " Meter hoch");
  if (oben) fertigMit(seite("huette-1"));
};
const hRechnen = (id, wand) => huette($(id), { punkte: [0, 6], bild: 0, dreiecke: true, masse: true, wand });
hRechnen("h2", "?"); hRechnen("e3", "2 m");
aufgabe($("a-bild"), {
  frage: "Das Bild an der Wand ist so hoch:", wert: 2,
  ok: "15 : 5 = 3. Der Baum ist 3-mal so weit weg wie die Wand. Also ist er 3-mal so hoch wie sein Bild: 6 : 3 = 2.", dann: () => bewegung($("h2"), 3200, t => { // Das Bild passt 3-mal in die Höhe vom Baum. 1 m = 31 Pixel, Boden bei 320.
    hRechnen("h2", "2 m"); const svg = $("h2");
    for (let i = 0; i < 3; i++) { const u = weich(t, 400 + i * 900, 850); if (!u) continue; const [x, y] = misch([60, 320], [689, 320 - 62 * i], u); svg.append(linie([x, y], [x, y - 62], { stroke: "#b84a00", "stroke-width": 9, "stroke-linecap": "butt" })); if (i && u === 1) svg.append(linie([x - 7, y], [x + 7, y], { stroke: "#fff", "stroke-width": 3 })); }
  }),
  fehler: [{ wert: 18, text: "Du hast malgenommen. Das Bild ist in der Hütte, im kleinen Dreieck. Also muss es kleiner sein als der Baum." },
    { wert: 3, text: "3 ist ein guter Zwischenschritt: Der Baum ist 3-mal so hoch wie sein Bild. Wie hoch ist dann das Bild?" },
    { wert: 1.2, text: "Du hast vielleicht durch 5 geteilt. Vergleiche zuerst die beiden Abstände vom Loch: 15 m und 5 m." }],
  sonst: "Miss vom Loch aus: 5 m bis zur Wand, 15 m bis zum Baum. Wie viel Mal so weit ist das?",
  hilfen: ["Wie weit ist es vom Loch bis zur Wand? Und bis zum Baum?", "15 : 5 = 3. Dann ist auch der Baum 3-mal so hoch wie sein Bild.", "Der Baum ist 6 m hoch. 6 : 3 = 2."]
});

/* ---------- 2 Drehen ---------- */
const F1 = { za: 4, zb: 5, ab: 3, k: 2 };
const klappen = u => xfigur($("u1"), { ...F1, um: u });
let umLauf = 0;
const umStart = () => {
  const lauf = ++umLauf, ende = () => { klappen(1); $("nach-um").hidden = false; fertigMit(seite("um-1")); };
  if (ruhig) return ende();
  klappen(0);
  const start = performance.now() + 900;
  (function schritt(nun) {
    if (lauf !== umLauf) return;
    const t = Math.min(Math.max((nun - start) / 2600, 0), 1);
    klappen(t * t * (3 - 2 * t));
    t < 1 ? requestAnimationFrame(schritt) : ende();
  })(0);
};
$("um-noch").onclick = umStart;
xfigur($("u2"), { ...F1, geist: true, hell: ["ZA"] }); xfigur($("u3"), { ...F1, geist: true, hell: ["ZB"] }); xfigur($("u4"), F1);
/* Eine Kopie vom kleinen Dreieck dreht sich um Z, bis die Strecke auf ihrem Partner liegt. Dann bekommen beide ihren Namen. */
const partner = (id, klein, gross) => t => {
  const svg = $(id), u = weich(t, 400, 1800), a = "Z" + klein, b = "Z" + gross, da = u === 1;
  const p = xfigur(svg, { ...F1, geist: true, hell: da ? [a, b] : [a], text: da ? { [a]: "Partner", [b]: "Partner" } : {} });
  if (!da) {
    const g = el("g", { transform: `rotate(${180 * u} ${p.Z[0]} ${p.Z[1]})` }); svg.append(g);
    g.append(el("polygon", { points: punkte([p.Z, p.A, p.B]), fill: "var(--klein)", "fill-opacity": .3, stroke: "var(--klein)", "stroke-width": 4 }), linie(p.Z, p[klein], { stroke: "var(--z)", "stroke-width": 9 }));
  } else [...svg.querySelectorAll("text")].filter(e => e.textContent === "Partner").forEach((e, i) => { e.setAttribute("class", "t-z"); if (klein === "A" && !i) e.setAttribute("y", e.getAttribute("y") - 32); nameFliegt(e, t, 2200 + i * 300, p.Z); }); // neben dem A ist es eng, der erste Name rückt höher
};
auswahl($("a-um2"), { frage: "Das kleine Dreieck macht eine halbe Drehung um Z. Auf welcher Strecke liegt dann ZA?", dann: () => bewegung($("u2"), 3600, partner("u2", "A", "C")), antworten: [
  ["ZD", false, "Schau auf die Linie, auf der A liegt. Sie geht durch Z hindurch und weiter. Wo kommt sie an?"],
  ["CD", false, "CD beginnt nicht bei Z. ZA dreht sich um Z, also beginnt auch der Partner bei Z."],
  ["ZC", true, "A, Z und C liegen auf einer Linie. ZA und ZC nennen wir Partner."]] });
auswahl($("a-um3"), { frage: "Auf welcher Strecke liegt ZB nach der halben Drehung um Z?", dann: () => bewegung($("u3"), 3600, partner("u3", "B", "D")), antworten: [
  ["ZC", false, "Auf ZC liegt schon ZA. Geh von B aus durch Z hindurch geradeaus weiter."],
  ["CD", false, "Auf CD liegt AB. ZB beginnt bei Z, also beginnt auch die gedrehte Strecke bei Z."],
  ["ZD", true, "B, Z und D liegen auf einer Linie. Auch ZB und ZD sind Partner."]] });

/* ---------- 3 x und y ---------- */
xfigur($("x1"), { ...F1, text: { ZA: "4", ZC: "8" } }); xfigur($("x2"), { ...F1, text: { AB: "3", CD: "x" } }); xfigur($("x3"), { ...F1, text: { ZB: "5", ZD: "y" } });
xfigur($("x4"), { ...F1, text: { ZA: "4", ZC: "8", AB: "3", ZB: "5", CD: "x", ZD: "y" } });
aufgabe($("a-k"), {
  frage: "ZC ist so viel Mal so lang wie ZA:", einheit: "mal", wert: 2,
  ok: "ZC : ZA = 8 : 4 = 2.",
  fehler: [{ wert: 12, text: "12 ist die ganze Linie von A bis C. Miss ab Z. Und dann: Wie oft passt ZA in ZC?" }, { wert: 3, text: "Du hast von A bis C gemessen, das sind 12. Miss ab Z: Wie lang ist ZC?" }, { wert: 1.6, text: "8 und 5 liegen auf verschiedenen Linien. Geh von A durch Z hindurch: Welche Strecke gehört zu ZA?" },
    { wert: .5, text: "Du hast andersherum geteilt. Gefragt ist: Wie oft passt das kleine in das große?" }, { wert: 4, text: "Du hast minus gerechnet, oder du hast ZA eingetippt. Gefragt ist: Wie oft passt 4 in 8?" }],
  sonst: "Nimm zwei Partner auf derselben Linie: ZA und ZC.",
  hilfen: ["Welche zwei Partner kennst du beide?", "ZA = 4 und ZC = 8. Wie oft passt 4 in 8?", "8 : 4 = 2."]
});
aufgabe($("a-x"), {
  frage: "Wie lang ist x?", einheit: "cm", wert: 6,
  ok: "x ist CD. Der Partner ist AB: 2 · 3 = 6.",
  fehler: [{ wert: 1.5, text: "Du hast geteilt. x gehört aber zum großen Dreieck." }, { wert: 7, text: "Du hast 4 dazugezählt. Es geht aber um: 2-mal so lang." }, { wert: 5, text: "Du hast 2 dazugezählt. Es heißt aber 2-mal, also malnehmen." },
    { wert: 10, text: "10 gehört zu ZB. Welche Strecke ist parallel zu x?" }, { wert: 9, text: "Du hast mit 3 malgenommen. CD ist aber 2-mal so lang wie AB." }],
  sonst: "Welche Strecke ist parallel zu x? Nimm sie mal 2.",
  hilfen: ["x ist CD. Welche Strecke ist dazu parallel?", "AB = 3. CD ist 2-mal so lang.", "2 · 3 = 6."]
});
aufgabe($("a-y"), {
  frage: "Wie lang ist y, also die Strecke von Z bis D?", einheit: "cm", wert: 10,
  ok: "y ist ZD. Der Partner ist ZB: 2 · 5 = 10.",
  fehler: [{ wert: 5, text: "5 ist ZB, das kleine Stück. y ist sein Partner auf der anderen Seite von Z." }, { wert: 15, text: "15 ist die ganze Linie von B bis D. y geht nur von Z bis D." }, { wert: 2.5, text: "Du hast geteilt. y gehört aber zum großen Dreieck." },
    { wert: 9, text: "Du hast 4 dazugezählt. Es geht aber um: 2-mal so lang." }, { wert: 7, text: "Du hast 2 dazugezählt. Es heißt aber 2-mal, also malnehmen." }],
  sonst: "y geht von Z bis D. Welche Strecke liegt auf derselben Linie, auf der anderen Seite von Z?",
  hilfen: ["y ist ZD. Geh von D durch Z hindurch. Wo kommst du an?", "Der Partner ist ZB = 5.", "2 · 5 = 10."]
});
const heft = (n, m, klein, [x, erg]) => heftSchritte([
  [`Teile lang durch kurz: ${n} durch ${m} und ZC durch ZA. Beide Male kommt dasselbe heraus.`, `${bruch(L(n), L(m))} = ${bruch(L("ZC"), L("ZA"))}`],
  ["Setz die Zahlen ein.", `${bruch(x, klein)} = ${bruch("8", "4")}`],
  ["Rechne die rechte Seite aus: 8 : 4 = 2.", `${bruch(x, klein)} = 2`],
  [`Links steht noch „geteilt durch ${klein}“. Das hebst du mit „mal ${klein}“ auf, und zwar links und rechts vom Gleichheitszeichen.`, `${x} = 2 · ${klein} = ${erg}`]]);
$("heft").innerHTML = heft("CD", "AB", "3", ["x", "6"]); $("heft-y").innerHTML = heft("ZD", "ZB", "5", ["y", "10"]);
xfigur($("x5"), { za: 3, zb: 3.5, ab: 2.5, k: 3, text: { ZA: "3", AC: "12", ZC: "?" }, hoehe: 440 });
aufgabe($("a-ac"), {
  frage: "Von A bis C sind es 12 cm. Wie lang ist ZC?", einheit: "cm", wert: 9,
  ok: "12 − 3 = 9. Erst damit darfst du rechnen: 9 : 3 = 3-mal so lang.",
  fehler: [{ wert: 12, text: "12 ist die ganze Linie von A bis C. ZC beginnt erst bei Z." }, { wert: 15, text: "Du hast zusammengezählt. ZA steckt aber schon in den 12 cm." }, { wert: 4, text: "Du hast geteilt. Hier fehlt erst einmal nur ein Stück von der Linie." }, { wert: 3, text: "3 ist ZA, das kurze Stück auf der anderen Seite. Oder schon der nächste Schritt. Gesucht ist zuerst ZC." }],
  sonst: "Die ganze Linie besteht aus zwei Stücken: ZA und ZC.",
  hilfen: ["Aus welchen zwei Stücken besteht AC?", "ZA ist 3. Zusammen sind es 12.", "12 − 3 = 9."]
});

/* ---------- 4 Der Teich ---------- */
const TEICH = { za: 4, zb: 5, ab: 6, k: 3, teich: true, hoehe: 520 }, LAND = { ZA: "4 m", ZC: "12 m", ZB: "5 m", ZD: "15 m" };
xfigur($("t1"), { ...TEICH, text: LAND }); xfigur($("t2"), { ...TEICH, text: { ...LAND, AB: "6 m", CD: "?" } });
auswahl($("a-par"), { frage: "Sind AB und CD hier parallel?", antworten: [
  ["Nein, 12 m und 15 m sind verschieden.", false, "Vergleiche nicht 12 mit 15. Vergleiche jede Strecke mit ihrem Partner: 12 mit 4 und 15 mit 5."],
  ["Nein, es kommt nicht dasselbe heraus.", false, "Rechne nach: ZC : ZA ist 12 : 4. Und ZD : ZB ist 15 : 5."],
  ["Ja, beide Male kommt dasselbe heraus.", true, "12 : 4 = 3 und 15 : 5 = 3."]] });
aufgabe($("a-breit"), {
  frage: "Von C bis D sind es:", wert: 18,
  ok: "ZC ist 3-mal so lang wie ZA. Genauso ist CD 3-mal so lang wie AB: 3 · 6 = 18.",
  fehler: [{ wert: 2, text: "Du hast geteilt. Der Teich liegt aber am großen Dreieck." }, { wert: 14, text: "Du hast 8 dazugezählt. Es geht aber um: 3-mal so lang." }, { wert: 24, text: "Du hast mit 4 malgenommen. Miss ab Z: 12 : 4 ist 3." }, { wert: 9, text: "Du hast 3 dazugezählt. Es heißt aber 3-mal, also malnehmen." }, { wert: 27, text: "27 ist der Weg außen herum, von C über Z nach D. Gesucht ist der direkte Weg." }],
  sonst: "Welche Strecke ist parallel zum Teich? Wie viel Mal so lang wie ZA ist ZC?",
  hilfen: ["Wie viel Mal so lang wie ZA ist ZC?", "12 : 4 = 3. AB ist der Partner von CD.", "3 · 6 = 18."]
});

/* ---------- 5 Üben ---------- */
/* Gesucht: x = CD, y = ZD, ab = AB (rückwärts), zc = ZC (Parallelen gegeben), g = CD, aber die ganze Strecke AC ist gegeben. */
const LOESUNG = { x: a => a.ab * a.k, y: a => a.zb * a.k, ab: a => a.ab, zc: a => a.za * a.k, g: a => a.ab * a.k };
function irrwege(art, { za, zb, ab, zc, k, cd, ac }) {
  const plus = "Du hast plus oder minus gerechnet. Gefragt ist aber: Wie viel Mal so lang?", kreuz = "Du hast Strecken von verschiedenen Linien verglichen. Der Partner von ZA ist ZC.", kl = "Du hast geteilt. Gesucht ist aber eine Strecke am großen Dreieck.";
  const ganz = `AC = ${zahl(ac)} geht durch Z hindurch. Miss ab Z: Wie lang ist nur ZC?`;
  const alle = {
    x: [{ wert: ab * ac / za, text: `Du hast von A bis C gemessen. Miss ab Z: ZC = ${zahl(zc)}.` }, { wert: ab + zc - za, text: plus }, { wert: ab / k, text: kl }],
    y: [{ wert: zb * ac / za, text: `Du hast von A bis C gemessen. Miss ab Z: ZC = ${zahl(zc)}.` }, { wert: zb + zc - za, text: plus }, { wert: zb / k, text: kl }, { wert: zb * k - zb, text: "Hier musst du nichts abziehen. ZD beginnt schon bei Z." }, { wert: zb * k + zb, text: "Das ist die ganze Linie von B bis D. Gesucht ist nur das Stück ab Z." }, { wert: za * zc / zb, text: kreuz }],
    ab: [{ wert: cd * k, text: "Du hast malgenommen. AB gehört aber zum kleinen Dreieck. Also zurück: geteilt." }, { wert: cd - (zc - za), text: plus }, { wert: cd * za / ac, text: `Du hast von A bis C gemessen. Miss ab Z: ZC = ${zahl(zc)}.` }],
    zc: [{ wert: za / k, text: kl }, { wert: za + cd - ab, text: plus }, { wert: za * k + za, text: "Das ist die ganze Linie von A bis C. Gesucht ist nur das Stück ab Z." }, { wert: za * k - za, text: "Hier musst du nichts abziehen. ZC beginnt schon bei Z." }],
    g: [{ wert: ab * ac / za, text: ganz }, { wert: ab + zc - za, text: plus }, { wert: ab + ac - za, text: plus }, { wert: ab / k, text: kl }, { wert: ab * (ac + za) / za, text: "ZA steckt schon in AC. Zieh es ab, statt es dazuzuzählen." }]
  }[art];
  return alle.filter((f, i) => !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));
}
function neueZahlen(art, leicht) {
  for (;;) {
    const za = wuerfel([2, 3, 4, 5, 6]), k = wuerfel(leicht ? [2, 3] : [1.5, 2, 2.5, 3, 4]), halb = leicht ? 0 : wuerfel([0, .5]);
    const zb = za + wuerfel([-1, 0, 1, 2]) + halb, ab = wuerfel([2, 3, 4, 5]) + halb, zc = za * k, cd = ab * k, a = { za, zb, ab, k, zc, cd, ac: za + zc }, l = LOESUNG[art](a);
    const c = (za * za + zb * zb - ab * ab) / (2 * za * zb), beiA = (za * za + ab * ab - zb * zb) / (2 * za * ab), glatt = n => Math.abs(n * 10 - Math.round(n * 10)) < 1e-9;
    if (zb < 2 || zc > 15 || ab === za || c < Math.cos(1.15) || c > Math.cos(.55) || Math.abs(beiA) > Math.cos(45 * Math.PI / 180)) continue;
    if (!glatt(zc) || !glatt(cd) || !glatt(l) || irrwege(art, a).some(f => Math.abs(f.wert - l) < .11)) continue;
    return a;
  }
}
const PLAN = [["x", true, 0], ["y", true, 1], ["ab", true, 1], ["g", true, 1], ["zc", false, 1]]; // rückwärts muss unter den ersten drei sein
let richtig = 0, nr = 0, fig = null;
function ueben(versuch = 0) {
  const [art, leicht, dreh] = PLAN[nr] || [wuerfel(["x", "y", "ab", "zc", "g"]), false, 1], gefuehrt = nr < 2; nr++;
  const a = neueZahlen(art, leicht), z = n => zahl(n, 1), l = LOESUNG[art](a), kk = z(a.k);
  fig = { a, art };
  const text = { ZA: z(a.za) }, gegeben = [`ZA = ${z(a.za)} cm`], g = (n, w) => { text[n] = z(w); gegeben.push(`${n} = ${z(w)} cm`); };
  if (art === "g") g("AC", a.ac); else if (art !== "zc") g("ZC", a.zc);
  if (art !== "y" && art !== "ab") g("AB", a.ab);
  if (art === "y") g("ZB", a.zb);
  if (art === "ab" || art === "zc") g("CD", a.cd);
  text[{ x: "CD", g: "CD", y: "ZD", ab: "AB", zc: "ZC" }[art]] = "x";
  // Beschriftungen dürfen sich nicht berühren: sonst anders drehen, notfalls neue Zahlen
  for (let i = 0; i < 12; i++) { xfigur($("s7"), { ...a, text, dreh: dreh ? wuerfel(DREHUNGEN) : 0, spiegel: !!dreh && Math.random() < .5, hoehe: art === "g" ? 500 : 420 }); if (!zuEng($("s7"))) break; }
  if (versuch < 25 && zuEng($("s7"))) { nr--; return ueben(versuch + 1); }
  const satz = gegeben.join(", ");
  $("ueb-gegeben").textContent = `Gegeben: AB und CD sind parallel, ${satz}.`; $("s7").setAttribute("aria-label", "X-Figur. " + satz); $("ueb-neu").classList.remove("haupt");
  const mal = `${z(a.zc)} : ${z(a.za)} = ${kk}`, heftZeile = (o1, u1, o2, u2) => `<br>Im Heft: ${bruch(o1, u1)} = ${bruch(o2, u2)}, also x = ${z(l)}.`;
  const S = {
    x: { frage: "Wie lang ist x, also CD?", ok: `${mal}. CD ist ${kk}-mal so lang wie AB: ${kk} · ${z(a.ab)} = ${z(l)}.` + heftZeile("x", z(a.ab), z(a.zc), z(a.za)), hilfen: ["Welche Strecke ist parallel zu x?", "Wie viel Mal so lang wie ZA ist ZC?", `${mal}. Also ist x ${kk}-mal so lang wie AB.`, `${kk} · ${z(a.ab)} = ${z(l)}.`] },
    y: { frage: "Wie lang ist x, also ZD?", ok: `${mal}. ZD ist ${kk}-mal so lang wie ZB: ${kk} · ${z(a.zb)} = ${z(l)}.` + heftZeile("x", z(a.zb), z(a.zc), z(a.za)), hilfen: ["Geh von D durch Z hindurch. Wo kommst du an? Das ist der Partner.", "Wie viel Mal so lang wie ZA ist ZC?", `${mal}. Also ist ZD ${kk}-mal so lang wie ZB.`, `${kk} · ${z(a.zb)} = ${z(l)}.`] },
    ab: { frage: "Wie lang ist x, also AB?", ok: `${mal}. Zurück zum kleinen Dreieck: ${z(a.cd)} : ${kk} = ${z(l)}.` + heftZeile("x", z(a.cd), z(a.za), z(a.zc)), hilfen: ["Diesmal ist die kleine Strecke gesucht. Wird x größer oder kleiner als CD?", "Wie viel Mal so lang wie ZA ist ZC?", `${mal}. Vom großen zum kleinen Dreieck geht es zurück. Mal oder geteilt?`, `${z(a.cd)} : ${kk} = ${z(l)}.`] },
    zc: { frage: "Wie lang ist x, also ZC?", ok: `${z(a.cd)} : ${z(a.ab)} = ${kk}. ZC ist ${kk}-mal so lang wie ZA: ${kk} · ${z(a.za)} = ${z(l)}.` + heftZeile("x", z(a.za), z(a.cd), z(a.ab)), hilfen: ["Welche zwei Partner kennst du beide?", "Wie viel Mal so lang wie AB ist CD?", `${z(a.cd)} : ${z(a.ab)} = ${kk}. Also ist ZC ${kk}-mal so lang wie ZA.`, `${kk} · ${z(a.za)} = ${z(l)}.`] },
    g: { frage: "Wie lang ist x, also CD?", ok: `ZC = ${z(a.ac)} − ${z(a.za)} = ${z(a.zc)}, und ${mal}. Also ${kk} · ${z(a.ab)} = ${z(l)}.` + heftZeile("x", z(a.ab), z(a.zc), z(a.za)), hilfen: [`AC = ${z(a.ac)} geht durch Z hindurch. Wie lang ist nur ZC?`, `ZC = ${z(a.ac)} − ${z(a.za)} = ${z(a.zc)}. Wie viel Mal so lang wie ZA ist das?`, `${mal}. Also ist x ${kk}-mal so lang wie AB.`, `${kk} · ${z(a.ab)} = ${z(l)}.`] }
  }[art];
  const sonst = n => art === "ab" ? (n >= a.cd ? "AB gehört zum kleinen Dreieck. x muss kürzer sein als CD." : "Rechne zuerst: Wie viel Mal so lang wie ZA ist ZC?") : "Such zuerst zwei Partner, die du beide kennst.";
  const lang = () => aufgabe($("a-ueben"), { ...S, sonst, offen: true, einheit: "cm", wert: l, tol: .02, fehler: irrwege(art, a).map(f => ({ ...f, tol: .055 })), dann: (versuche, stufe) => {
      if (stufe >= S.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++;
    $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, kommen jetzt schwerere.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit(seite("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
  if (!gefuehrt) return lang();
  aufgabe($("a-ueben"), { offen: true, frage: "Zuerst: ZC ist so viel Mal so lang wie ZA:", einheit: "mal", wert: a.k, ok: mal + ".",
    fehler: [{ wert: a.ac / a.za, text: `Du hast von A bis C gemessen. Miss ab Z: ZC = ${z(a.zc)}.` }], sonst: "Vergleiche ZC mit ZA. Sie liegen auf derselben Linie.",
    hilfen: ["Such Z. Welche zwei Partner kennst du beide?", `ZA = ${z(a.za)} und ZC = ${z(a.zc)}.`, mal + "."],
    dann: () => { $("ueb-gegeben").insertAdjacentHTML("beforeend", `<br><strong>Richtig.</strong> Genauso ist CD ${kk}-mal so lang wie AB und ZD ${kk}-mal so lang wie ZB.`); lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
window.pruefLoesung = () => { const { za, zb, zc, ab, cd } = fig.a, k = zc / za; return /^Zuerst/.test($("a-ueben").querySelector(".aufgabe>p").textContent) ? k : { x: ab * k, g: ab * k, y: zb * k, ab: cd / k, zc: za * cd / ab }[fig.art]; }; // für tools/pruefen.mjs, eigener Rechenweg

/* ---------- 6 Erwisch ihn ---------- */
for (const i of ["e1", "e2"]) xfigur($(i), { za: 2, zb: 2.5, ab: 3, k: 4, text: { ZA: "2", AC: "10", AB: "3", CD: "?" }, hoehe: 460 });
erwisch([["ZA ist 2 cm lang. AC ist 10 cm lang.", "Diese Zeile stimmt."], ["10 : 2 = 5. Also ist CD 5-mal so lang wie AB.", null], ["Also ist CD 5 · 3 = 15 cm lang.", "Falsch, ja. Aber der Fehler passiert schon vorher."]],
  { richtig: { 2: "Ich messe ab Z: ZC = 10 − 2 = 8 und 8 : 2 = 4. Also ist CD 4-mal so lang wie AB.", 3: "" }, tipp: "Wo beginnt die Strecke, mit der er rechnet?", ok: "AC geht durch Z hindurch. Er muss ab Z messen." });
aufgabe($("a-erwisch"), {
  frage: "CD ist so lang:", einheit: "cm", wert: 12,
  ok: "ZC = 10 − 2 = 8. Und 8 : 2 = 4. Also 4 · 3 = 12.",
  fehler: [{ wert: 15, text: "Das ist sein Ergebnis. Wie lang ist nur ZC?" }, { wert: 18, text: "Du hast 2 dazugezählt. ZA steckt aber schon in den 10 cm." }, { wert: 8, text: "8 ist ZC. Guter Zwischenschritt. Wie viel Mal so lang wie ZA ist das?" }, { wert: 4, text: "4-mal so lang, das stimmt. Wie lang ist dann CD?" }],
  sonst: "Zieh zuerst ZA von der ganzen Linie ab.",
  hilfen: ["AC besteht aus ZA und ZC. Wie lang ist ZC?", "ZC = 10 − 2 = 8. Und 8 : 2 = 4.", "4 · 3 = 12."]
});

woerterAntippen({
  parallel: ["Zwei Linien laufen in dieselbe Richtung, wie Schienen. Sie treffen sich nie.", bildchen('<path d="M20 60L50 10M70 60L100 10"/>')],
  Striche: ["|<span class='ol'>CD</span>| heißt: die Länge von C bis D. Der Strich darüber sagt „Strecke“, die Striche daneben sagen „Länge“.", bildchen('<path d="M15 40H105M15 30v20M105 30v20"/>')]
});

/* ---------- Der Film: gezeichnet nach entwurf/drehbuecher/x-figur.md, Bild 390 × 260 ----------
   Jedes Bild ist eine Funktion (b, t): b(teil) zeichnet, t sind Millisekunden seit Bildanfang. */
const FILMTEXT = "Eine dunkle Hütte im Schnitt, daneben ein Apfelbaum. Licht fällt durchs Loch. An der Wand in der Hütte steht das Bild vom Baum auf dem Kopf. Professor Daumen denkt: Das Papier hängt falsch herum. Er dreht es um. Das Papier ist nicht schuld: Das Bild bleibt umgedreht. Er denkt: Jetzt steht das Bild aufrecht! Eine Katze läuft an der Decke. Dann sieht man: Der Professor hängt kopfüber am Balken. „Aufrecht“ ist falsch: Das Bild steht noch auf dem Kopf. Warum steht das Bild vom Baum auf dem Kopf?";

/* ---------- Start ---------- */
beimZeigen["huette-1"] = einmal(filmBuehne($("huette-1"), szeneFilm("x-figur-1", FILMTEXT)));
beimZeigen["um-1"] = einmal(umStart);
beimZeigen["teich-3"] = einmal(() => szeneSchwimmer($("szene-teich"), $("blase-teich"), "„Moment, ich messe noch. Drei Meter habe ich schon.“"));
beimZeigen["ueben"] = einmal(() => ueben()); // erst sichtbar lassen sich Beschriftungen messen
$("punkt").oninput();
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-um2", { satz: "„Eine halbe Drehung. Wie beim Handstand.“" });
nachHilfe("a-ac", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Ich habe durch Z hindurch gemessen. Da war kein Schild.“" });
starten();
