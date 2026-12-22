"use strict";
const $ = id => document.getElementById(id);
const abschnitte = [...document.querySelectorAll("main > section")];
const fertig = new Set();
let offenBis = 0, profAn = true;

/* ---------- Schritte ---------- */
function navZeichnen(aktiv) {
  $("nav").replaceChildren(...abschnitte.map((s, i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `${fertig.has(i) ? "✓" : i + 1}<span class="name"> ${s.dataset.titel}</span>`;
    b.setAttribute("aria-label", `Schritt ${i + 1}: ${s.dataset.titel}${fertig.has(i) ? ", fertig" : ""}`);
    if (fertig.has(i)) b.className = "fertig";
    if (i === aktiv) b.setAttribute("aria-current", "step");
    b.onclick = () => geheZu(i);
    li.append(b); return li;
  }));
}
let uebenGestartet = false;
function geheZu(i) {
  offenBis = Math.max(offenBis, i);
  abschnitte.forEach((s, j) => { s.hidden = j > offenBis; });
  if (i >= 4 && !uebenGestartet) { uebenGestartet = true; ueben(); } // erst sichtbar lassen sich Beschriftungen messen
  navZeichnen(i);
  const h = abschnitte[i].querySelector("h2");
  h.tabIndex = -1; h.focus({ preventScroll: true });
  abschnitte[i].scrollIntoView();
  history.replaceState(null, "", "#schritt-" + (i + 1));
}
function geschafft(i) {
  if (fertig.has(i)) return;
  fertig.add(i); navZeichnen(i);
  const w = abschnitte[i].querySelector(".weiter");
  if (w) { w.querySelector(".haupt").hidden = false; w.querySelector(".leise").hidden = true; }
}
abschnitte.forEach((s, i) => {
  s.id = "schritt-" + (i + 1);
  if (i === abschnitte.length - 1) return;
  const d = document.createElement("div"); d.className = "weiter";
  d.innerHTML = `<button type="button" class="haupt" hidden>Weiter: ${abschnitte[i + 1].dataset.titel}</button><button type="button" class="leise">Diesen Schritt überspringen</button>`;
  d.querySelectorAll("button").forEach(b => b.onclick = () => geheZu(i + 1));
  s.append(d);
});

/* ---------- Aufgaben ---------- */
const lies = t => { const s = t.trim().replace(/\s*(m|cm)$/i, "").replace(",", "."); return /^-?\d+(\.\d+)?$/.test(s) ? +s : NaN; };
const nahe = (a, b, tol) => Math.abs(a - b) <= tol + 1e-9;

/* Zahl eintippen. fehler: [{ wert, text }] erkennt typische Irrwege, hilfen: Schritt für Schritt bis zur Lösung. */
function aufgabe(ziel, { frage, einheit = "m", wert, tol = .05, ok, fehler = [], sonst, hilfen = [], dann }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Deine Antwort in ${einheit}"><span>${einheit}</span>
    <button class="haupt">Prüfen</button><button type="button" class="hilfe">Hilf mir</button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, feld = box.querySelector("input"), aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe");
  let versuche = 0, stufe = 0, zu = false;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; };
  const hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  h.onclick = () => { stufe = Math.min(stufe + 1, hilfen.length); zeig(hilfeText(), "hinweis"); if (stufe === hilfen.length) h.hidden = true; else h.textContent = "Noch ein Schritt"; };
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    const n = lies(feld.value);
    if (isNaN(n)) return zeig("<p>Tipp bitte eine Zahl ein, zum Beispiel 7,5.</p>", "hinweis");
    if (nahe(n, wert, tol)) {
      zu = true; feld.readOnly = true; box.classList.add("geloest");
      box.querySelector(".haupt").hidden = true; h.hidden = true;
      zeig(`<p><strong>Richtig.</strong> ${ok}</p>`, "ok"); dann && dann(versuche, stufe); return;
    }
    versuche++;
    const f = fehler.find(x => nahe(n, x.wert, x.tol ?? tol));
    let t = `<p>${f ? f.text : typeof sonst === "function" ? sonst(n) : sonst}</p>`;
    if (versuche >= 2 && hilfen.length) {
      stufe = Math.min(stufe + 1, hilfen.length);
      t += `<p><strong>Wir gehen es zusammen durch:</strong></p>` + hilfeText();
      if (stufe === hilfen.length) h.hidden = true; else h.textContent = "Noch ein Schritt";
    }
    zeig(t, "hinweis"); feld.select();
  };
}
function auswahl(ziel, { frage, antworten, dann }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`;
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; dann && dann(); }
    };
    box.querySelector(".auswahl").append(b);
  });
}

/* ---------- 1 Schatten ---------- */
let seite = 0;
const s1 = () => schattenszene($("s1"), { stab: +$("stab").value, seite });
$("stab").oninput = () => {
  const x = +$("stab").value; s1();
  const t = $("stab-text"); t.classList.toggle("gut", x === 5);
  t.textContent = x < 5 ? "Der Schatten vom Stab ragt noch über den Schatten vom Baum hinaus." : x > 5 ? "Zu weit. Der Stab steht jetzt ganz im Schatten vom Baum. Die Sonne trifft ihn nicht mehr." : "Genau! Beide Schatten enden am selben Punkt.";
  if (x === 5) $("nach-stab").hidden = false;
};
$("winkel").oninput = () => { seite = +$("winkel").value / 100; s1(); if (seite === 1) { $("nach-drehen").hidden = false; geschafft(0); } };
$("drehen").onclick = () => {
  if (ruhig) { $("winkel").value = 100; return $("winkel").oninput(); }
  const von = +$("winkel").value === 100 ? 0 : +$("winkel").value, start = performance.now();
  (function schritt(jetzt) {
    const t = Math.min(Math.max((jetzt - start) / 2600, 0), 1), weich = t * t * (3 - 2 * t);
    $("winkel").value = von + (100 - von) * weich; $("winkel").oninput();
    if (t < 1) requestAnimationFrame(schritt);
  })(start);
};

/* ---------- 2 Baum ---------- */
const s2 = (stufen, hoehe) => schattenszene($("s2"), { seite: 1, masse: true, stufen, hoehe });
aufgabe($("a-schatten"), {
  frage: "Wie lang ist der ganze Schatten vom Baum?", wert: 20,
  ok: "5 m bis zum Stab und dann noch 15 m bis zum Baum. Gemessen wird immer ab der Schattenspitze.",
  fehler: [{ wert: 15, text: "15 m sind es nur vom Stab bis zum Baum. Der Schatten geht aber weiter, bis zur Schattenspitze ganz links." },
    { wert: 10, text: "Du hast 15 minus 5 gerechnet. Schau ins Bild: Die beiden Strecken liegen hintereinander." }],
  sonst: "Schau auf die Linie unter dem Bild. Sie geht von der Schattenspitze bis zum Baum.",
  hilfen: ["Leg den Finger auf die Schattenspitze ganz links. Fahr damit bis zum Baum.", "An welchen zwei Zahlen bist du vorbeigekommen?", "5 + 15 = 20."],
  dann: () => { s2(1); zehn(); }
});
function zehn() {
  aufgabe($("a-zehn"), {
    frage: "Bei 5 m Schatten ist die Linie 2 m hoch. Wie hoch ist sie bei 10 m Schatten?", wert: 4,
    ok: "Noch einmal 5 m nach rechts, noch einmal 2 m nach oben. Pro 5 m Schatten kommen 2 m Höhe dazu.",
    fehler: [{ wert: 7, text: "Du hast 5 dazugezählt, weil der Schatten um 5 länger wird. Die Höhe wächst aber langsamer: 2 m auf 5 m Schatten." }],
    sonst: "10 m sind zweimal 5 m. Wie oft kommen dann die 2 m Höhe?",
    hilfen: ["Die Linie steigt überall gleich steil.", "Bei den ersten 5 m steigt sie um 2 m. Um wie viel steigt sie bei den nächsten 5 m?", "2 + 2 = 4."],
    dann: () => { s2(2); baum(); }
  });
}
function baum() {
  aufgabe($("a-baum"), {
    frage: "Der Schatten vom Baum ist 20 m lang. Wie hoch ist der Baum?", wert: 8,
    ok: "In 20 m stecken vier Stücke mit je 5 m. Also viermal 2 m Höhe.",
    fehler: [{ wert: 6, text: "6 m gehören zu 15 m Schatten. Der Baum steht aber 20 m von der Schattenspitze weg." },
      { wert: 50, text: "50 m wäre höher als der Schatten lang ist. Beim Stab ist es umgekehrt: Er ist kürzer als sein Schatten." },
      { wert: 17, text: "Du hast 15 dazugezählt. Die Höhe wächst aber langsamer: 2 m auf 5 m Schatten." }],
    sonst: "Wie viele Stücke mit 5 m stecken in 20 m? So oft kommen 2 m Höhe.",
    hilfen: ["Teil den Schatten in Stücke zu 5 m. Wie viele Stücke sind es?", "Zu jedem Stück gehören 2 m Höhe. Wie viel ist das zusammen?", "Es sind 4 Stücke: 4 · 2 = 8."],
    dann: () => {
      s2(4, 8); warum();
      if (profAn) { $("buehne-rettung").hidden = false; szeneRettung($("szene-rettung"), $("blase-rettung"), "„Acht Meter. Ich war schon bei zwölf und noch nicht fertig.“"); }
    }
  });
}

function warum() {
  $("warum").hidden = false;
  schattenszene($("s2b"), { seite: 1, masse: true, hoehe: 8, marke: 15 });
  auswahl($("a-warum"), { frage: "Jemand rechnet mit 15 m und bekommt 6 m. Was hat er ausgerechnet?",
    antworten: [["Die Höhe vom Baum.", false, "Schau auf den lila Strich. Er steht nicht beim Baum."],
      ["Wie hoch der Sonnenstrahl 15 m nach der Schattenspitze ist.", true, "Der Baum steht aber 20 m von der Spitze weg. Zwischen Stab und Baum sind es 15 m, nur beginnt dort kein Dreieck. Das Dreieck beginnt an der Spitze."],
      ["Die Höhe vom Stab.", false, "Der Stab ist 2 m hoch."]],
    dann: () => geschafft(1) });
}

/* ---------- 3 Zwei Wege ---------- */
aufgabe($("a-mast"), {
  frage: "Wie hoch ist der Fahnenmast?", wert: 7.5,
  ok: "Der ganze Schatten ist 2 + 8 = 10 m lang. Das ist 5-mal so viel wie beim Stab, und 5 · 1,5 = 7,5. Probe: Der Stab ist kürzer als sein Schatten, der Mast auch.",
  fehler: [{ wert: 6, text: "Du hast mit 8 m gerechnet. Das ist nur die Strecke vom Stab zum Mast. Wie lang ist der ganze Schatten ab der Schattenspitze?" },
    { wert: 13.3, tol: .1, text: "Mach die Probe: Der Stab ist kürzer als sein Schatten. Dein Mast ist aber länger als sein Schatten von 10 m. Wahrscheinlich hast du malgenommen statt geteilt." },
    { wert: 10.7, tol: .1, text: "Zwei Dinge: Der ganze Schatten ist länger als 8 m. Und mach die Probe: Der Mast muss kürzer sein als sein Schatten." },
    { wert: 6.67, tol: .08, text: "Der ganze Schatten mit 10 m stimmt. Aber 10 : 1,5 vergleicht Schatten mit Höhe. Vergleiche Schatten mit Schatten: Wie oft passen 2 m in 10 m?" },
    { wert: 10, text: "10 m ist der ganze Schatten. Guter Zwischenschritt. Jetzt fehlt noch die Höhe." },
    { wert: 9.5, text: "Du hast 8 dazugezählt. Hier wird aber vergrößert: Wie oft passt der kleine Schatten in den großen?" }],
  sonst: n => n > 10 ? "Mach die Probe: Der Stab ist kürzer als sein Schatten. Dann muss auch der Mast kürzer sein als sein Schatten." : "Such in deiner Skizze zuerst den ganzen Schatten vom Mast.",
  hilfen: ["Zeichne den Boden. Mach links einen Punkt: Das ist die Schattenspitze. Wo steht der Stab? Wo steht der Mast?", "Wie weit ist es von der Schattenspitze bis zum Mast?", "Wie oft passt der kleine Schatten in den großen? So oft passt auch der Stab in den Mast.", "2 + 8 = 10. Und 10 : 2 = 5. Also 5 · 1,5 = 7,5."],
  dann: () => geschafft(2)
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
  add(schrift([Z[0], 354], "Spitze", "t-z")); add(schrift([P(4, 0)[0] + 22, 354], "Stab", "t-klein")); add(schrift([P(20, 0)[0], 354], "Baum", "t-gross"));
  const passt = Math.abs(l - 8) < .05;
  $("kipp-werte").innerHTML = `<span>Vom Schatten her: 20 : 5 = <strong>4</strong></span><span>Baum : Stab = ${zahl(l, 1)} : 2 = <strong>${zahl(+l.toFixed(1) / 2, 2)}</strong></span><span>${passt ? "Beide Male 4. Die Rechnung stimmt." : "Nicht dasselbe. Die Rechnung stimmt nicht mehr."}</span>`;
}
$("kippen").oninput = kipp;
document.querySelectorAll("[name=was]").forEach(r => r.onchange = () => { if (r.value === "baum" && r.checked && Math.abs($("kippen").value - 90) < 10) $("kippen").value = 65; kipp(); });
auswahl($("a-schief"), {
  frage: "Was muss stimmen, damit du so rechnen darfst?",
  antworten: [["Stab und Baum müssen einen rechten Winkel zum Boden haben.", false, "Kipp beide zusammen. Der rechte Winkel ist weg, und die Rechnung stimmt trotzdem."],
    ["Stab und Baum müssen parallel sein, also gleich schief.", true, "Bei echten Bäumen ist das fast immer so, weil Stab und Baum beide gerade nach oben stehen. In Aufgaben steht dafür: AB ∥ CD. Nur dann darfst du so rechnen."],
    ["Stab und Baum müssen gleich lang sein.", false, "Dann bräuchtest du nicht mehr zu rechnen. Schau dir an, was passiert, wenn nur der Baum kippt."]],
  dann: () => geschafft(7)
});

/* ---------- 5 Buchstaben ---------- */
const s5 = () => figur($("s5"), { za: 5, zc: 20, zb: Math.sqrt(29), ab: 2, baum: $("baum-weg").getAttribute("aria-pressed") === "false", text: { ZA: "5", AC: "15", AB: "2", CD: "8" } });
$("baum-weg").onclick = e => {
  const weg = e.currentTarget.getAttribute("aria-pressed") === "true";
  e.currentTarget.setAttribute("aria-pressed", String(!weg)); e.currentTarget.textContent = weg ? "Baum und Stab ausblenden" : "Baum und Stab einblenden"; s5();
};
auswahl($("a-buch1"), { frage: "Welcher Buchstabe ist die Schattenspitze?",
  antworten: [["A", false, "Bei A steht der Stab auf dem Boden."], ["Z", true, "Z steht für Zentrum. Von dort gehen beide Linien aus."], ["D", false, "D ist ganz oben, an der Spitze vom Baum."]],
  dann: () => auswahl($("a-buch2"), { frage: "Welche Strecke ist der Baum?",
    antworten: [["AB", false, "AB ist kurz und steht näher bei Z. Das ist der Stab."], ["ZD", false, "ZD ist die lange schräge Linie, der Sonnenstrahl."], ["CD", true, "C ist unten am Boden, D ist die Spitze."]],
    dann: () => auswahl($("a-buch3"), { frage: "Welche Strecke ist der ganze Schatten vom Baum?",
      antworten: [["AC", false, "AC geht nur vom Stab bis zum Baum. Der Schatten reicht bis zur Schattenspitze."], ["ZC", true, "Von der Schattenspitze Z bis zum Fuß vom Baum bei C. Also 5 + 15 = 20."], ["ZA", false, "ZA ist der Schatten vom Stab."]],
      dann: () => { $("nach-buch").hidden = false; eineFigur(); } }) }) });

const L = s => `|<span class="ol">${s}</span>|`;
const bruch = (o, u) => `<span class="bruch"><i>${o}</i><i>${u}</i></span>`;
function eineFigur() {
  aufgabe($("a-k"), { frage: "Zuerst: Wie viel Mal so groß ist das große Dreieck?", einheit: "mal", wert: 3,
    ok: "Ab Z gemessen: ZC = 4 + 8 = 12 und ZA = 4. Und 12 : 4 = 3.",
    fehler: [{ wert: 2, text: "Du hast 8 : 4 gerechnet. Die 8 geht aber nur von A bis C. Beide Dreiecke beginnen bei Z. Wie weit ist es von Z bis C?" }],
    sonst: "Vergleiche zwei Strecken, die beide bei Z beginnen: ZA und ZC.",
    hilfen: ["Wo beginnen beide Dreiecke?", "Wie weit ist es von Z bis C? Du musst zwei Zahlen zusammenzählen.", "Wie oft passt ZA in ZC?", "ZC = 4 + 8 = 12. Und 12 : 4 = 3."],
    dann: () => aufgabe($("a-x"), { frage: "Wie lang ist x?", einheit: "cm", wert: 9,
      ok: "x ist die große Seite CD, also 3-mal so lang wie AB: 3 · 3 = 9.",
      fehler: [{ wert: 6, text: "Du hast 2-mal gerechnet, mit dem Stück AC. Das große Dreieck ist aber 3-mal so groß." }],
      sonst: "x ist „der Baum“. Welche Strecke ist „der Stab“?",
      hilfen: ["Welche Strecke im kleinen Dreieck ist parallel zu x?", "Das ist AB mit 3 cm. Das große Dreieck ist 3-mal so groß.", "3 · 3 = 9."],
      dann: () => aufgabe($("a-y"), { frage: "Und y? Pass auf: y geht nur von B bis D.", einheit: "cm", wert: 10,
        ok: "Ab Z gemessen: ZD = 3 · 5 = 15. Davon ist ZB schon 5. Also 15 − 5 = 10. <br>Abkürzung: AC ist 2-mal so lang wie ZA, also ist BD 2-mal so lang wie ZB. Das geht nur auf den Linien durch Z.",
        fehler: [{ wert: 15, text: "15 stimmt für die ganze Strecke von Z bis D. y beginnt aber erst bei B." }],
        sonst: "Rechne zuerst die ganze Strecke von Z bis D aus.",
        hilfen: ["Wie lang ist die ganze Strecke von Z bis D? Sie ist 3-mal so lang wie ZB.", "Welches Stück davon gehört nicht zu y?", "3 · 5 = 15. Und 15 − 5 = 10."],
        dann: () => { $("nach-xy").hidden = false; bruchBauen(); } }) }) });
}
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
        $("aufloesen").innerHTML = `<div class="zeile">${bruch("x", "3")} = ${bruch("12", "4")} &nbsp; <span class="worte">Beide Seiten mal 3, dann steht x allein:</span></div><div class="zeile">x = ${bruch("12", "4")} · 3 = 3 · 3 = <strong>9</strong></div>`;
        $("nach-bruch").hidden = false; geschafft(3);
      }
    };
    ziel.querySelector(".knoepfe").append(b);
  }
}

/* ---------- 6 Zeichnen ---------- */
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
  svg.setAttribute("viewBox", "0 0 720 390"); svg.replaceChildren();
  const add = e => svg.append(e), neu = i => ({ stroke: bau === i ? "var(--klein)" : "var(--text)", "stroke-width": bau === i ? 5 : 3 });
  const pkt = (p, n, dx, dy) => { const q = P(...p); add(el("circle", { cx: q[0], cy: q[1], r: 5, fill: "var(--text)" })); add(schrift([q[0] + dx, q[1] + dy], n)); };
  add(linie(P(0, 0), P(12, 0), neu(0)));
  if (bau >= 3) add(linie(P(0, 0), P(D[0] * 1.08, D[1] * 1.08), neu(3)));
  if (bau >= 2) add(linie(P(...A), P(...B), neu(2)));
  if (bau === 4) for (const u of [.25, .5, .75]) { const x = 4 + 6 * u; add(linie(P(x, 0), P(x + 2.2 * Math.cos(w), 2.2 * Math.sin(w)), { stroke: "var(--klein)", "stroke-width": 2, "stroke-dasharray": "5 7", opacity: .7 })); }
  if (bau >= 4) add(linie(P(...C), P(...D), neu(4)));
  pkt([0, 0], "Z", -24, 0);
  if (bau >= 1) { pkt(A, "A", 0, 30); pkt(C, "C", 0, 30); }
  if (bau === 1) { add(schrift(P(2, .45), "4 cm")); add(linie(P(0, -.95), P(10, -.95), { stroke: "var(--klein)", "stroke-width": 2 })); for (const x of [0, 10]) add(linie(P(x, -.8), P(x, -1.1), { stroke: "var(--klein)", "stroke-width": 2 })); add(schrift(P(5, -.95), "10 cm", "t-klein")); }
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
    dann: () => geschafft(6)
  });
}
document.querySelectorAll("[name=papier]").forEach(x => x.onchange = bauen);
$("bau-weiter").onclick = () => { bau++; bauen(); };
$("bau-zurueck").onclick = () => { bau--; bauen(); };

/* ---------- Üben ---------- */
const wuerfel = a => a[Math.floor(Math.random() * a.length)];
const rund = (n, st = 2) => Math.round(n * 10 ** st) / 10 ** st;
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
  const lang = () => aufgabe($("a-ueben"), { ...S, frage: S.frage + rundHinweis, einheit: "cm", wert: l, tol: gl === "≈" ? .055 : .02, fehler: irrwege(art, a).map(f => ({ ...f, tol: .055 })),
    dann: () => {
      richtig++;
      $("ueb-stand").textContent = richtig >= 5 ? `${richtig} richtig. Das sitzt. Du kannst weitergehen oder noch üben.` : `${richtig} von 5 richtig.`;
      if (richtig >= 5) geschafft(4);
      $("ueb-neu").classList.add("haupt");
    } });
  if (!gefuehrt || gleich) return lang();
  aufgabe($("a-ueben"), { frage: "Zuerst: Wie viel Mal so groß ist das große Dreieck?", einheit: "mal", wert: a.k,
    ok: `${summe}, und ${z(a.zc)} : ${z(a.za)} = ${kk}.`,
    fehler: [{ wert: a.ac / a.za, text: `Du hast ${z(a.ac)} : ${z(a.za)} gerechnet. AC beginnt aber nicht bei Z. Wie weit ist es von Z bis C?` }],
    sonst: "Vergleiche zwei Strecken, die beide bei Z beginnen und auf derselben Linie liegen.",
    hilfen: ["Such Z. Wie weit ist es von Z bis C?", "Wie oft passt ZA in diese Strecke?", `${summe}. Und ${z(a.zc)} : ${z(a.za)} = ${kk}.`],
    dann: () => { const w = $("ueb-gegeben"); w.textContent += ` Das große Dreieck ist ${kk}-mal so groß.`; lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };

/* ---------- 8 Erwisch ihn ---------- */
const ZEILEN = [["Der Schatten vom Stab ist 3 : 2 = 1,5-mal so lang wie der Stab.", "Diese Zeile stimmt. 1,5 · 2 m sind 3 m."],
  ["Der ganze Schatten von der Tanne ist 3 + 12 = 15 m lang.", "Diese Zeile stimmt. Er hat ab der Schattenspitze gemessen."],
  ["Also rechne ich für die Tanne 15 · 1,5.", null],
  ["Die Tanne ist 22,5 m hoch.", "Das Ergebnis ist falsch, ja. Aber der Fehler passiert schon vorher. Geh eine Zeile zurück."]];
let daneben = 0;
ZEILEN.forEach(([t, r], i) => {
  const li = document.createElement("li"), b = document.createElement("button");
  b.type = "button"; b.textContent = `${i + 1}. ${t}`;
  b.onclick = () => {
    if (!$("a-erwisch").hidden) return;
    const m = $("zeilen-text");
    if (r) { daneben++; m.textContent = r + (daneben >= 2 ? " Tipp: Mach die Probe. Ist der Stab kürzer oder länger als sein Schatten?" : ""); return; }
    b.className = "falsch"; b.textContent = "✗ " + b.textContent; m.classList.add("gut");
    m.textContent = "Erwischt! Mal 1,5 führt vom Stab zum Schatten. Er kennt aber den Schatten und sucht die Höhe. Er muss den Weg zurückgehen, also teilen.";
    aufgabe($("a-erwisch"), {
      frage: "Rechne es richtig aus. Wie hoch ist die Tanne?", wert: 10,
      ok: "15 : 1,5 = 10. Probe: Der Stab ist kürzer als sein Schatten, die Tanne mit 10 m auch.",
      fehler: [{ wert: 22.5, text: "Das ist sein Ergebnis. Teile durch 1,5 statt malzunehmen." }, { wert: 8, text: "Du hast mit 12 m gerechnet. Der ganze Schatten ist 15 m lang." }],
      sonst: "Der Schatten ist 15 m lang. Er ist 1,5-mal so lang wie die Tanne hoch ist.",
      hilfen: ["Der Schatten ist 15 m lang.", "Der Schatten ist immer 1,5-mal so lang wie die Höhe. Von der Höhe zum Schatten: mal 1,5. Zurück: geteilt durch 1,5.", "15 : 1,5 = 10. Tipp 10 ein."],
      dann: () => { $("ende").hidden = false; geschafft(5); if (profAn) szeneRettung($("szene-ende"), $("blase-ende"), "„Zehn Meter. Das wusste ich. Ich wollte nur sehen, ob du es auch weißt.“", false); }
    });
  };
  li.append(b); $("zeilen").append(li);
});

/* ---------- Wörter zum Antippen ---------- */
const bildchen = innen => `<svg viewBox="0 0 120 70" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">${innen}</svg>`;
const WOERTER = {
  Schattenspitze: ["Das Ende vom Schatten, am weitesten weg vom Baum.", bildchen('<path d="M8 60H112M100 60V15M100 15L15 60" /><circle cx="15" cy="60" r="7" fill="var(--z)" stroke="none"/>')],
  parallel: ["Zwei Linien laufen in dieselbe Richtung, wie Schienen. Sie treffen sich nie.", bildchen('<path d="M20 60L50 10M70 60L100 10"/>')],
  Striche: ["|<span class='ol'>CD</span>| heißt: die Länge von C bis D. Der Strich darüber sagt „Strecke“, die Striche daneben sagen „Länge“.", bildchen('<path d="M15 40H105M15 30v20M105 30v20"/>')],
  Geodreieck: ["Ein Lineal in Dreiecksform. Damit misst du Winkel und zeichnest parallele Linien.", bildchen('<path d="M10 60H110L60 10Z"/><path d="M30 50H90M42 40H78" stroke-width="2"/>')]
};
document.querySelectorAll("button.wort").forEach(b => {
  b.setAttribute("aria-expanded", "false");
  b.onclick = () => {
    const block = b.closest("p"), da = block.nextElementSibling;
    if (da && da.classList.contains("erklaerung")) { da.remove(); b.setAttribute("aria-expanded", "false"); return; }
    const d = document.createElement("div"), [t, bild] = WOERTER[b.dataset.wort];
    d.className = "erklaerung"; d.setAttribute("role", "status"); d.innerHTML = bild + `<span>${t}</span>`; block.after(d); b.setAttribute("aria-expanded", "true");
  };
});

/* ---------- Start ---------- */
$("teich-nochmal").onclick = () => szeneTeich($("szene-teich"), $("blase-teich"));
$("prof-aus").onclick = e => {
  profAn = !profAn; document.body.classList.toggle("ohne-prof", !profAn);
  e.currentTarget.setAttribute("aria-pressed", String(!profAn)); e.currentTarget.textContent = profAn ? "Professor ausschalten" : "Professor einschalten";
};
s1(); s2(0); kipp(); s5(); bauen();
figur($("s5b"), { za: 4, zc: 12, zb: 5, ab: 3, text: { ZA: "4", AC: "8", ZB: "5", BD: "y", AB: "3", CD: "x" } });
const start = +(location.hash.match(/^#schritt-(\d)$/) || [])[1];
abschnitte.forEach((s, i) => { s.hidden = i > 0; });
navZeichnen(0);
szeneTeich($("szene-teich"), $("blase-teich"));
if (start > 1 && start <= abschnitte.length) geheZu(start - 1);
