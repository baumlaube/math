/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const seite = id => $(id);
const szeneDe = schattenszene;
schattenszene = (svg, o) => { szeneDe(svg, o); for (const t of svg.querySelectorAll("text")) if (t.textContent === "Schattenspitze") t.textContent = "shadow tip"; };
$("stab").oninput = () => {
  const roh = +$("stab").value, x = Math.abs(roh - 5) <= .5 ? 5 : roh, t = $("stab-text");
  schattenszene($("s1"), { stab: x, seite: 0 });
  t.classList.toggle("gut", x === 5); $("stab").setAttribute("aria-valuetext", x < 5 ? "Shadow too far left" : x > 5 ? "too far right" : "fits");
  t.innerHTML = x < 5 ? "The stick’s shadow is still too far left." : x > 5 ? "Too far. The sunlight no longer hits the stick." : 'Exactly. This point is called the <strong class="z">tip of the shadow</strong>.';
  if (x === 5) fertigMit(seite("schatten-1"));
};
const drehen = w => schattenszene($("s1b"), { stab: 5, seite: w });
let drehLauf = 0;
const drehStart = () => {
  const lauf = ++drehLauf, ende = () => { drehen(1); $("nach-drehen").hidden = false; fertigMit(seite("schatten-2")); };
  if (ruhig) return ende();
  drehen(0);
  const start = performance.now() + 700;
  (function schritt(nun) {
    if (lauf !== drehLauf) return;
    const t = Math.min(Math.max((nun - start) / 2600, 0), 1);
    drehen(t * t * (3 - 2 * t));
    t < 1 ? requestAnimationFrame(schritt) : ende();
  })(0);
};
$("drehen").onclick = drehStart;
const s2 = (id, stufen, hoehe) => schattenszene($(id), { seite: 1, masse: true, stufen, hoehe });
const mitFrage = (id, frage, stufen = 0) => schattenszene($(id), { seite: 1, masse: true, stufen, frage });
mitFrage("s2-1", { bis: 20, lang: "?" }); mitFrage("s2-2", { bis: 10, lang: "10 m", hoch: "?" }); mitFrage("s2-3", { bis: 20, lang: "20 m", baum: "?" }, 2);
aufgabe($("a-schatten"), {
  frage: "From the tip of the shadow to the tree it is", wert: 20,
  ok: "5 + 15 = 20. You measure from the tip of the shadow.", dann: () => mitFrage("s2-1", { bis: 20, lang: "20 m" }),
  fehler: [{ wert: 15, text: "15 m is only the distance from the stick to the tree. But the shadow goes farther, all the way to the tip on the far left." },
    { wert: 10, text: "You worked out 15 minus 5. Look at the picture: the two pieces lie one after the other." }],
  sonst: "Look at the line under the picture. It goes from the tip of the shadow to the tree.",
  hilfen: ["Put your finger on the tip of the shadow on the far left. Slide it to the tree.", "Which two numbers did you pass?", "5 + 15 = 20."]
});
  aufgabe($("a-zehn"), {
    frage: "The lamppost is 10 m from the tip of the shadow. How tall is it?", wert: 4,
    ok: "Its shadow is twice as long as the stick’s shadow. So it is twice as tall: 2 · 2 m.", dann: () => mitFrage("s2-2", { bis: 10, lang: "10 m", hoch: "4 m" }, 2),
    fehler: [{ wert: 7, text: "You added 5 because the shadow is 5 m longer. But 5 m of shadow goes with only 2 m of height." }, { wert: 2, text: "2 m is the stick. The lamppost has a longer shadow, so it is taller." }],
    sonst: "Compare the shadows: 5 m for the stick, 10 m for the lamppost.",
    hilfen: ["The stick has a 5 m shadow. The lamppost has a 10 m shadow.", "10 m is two times 5 m. The shadow is twice as long. And the lamppost?", "Twice as tall as the stick: 2 · 2 = 4."]
  });
  aufgabe($("a-baum"), {
    frage: "The tree’s shadow is 20 m long. The tree’s height is:", wert: 8,
    ok: "20 m holds four pieces of 5 m. So 4 · 2 m.",
    fehler: [{ wert: 6, text: "6 m goes with 15 m of shadow. But the tree is 20 m from the tip of the shadow." },
      { wert: 50, text: "Then the tree would be taller than its shadow is long. But the stick is shorter than its shadow. So the tree has to be, too." },
      { wert: 17, text: "You added 15. But height grows more slowly: 2 m for every 5 m of shadow." }],
    sonst: "How many 5 m pieces fit into 20 m? That is how many times you get 2 m of height.",
    hilfen: ["Split the shadow into 5 m pieces. How many pieces are there?", "Each piece goes with 2 m of height. How much is that in all?", "There are 4 pieces: 4 · 2 = 8."],
    dann: () => mitFrage("s2-3", { bis: 20, lang: "20 m", baum: "8 m" }, 4)
  });
mitFrage("s3-1", { bis: 20, lang: "20 m", kurz: true });
const BODEN = x => 65 + 27 * x;
function schattenAnlegen(t) {
  const svg = $("s3-1"), k = { stroke: "var(--klein)", "stroke-width": 5 }, orte = [], da = anlegen(t, 4, 400, 900, (i, wo) => orte.push(wo));
  mitFrage("s3-1", { bis: 20, lang: "20 m", kurz: true }, da);
  for (const wo of orte) {
    const [a, b] = [BODEN(wo * 5), BODEN(wo * 5 + 5)]; svg.append(linie([a, 318], [b, 318], k)); for (const x of [a, b]) svg.append(linie([x, 309], [x, 327], k));
    if (wo && Number.isInteger(wo)) svg.append(schrift([(a + b) / 2, 342], "5 m", "t-klein"));
  }
}
function staebeStapeln(t) {
  const svg = $("s3-1b"), f = i => weich(t, 400 + i * 800, 750), fertig = f(3) === 1;
  mitFrage("s3-1b", { bis: 20, lang: "20 m", baum: fertig ? "8 m" : "?", kurz: true, stapel: fertig ? 4 : -1 });
  if (!fertig) for (let i = 0; i < 4; i++) if (f(i)) { const [x, y] = misch([BODEN(5), 258], [BODEN(20) + 56, 258 - 54 * i], f(i)); svg.append(linie([x, y - 22], [x, y + 22], { stroke: "var(--klein)", "stroke-width": 10 })); }
}
aufgabe($("a-oft"), {
  frage: "How many times as long is the tree’s shadow as the stick’s shadow?", einheit: "times", wert: 4,
  ok: "5 m fits into 20 m 4 times: 20 ÷ 5 = 4.", dann: () => bewegung($("s3-1"), 3300, schattenAnlegen),
  fehler: [{ wert: 15, text: "You subtracted. The question is: how many times does 5 m fit into 20 m?" }, { wert: 3, text: "You calculated with 15 m. The whole shadow is 20 m long." }, { wert: .25, text: "You divided the wrong way around. The question is: how many times does 5 m fit into 20 m?" }, { wert: 100, text: "You multiplied. The question is: how many times does 5 m fit into 20 m?" }, { wert: 10, text: "You used the height of the stick. Here, compare only the two shadows: 5 m and 20 m." }],
  sonst: "Compare only the two shadows: 5 m and 20 m. How many times does the small one fit into the big one?",
  hilfen: ["The stick’s shadow is 5 m long, the tree’s is 20 m.", "Count by 5s up to 20: 5, 10, 15, 20.", "That is 4 steps: 20 ÷ 5 = 4."]
});
mitFrage("s3-1b", { bis: 20, lang: "20 m", baum: "?", kurz: true });
auswahl($("a-hoch"), { frage: "So what is true about the height of the tree?", dann: () => bewegung($("s3-1b"), 3700, staebeStapeln), antworten: [
  ["It is 4 times as tall as the stick.", true, "Shadow 4 times as long, height 4 times as tall. Just multiply the stick’s height by 4: 4 · 2 m = 8 m."],
  ["It is 4 m taller than the stick.", false, "Then it would be 6 m tall. But the shadow is not 4 m longer, it is 4 times as long."],
  ["It is 4 times as tall as its shadow.", false, "Then it would be 80 m tall. Compare the tree with the stick, not with its shadow."]] });
mitFrage("s3-2", { bis: 20, lang: "20 m", baum: "?", kurz: true });
meterbild($("s3-m"), "?");
aufgabe($("a-meter"), {
  frage: "How much height goes with 1 m of shadow?", wert: .4, tol: .001,
  ok: "The 2 m of height is shared evenly among 5 pieces: 2 ÷ 5 = 0.4.",
  dann: () => meterbild($("s3-m"), "0.4 m"),
  fehler: [{ wert: 2.5, text: "You worked out 5 ÷ 2. 2.5 m would be taller than the stick. Share the 2 m of height among 5 pieces." }, { wert: 2, text: "2 m of height goes with the whole shadow, so with 5 m." }, { wert: 1, text: "Then the stick would be 5 m tall. But it is only 2 m tall." }, { wert: .5, text: "Almost. Then the stick would be 2.5 m tall. Divide exactly: 2 ÷ 5." }, { wert: 4, text: "Check the decimal point: 4 m would be taller than the stick." }],
  sonst: "In the picture there are 5 equal pieces of shadow. Together they go with 2 m of height.",
  hilfen: ["The shadow is split into 5 equal pieces. Each piece goes with the same amount of height.", "Together it is 2 m of height. Share it among 5 pieces.", "2 m is 200 cm. 200 ÷ 5 = 40 cm. That is 0.4 m."]
});
aufgabe($("a-zwanzig"), {
  frage: "The tree’s shadow is 20 m long. How tall is the tree?", wert: 8,
  ok: "20 times 0.4 m: 20 · 0.4 = 8. Same as with Way 1. Use whichever way is easier for you.",
  dann: () => mitFrage("s3-2", { bis: 20, lang: "20 m", baum: "8 m", kurz: true }),
  fehler: [{ wert: 6, text: "You calculated with 15 m. It is 20 m to the tip of the shadow." }, { wert: 80, text: "Check the decimal point. 0.4 is less than 1, so the result is less than 20." }, { wert: .8, text: "Check the decimal point. 2 m of shadow goes with 0.8 m. But the shadow is 20 m long." }, { wert: 50, text: "You divided. But each meter goes with 0.4 m, and there are 20 meters." }, { wert: 20.4, text: "You added. But the 0.4 m goes with every meter, so 20 times." }],
  sonst: "Each meter goes with 0.4 m of height. How many meters of shadow are there?",
  hilfen: ["1 m of shadow goes with 0.4 m. 2 m goes with 0.8 m.", "10 m goes with 4 m. And 20 m?", "20 · 0.4 = 8."]
});
mitFrage("s3-3", { bis: 20, lang: "20 m", baum: "?", kurz: true });
auswahl($("a-mal"), { frage: "The tree’s shadow is 20 m long. How do you work out the height?", dann: () => mitFrage("s3-3", { bis: 20, lang: "20 m", baum: "8 m", kurz: true }), antworten: [
  ["20 · 2.5 = 50", false, "Then the tree would be taller than its shadow is long. But the stick is shorter than its shadow. So the tree has to be, too."],
  ["20 ÷ 2.5 = 8", true, "The height is shorter than the shadow. So you divide. Going toward the shadow, you would multiply."]] });
dachbild($("s3-d"), "?");
aufgabe($("a-dach"), {
  frage: "How high is the sloping roof 1 m from the left edge?", wert: .2, tol: .001,
  ok: "1 m of height is shared among 5 pieces: 1 ÷ 5 = 0.2. That is 20 cm. So this works with any straight slope.",
  dann: () => dachbild($("s3-d"), "0.2 m"),
  fehler: [{ wert: 20, text: "20 cm is right. Write it in meters: 100 cm is 1 m." }, { wert: 5, text: "You worked out 5 ÷ 1. Then the roof would be higher at the start than at the ridge." }, { wert: .4, text: "0.4 m was for the stick. The roof is flatter: only 1 m of height for every 5 m." }, { wert: 1, text: "The roof is 1 m high only at the ridge, after 5 m." }, { wert: 2, text: "Check the decimal point. 2 m would be higher than the ridge." }],
  sonst: "Split the 5 m into 5 equal pieces. All together it goes up 1 m.",
  hilfen: ["The roof rises equally steeply everywhere. Split the 5 m into 5 equal pieces.", "In all it rises 1 m. Share that among the 5 pieces.", "1 m is 100 cm. 100 ÷ 5 = 20 cm. That is 0.2 m."]
});
aufgabe($("a-mast"), {
  frage: "How tall is the flagpole?", wert: 7.5,
  ok: "The whole shadow is 2 + 8 = 10 m long. That is 5 times as long as the stick’s shadow. So the pole is 5 times as tall as the stick: 5 · 1.5 m = 7.5 m.",
  dann: () => { const s = el("svg", { role: "img", "aria-label": "Your sketch could look like this." }); figur(s, { za: 2, zc: 10, zb: 2.5, ab: 1.5, namen: false, text: { ZA: "2 m", AC: "8 m", AB: "1.5 m", CD: "7.5 m" } }); s.style.width = "100%"; $("a-mast").firstChild.append(s); },
  fehler: [{ wert: 6, text: "You calculated with 8 m. That is only the distance from the stick to the pole. How long is the whole shadow from the tip of the shadow?" },
    { wert: 13.3, tol: .1, text: "Check: the stick is shorter than its shadow. But your pole is longer than its shadow of 10 m. You probably multiplied instead of dividing." },
    { wert: 10.7, tol: .1, text: "Two things: the whole shadow is longer than 8 m. And check: the pole has to be shorter than its shadow." },
    { wert: 6.67, tol: .08, text: "The whole shadow of 10 m is right. But 10 ÷ 1.5 compares a shadow with a height. Compare shadow with shadow: how many times does 2 m fit into 10 m?" },
    { wert: 10, text: "10 m is the whole shadow. Good middle step. Now you still need the height." },
    { wert: 9.5, text: "You added 8. But this is enlarging: how many times does the small shadow fit into the big one?" }],
  sonst: n => n > 10 ? "Check: the stick is shorter than its shadow. So the pole must be shorter than its shadow, too." : "First find the pole’s whole shadow in your sketch.",
  hilfen: ["Draw the ground. Make a dot on the left: that is the tip of the shadow. Where is the stick? Where is the pole?", "How far is it from the tip of the shadow to the pole?", "How many times does the small shadow fit into the big one? That is how many times the stick fits into the pole.", "2 + 8 = 10. And 10 ÷ 2 = 5. So 5 · 1.5 = 7.5."]
});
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
  add(schrift([P(5, 0)[0], 354], "Stick", "t-klein")); add(schrift([P(20, 0)[0], 354], "Tree", "t-gross"));
  const passt = Math.abs(l - 8) < .05; $("kippen").setAttribute("aria-valuetext", passt ? "The math works" : "The math does not work");
  $("kipp-werte").innerHTML = `<span>From the shadows: 20 ÷ 5 = <strong>4</strong></span><span>Tree ÷ stick = ${zahl(l, 1)} ÷ 2 = <strong>${zahl(+l.toFixed(1) / 2, 2)}</strong></span><span>${passt ? "4 both times. The math works." : "Not the same. The math no longer works."}</span>`;
}
$("kippen").oninput = kipp;
document.querySelectorAll("[name=was]").forEach(r => r.onchange = () => { if (r.value === "baum" && r.checked && Math.abs($("kippen").value - 90) < 10) $("kippen").value = 65; kipp(); });
auswahl($("a-schief"), {
  frage: "What has to be true for you to calculate like this?",
  antworten: [["The stick and the tree must be at a right angle to the ground.", false, "Tilt both together. The right angle is gone, and the math still works."],
    ["The stick and the tree must be the same length.", false, "Then you would not need to calculate at all. Watch what happens when only the tree tilts."],
    ["The stick and the tree must be parallel, which means equally slanted.", true, "Equally slanted means parallel. Then the math works."]]
});
const s5 = (id, baum, gross = false) => figur($(id), { gross, za: 5, zc: 20, zb: Math.sqrt(29), ab: 2, baum, text: { ZA: "5", AC: "15", AB: "2", CD: "8" } });
s5("s5-1", true); s5("s5-2", true); s5("s5-3", false); s5("s5-4", false, true);
function zentrum(t) {
  const svg = $("s5-1"), Z = s5("s5-1", true).Z, name = schrift([14, Z[1] - 52], "Center", "t-z", "start"); svg.append(name);
  nameFliegt(name, t, 300, [300, 80], [svg.querySelector('circle[fill="var(--z)"]')]);
  for (const l of svg.querySelectorAll('line[stroke="var(--text)"]')) blinkt(l, t, 2100);
}
auswahl($("a-buch1"), { frage: "Which letter is at the tip of the shadow?", dann: () => bewegung($("s5-1"), 3000, zentrum),
  antworten: [["A", false, "A is where the stick stands on the ground."], ["Z", true, "Z is the center point (Z for the German word “Zentrum”). Both lines start there."], ["D", false, "D is at the very top, at the tip of the tree."]] });
auswahl($("a-buch2"), { frage: "Which line segment is the tree?",
  antworten: [["AB", false, "AB is short and closer to Z. That is the stick."], ["ZD", false, "ZD is the long slanted line, the sunbeam."], ["CD", true, "C is on the ground, D is the top."]] });
auswahl($("a-buch3"), { frage: "CD is the tree. Which segment is its whole shadow?",
  antworten: [["ZC", true, "From the tip of the shadow Z to the foot of the tree. So 5 + 15 = 20."], ["AC", false, "AC only goes from the stick to the tree. The shadow reaches all the way to the tip."], ["ZA", false, "ZA is the stick’s shadow."]] });
const eine = id => figur($(id), { za: 4, zc: 12, zb: 5, ab: 2, text: { ZA: "4", AC: "8", ZB: "5", BD: "y", AB: "2", CD: "x" } });
const bild = (id, text, gross = false) => figur($(id), { za: 4, zc: 12, zb: 5, ab: 2, text, gross, hoehe: text.ZC ? 480 : 380 });
bild("s6-0", { ZA: "4", AC: "8", ZC: "?" }, true); bild("s6-1", { ZA: "4", ZC: "12" }, true);
bild("s6-2", { AB: "2", CD: "x" }); bild("s6-3", { ZB: "5", BD: "y" }); eine("s6-4");
aufgabe($("a-zc"), { frage: "How long is the bottom side of the big triangle, which is ZC?", einheit: "cm", wert: 12,
    ok: "It goes from Z to C: 4 + 8 = 12.", dann: () => bild("s6-0", { ZA: "4", AC: "8", ZC: "12" }, true),
    fehler: [{ wert: 8, text: "8 is only the piece from A to C. But the big triangle already starts at Z." }, { wert: 4, text: "4 is ZA, the bottom side of the small triangle. The big one goes to C." }, { wert: 32, text: "You multiplied. The two pieces lie one after the other." }],
    sonst: "Run your finger from Z to C. Which two numbers do you pass?",
    hilfen: ["Run your finger from Z to the right until you reach C.", "You pass two pieces: 4 and 8.", "4 + 8 = 12."] });
aufgabe($("a-k"), { frage: "ZC is how many times as long as ZA?", einheit: "times", wert: 3,
    ok: "4 goes into 12 three times: 12 ÷ 4 = 3.", dann: () => bewegung($("s6-1"), 2600, t => {
      const svg = $("s6-1"), p = bild("s6-1", { ZA: "4", ZC: "12" }, true), d = [p.A[0] - p.Z[0], p.A[1] - p.Z[1]], l = Math.hypot(...d), n = [-d[1] / l, d[0] / l], ort = q => [p.Z[0] + d[0] * q, p.Z[1] + d[1] * q];
      const da = anlegen(t, 3, 400, 1000, (i, q) => {
        svg.append(linie(ort(q), ort(q + 1), { stroke: "var(--klein)", "stroke-width": 11, "stroke-linecap": "butt" })); if (i && Number.isInteger(q)) svg.append(schrift([ort(q + .5)[0] + n[0] * 32, ort(q + .5)[1] + n[1] * 32], "4"));
      });
      for (const q of [1, 2]) if (q < da) naht(e => svg.append(e), ort(q), n);
    }),
    fehler: [{ wert: 2, text: "You worked out 8 ÷ 4. 8 is only the piece from A to C. ZC is 12 long." }, { wert: 8, text: "You subtracted. The question is: how many times does 4 fit into 12?" }],
    sonst: "ZA is 4 and ZC is 12. How many times does 4 fit into 12?",
    hilfen: ["ZA is the bottom side of the small triangle, ZC of the big one.", "How many times does 4 fit into 12?", "12 ÷ 4 = 3."] });
aufgabe($("a-x"), { frage: "How long is x?", einheit: "cm", wert: 6,
      ok: "x is CD, and AB is 2 cm long: 3 · 2 = 6.",
      fehler: [{ wert: 3, text: "3 is not the length. CD is 3 times as long as AB. And AB is 2 cm long." }, { wert: 4, text: "You multiplied by 2. But CD is 3 times as long as AB." }, { wert: 5, text: "You added 3. But it says 3 times, so multiply." }],
      sonst: "x is the segment CD. It is 3 times as long as AB. How long is AB?",
      hilfen: ["Which segment in the small triangle is parallel to x?", "That is AB with 2 cm. CD is 3 times as long as AB.", "3 · 2 = 6."] });
aufgabe($("a-y"), { frage: "How long is y? It only goes from B to D.", einheit: "cm", wert: 10,
        ok: "Measured from Z: ZD = 3 · 5 = 15. ZB is already 5 of that. So 15 − 5 = 10.",
        fehler: [{ wert: 15, text: "15 is right for the whole segment from Z to D. But y does not start until B." }],
        sonst: "First work out the whole segment from Z to D.",
        hilfen: ["How long is the whole segment from Z to D? It is 3 times as long as ZB.", "Which piece of it does not belong to y?", "3 · 5 = 15. And 15 − 5 = 10."] });
function bruchBauen() {
  const ziel = $("a-bruch");
  ziel.innerHTML = `<div class="aufgabe"><div class="bau"><span class="bruch"><i><span class="platz"></span></i><i>${L("AB")}</i></span> = <span class="bruch"><i><span class="platz"></span></i><i>${L("ZA")}</i></span></div><div class="knoepfe"></div><div class="antwort" role="status"></div></div>`;
  const plaetze = ziel.querySelectorAll(".platz"), aus = ziel.querySelector(".antwort"), soll = ["CD", "ZC"];
  let i = 0;
  aus.textContent = "Top left: which segment in the big triangle goes with AB?";
  for (const n of ["AC", "CD", "ZC"]) {
    const b = document.createElement("button"); b.type = "button"; b.innerHTML = L(n);
    b.onclick = () => {
      if (i > 1) return;
      if (n !== soll[i]) {
        aus.className = "antwort hinweis";
        aus.textContent = n === "AC" ? "AC does not start at Z and is not a side of the big triangle." : i === 0 ? "ZC goes with ZA; both are on the bottom. The parallel segment goes with AB." : "You already have CD. The long segment on the same line goes with ZA.";
        return;
      }
      plaetze[i].innerHTML = L(n); plaetze[i].style.borderStyle = "solid"; b.disabled = true; i++;
      aus.className = "antwort ok"; aus.textContent = i === 1 ? "Exactly, big over small. Now top right: which segment in the big triangle goes with ZA?" : "Done. Big over small on the left, big over small on the right.";
      if (i === 2) {
        geloest(ziel, aus);
      }
    };
    ziel.querySelector(".knoepfe").append(b);
  }
}
bruchBauen();
figur($("s6-5"), { za: 4, zc: 12, zb: 5, ab: 2, text: { ZA: "4", AC: "8", AB: "2", CD: "x" } }); figur($("s6-6"), { za: 4, zc: 12, zb: 5, ab: 2, text: { ZA: "4", AC: "8", ZB: "5", BD: "y" } });
const satzbild = (id, paare, text) => { const s = $(id), p = figur(s, { za: 4, zc: 12, zb: 5, ab: 2, text, hoehe: 330 });
  for (const [a, b] of paare) s.children[1].after(linie(p[a], p[b], { stroke: "var(--z)", "stroke-width": 20, opacity: .3 })); };
satzbild("s6-7", ["ZC", "ZD"], { BD: "y" }); satzbild("s6-8", ["AB", "CD", "ZC"], { CD: "x" });
$("satz-1").innerHTML = `${bruch(L("ZD"), L("ZB"))} = ${bruch(L("ZC"), L("ZA"))}`; $("satz-2").innerHTML = `${bruch(L("CD"), L("AB"))} = ${bruch(L("ZC"), L("ZA"))}`;
figur($("s6-9"), { za: 3, zc: 9, zb: 5, ab: 4, text: { ZA: "3", AC: "6", CD: "12", AB: "?" } });
auswahl($("a-satz"), { frage: "You are looking for AB. You know ZA, AC and CD. Which rule do you use?", antworten: [
  ["The triangle proportionality theorem", false, "The triangle proportionality theorem only uses segments on the two rays. Is AB on a ray?"],
  ["Similar triangles, with the parallel sides", true, "AB and CD are the parallel sides. For those you need similar triangles."]] });
$("heft-x").innerHTML = heftSchritte([
  ["Divide long by short: CD by AB and ZC by ZA. Both come out the same.", `${bruch(L("CD"), L("AB"))} = ${bruch(L("ZC"), L("ZA"))}`],
  ["Plug in the numbers. ZC is the whole segment: 4 + 8 = 12.", `${bruch("x", "2")} = ${bruch("12", "4")}`],
  ["Work out the right side: 12 ÷ 4 = 3.", `${bruch("x", "2")} = 3`],
  ["On the left it still says “divided by 2.” Undo that by multiplying by 2, on both sides of the equals sign.", "x = 3 · 2 = 6"]]);
$("heft-y").innerHTML = heftSchritte([
  ["Divide long by short: ZD by ZB and ZC by ZA. Always measure from Z.", `${bruch(L("ZD"), L("ZB"))} = ${bruch(L("ZC"), L("ZA"))}`],
  ["Put in the numbers.", `${bruch(L("ZD"), "5")} = ${bruch("12", "4")}`],
  ["Work out the right side: 12 ÷ 4 = 3.", `${bruch(L("ZD"), "5")} = 3`],
  ["On the left it still says “divided by 5.” Multiply both sides by 5.", `${L("ZD")} = 3 · 5 = 15`],
  ["y is only the piece from B to D. Subtract ZB.", "y = 15 − 5 = 10"]]);
const BAU = [["Draw a line at least 12 cm long. Make a dot near the left end and label it Z."],
  ["Measure 4 cm from Z. That is A. Measure again from Z, this time 10 cm. That is C."],
  ["At A, draw a line going up, exactly 2 cm long. It may be a bit slanted, but not flat. The end is B.", "At A, go straight up along a grid line, exactly 2 cm. With 5 mm squares, that is 4 squares. The end is B."],
  ["Draw a long line from Z through B."],
  ["Put the long edge of your triangle protractor on AB. Slide it to the right until you reach C. The parallel guide lines on the triangle protractor must line up with AB. Draw the line. Where it meets the top line is D.", "At C, go straight up along a grid line until you reach the top line. That is D."],
  ["Now measure from C to D on your paper."]];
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
  $("bau-text").textContent = `${bau + 1} of ${BAU.length}: ${BAU[bau][karo() ? 1 : 0] || BAU[bau][0]}`;
  $("bau-zurueck").disabled = bau === 0; $("bau-weiter").hidden = bau === BAU.length - 1;
  if (bau === BAU.length - 1 && $("a-papier").hidden) aufgabe($("a-papier"), {
    frage: "How long is CD on your paper?", einheit: "cm", wert: 5, tol: .2,
    ok: "You always get 5 cm, even if AB is slanted. Calculation: 10 ÷ 4 = 2.5 and 2.5 · 2 cm = 5 cm.",
    fehler: [{ wert: 3, tol: .25, text: "With 3 cm, C may be only 6 cm from Z. Measure again: from Z to C has to be 10 cm." },
      { wert: 7, tol: .25, text: "With 7 cm, C is probably 14 cm from Z. You measure the 10 cm from Z, not from A." },
      { wert: 2, tol: .2, text: "2 cm is segment AB. We want the long segment from C to D." },
      { wert: 5, tol: .7, text: "Very close. Usually the parallel line slipped a little. Put the triangle protractor on AB again and slide it to C." }],
    sonst: "Check three things: Z to A is 4 cm. Z to C is 10 cm. AB and CD are parallel.",
    hilfen: ["Measure again: Z to A 4 cm, Z to C 10 cm, A to B 2 cm.", "Check with the triangle protractor that CD is parallel to AB.", "You can also calculate: 10 ÷ 4 = 2.5. So CD is 2.5 times as long as AB. That is 5 cm."],
    
  });
}
document.querySelectorAll("[name=papier]").forEach(x => x.onchange = bauen);
$("bau-weiter").onclick = () => { bau++; bauen(); };
$("bau-zurueck").onclick = () => { bau--; bauen(); };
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
    if (irrwege(art, a).some(f => Math.abs(f.wert - l) < .11)) continue;
    return a;
  }
}
function irrwege(art, a) {
  const z = n => zahl(n, 1), { za, ac, zc, k, zb, ab, cd } = a;
  const alle = {
    x: [{ wert: ab * ac / za, text: `You calculated with AC = ${z(ac)}. AC does not start at Z. How far is it from Z to C?` },
      { wert: zc * za / ab, text: "Compare ZC with ZA, two segments on the same line. And check: is the size reasonable?" },
      { wert: ab / k, text: "You divided. But CD is in the big triangle, so it is longer than AB." },
      { wert: zc, text: `${z(zc)} is the whole segment from Z to C. Good middle step. How many times does ZA fit into it?` },
      { wert: ab + ac, text: "You added. But the question is: how many times as long?" }],
    y: [{ wert: zb * k, text: `${z(zb * k)} is the whole segment from Z to D. y starts at B. What do you still have to take away?` },
      { wert: za * zb / ac, text: "You divided the wrong way around. First work out: ZC is how many times as long as ZA?" },
      { wert: ac + zb - za, text: "You added and subtracted. But the question is: how many times as long?" }],
    ab: [{ wert: cd * k, text: "You multiplied. But AB is in the small triangle. Going from big to small means going back, so divide." },
      { wert: cd * za / ac, text: `You calculated with AC = ${z(ac)}. AC does not start at Z. How far is it from Z to C?` }],
    ac: [{ wert: zc, text: `${z(zc)} is the whole segment from Z to C. We only want the piece from A to C.` },
      { wert: za / k, text: "You divided. But going from ZA to ZC, it gets bigger." }]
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
  fig.art = art; const a = fig.a, z = n => zahl(n, 1), l = LOESUNG[art](a), kk = z(a.k) === zahl(a.k, 6) ? z(a.k) : `(${z(a.zc)} ÷ ${z(a.za)})`;
  const ganz = nr > 4 && art !== "ac" && Math.random() < .5;
  const text = { ZA: z(a.za) }, gegeben = [["AB and CD are parallel"], ["ZA", a.za]];
  if (art !== "ac") { text[ganz ? "ZC" : "AC"] = ganz ? z(a.zc) : z(a.ac); gegeben.push(ganz ? ["ZC", a.zc] : ["AC", a.ac]); }
  if (art === "x") { text.AB = z(a.ab); text.CD = "x"; gegeben.push(["AB", a.ab]); }
  if (art === "y") { text.ZB = z(a.zb); text.BD = "y"; gegeben.push(["ZB", a.zb]); }
  if (art === "ab") { text.AB = "x"; text.CD = z(a.cd); gegeben.push(["CD", a.cd]); }
  if (art === "ac") { text.AC = "y"; text.AB = z(a.ab); text.CD = z(a.cd); gegeben.push(["AB", a.ab], ["CD", a.cd]); }
  const male = () => figur($("s7"), { za: a.za, zc: a.zc, zb: a.zb, ab: a.ab, text, dreh: fig.dreh, spiegel: fig.spiegel, hoehe: ganz ? 460 : 400 });
  male();
  for (let i = 0; i < 12 && wie === "dreh" && zuEng($("s7")); i++) { fig.dreh = wuerfel(DREHUNGEN); fig.spiegel = Math.random() < .5; male(); }
  if (!gleich && versuch < 25 && zuEng($("s7"))) { nr--; return ueben(versuch + 1); }
  const satz = gegeben.map(([n, w]) => w == null ? n : `${n} = ${z(w)} cm`).join(", ");
  $("ueb-gegeben").textContent = (gleich ? "The same figure again, another question. " : "") + "Given: " + satz + "."; $("s7").setAttribute("aria-label", "Triangle figure with parallel lines. " + satz);
  $("ueb-neu").classList.remove("haupt");
  const summe = ganz ? `ZC = ${z(a.zc)}` : `ZC = ${z(a.za)} + ${z(a.ac)} = ${z(a.zc)}`;
  const heft = (o1, u1, o2, u2, erg) => `<br>How to write it down: ${bruch(o1, u1)} = ${bruch(o2, u2)}, so ${erg}.`;
  const r1 = rund(l, 1), gl = Math.abs(l - r1) < 1e-9 ? "=" : "≈";
  const S = {
    x: { frage: "How long is x, which is CD?", ok: `${summe}. CD is ${kk} times as long as AB: ${kk} · ${z(a.ab)} ${gl} ${z(l)}.` + heft("x", z(a.ab), z(a.zc), z(a.za), `x ${gl} ${z(l)}`),
      sonst: n => n <= a.ab ? "CD belongs to the big triangle. It must be longer than AB." : "First find the whole segment from Z to C.",
      hilfen: ["Find Z. Both triangles start there. Which segment is parallel to x?", ganz ? "How many times does ZA fit into ZC?" : "How far is it from Z to C? And how many times does ZA fit into it?", `${summe}. That is ${kk} times as long as ZA. So x is also ${kk} times as long as AB.`, `${kk} · ${z(a.ab)} ${gl} ${z(l)}.`] },
    y: { frage: "How long is y, the piece from B to D?", ok: `ZD is ${kk} times as long as ZB: ${kk} · ${z(a.zb)} ${gl} ${z(a.zb * a.k)}. Take ZB away: y ${gl} ${z(l)}.` + heft("|<span class='ol'>ZD</span>|", z(a.zb), z(a.zc), z(a.za), `ZD ${gl} ${z(a.zb * a.k)} and y ${gl} ${z(l)}`),
      sonst: "First work out the whole segment from Z to D. y is a part of it.",
      hilfen: ["Find Z. ZC is how many times as long as ZA?", `${summe}. That is ${kk} times as long as ZA. So how long is the whole segment ZD?`, "Which piece of ZD does not belong to y?", `ZD ${gl} ${z(a.zb * a.k)}. Minus ZB: y ${gl} ${z(l)}.`] },
    ab: { frage: "How long is x, which is AB?", ok: `${summe}. So CD is ${kk} times as long as AB. Back to AB: ${z(a.cd)} ÷ ${kk} = ${z(l)}.` + heft("x", z(a.cd), z(a.za), z(a.zc), `x = ${z(l)}`),
      sonst: n => n >= a.cd ? "AB belongs to the small triangle. It must be shorter than CD." : "First work out: ZC is how many times as long as ZA?",
      hilfen: ["This time we want the small segment. Will x be bigger or smaller than CD?", "ZC is how many times as long as ZA?", `${summe}. That is ${kk} times as long as ZA. From the big triangle to the small one, you go back. Multiply or divide?`, `${z(a.cd)} ÷ ${kk} = ${z(l)}.`] },
    ac: { frage: "How long is y, the piece from A to C?", ok: `CD is ${kk} times as long as AB. So ZC = ${kk} · ${z(a.za)} = ${z(a.zc)}. Take ZA away: y = ${z(l)}.` + heft("|<span class='ol'>ZC</span>|", z(a.za), z(a.cd), z(a.ab), `ZC = ${z(a.zc)} and y = ${z(l)}`),
      sonst: "This time AB and CD tell you how many times as long each side of the big triangle is.",
      hilfen: ["Which two sides of the triangles do you know both of?", "How many times does AB fit into CD?", `CD is ${kk} times as long as AB. So how long is ZC?`, `ZC = ${z(a.zc)}. Minus ZA: y = ${z(l)}.`] }
  }[art];
  const rundHinweis = gl === "≈" ? " Round to one decimal place." : "";
  const lang = () => aufgabe($("a-ueben"), { ...S, offen: true, frage: S.frage + rundHinweis, einheit: "cm", wert: gl === "≈" ? r1 : l, auch: l, tol: .02, fehler: irrwege(art, a).map(f => ({ ...f, tol: .055 })),
    dann: (versuche, stufe) => {
      if (stufe >= S.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
      richtig++;
      $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. If you like, here come some harder ones.` : `${richtig} of 3 correct.`;
      if (richtig >= 3) fertigMit(seite("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
  if (!gefuehrt || gleich) return lang();
  aufgabe($("a-ueben"), { offen: true, frage: "First: ZC is how many times as long as ZA?", einheit: "times", wert: a.k,
    ok: `${summe}, and ${z(a.zc)} ÷ ${z(a.za)} = ${kk}.`,
    fehler: [{ wert: a.ac / a.za, text: `You worked out ${z(a.ac)} ÷ ${z(a.za)}. But AC does not start at Z. How far is it from Z to C?` }],
    sonst: "Compare two segments that both start at Z and lie on the same line.",
    hilfen: ["Find Z. How far is it from Z to C?", "How many times does ZA fit into that segment?", `${summe}. And ${z(a.zc)} ÷ ${z(a.za)} = ${kk}.`],
    dann: () => { const w = $("ueb-gegeben"); w.insertAdjacentHTML("beforeend", `<br><strong>Correct.</strong> In the same way, CD is ${kk} times as long as AB, and ZD is ${kk} times as long as ZB.`); lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
window.pruefLoesung = () => { const { za, zb, zc, ab, cd } = fig.a, k = zc / za; return /^First/.test($("a-ueben").querySelector(".aufgabe>p").textContent) ? k : { x: ab * k, y: zb * k - zb, ab: cd / k, ac: za * cd / ab - za }[fig.art]; };
const ZEILEN = [["The stick’s shadow is 3 ÷ 2 = 1.5 times as long as the stick.", "This line is right."],
  ["The whole shadow of the fir tree is 3 + 12 = 15 m long.", "This line is right."],
  ["So for the fir tree I calculate 15 · 1.5.", null],
  ["The fir tree is 22.5 m tall.", "Wrong, yes. But the mistake happens earlier."]];
for (const i of ["e0", "e00"]) figur($(i), { za: 3, zc: 15, zb: Math.hypot(3, 2), ab: 2, baum: true, namen: false, text: { ZA: "3 m", AC: "12 m", AB: "\u00a0\u00a02 m", CD: "?" }, hoehe: 440 });
erwisch(ZEILEN, { richtig: { 3: "So for the fir tree I calculate 15 ÷ 1.5.", 4: "" }, tipp: "Is the stick shorter or longer than its shadow?", ok: "Times 1.5 goes from the height to the shadow. He is looking for the height. So he has to divide." });
aufgabe($("a-erwisch"), {
  frage: "The height of the fir tree:", wert: 10,
  ok: "15 ÷ 1.5 = 10. Check: the stick is shorter than its shadow, and so is the 10 m fir tree.",
  fehler: [{ wert: 22.5, text: "That is his answer. Divide by 1.5 instead of multiplying." }, { wert: 8, text: "You calculated with 12 m. The whole shadow is 15 m long." }],
  sonst: "The shadow is 15 m long. It is 1.5 times as long as the fir tree is tall.",
  hilfen: ["The whole shadow of the fir tree is 3 + 12 = 15 m long.", "For the stick, the shadow is 3 ÷ 2 = 1.5 times as long as the stick.", "It is the same sun. So the fir tree’s shadow is also 1.5 times as long as the tree. From height to shadow: times 1.5. Going back: divide by 1.5.", "15 ÷ 1.5 = 10."],
  
});
woerterAntippen({
  parallel: ["Two lines run in the same direction, like train tracks. They never meet.", bildchen('<path d="M20 60L50 10M70 60L100 10"/>')],
  Striche: ["|<span class='ol'>CD</span>| means: the length from C to D. The line on top says “line segment,” the bars on the sides say “length.” In many US books you just write CD.", bildchen('<path d="M15 40H105M15 30v20M105 30v20"/>')],
  Geodreieck: ["A ruler shaped like a triangle, with a protractor on it. You use it to measure angles and draw parallel lines.", bildchen('<path d="M10 60H110L60 10Z"/><path d="M30 50H90M42 40H78" stroke-width="2"/>')]
});
beimZeigen["schatten-1"] = einmal(filmBuehne($("schatten-1"), szeneFilm("teich-1", "Professor Thumb wants to know how tall a tree is. He holds up his thumb and walks backward until the tree looks as small as his thumb. Then he falls into a pond. He comes back up with a duck on his head and keeps sighting.")));
beimZeigen["schatten-2"] = einmal(drehStart);
beimZeigen["baum-4"] = einmal(() => szeneRettung($("szene-rettung"), $("blase-rettung"), "“Eight meters. And you stayed dry.”"));
beimZeigen["ende"] = einmal(() => szeneEnde($("szene-ende"), $("blase-ende"), "“The fir tree is ten meters tall. I knew that. I just wanted to see if you knew it, too.”"));
beimZeigen["ueben"] = einmal(() => ueben());
$("stab").oninput(); drehen(0); kipp(); bauen();
nachHilfe("a-dach", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“The fir tree has to grow 12.5 more meters to reach 22.5 m. I’ll wait.”" });
nachAntwort("a-papier", { satz: "“I got 5 cm, too. Now the paper is wet.”" });
starten();
