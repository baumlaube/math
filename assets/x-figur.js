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
  ["ZC", true, "A, Z und C liegen auf einer Linie. ZA und ZC nennen wir Partner."],
  ["CD", false, "CD beginnt nicht bei Z. ZA dreht sich um Z, also beginnt auch der Partner bei Z."]] });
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
  ["Ja, beide Male kommt dasselbe heraus.", true, "12 : 4 = 3 und 15 : 5 = 3."],
  ["Nein, es kommt nicht dasselbe heraus.", false, "Rechne nach: ZC : ZA ist 12 : 4. Und ZD : ZB ist 15 : 5."]] });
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
  return alle.filter((f, i) => !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .11));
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
const FILM = (() => {
  const FARBEN = ["#e2453b", "#f7c600", "#3f8fd2", "#4aa85a", "#e8730c", "#b04a9c"], RAND = "#3b2c21", KREIDE = "#fff", GELB = "#ffd84a", LILA = "#8a1660";
  const gruppe = ({ "data-mass": _, ...attr }, ...teile) => { const g = el("g", attr); g.append(...teile.filter(Boolean)); return g; };
  const flaeche = (d, fill, mehr = {}) => el("path", { d, fill, ...mehr });
  const zug = (d, stroke = RAND, w = 2, mehr = {}) => el("path", { d, fill: "none", stroke, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...mehr });
  const zahlwert = (x, y, t, gr = 40, farbe = "#fff", mehr = {}) => el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central", style: `font:700 ${gr}px system-ui,sans-serif;fill:${farbe};stroke:none`, ...mehr }, t);
  Object.assign(PROFFIGUR.GESICHT, (() => {
    const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`;
    return {
      augenhoch: a(-9.8) + a(3.8) + `<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>` + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7),
      selig: `<path d="M-13.6-116h7.6a3.8 4.4 0 0 1-7.6 0zM-.2-116h7.8a3.9 4.4 0 0 1-7.8 0z" fill="#fff"/><path d="M-11.8-116h3.6a1.8 2 0 0 1-3.6 0zM1.6-116h3.6a1.8 2 0 0 1-3.6 0z" fill="#1d1a19"/>` + s("M-14-116H-5.6M-.6-116H8", R, 2.2) + br("M-13.6-122.4q3-2.6 6-1.2M.6-123.4q4-2.6 7.2 0") + s("M-8-99.6Q-2.6-94.6 3.6-100.6", R, 1.8),
      staunt: a(-9.8) + a(3.8) + `<circle cx="-11" cy="-116" r="1.9"/><circle cx="2.6" cy="-116" r="1.9"/>` + br("M-14.6-127.6q3.4-3.4 6.8-1.4M.4-129q4-3 7.8 0") + s("M-6.4-97.6Q-2.8-99.6 1-97.6", R, 1.8),
      mitleidig: a(-9.8) + `<circle cx="-11" cy="-116" r="1.9"/>` + s("M-.4-117.4Q3.4-113.4 7.4-117", R, 2) + br("M-14.4-121.6L-7.8-125.4M.4-126L7.8-121.6") + `<ellipse cx="-3.4" cy="-97.6" rx="2" ry="1.7" fill="#b5695a" stroke="${R}" stroke-width="1.1"/>` + s("M-7.4-99.4l1.4 1.2M.8-99.8l-1.4 1.4", R, 1)
    };
  })());
  function professor({ x, y, gr = 160, haltung = "steht", gesicht, greift, greift2, spiegel = false, dreh = 0, um = [0, 0], mehr = {} }) {
    const m = gr / 160, o = { ...(typeof haltung === "string" ? PROFFIGUR.HALTUNG[haltung] : haltung), ...mehr }; if (gesicht) o.gesicht = gesicht;
    const arm = (ziel, sx) => { const r = dreh * Math.PI / 180, px = (ziel[0] - x) / m * (spiegel ? -1 : 1) - um[0], py = (ziel[1] - y) / m - um[1], qx = px * Math.cos(r) + py * Math.sin(r) + um[0], qy = -px * Math.sin(r) + py * Math.cos(r) + um[1], dx = qx - sx, dy = qy + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; return [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; };
    if (greift) o.arm = arm(greift, -10); if (greift2) o.arm2 = arm(greift2, 12);
    const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m}) rotate(${dreh} ${um[0]} ${um[1]})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
  }
  const HEMD = ["#2f9c57", "#e8730c", "#3f8fd2", "#b04a9c", "#d6402b", "#2a9a9a"], HAAR = ["#6d431a", "#2b211b", "#c98a2c", "#8b3a1c"];
  function mensch({ x, y, gr = 100, nr = 0, helfer = false, ballon: f = null, br = 9, zeigt = false, schnur = 1.2, spiegel = false, mund = "froh", haelt = false }) {
    const m = gr / (helfer ? 112 : 102), k = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: RAND, "stroke-width": Math.max(1.6, .55 / m) }), hoch = f != null;
    k.append(zug("M-7 0V-34M7 0V-34", helfer ? "#37312e" : "#2f4870", 9), flaeche("M-14-36Q-14-68 0-70Q14-68 14-36Z", helfer ? "#f3f1ec" : HEMD[nr % 6]));
    if (helfer) k.append(flaeche("M-14-36Q-14-66-5-69L-3-36ZM14-36Q14-66 5-69L3-36Z", "#ff7a1a"));
    k.append(zug(`M-11-60L-${hoch ? "25-90" : haelt ? "2-46L34-54" : "24-42"}M11-60L${zeigt ? "36-84" : haelt ? "36-62" : "24-42"}`, "#f2c6a0", 7), el("circle", { cy: -84, r: 15, fill: "#f2c6a0" }));
    k.append(helfer ? flaeche("M-15-88Q-14-108 0-108Q14-108 15-88H24Q25-83 18-83H-15Z", "#d6402b") : flaeche("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", HAAR[(nr * 7 + 1) % 4]));
    for (const p of [-5, 5]) k.append(el("circle", { cx: p + (zeigt ? 2 : 0), cy: -82, r: 1.7, fill: "#1d1a19", stroke: "none" })); k.append(zug({ froh: "M-5-75.5Q0-72 5-75.5", ernst: "M-4-75H5", traurig: "M-5-74Q0-77.5 5-74", offen: "M-1-75.5a2.4 2.6 0 1 0 3 0z" }[mund], RAND, 1.6));
    if (!hoch) return k;
    const hx = x - 25 * m * (spiegel ? -1 : 1), hy = y - 90 * m; return gruppe({}, zug(`M${hx} ${hy}V${hy - br * schnur}`, "#625d55", Math.max(.7, br * .1)), k, ballon(hx, hy - br * (schnur + 1), br, f));
  }
  const ballon = (x, y, r = 15, f = 0, farbe) => gruppe({}, flaeche(`M${x} ${y + r * .92}l${-r * .2} ${r * .28}h${r * .4}z`, farbe || FARBEN[f % 6], { stroke: RAND, "stroke-width": Math.min(1.6, r * .11) }), el("ellipse", { cx: x, cy: y, rx: r * .9, ry: r, fill: farbe || FARBEN[f % 6], stroke: RAND, "stroke-width": Math.min(1.8, r * .12) }), el("circle", { cx: x - r * .3, cy: y - r * .35, r: r * .2, fill: "#fff", "fill-opacity": .7 }));
  const boden = (y, himmel = "#dff1fb", gras = "#a5d089") => gruppe({}, el("rect", { width: 390, height: 260, fill: himmel }), el("rect", { y, width: 390, height: 260 - y, fill: gras }));
  function denkblase({ x, y, b, h, kopf }, ...inhalt) { const g = el("g"), m = .5; gedankenblase(t => g.append(gruppe({ transform: `scale(${m})` }, t)), { x: x / m, y: y / m, b: b / m, h: h / m, kopf: kopf.map(v => v / m) }); g.append(...inhalt); return g; }
  const pfeil = (d, ende, winkel, farbe = GELB, w = 4) => gruppe({}, zug(d, farbe, w), flaeche("M0 0L-11-7.5V7.5Z", farbe, { transform: `translate(${ende}) rotate(${winkel}) translate(6 0) scale(${w / 4})`, stroke: farbe, "stroke-width": 1, "stroke-linejoin": "round" }));
  const schrift2 = (x, y, t, gr = 16, farbe = "#24221f", anker = "middle") => zahlwert(x, y, t, gr, farbe, { "text-anchor": anker }), kasten = (x, y, b, h, fill, mehr = {}) => el("rect", { x, y, width: b, height: h, fill, ...mehr });
  const kreisend = (cx, cy, r, von, bis) => { const P = w => [cx + r * Math.sin(w * Math.PI / 180), cy - r * Math.cos(w * Math.PI / 180)].map(v => v.toFixed(1)).join(" "); return `M${P(von)}A${r} ${r} 0 ${Math.abs(bis - von) > 180 ? 1 : 0} ${bis > von ? 1 : 0} ${P(bis)}`; };
  const kreispfeil = (cx, cy, r, von, bis, farbe = LILA, w = 4) => { const a = bis * Math.PI / 180; return pfeil(kreisend(cx, cy, r, von, bis - Math.sign(bis - von) * 4), [cx + r * Math.sin(a), cy - r * Math.cos(a)], bis > von ? bis : bis + 180, farbe, w); };
  const pinsel = (x, y, farbe, w = 0, m = 1) => { const g = el("g", { transform: `translate(${x} ${y}) rotate(${w}) scale(${m})` }); g.append(zug("M0 14V-16", "#a86b32", 6), kasten(-10, -26, 20, 10, "#9aa3ad"), flaeche("M-10-26h20l-3-20h-14z", farbe, { stroke: "#24221f", "stroke-width": 1.6, "stroke-linejoin": "round" })); return g; };
  Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779";
    return { zuckt: `<ellipse cx="-10.4" cy="-116" rx="6.6" ry="8" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="-11" cy="-115.6" r="1.8" fill="#1d1a19"/><path d="M-1.4-115.4Q4.6-111 10.8-115.8Q9.6-109.6 4.6-109.6Q-.4-109.6-1.4-115.4Z" fill="#fff" stroke="${R}" stroke-width="1"/><circle cx="4" cy="-112.6" r="1.7" fill="#1d1a19"/><path d="M-2-115.4Q4.6-124 11.2-115.8Q4.6-111-2-115.4Z" fill="#e9b48c" stroke="${R}" stroke-width="1.2"/>` + s("M-17-127.6q4-3.6 9-1.4M0-122.4q5-1 10.6-4.4", G, 2.8) + s("M13.4-119l3.4-2M14-115.8h3.8M13.4-112.8l3.2 1.8", "#c22a22", 1.5) + `<path d="M-11.6-101.4Q-2-96.4 10.4-104Q7-90.4-1.8-90.6Q-9.6-91-11.6-101.4Z" fill="#fff" stroke="${R}" stroke-width="1.4"/>` + s("M-10-97.4Q-1.6-93.4 8.8-98.4", R, .9),
      kuss: s("M-13.6-115.6q3.4 3 7 0M0-115.6q3.8 3.2 8 0", R, 2) + s("M-14-122.6q3-2.4 6.4-1M.4-123.6q4-2.6 7.6 0", G, 2.6) + `<path d="M-6.4-100.2q3-2.6 4.6.4q3-1.8 2.8 1.2q-.6 1.6-2 1.6q1.6 1.2.2 3q-2.4 1.6-4.4-.8z" fill="#c9675c" stroke="${R}" stroke-width="1"/>`,
      ratlos: `<ellipse cx="-9.8" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="-11" cy="-114" r="2" fill="#1d1a19"/><ellipse cx="4" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="2.6" cy="-114" r="2" fill="#1d1a19"/>` + s("M-15-122.4l7-1.6M.4-128.4q4.4-3 8 .4", G, 2.6) + s("M-8.4-97.4q3-3 5.6-.6t5.6-1.6", R, 1.9) }; })());
  const SOCKENROT = "#d6402b", SOCKENGRUEN = "#2f9c57";
  function socke({ x, y, m = 1, f = "R", dreh = 0, spiegel = false }) {
    const g = el("g", { transform: `translate(${x} ${y}) rotate(${dreh}) scale(${spiegel ? -m : m} ${m})`, "data-mass": f === "R" ? "Socke rot" : "Socke grün" }), d = "M-7-40H7V-6Q7 1 0 1H-15Q-22 1-22-5Q-22-11-15-12Q-7-13-7-20Z", w = (p, b = 3.4) => zug(p, "#fff", b, { "stroke-linecap": "butt" });
    g.append(flaeche(d, f === "R" ? SOCKENROT : SOCKENGRUEN)); if (f === "R") g.append(w("M-7-32H7M-7-24H7M-7-16H7"), w("M-15.6-12V1M-8-12.6L-6.6 1", 3)); else g.append(...[[-3, -34], [3.4, -28], [-3, -22], [3.4, -15], [-3, -9], [-10, -5], [-17, -6], [2.4, -4]].map(([a, b]) => el("circle", { cx: a, cy: b, r: 1.9, fill: "#fff" })));
    g.append(flaeche(d, "none", { stroke: RAND, "stroke-width": 2, "stroke-linejoin": "round" })); return g;
  }
  function kind({ blick = [0, 0], socken, spiegel = false, ...o }) {
    const m = (o.gr || 100) / 102, g = gruppe({ transform: `translate(${o.x} ${o.y}) scale(${spiegel ? -m : m} ${m})` });
    for (const p of [-5.6, 5.6]) g.append(el("circle", { cx: p + (o.zeigt ? 1 : 0), cy: -83, r: 4.3, fill: "#fff", stroke: RAND, "stroke-width": 1 }), el("circle", { cx: p + (o.zeigt ? 1 : 0) + blick[0] * 2.4, cy: -83 + blick[1] * 2.4, r: 2, fill: "#1d1a19" }));
    if (socken) g.append(socke({ x: -8, y: 1, m: .62, f: socken[0] }), socke({ x: 9, y: 1, m: .62, f: socken[1] })); else g.append(...[-7, 7].map(p => zug(`M${p}-2H${p - 6}`, "#37312e", 7)));
    return gruppe({}, mensch({ ...o, spiegel }), g);
  }
  const LOCHHOCH = 1.6, wandhoehe = (h, d) => LOCHHOCH - (h - LOCHHOCH) * 5 / d;
  const xbaum = (x, y, h, kopf = false) => gruppe({ transform: `translate(${x} ${y}) scale(${h / 100} ${kopf ? -h / 100 : h / 100})` }, flaeche("M-6 0Q-4-20-5-44H5Q4-20 7 0Z", "#8a5a34", { stroke: "#4e3018", "stroke-width": 2 }), zug("M3-30Q16-34 25-33", "#8a5a34", 3.4), flaeche("M-28-38Q-42-44-36-58Q-40-74-24-80Q-18-100 0-99Q20-101 25-82Q40-76 36-60Q42-44 28-38Q10-32-28-38Z", "#4aa85a", { stroke: "#22552f", "stroke-width": 2.2 }), ...[[-14, -56], [12, -72], [18, -50], [-8, -82]].map(([a, b]) => el("circle", { cx: a, cy: b, r: 3.6, fill: "#e2453b", stroke: "#7d2b22", "stroke-width": 1 })));
  function armkind({ x, y, gr = 100, nr = 2, kopf = false, ...o }) { const m = gr / 102, k = gruppe({}, kind({ x: 0, y: 0, gr: 102, nr, ...o })), haut = "#f2c6a0"; k.querySelectorAll("path").forEach(p => { if (p.getAttribute("stroke") === haut) p.setAttribute("d", "M-11-60L-22-84L-18-118M11-60L22-84L18-118"); }); return gruppe({ transform: `translate(${x} ${y}) scale(${m}) ${kopf ? "rotate(180) translate(0 120)" : ""}` }, k); }
  const eckblatt = (x, y, b, h, dreh = 0) => gruppe({ transform: `translate(${x} ${y}) rotate(${dreh})` }, kasten(-b / 2, -h / 2, b, h, "#fffdf2", { stroke: "#b7aa8a", "stroke-width": 2 }), flaeche(`M${-b / 2} ${-h / 2}h34l-34 34z`, "#e2453b", { stroke: "#7d2b22", "stroke-width": 1.5 }));
  const vogel = (x, y, m = 1, kopf = false) => gruppe({ transform: `translate(${x} ${y}) scale(${m} ${kopf ? -m : m})` }, zug("M-2 0v-5M3 0v-5", "#7a4b2a", 1.8), flaeche("M-14-12Q-10-23 1-21Q10-20 12-10L20-12L13-5Q2 0-8-5Q-13-8-14-12Z", "#3f8fd2", { stroke: RAND, "stroke-width": 1.8 }), flaeche("M-14-14L-21-11L-13-9Z", "#f7a600", { stroke: RAND, "stroke-width": 1.2 }), el("circle", { cx: -8, cy: -15, r: 1.7, fill: "#1d1a19" }));
  Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779", a = x => `<ellipse cx="${x}" cy="-115.6" rx="6.8" ry="8.2" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="${x - 1.8}" cy="-118.4" r="3.2" fill="#1d1a19"/><circle cx="${x - 2.8}" cy="-119.6" r="1" fill="#fff"/>`;
    return { bittend: a(-10.6) + a(4.8) + s("M-18-124.4L-7.4-129.4M1-130.4L11.4-124.8", G, 3) + s("M-9-99.4Q-3-94.6 4-100", R, 2.2) }; })());
  const lauf = (t, ab, ms) => Math.min(Math.max((t - ab) / ms, 0), 1), weich = (t, ab, ms) => { const u = lauf(t, ab, ms); return u * u * (3 - 2 * u); }, von = (a, b, u) => a + (b - a) * u, blass = (op, ...teile) => gruppe({ opacity: op }, ...teile);
  const male = (svg, f, t = 1e9) => { svg.replaceChildren(); f(e => e && svg.append(e), t); };
  // Lochkamera mit den Maßen der Lektion. Nie zu sehen: Lichtstrahlen, die sich im Loch kreuzen (das ist die erste Aufgabe), und Maße.
  const FW = 250, MW = 76, WY = h => FW - h * MW; // Innenansicht: 1 m = 76 Punkte
  /* Kind mit erhobenen Armen, w Grad um seine Mitte gedreht. y = Boden, bei 180 stehen die Hände dort */
  const drehkind = (x, y, gr, w) => gruppe({ transform: `translate(${x} ${y - 60 * gr / 102}) rotate(${w}) translate(0 ${60 * gr / 102})` }, armkind({ x: 0, y: 0, gr, nr: 0 }));
  const wandbild = b => { b(xbaum(246, WY(wandhoehe(0, 15)), 2 * MW, true)); b(gruppe({ transform: `translate(324 ${WY(wandhoehe(0, 6))}) scale(1 -1)` }, kind({ x: 0, y: 0, gr: 1.3 * 5 / 6 * MW, nr: 0 }))); };
  const grosserpinsel = (x, y) => pinsel(x, y, "#4aa85a", 40, 1.25);
  /* Er dreht das Blatt um w Grad. Das Bild an der Wand bleibt, wie es ist */
  const innen = (b, w, prof) => { b(kasten(0, 0, 390, 260, "#3a3550")); b(kasten(0, FW - 6, 390, 20, "#29253a")); b(kasten(150, 9, 224, WY(1.6) - 9, "#6f9a5c")); b(kasten(150, WY(1.6), 224, 243 - WY(1.6), "#7fa9c4")); b(gruppe({ transform: `rotate(${w} 262 126)` }, kasten(168, 28, 188, 196, "#fffdf2", { stroke: "#b7aa8a", "stroke-width": 2, opacity: .82 }), flaeche("M168 28h44l-44 44z", "#e2453b", { stroke: "#7d2b22", "stroke-width": 1.5 }))); wandbild(b); b(professor({ x: 78, y: FW + 2, gr: 1.8 * MW, spiegel: true, ...prof })); };
  const warum = (x, y) => gruppe({ transform: `translate(${x} ${y})` }, xbaum(-62, 34, 68), pfeil("M-26 0H4", [10, 0], 0, "#24221f", 5), kasten(24, -40, 56, 80, "#fffdf2", { stroke: "#b7aa8a", "stroke-width": 2 }), xbaum(52, -34, 68, true), zahlwert(102, 2, "?", 44, LILA));
  /* Hütte im Schnitt neben der Wiese. licht: Loch und Lichtstrahl nach innen, bild: das Bild an der Wand (je 0 bis 1). w: So weit ist das Kind gedreht, vogelkopf: Der Vogel hängt */
  const L = 232, LY = 128, halb = (b, { licht = 1, bild = 1, w = 0, arme = false, blatt = 0, vogelkopf = false, h = 126, x = 340 } = {}) => {
    b(kasten(0, 0, L, 260, "#3a3550")); b(kasten(0, 244, L, 20, "#29253a")); b(kasten(L, 0, 400, 260, "#cdeafc")); b(kasten(L, 186, 400, 90, "#8cc36c")); b(eckblatt(74, 126, 132, 212, blatt));
    if (bild < 1) b(kasten(6, 18, 136, 216, "#3a3550", { opacity: .8 * (1 - bild) }));
    if (bild) b(blass(bild, kasten(9, 21, 130, 92, "#8cc36c", { opacity: .3 }), kasten(9, 113, 130, 118, "#8fd0f5", { opacity: .3 }), xbaum(58, 74, 146, true), vogel(82, 108, .5, !vogelkopf), arme ? drehkind(114, 100, 60, 180 - w) : gruppe({ transform: "translate(114 30) scale(1 -1)" }, kind({ x: 0, y: 0, gr: 62, nr: 0 }))));
    if (licht) b(flaeche(`M${L - 6} ${LY - 6}L${von(L, 140, licht)} ${von(LY - 6, 22, licht)}V${von(LY + 6, 230, licht)}L${L - 6} ${LY + 6}Z`, "#ffe680", { opacity: .55 }));
    for (const [y, g] of [[-4, LY + 4 - 9], [LY + 9, 130]]) b(kasten(L - 8, y, 16, g, "#b8794a", { stroke: "#5a3018", "stroke-width": 2 })); if (licht) b(kasten(L - 7, LY - 9, 14, 18, "#fffbe0"));
    b(xbaum(x, 214, h)); b(vogel(x + h * .235, 214 - h * .33, h / 230, vogelkopf)); };
  const BILDER = [
    [3900, (b, t) => { // 1 Erst fällt Licht durch das Loch, dann steht das Bild an der Wand, auf dem Kopf. Warum?
      const f = lauf(t, 1500, 300); halb(b, { licht: weich(t, 200, 500), bild: lauf(t, 700, 450) }); b(kind({ x: 272, y: 238, gr: 78, nr: 0, blick: [-1, 0] })); b(professor({ x: 184, y: 250, gr: 124, gesicht: t < 900 ? "freundlich" : "ratlos" })); if (f) b(blass(f, denkblase({ x: 138, y: -6, b: 252, h: 98, kopf: [196, 128] }, warum(250, 42))));
    }],
    [1800, (b, t) => { // 2 Er will abmalen und stutzt
      const h = [148 - 10 * weich(t, 700, 400), 152]; innen(b, 0, { gesicht: t > 700 ? "ratlos" : "freundlich", greift: h }); b(grosserpinsel(...h));
    }],
    [2300, (b, t) => { // 3 Er dreht das Blatt einmal um. Das Bild bleibt, wie es ist
      const u = weich(t, 250, 1300), w = 180 * u, a = (w + 218) * Math.PI / 180, r = 118, h = u && u < 1 ? [Math.min(262 + r * Math.cos(a), 176), von(150, 120, u) + 8 * Math.sin(t / 90)] : [166, 150]; innen(b, w, { gesicht: u === 1 ? "erschrocken" : "freundlich", greift: h, greift2: [h[0] - 4, h[1] + 34] }); if (u > .02 && u < .98) { b(kreispfeil(262, 126, 112, -58, -6, "#e8730c", 7)); b(kreispfeil(262, 126, 112, 122, 174, "#e8730c", 7)); }
    }],
    [2900, (b, t) => { // 4 Das Kind macht draußen einen Handstand. An der Wand dreht es sich mit
      const u = weich(t, 600, 1100), w = 180 * u, froh = u === 1; halb(b, { arme: t > 300, w, blatt: 180 }); b(t > 300 ? drehkind(272, 244 - 12 * Math.sin(Math.PI * u), 80, w) : kind({ x: 272, y: 244, gr: 80, nr: 0 })); b(professor({ x: 188, y: 250, gr: 124, gesicht: froh ? "stolz" : "ratlos", ...(froh ? { greift: [142, 88 + 4 * Math.sin(t / 60)] } : {}) }));
    }],
    [2500, (b, t) => { // 5 Stille. Er schaut bittend zum Baum. Der Vogel macht schon mit
      const v = t > 1400; b(boden(170, "#cdeafc", "#8cc36c")); b(xbaum(300, 232, 226)); b(vogel(357, 158, 1, v)); const h = weich(t, 500, 300); b(professor({ x: 128, y: 252, gr: 206, spiegel: true, gesicht: h ? "bittend" : "freundlich", ...(h ? { greift: [von(160, 196, h), von(200, 160, h)], greift2: [von(156, 194, h), von(206, 168, h)] } : {}) })); b(drehkind(36, 250, 84, 180));
    }],
    [500, b => ende(b)]
  ];
  /* 6 Kind und Vogel stehen an der Wand richtig, der Baum nicht. Warum? */
  function ende(b) {
    halb(b, { arme: true, w: 180, blatt: 180, vogelkopf: true }); b(drehkind(272, 244, 80, 180)); b(professor({ x: 194, y: 250, gr: 124, gesicht: "augenhoch" })); b(el("circle", { cx: 58, cy: 168, r: 27, fill: "#fff" })); b(zahlwert(58, 169, "?", 48, LILA));
  }
  const TEXT = "Eine dunkle Hütte mit einem kleinen Loch, davor ein Kind und ein Baum. Licht fällt durch das Loch. An der Wand in der Hütte erscheinen beide auf dem Kopf. Professor Daumen dreht sein Zeichenblatt um, das Bild steht trotzdem auf dem Kopf. Das Kind macht draußen einen Handstand, nun steht es an der Wand richtig herum. Der Baum nicht. Der Professor schaut ihn bittend an. Die Frage ist noch offen.";
  async function szene(ziel, blase, fertig = () => {}) {
    const nr = ++filmLauf, alt = () => nr !== filmLauf; blase.hidden = true; ziel.innerHTML = `<svg class="hell" viewBox="0 0 390 260" role="img" aria-label="${TEXT}"></svg>`;
    const svg = ziel.firstChild; if (ruhig) { male(svg, ende); return fertig(); }
    for (const [ms, f] of BILDER) { await new Promise(g => { let t = 0, vor = null; male(svg, f, 0); requestAnimationFrame(function s(jetzt) { if (alt()) return g(); if (vor !== null) t += Math.min(jetzt - vor, 100); vor = jetzt; male(svg, f, Math.min(t, ms)); t < ms ? requestAnimationFrame(s) : g(); }); }); if (alt()) return; }
    male(svg, ende); fertig();
  }
  return { szene, male, ende };
})();

/* ---------- Start ---------- */
beimZeigen["huette-1"] = einmal(filmBuehne($("huette-1"), FILM.szene));
beimZeigen["um-1"] = einmal(umStart);
beimZeigen["teich-3"] = einmal(() => szeneSchwimmer($("szene-teich"), $("blase-teich"), "„Moment, ich messe noch. Drei Meter habe ich schon.“"));
beimZeigen["ueben"] = einmal(() => ueben()); // erst sichtbar lassen sich Beschriftungen messen
$("punkt").oninput();
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-um2", { satz: "„Eine halbe Drehung. Wie beim Handstand.“" });
nachHilfe("a-ac", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Ich habe durch Z hindurch gemessen. Da war kein Schild.“" });
starten();
