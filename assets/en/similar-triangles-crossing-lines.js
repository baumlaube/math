/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const seite = id => $(id);
const huetteDe = huette;
huette = (svg, o) => { huetteDe(svg, o); for (const t of svg.querySelectorAll("text")) if (t.textContent === "Loch") t.textContent = "hole"; };
$("punkt").oninput = () => {
  const h = +$("punkt").value, t = $("punkt-text"), oben = h >= 5.75;
  huette($("h1"), { punkte: oben ? [6] : [h], bild: oben ? 1 : .8, loch: true });
  t.classList.toggle("gut", oben);
  t.textContent = oben ? "Light travels straight through the hole. From the top of the tree it arrives at the bottom of the wall. That is why the picture is upside down." : h < 1 ? "The light from the bottom of the tree arrives at the top of the wall." : "The dot on the tree goes up. The dot on the wall goes down.";
  $("punkt").setAttribute("aria-valuetext", zahl(h) + " meters high");
  if (oben) fertigMit(seite("huette-1"));
};
const hRechnen = (id, wand) => huette($(id), { punkte: [0, 6], bild: 0, dreiecke: true, masse: true, wand });
hRechnen("h2", "?"); hRechnen("e3", "2 m");
aufgabe($("a-bild"), {
  frage: "The height of the picture on the wall:", wert: 2,
  ok: "15 ÷ 5 = 3. The tree is 3 times as far away as the wall. So it is 3 times as tall as its picture: 6 ÷ 3 = 2.", dann: () => bewegung($("h2"), 3200, t => {
    hRechnen("h2", "2 m"); const svg = $("h2");
    for (let i = 0; i < 3; i++) { const u = weich(t, 400 + i * 900, 850); if (!u) continue; const [x, y] = misch([60, 320], [689, 320 - 62 * i], u); svg.append(linie([x, y], [x, y - 62], { stroke: "#b84a00", "stroke-width": 9, "stroke-linecap": "butt" })); if (i && u === 1) svg.append(linie([x - 7, y], [x + 7, y], { stroke: "#fff", "stroke-width": 3 })); }
  }),
  fehler: [{ wert: 18, text: "You multiplied. The picture is in the hut, in the small triangle. So it has to be smaller than the tree." },
    { wert: 3, text: "3 is a good middle step: the tree is 3 times as tall as its picture. So how tall is the picture?" },
    { wert: 1.2, text: "Maybe you divided by 5. First compare the two distances from the hole: 15 m and 5 m." }],
  sonst: "Measure from the hole: 5 m to the wall, 15 m to the tree. How many times as far is that?",
  hilfen: ["How far is it from the hole to the wall? And to the tree?", "15 ÷ 5 = 3. So the tree is also 3 times as tall as its picture.", "The tree is 6 m tall. 6 ÷ 3 = 2."]
});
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
const partner = (id, klein, gross) => t => {
  const svg = $(id), u = weich(t, 400, 1800), a = "Z" + klein, b = "Z" + gross, da = u === 1;
  const p = xfigur(svg, { ...F1, geist: true, hell: da ? [a, b] : [a], text: da ? { [a]: "partner", [b]: "partner" } : {} });
  if (!da) {
    const g = el("g", { transform: `rotate(${180 * u} ${p.Z[0]} ${p.Z[1]})` }); svg.append(g);
    g.append(el("polygon", { points: punkte([p.Z, p.A, p.B]), fill: "var(--klein)", "fill-opacity": .3, stroke: "var(--klein)", "stroke-width": 4 }), linie(p.Z, p[klein], { stroke: "var(--z)", "stroke-width": 9 }));
  } else [...svg.querySelectorAll("text")].filter(e => e.textContent === "partner").forEach((e, i) => { e.setAttribute("class", "t-z"); if (klein === "A" && !i) e.setAttribute("y", e.getAttribute("y") - 32); nameFliegt(e, t, 2200 + i * 300, p.Z); });
};
auswahl($("a-um2"), { frage: "The small triangle makes a half turn around Z. Which segment does ZA lie on then?", dann: () => bewegung($("u2"), 3600, partner("u2", "A", "C")), antworten: [
  ["ZD", false, "Look at the line that A is on. It goes through Z and keeps going. Where does it end up?"],
  ["CD", false, "CD does not start at Z. ZA rotates around Z, so its corresponding side starts at Z, too."],
  ["ZC", true, "A, Z and C are on one line. ZA and ZC are partners. In math they are called corresponding sides."]] });
auswahl($("a-um3"), { frage: "Which segment does ZB lie on after the half turn around Z?", dann: () => bewegung($("u3"), 3600, partner("u3", "B", "D")), antworten: [
  ["ZC", false, "ZA is already on ZC. Start at B and go straight through Z."],
  ["CD", false, "AB is on CD. ZB starts at Z, so the rotated segment starts at Z, too."],
  ["ZD", true, "B, Z and D are on one line. ZB and ZD are partners, too: corresponding sides."]] });
xfigur($("x1"), { ...F1, text: { ZA: "4", ZC: "8" } }); xfigur($("x2"), { ...F1, text: { AB: "3", CD: "x" } }); xfigur($("x3"), { ...F1, text: { ZB: "5", ZD: "y" } });
xfigur($("x4"), { ...F1, text: { ZA: "4", ZC: "8", AB: "3", ZB: "5", CD: "x", ZD: "y" } });
aufgabe($("a-k"), {
  frage: "ZC is how many times as long as ZA?", einheit: "times", wert: 2,
  ok: "ZC ÷ ZA = 8 ÷ 4 = 2.",
  fehler: [{ wert: 12, text: "12 is the whole line from A to C. Measure from Z. Then: how many times does ZA fit into ZC?" }, { wert: 3, text: "You measured from A to C, which is 12. Measure from Z: how long is ZC?" }, { wert: 1.6, text: "8 and 5 are on different lines. Go from A through Z: which segment goes with ZA?" },
    { wert: .5, text: "You divided the wrong way around. The question is: how many times does the small one fit into the big one?" }, { wert: 4, text: "You subtracted, or you typed in ZA. The question is: how many times does 4 fit into 8?" }],
  sonst: "Take two corresponding sides on the same line: ZA and ZC.",
  hilfen: ["Which pair of corresponding sides do you know both of?", "ZA = 4 and ZC = 8. How many times does 4 fit into 8?", "8 ÷ 4 = 2."]
});
aufgabe($("a-x"), {
  frage: "How long is x?", einheit: "cm", wert: 6,
  ok: "x is CD. It corresponds to AB: 2 · 3 = 6.",
  fehler: [{ wert: 1.5, text: "You divided. But x belongs to the big triangle." }, { wert: 7, text: "You added 4. But what counts is: 2 times as long." }, { wert: 5, text: "You added 2. But it says 2 times, so multiply." },
    { wert: 10, text: "10 goes with ZB. Which segment is parallel to x?" }, { wert: 9, text: "You multiplied by 3. But CD is 2 times as long as AB." }],
  sonst: "Which segment is parallel to x? Multiply it by 2.",
  hilfen: ["x is CD. Which segment is parallel to it?", "AB = 3. CD is 2 times as long.", "2 · 3 = 6."]
});
aufgabe($("a-y"), {
  frage: "How long is y, the segment from Z to D?", einheit: "cm", wert: 10,
  ok: "y is ZD. It corresponds to ZB: 2 · 5 = 10.",
  fehler: [{ wert: 5, text: "5 is ZB, the small piece. y is its corresponding side on the other side of Z." }, { wert: 15, text: "15 is the whole line from B to D. y only goes from Z to D." }, { wert: 2.5, text: "You divided. But y belongs to the big triangle." },
    { wert: 9, text: "You added 4. But what counts is: 2 times as long." }, { wert: 7, text: "You added 2. But it says 2 times, so multiply." }],
  sonst: "y goes from Z to D. Which segment is on the same line, on the other side of Z?",
  hilfen: ["y is ZD. Go from D through Z. Where do you end up?", "The corresponding side is ZB = 5.", "2 · 5 = 10."]
});
const heft = (n, m, klein, [x, erg]) => heftSchritte([
  [`Divide long by short: ${n} by ${m} and ZC by ZA. Both come out the same.`, `${bruch(L(n), L(m))} = ${bruch(L("ZC"), L("ZA"))}`],
  ["Put in the numbers.", `${bruch(x, klein)} = ${bruch("8", "4")}`],
  ["Work out the right side: 8 ÷ 4 = 2.", `${bruch(x, klein)} = 2`],
  [`On the left it still says “divided by ${klein}.” Undo that by multiplying by ${klein}, on both sides of the equals sign.`, `${x} = 2 · ${klein} = ${erg}`]]);
$("heft").innerHTML = heft("CD", "AB", "3", ["x", "6"]); $("heft-y").innerHTML = heft("ZD", "ZB", "5", ["y", "10"]);
xfigur($("x5"), { za: 3, zb: 3.5, ab: 2.5, k: 3, text: { ZA: "3", AC: "12", ZC: "?" }, hoehe: 440 });
aufgabe($("a-ac"), {
  frage: "From A to C it is 12 cm. How long is ZC?", einheit: "cm", wert: 9,
  ok: "12 − 3 = 9. Only now can you calculate: 9 ÷ 3 = 3 times as long.",
  fehler: [{ wert: 12, text: "12 is the whole line from A to C. ZC does not start until Z." }, { wert: 15, text: "You added. But ZA is already part of the 12 cm." }, { wert: 4, text: "You divided. So far, only one piece of the line is missing." }, { wert: 3, text: "3 is ZA, the short piece on the other side. Or it is already the next step. First we want ZC." }],
  sonst: "The whole line is made of two pieces: ZA and ZC.",
  hilfen: ["Which two pieces is AC made of?", "ZA is 3. Together they are 12.", "12 − 3 = 9."]
});
const TEICH = { za: 4, zb: 5, ab: 6, k: 3, teich: true, hoehe: 520 }, LAND = { ZA: "4 m", ZC: "12 m", ZB: "5 m", ZD: "15 m" };
xfigur($("t1"), { ...TEICH, text: LAND }); xfigur($("t2"), { ...TEICH, text: { ...LAND, AB: "6 m", CD: "?" } });
auswahl($("a-par"), { frage: "Are AB and CD parallel here?", antworten: [
  ["No, 12 m and 15 m are different.", false, "Don’t compare 12 with 15. Compare each segment with its corresponding side: 12 with 4 and 15 with 5."],
  ["No, they don’t come out the same.", false, "Check: ZC ÷ ZA is 12 ÷ 4. And ZD ÷ ZB is 15 ÷ 5."],
  ["Yes, both come out the same.", true, "12 ÷ 4 = 3 and 15 ÷ 5 = 3."]] });
aufgabe($("a-breit"), {
  frage: "From C to D it is:", wert: 18,
  ok: "ZC is 3 times as long as ZA. In the same way, CD is 3 times as long as AB: 3 · 6 = 18.",
  fehler: [{ wert: 2, text: "You divided. But the pond is on the big triangle." }, { wert: 14, text: "You added 8. But what counts is: 3 times as long." }, { wert: 24, text: "You multiplied by 4. Measure from Z: 12 ÷ 4 is 3." }, { wert: 9, text: "You added 3. But it says 3 times, so multiply." }, { wert: 27, text: "27 is the long way around, from C through Z to D. We want the direct way." }],
  sonst: "Which segment is parallel to the pond? ZC is how many times as long as ZA?",
  hilfen: ["ZC is how many times as long as ZA?", "12 ÷ 4 = 3. AB corresponds to CD.", "3 · 6 = 18."]
});
const LOESUNG = { x: a => a.ab * a.k, y: a => a.zb * a.k, ab: a => a.ab, zc: a => a.za * a.k, g: a => a.ab * a.k };
function irrwege(art, { za, zb, ab, zc, k, cd, ac }) {
  const plus = "You added or subtracted. But the question is: how many times as long?", kreuz = "You compared segments from different lines. The side that corresponds to ZA is ZC.", kl = "You divided. But we want a segment on the big triangle.";
  const ganz = `AC = ${zahl(ac)} goes right through Z. Measure from Z: how long is just ZC?`;
  const alle = {
    x: [{ wert: ab * ac / za, text: `You measured from A to C. Measure from Z: ZC = ${zahl(zc)}.` }, { wert: ab + zc - za, text: plus }, { wert: ab / k, text: kl }],
    y: [{ wert: zb * ac / za, text: `You measured from A to C. Measure from Z: ZC = ${zahl(zc)}.` }, { wert: zb + zc - za, text: plus }, { wert: zb / k, text: kl }, { wert: zb * k - zb, text: "You don’t need to subtract anything here. ZD already starts at Z." }, { wert: zb * k + zb, text: "That is the whole line from B to D. We only want the piece from Z." }, { wert: za * zc / zb, text: kreuz }],
    ab: [{ wert: cd * k, text: "You multiplied. But AB belongs to the small triangle. So go back: divide." }, { wert: cd - (zc - za), text: plus }, { wert: cd * za / ac, text: `You measured from A to C. Measure from Z: ZC = ${zahl(zc)}.` }],
    zc: [{ wert: za / k, text: kl }, { wert: za + cd - ab, text: plus }, { wert: za * k + za, text: "That is the whole line from A to C. We only want the piece from Z." }, { wert: za * k - za, text: "You don’t need to subtract anything here. ZC already starts at Z." }],
    g: [{ wert: ab * ac / za, text: ganz }, { wert: ab + zc - za, text: plus }, { wert: ab + ac - za, text: plus }, { wert: ab / k, text: kl }, { wert: ab * (ac + za) / za, text: "ZA is already part of AC. Subtract it instead of adding it." }]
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
const PLAN = [["x", true, 0], ["y", true, 1], ["ab", true, 1], ["g", true, 1], ["zc", false, 1]];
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
  for (let i = 0; i < 12; i++) { xfigur($("s7"), { ...a, text, dreh: dreh ? wuerfel(DREHUNGEN) : 0, spiegel: !!dreh && Math.random() < .5, hoehe: art === "g" ? 500 : 420 }); if (!zuEng($("s7"))) break; }
  if (versuch < 25 && zuEng($("s7"))) { nr--; return ueben(versuch + 1); }
  const satz = gegeben.join(", ");
  $("ueb-gegeben").textContent = `Given: AB and CD are parallel, ${satz}.`; $("s7").setAttribute("aria-label", "Crossing lines. " + satz); $("ueb-neu").classList.remove("haupt");
  const mal = `${z(a.zc)} ÷ ${z(a.za)} = ${kk}`, heftZeile = (o1, u1, o2, u2) => `<br>How to write it down: ${bruch(o1, u1)} = ${bruch(o2, u2)}, so x = ${z(l)}.`;
  const S = {
    x: { frage: "How long is x, which is CD?", ok: `${mal}. CD is ${kk} times as long as AB: ${kk} · ${z(a.ab)} = ${z(l)}.` + heftZeile("x", z(a.ab), z(a.zc), z(a.za)), hilfen: ["Which segment is parallel to x?", "ZC is how many times as long as ZA?", `${mal}. So x is ${kk} times as long as AB.`, `${kk} · ${z(a.ab)} = ${z(l)}.`] },
    y: { frage: "How long is x, which is ZD?", ok: `${mal}. ZD is ${kk} times as long as ZB: ${kk} · ${z(a.zb)} = ${z(l)}.` + heftZeile("x", z(a.zb), z(a.zc), z(a.za)), hilfen: ["Go from D through Z. Where do you end up? That is the corresponding side.", "ZC is how many times as long as ZA?", `${mal}. So ZD is ${kk} times as long as ZB.`, `${kk} · ${z(a.zb)} = ${z(l)}.`] },
    ab: { frage: "How long is x, which is AB?", ok: `${mal}. Back to the small triangle: ${z(a.cd)} ÷ ${kk} = ${z(l)}.` + heftZeile("x", z(a.cd), z(a.za), z(a.zc)), hilfen: ["This time we want the small segment. Will x be bigger or smaller than CD?", "ZC is how many times as long as ZA?", `${mal}. From the big triangle to the small one, you go back. Multiply or divide?`, `${z(a.cd)} ÷ ${kk} = ${z(l)}.`] },
    zc: { frage: "How long is x, which is ZC?", ok: `${z(a.cd)} ÷ ${z(a.ab)} = ${kk}. ZC is ${kk} times as long as ZA: ${kk} · ${z(a.za)} = ${z(l)}.` + heftZeile("x", z(a.za), z(a.cd), z(a.ab)), hilfen: ["Which pair of corresponding sides do you know both of?", "CD is how many times as long as AB?", `${z(a.cd)} ÷ ${z(a.ab)} = ${kk}. So ZC is ${kk} times as long as ZA.`, `${kk} · ${z(a.za)} = ${z(l)}.`] },
    g: { frage: "How long is x, which is CD?", ok: `ZC = ${z(a.ac)} − ${z(a.za)} = ${z(a.zc)}, and ${mal}. So ${kk} · ${z(a.ab)} = ${z(l)}.` + heftZeile("x", z(a.ab), z(a.zc), z(a.za)), hilfen: [`AC = ${z(a.ac)} goes right through Z. How long is just ZC?`, `ZC = ${z(a.ac)} − ${z(a.za)} = ${z(a.zc)}. How many times as long as ZA is that?`, `${mal}. So x is ${kk} times as long as AB.`, `${kk} · ${z(a.ab)} = ${z(l)}.`] }
  }[art];
  const sonst = n => art === "ab" ? (n >= a.cd ? "AB belongs to the small triangle. x must be shorter than CD." : "First work out: ZC is how many times as long as ZA?") : "First find two corresponding sides that you know both of.";
  const lang = () => aufgabe($("a-ueben"), { ...S, sonst, offen: true, einheit: "cm", wert: l, tol: .02, fehler: irrwege(art, a).map(f => ({ ...f, tol: .055 })), dann: (versuche, stufe) => {
      if (stufe >= S.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
      richtig++;
    $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. If you like, here come some harder ones.` : `${richtig} of 3 correct.`;
    if (richtig >= 3) fertigMit(seite("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
  if (!gefuehrt) return lang();
  aufgabe($("a-ueben"), { offen: true, frage: "First: ZC is how many times as long as ZA?", einheit: "times", wert: a.k, ok: mal + ".",
    fehler: [{ wert: a.ac / a.za, text: `You measured from A to C. Measure from Z: ZC = ${z(a.zc)}.` }], sonst: "Compare ZC with ZA. They are on the same line.",
    hilfen: ["Find Z. Which pair of corresponding sides do you know both of?", `ZA = ${z(a.za)} and ZC = ${z(a.zc)}.`, mal + "."],
    dann: () => { $("ueb-gegeben").insertAdjacentHTML("beforeend", `<br><strong>Correct.</strong> In the same way, CD is ${kk} times as long as AB, and ZD is ${kk} times as long as ZB.`); lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
window.pruefLoesung = () => { const { za, zb, zc, ab, cd } = fig.a, k = zc / za; return /^First/.test($("a-ueben").querySelector(".aufgabe>p").textContent) ? k : { x: ab * k, g: ab * k, y: zb * k, ab: cd / k, zc: za * cd / ab }[fig.art]; };
for (const i of ["e1", "e2"]) xfigur($(i), { za: 2, zb: 2.5, ab: 3, k: 4, text: { ZA: "2", AC: "10", AB: "3", CD: "?" }, hoehe: 460 });
erwisch([["ZA is 2 cm long. AC is 10 cm long.", "This line is right."], ["10 ÷ 2 = 5. So CD is 5 times as long as AB.", null], ["So CD is 5 · 3 = 15 cm long.", "Wrong, yes. But the mistake happens earlier."]],
  { richtig: { 2: "I measure from Z: ZC = 10 − 2 = 8 and 8 ÷ 2 = 4. So CD is 4 times as long as AB.", 3: "" }, tipp: "Where does the segment he calculates with begin?", ok: "AC goes right through Z. He has to measure from Z." });
aufgabe($("a-erwisch"), {
  frage: "The length of CD:", einheit: "cm", wert: 12,
  ok: "ZC = 10 − 2 = 8. And 8 ÷ 2 = 4. So 4 · 3 = 12.",
  fehler: [{ wert: 15, text: "That is his answer. How long is just ZC?" }, { wert: 18, text: "You added 2. But ZA is already part of the 10 cm." }, { wert: 8, text: "8 is ZC. Good middle step. How many times as long as ZA is that?" }, { wert: 4, text: "4 times as long is right. So how long is CD?" }],
  sonst: "First subtract ZA from the whole line.",
  hilfen: ["AC is made of ZA and ZC. How long is ZC?", "ZC = 10 − 2 = 8. And 8 ÷ 2 = 4.", "4 · 3 = 12."]
});
woerterAntippen({
  parallel: ["Two lines run in the same direction, like train tracks. They never meet.", bildchen('<path d="M20 60L50 10M70 60L100 10"/>')],
  Striche: ["|<span class='ol'>CD</span>| means: the length from C to D. The line on top says “line segment,” the bars on the sides say “length.” In many US books you just write CD.", bildchen('<path d="M15 40H105M15 30v20M105 30v20"/>')]
});
const FILMTEXT = "A dark hut cut open, next to an apple tree. Light falls through the hole. On the wall inside, the picture of the tree is upside down. Professor Thumb thinks: the paper is hanging the wrong way. He turns it over. It is not the paper’s fault: the picture stays flipped. He thinks: now the picture is upright! A cat walks across the ceiling. Then you see: the professor is hanging upside down from a beam. “Upright” is wrong: the picture is still upside down. Why is the picture of the tree upside down?";
beimZeigen["huette-1"] = einmal(filmBuehne($("huette-1"), szeneFilm("x-figur-1", FILMTEXT)));
beimZeigen["um-1"] = einmal(umStart);
beimZeigen["teich-3"] = einmal(() => szeneSchwimmer($("szene-teich"), $("blase-teich"), "“Hold on, I’m still measuring. I’ve got three meters so far.”"));
beimZeigen["ueben"] = einmal(() => ueben());
$("punkt").oninput();
nachAntwort("a-um2", { satz: "“A half turn. Like a handstand.”" });
nachHilfe("a-ac", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“I measured right through Z. There was no sign.”" });
starten();
