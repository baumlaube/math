"use strict";
/* Lektion Zehnerpotenzen. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben wie bei den Potenzen: Grundzahl orange, Hochzahl blau, Gesuchtes lila. Das Komma und seine Sprünge sind blau, denn ihre Zahl ist die Hochzahl.
   Schreibweise in den Texten hier: 10^3 oder 10^{−5}. Jedes Bild ist eine Funktion von t: t < 0 heißt „Aufgabe noch offen“, danach läuft die Bewegung bis zum Endbild. */
const GRUND = "var(--klein)", HOCH = "var(--gross)", LILA = "var(--z)", TXT = "var(--text)", NB = "\u00a0";
const HM = /\^(\{[^}]*\}|[\da-z?])/g, ohne = s => s.replace(/[{}]/g, "");
/* Kurze Ketten, Tausendergruppen und Zahlen mit Einheit brechen nicht um */
const fest = s => s.replace(/(\d) (?=\d{3}(?!\d))/g, "$1" + NB).replace(/[^\s<>]+(?: [·:] [^\s<>]+)+/g, k => k.split(/ [·:] /).length < 4 ? k.replace(/ ([·:]) /g, `${NB}$1${NB}`) : k).replace(/(\d|\}) (mm|cm|km|µm|nm|m|g|s|€|PB|TB|GB|MB|kB)(?![a-zäöü])/g, "$1" + NB + "$2");
const H = s => typeof s === "string" ? fest(s).replace(HM, (_, e) => `<sup>${ohne(e)}</sup>`) : s;
const leeren = (svg, h, oben = 14) => { svg.setAttribute("viewBox", `0 ${-oben} 720 ${h + oben}`); svg.replaceChildren(); return e => (svg.append(e), e); };
/* Nach der Antwort oben Platz für den Wiederholknopf */
const oben = t => t < 0 || ruhig ? 14 : 78;
const zeigt = (e, u) => (e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)), e);
const gr = (e, g) => (e.style.fontSize = g + "px", e);

/* Text mit Hochzahlen in der Zeichnung: Grundzahl orange, Hochzahl blau, ? lila */
function term(p, src, { g = 44, anker = "middle", kl = "" } = {}) {
  const e = gr(schrift(p, "", kl, anker), g); let zurueck = 0;
  const teil = (t, k, mehr = {}) => t.split(/(\?)/).forEach(s => { if (s) { e.append(el("tspan", { ...mehr, class: s === "?" ? "t-z" : k }, s)); mehr = {}; } });
  src.split(/(\^\{[^}]*\}|\^[\da-z?])/).forEach((s, i, alle) => {
    if (!s) return;
    if (s[0] === "^") { teil(ohne(s.slice(1)), "t-gross", { dy: -g * .38 }); [...e.children].slice(-1)[0].style.fontSize = g * .66 + "px"; zurueck = g * .38; return; }
    const m = alle[i + 1] && s.match(/^(.*?)(\d+)$/s), dy = zurueck ? { dy: zurueck } : {}; zurueck = 0;
    if (m) { if (m[1]) { teil(m[1], kl, dy); teil(m[2], "t-klein"); } else teil(m[2], "t-klein", dy); } else teil(s, kl, dy);
  });
  return e;
}
const punkt = (x, y, u = 1) => zeigt(el("circle", { cx: x, cy: y, r: 5, fill: TXT }), u);
const offen = (id, sag, bild) => { $(id).setAttribute("aria-label", sag); bild(-1); };
const laeuft = (id, ms, bild, sag, links = null) => () => { if (sag) $(id).setAttribute("aria-label", sag); bewegung($(id), ms, bild, links); };

/* Das Komma wandert. z: alle Ziffern, das Komma steht hinter Ziffer Nr. von und springt bis hinter Nr. nach.
   bleibt: Das Komma steht noch am Anfang, nur die Sprünge sind eingezeichnet (Beispielbild).
   da: Ziffern von … bis, die von Anfang an dastehen. Die anderen Plätze füllen sich mit Nullen, sobald das Komma drüber ist. */
const DAUER = (von, nach) => 500 + Math.abs(nach - von) * 550 + 400;
function komma(add, t, { z, von, nach, y, da = [0, z.length], b = Math.min(62, 670 / z.length), g = Math.min(58, b * 1.35), t0 = 400, ms = 550, mitte = 360, bleibt = false }) {
  const n = Math.abs(nach - von), r = Math.sign(nach - von), x0 = mitte - z.length * b / 2, X = k => x0 + k * b, yb = y + g * .56, fertig = t >= t0 + n * ms;
  const hops = t < 0 ? 0 : Math.min(n, Math.max(0, (t - t0) / ms)), voll = Math.floor(hops), u = hops - voll;
  for (let i = 0; i < z.length; i++) {
    const war = i >= da[0] && i < da[1], j = r > 0 ? i - von : Math.min(n - 1, von - 1 - i); if (!war && voll <= j) continue;
    const leer = !bleibt && fertig && z[i] === "0" && r > 0 && i < nach - 1 && /^0+$/.test(z.slice(0, i + 1)); // 0,00003 → 3: Die Nullen vorn fallen weg
    zeigt(add(gr(schrift([X(i) + b / 2, y], z[i], war ? "" : "t-klein"), g)), leer ? .3 : 1);
  }
  for (let j = 0; j < Math.ceil(hops); j++) {
    const a = X(von + r * j), e = X(von + r * (j + 1)), v = j < voll ? 1 : u, m = a + (e - a) * v;
    add(el("path", { d: `M${a} ${yb + 6}Q${(a + m) / 2} ${yb + 6 + 40 * v} ${m} ${yb + 6}`, fill: "none", stroke: HOCH, "stroke-width": 4, "stroke-linecap": "round" }));
    if (v === 1) add(schrift([(a + e) / 2, yb + 50], j + 1, "t-gross"));
  }
  const k = bleibt ? von : von + r * hops, ganz = k >= z.length; // hinter der letzten Ziffer schreibt man kein Komma
  zeigt(add(gr(schrift([X(k), y - g * .06 - Math.sin(Math.PI * u) * 26], ",", "t-gross"), g * 1.35)), ganz ? .45 : 1);
}

/* ---------- Aufgaben ---------- */
const HF = (wert, text) => ({ wert, text });
/* gross: „70 000“ und „70.000“ annehmen. klein: aufgabe() ließe sonst 0,006 Abstand zu */
function rechne(ziel, o) {
  aufgabe(ziel, { auch: 1e99, tol: .0001, ...o, frage: H(o.frage), ok: H(o.ok), sonst: H(o.sonst), hilfen: (o.hilfen || []).map(H), fehler: (o.fehler || []).map(f => ({ ...f, text: H(f.text) })) });
  const feld = ziel.querySelector("input"); if (o.zeichen) feld.setAttribute("inputmode", "text"); if (o.breit) feld.style.width = "11rem";
  feld.form.addEventListener("submit", () => { feld.value = glatt(feld.value); }, true);
}
/* Tausendertrennung weg: Leerzeichen immer, Punkte nur bei mindestens zwei Gruppen oder glatten Tausendern */
const glatt = s => { s = s.trim().replace(/(\d)[\s\u00a0\u202f'’]+(?=\d)/g, "$1"); return /^\d{1,3}(\.\d{3}){2,}$|^[1-9]\d{0,2}\.000$/.test(s) ? s.replaceAll(".", "") : s; };
function waehle(ziel, { frage, antworten, dann, weiter = false, hilfe = "" }) {
  ziel.innerHTML = `<div class="aufgabe"><p>${H(frage)}</p><div class="auswahl"></div>${hilfe && `<p><button type="button" class="hilfe" data-symbol="lightbulb">Hilf mir</button></p>`}<div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe");
  if (h) h.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${H(hilfe)}</p>`; h.hidden = true; inSicht(aus); };
  antworten.forEach(([t, stimmt, r]) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = H(t); box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${H(r)}</p>`;
      if (stimmt) { box.classList.add("geloest"); if (h) h.hidden = true; b.style.borderColor = "var(--gut)"; if (!weiter) geloest(ziel, aus); dann && dann(); } inSicht(aus); }; });
}

const ZB = n => { let s = (+n.toPrecision(8)).toFixed(12).replace(/\.?0+$/, "").replace(".", ","), [g, k] = s.split(","); if (g.length > 4) g = g.replace(/\B(?=(\d{3})+$)/g, NB); return (k ? g + "," + k : g).replace("-", "−"); };
const PZ = e => `10^{${String(e).replace("-", "−")}}`, KF = (m, e) => `${ZB(m)} · ${PZ(e)}`;
const gleich = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(Math.abs(a), Math.abs(b));
/* Ganze Zehnerpotenz in einem Feld: 6,2e7, 6.2E7, 6,2·10^7, 6,2*10⁷ */
function ganzeForm(s) {
  const HZ = "⁰¹²³⁴⁵⁶⁷⁸⁹"; s = s.trim().replace(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+/, k => "^" + [...k].map(c => c === "⁻" ? "-" : c === "⁺" ? "" : HZ.indexOf(c)).join(""));
  const m = s.match(/^([\d.,]+)\s*e\s*\+?([−–-]?\d+)/i) || s.match(/^([\d.,]+)\s*[·*x×]\s*10\s*(?:\^|hoch)\s*[({]?\+?([−–-]?\d+)/i) || (/^10\s*\^/.test(s) && s.replace(/^10/, "1*10").match(/^(1)\*10\s*\^\s*[({]?\+?([−–-]?\d+)/));
  return m && [lies(m[1]), lies(m[2])];
}
/* Zwei Felder: vorn die Zahl, klein oben die Hochzahl. Ist vorn richtig und oben leer, geht es mit der Hochzahl weiter (Kasten ID-hoch).
   frei: Der Wert zählt, jede gleichwertige Schreibweise ist richtig, auch ausgeschrieben. Sonst muss vorn eine Zahl zwischen 1 und 10 stehen.
   fehler: [{ m, e, text }], m weglassen heißt: vorn stimmt es. gefuehrt: erst nur das vordere Feld zeigen. */
let fig = {};
function kurzform(ziel, { frage, frage2, einheit = "", m, e, ok, fehler = [], vorn, sonst, hilfen = [], zwischen, dann, offen: ueb = false, frei = false, gefuehrt = false }) {
  const wert = m * 10 ** e; let versuche = 0, stufe = 0, zu = false, steht = null; ziel.hidden = false; if (ueb) fig = { l: m };
  const bauen = () => {
    ziel.innerHTML = `<div id="${ziel.id}-hoch"><div class="aufgabe kurzform"><p>${H(steht !== null && frage2 || frage)}</p><form class="eingabe"><span class="feld">${steht !== null ? `<span>${ZB(steht)}</span>` : `<input type="text" inputmode="text" autocomplete="off" class="vorn" aria-label="Zahl vor dem Malzeichen">`}<span class="mal10">· 10</span><input type="text" inputmode="text" autocomplete="off" class="hoch" aria-label="Hochzahl"></span><span>${einheit}</span>
      <button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></form><div class="antwort" role="status"></div></div></div>`;
    const box = ziel.querySelector(".aufgabe"), f1 = box.querySelector(".vorn"), f2 = box.querySelector(".hoch"), aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe");
    if (gefuehrt && steht === null) box.querySelectorAll(".mal10,.hoch").forEach(x => { x.hidden = true; });
    const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hinweis = t => zeig(`<p>${H(t)}</p>`, "hinweis");
    const hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${H(t)}</p>`).join(""), hKnopf = () => { h.hidden = stufe >= hilfen.length; if (stufe) h.lastChild.textContent = "Noch ein Schritt"; };
    h.onclick = () => { stufe = Math.min(stufe + 1, hilfen.length); zeig(hilfeText(), "hinweis"); hKnopf(); }; hKnopf();
    const daneben = t => { versuche++; let s = `<p>${H(t)}</p>`; if (versuche >= 2 && hilfen.length) { stufe = Math.min(stufe + 1, hilfen.length); s += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + hilfeText(); hKnopf(); } zeig(s, "hinweis"); };
    const richtig = (extra = "") => { zu = true; if (f2.value.trim() === "") box.querySelectorAll(".mal10,.hoch").forEach(x => { x.hidden = true; }); [f1, f2].forEach(x => { if (x) x.readOnly = true; }); box.classList.add("geloest"); box.querySelector(".haupt").hidden = true; h.hidden = true;
      zeig(`<p><strong>Richtig.</strong> ${H(extra + ok)}</p>`, "ok"); if (!ueb) geloest(ziel, aus); dann && dann(versuche, stufe); };
    box.querySelector("form").onsubmit = ev => {
      ev.preventDefault(); if (zu) return;
      const ganz = f1 && ganzeForm(f1.value), M = steht ?? (ganz ? ganz[0] : lies(glatt(f1.value))), roh = f2.value.trim().replace(/^(10)?\s*\^\s*/, "").replace(/^\((.*)\)$/, "$1"), E = ganz ? ganz[1] : roh === "" ? null : lies(roh);
      if (isNaN(M)) return hinweis("Tipp vorn eine Zahl ein, zum Beispiel 2,5.");
      if (E !== null && !Number.isInteger(E)) return hinweis("Die Hochzahl ist eine ganze Zahl, zum Beispiel 3 oder −2.");
      if (zwischen && steht === null && gleich(M, zwischen.m) && (E === null || gleich(M * 10 ** E, wert))) return hinweis(zwischen.text);
      if (E === null) {
        if (gleich(M, m)) { steht = m; if (ueb) fig = { l: e }; bauen(); const a = ziel.querySelector(".antwort"); a.className = "antwort ok"; a.innerHTML = `<p><strong>${ZB(m)} stimmt.</strong> Jetzt fehlt noch die Hochzahl.</p>`; ziel.querySelector(".hoch").focus({ preventScroll: true }); return; }
        if (gleich(M, wert)) return frei ? richtig() : hinweis("Das ist die ausgeschriebene Zahl. Schreib sie kurz: vorn eine Zahl zwischen 1 und 10, dann die Hochzahl.");
        return daneben(steht !== null ? "Tipp die Hochzahl ein." : vorn || (M >= 1 && M < 10 ? "Vorn steht noch nicht die richtige Zahl." : "Vorn soll eine Zahl zwischen 1 und 10 stehen."));
      }
      if (gleich(M, m) && E === e) return richtig();
      if (gleich(M * 10 ** E, wert)) return frei ? richtig(`Üblich ist die Schreibweise ${KF(m, e)}. `) : hinweis(`${KF(M, E)} ist genau gleich viel. Vorn soll aber eine Zahl zwischen 1 und 10 stehen. ${ZB(M)} ist ${M >= 10 ? "zu groß" : "zu klein"}.`);
      const f = fehler.find(x => gleich(M, x.m ?? m) && (x.e === undefined || x.e === E));
      if (f) return daneben(f.text);
      if (gleich(M, m)) return daneben(E === -e ? (e < 0 ? "Die Zahl der Stellen stimmt. Aber deine Zahl wäre riesig. Welches Vorzeichen braucht die Hochzahl?" : "Die Zahl der Stellen stimmt. Aber deine Zahl wäre winzig. Welches Vorzeichen braucht die Hochzahl?") : sonst);
      daneben(E === e ? `Die Hochzahl stimmt. Prüf die Zahl vorn. ${M >= 1 && M < 10 ? "" : "Sie soll zwischen 1 und 10 liegen."}` : sonst);
    };
  };
  bauen();
}

/* ---------- Tafel und Zimmer ---------- */
const BODEN = 420, WAND = "#5d6f92", TAFEL = "#27503c", KREIDE = "#fff", WZ = "0" + "0".repeat(22) + "3";
const kreide = (p, t, g = 42, anker = "middle") => { const e = gr(schrift(p, t, "", anker), g); e.style.fill = KREIDE; e.style.stroke = "none"; return e; };
const wisch = (add, a, b, y, h = 1) => { for (const [d, w, o] of [[-9, 20, .2], [3, 26, .17], [13, 14, .22]]) { let p = `M${a} ${y + d * h}`; for (let x = a + 30, i = 0; x < b; x += 30, i++) p += `L${x} ${y + d * h + (i % 2 ? 6 : -6) * h}`; add(el("path", { d: p + `L${b} ${y + d * h}`, fill: "none", stroke: KREIDE, "stroke-width": w * h, "stroke-opacity": o, "stroke-linecap": "round", "stroke-linejoin": "round" })); } };
function figur(svg) { const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild("steht"); svg.append(g); return g; }

/* ---------- Der Film ---------- */
/* Lässt sich der 3D-Film nicht abspielen, steht sein Schlussbild da */
const FILMTEXT = "Ein Kind braucht für ein kleines Schild die Zahl: Wie viel Gramm wiegt ein Wasserteilchen? Professor Daumen schreibt 0,000 und immer mehr Nullen an die Tafel, bis endlich die 3 kommt. Stolz lehnt er sich mit verschränkten Armen an die Tafel, rutscht daran entlang zum Kind und merkt nicht, dass seine Jacke die Nullen wegwischt. Er dreht sich um: Übrig sind 0,0 und 3 Gramm. Die Nullen kleben auf seinem Rücken, und das Kind zählt dort weiter. Auf das Schild passt die Zahl nicht, sie ragt weit über den Rand hinaus. Geht das kürzer?";
function schlussbild(ziel, blase, fertig = () => {}) { filmLauf++; blase.hidden = true; ziel.innerHTML = `<img class="film3d" src="../assets/filme/zehnerpotenzen-1-ende.jpg" width="780" height="520" alt="${FILMTEXT}">`; fertig(); }

/* ---------- 1 Die Tafel ---------- */
{ const add = leeren($("p1"), 330, 0), rosa = (e, g) => { gr(e, g).style.cssText += `;fill:#ffc4e6;stroke:none`; }; $("p1").setAttribute("aria-label", "Die Zahl an der Tafel: vorn 0,0, dann verwischte Nullen, am Ende 3 g. Wie schreibt man das kurz?");
  add(el("rect", { width: 720, height: 330, fill: TAFEL })); add(kreide([696, 56], "1 Wasserteilchen:", 40, "end")); add(kreide([36, 158], "0,0", 76, "start")); wisch(add, 175, 545, 158, 1.7); add(kreide([684, 158], "3 g", 76, "end"));
  rosa(add(schrift([360, 266], "Wie schreibt man das kurz?")), 46); }
beimZeigen["tafel-1"] = einmal(filmBuehne($("tafel-1"), szeneFilm("zehnerpotenzen-1", FILMTEXT, schlussbild)));
waehle($("a-fehlt"), { frage: "Man will nicht alle Nullen hinschreiben. Welche Angaben reichen, damit jeder die ganze Zahl wieder aufschreiben kann?", antworten: [
  ["Nur die 3", false, "Dann weiß niemand, wie klein die Zahl ist. 0,3 und 0,003 haben auch nur eine 3."],
  ["Die 3 und wie viele Nullen davor stehen", true, "Damit ist alles klar. So eine kurze Schreibweise gibt es wirklich: Eine kleine Zahl sagt, wie weit die 3 hinter dem Komma steht. Wie das genau geht, lernst du jetzt."],
  ["Nur, wie viele Nullen es sind", false, "Dann fehlt, welche Ziffer am Ende steht."]] });

/* ---------- 2 Große Zahlen ---------- */
function zehn(t) {
  const add = leeren($("z1"), 330), Y = [44, 116], A = 130;
  [["10^2", "= 10 · 10 = 100"], ["10^3", "= 10 · 10 · 10 = 1000"]].forEach(([a, b], i) => { add(term([A, Y[i]], a, { g: 48, anker: "end" })); add(gr(schrift([A + 18, Y[i]], b, "", "start"), 44)); });
  add(linie([30, 166], [690, 166], { stroke: "var(--linie)", "stroke-width": 3 })); add(term([A, 226], "10^5", { g: 48, anker: "end" })); add(gr(schrift([A + 18, 226], "=", "", "start"), 44));
  if (t < 0) { add(gr(schrift([A + 74, 226], "10 · 10 · 10 · 10 · 10", "", "start"), 44)); return void add(gr(schrift([360, 298], "Wie viele Nullen?", "t-z"), 40)); }
  add(gr(schrift([210, 226], "1", ""), 56)); for (let i = 0; i < 5; i++) { const u = (t - 400 - i * 500) / 200, x = 254 + i * 44 + (i > 1 ? 18 : 0); if (u > 0) { zeigt(add(gr(schrift([x, 226], "0"), 56)), u); zeigt(add(schrift([x, 288], i + 1, "t-gross")), u); } }
}
offen("z1", "10 hoch 2 gleich 10 mal 10 gleich 100. 10 hoch 3 gleich 1000. 10 hoch 5 gleich 10 mal 10 mal 10 mal 10 mal 10. Wie viele Nullen hat diese Zahl?", zehn);
rechne($("a-zehn"), { frage: "Schreib 10^5 in Gedanken aus. Wie viele Nullen hat die Zahl?", einheit: "Nullen", wert: 5, dann: laeuft("z1", 3200, zehn, "10 hoch 5 gleich 100 000. Das sind 5 Nullen.", 92),
  ok: "10^5 = 100 000. Jedes „mal 10“ hängt an die 1 eine Null an. Die Hochzahl sagt bei 10^5 also direkt, wie viele Nullen hinter der 1 stehen.",
  fehler: [HF(6, "So viele Stellen hat die ganze Zahl. Die 1 vorn ist keine Null."), HF(50, "Du hast 10 · 5 gerechnet. 10^5 heißt aber 10 · 10 · 10 · 10 · 10."), HF(100000, "Das ist der Wert, und er stimmt. Wie viele Nullen hat er?"), HF(4, "Vier Nullen hat 10^4. Hier steht die 10 aber 5‑mal da.")],
  sonst: "Vergleich mit den Beispielen: 100 hat 2 Nullen, 1000 hat 3 Nullen.", hilfen: ["10^2 = 100 hat 2 Nullen. 10^3 = 1000 hat 3 Nullen.", "Bei 10^4 kommt noch „mal 10“ dazu: 10 000. Das sind 4 Nullen.", "10^5 = 100 000. Das sind 5 Nullen."] });

function karten(t) {
  if (t < 0) {
    const add = leeren($("z2"), 300);
    const kt = (x, y, k, u) => { for (let i = u - 1; i >= 0; i--) add(el("path", { d: `M${x} ${y - i * 3.4 * k}h${84 * k}v${17 * k}a${9 * k} ${9 * k} 0 0 0 0 ${18 * k}v${17 * k}h${-84 * k}v${-17 * k}a${9 * k} ${9 * k} 0 0 0 0 ${-18 * k}Z`, fill: "var(--papier)", stroke: GRUND, "stroke-width": k < 1 ? 2 : 3.5 })); };
    [["1 Karte", "4,50 €", ""], ["10 Karten", "45,00 €", ""], ["100 Karten", "?", "t-z"]].forEach(([a, b, k], i) => { const y = 44 + i * 100; if (i < 2) kt(28, y - 26 + i * 12, 1, i ? 10 : 1); else for (let j = 0; j < 10; j++) kt(14 + (j % 5) * 27, y - 14 + Math.floor(j / 5) * 38, .28, 10);
      add(gr(schrift([168, y], a, "", "start"), 40)); add(gr(schrift([684, y], b, k, "end"), k ? 60 : 48)); });
    return;
  }
  const add = leeren($("z2"), 300, 60); add(gr(schrift([360, 6], "4,50 · 100 = ?".replace("?", t > 1700 ? "450" : "?")), 48)); komma(add, t, { z: "450", von: 1, nach: 3, y: 110, b: 90, g: 90 });
}
offen("z2", "1 Karte kostet 4,50 Euro, 10 Karten kosten 45 Euro, 100 Karten kosten Fragezeichen.", karten);
rechne($("a-komma"), { frage: "Was kosten 100 Karten?", einheit: "€", wert: 450, dann: laeuft("z2", 2200, karten, "Das Komma wandert zwei Stellen nach rechts: aus 4,50 wird 450.", 92),
  ok: "Bei „mal 10“ wandert das Komma eine Stelle nach rechts: aus 4,50 wird 45,0. 100 ist 10 · 10, also wandert es zwei Stellen: 4,50 · 100 = 450.",
  fehler: [HF(4500, "Das sind 1000 Karten. Das Komma ist eine Stelle zu weit gewandert."), HF(45, "45 € kosten 10 Karten."), HF(4.5, "4,50 € kostet eine Karte."), HF(400, "Fast. Die 50 Cent gehören auch dazu, 100‑mal."), HF(55, "10 Karten kosten 45 €. 100 Karten sind 10‑mal so viele.")],
  sonst: "10 Karten kosten 45 €. 100 Karten sind 10‑mal so viele.", hilfen: ["Von 1 Karte zu 10 Karten: Aus 4,50 wird 45,0. Das Komma wandert eine Stelle nach rechts.", "Von 10 zu 100 Karten geht es noch einmal so: 45 · 10.", "45 · 10 = 450. 100 Karten kosten 450 €."] });

/* Oben das Beispiel 2,5 · 10^3 mit wanderndem Komma, darunter die Frage */
function grossOffen(b) {
  const add = leeren($("z3"), 410, 14); add(schrift([30, 34], "Beispiel:", "", "start")); add(term([400, 34], b > 2400 ? "2,5 · 10^3 = 2500" : "2,5 · 10^3 = …", { g: 46 })); komma(add, b, { z: "2500", von: 1, nach: 4, da: [0, 2], y: 112, b: 78, g: 74 });
  add(linie([30, 222], [690, 222], { stroke: "var(--linie)", "stroke-width": 3 })); add(term([360, 288], "4,5 · 10^6 = …", { g: 76 })); add(gr(schrift([360, 370], "Wie viele Nullen?", "t-z"), 46));
}
function gross(t) {
  const add = leeren($("z3"), 300);
  if (t < 0) return void grossOffen(1e6);
  add(term([360, 44], t > 3900 ? `4,5 · 10^6 = 4${NB}500${NB}000` : "4,5 · 10^6 = …", { g: 50 })); komma(add, t, { z: "4500000", von: 1, nach: 7, da: [0, 2], y: 158, b: 82, g: 84 });
}
offen("z3", "Beispiel: 2,5 mal 10 hoch 3, das Komma wandert drei Stellen, 2500. Gefragt: 4,5 mal 10 hoch 6. Wie viele Nullen hat die Zahl, wenn man sie ausschreibt?", gross);
beimZeigen.gross = einmal(() => { if (!$("a-gross").querySelector(".geloest")) bewegung($("z3"), 2800, grossOffen, 92); });
rechne($("a-gross"), { frage: "Schreib 4,5 · 10^6 ohne Hochzahl aus. Wie viele Nullen hat die Zahl?", einheit: "Nullen", wert: 5, dann: laeuft("z3", 4300, gross, "Das Komma wandert 6 Stellen nach rechts: zuerst über die 5, dann über 5 leere Plätze. 4 500 000.", 92),
  ok: "Das Komma wandert 6 Stellen. Der erste Sprung geht über die 5. Danach kommen 5 leere Plätze, dort stehen Nullen: 4 500 000. Das sind 4,5 Millionen. Die Hochzahl zählt also die Sprünge vom Komma, nicht die Nullen.",
  fehler: [HF(6, "10^6 allein hat 6 Nullen. Hier steht aber 4,5 davor. Über welche Ziffer springt das Komma zuerst?"), HF(7, "7 Stellen hat die ganze Zahl. Gefragt sind nur die Nullen."), HF(4500000, "Genau, das ist die Zahl. Wie viele Nullen hat sie?"), HF(4, "Zähl noch einmal nach. Das Komma springt 6‑mal, und nur ein Sprung geht über eine Ziffer.")],
  sonst: "Schreib 4,5 auf und lass das Komma 6 Stellen nach rechts wandern. Leere Plätze bekommen eine Null.", hilfen: ["Schreib 4,5 auf. Das Komma soll 6 Stellen nach rechts.", "1. Sprung: Das Komma springt über die 5. Jetzt steht da 45.", "Es fehlen noch 5 Sprünge. Für jeden brauchst du eine Null: 4 500 000. Das sind 5 Nullen."] });

function zurueckBild(t) {
  const add = leeren($("z5"), 300, oben(t)); add(term([360, 38], t > 4000 ? "4 500 000 = 4,5 · 10^6".replace(/(\d) (?=\d{3})/g, "$1" + NB) : `4${NB}500${NB}000 = …`, { g: 50 })); komma(add, t, { z: "4500000", von: 7, nach: 1, y: 156, b: 82, g: 80 });
}
$("z5").setAttribute("aria-label", "Das Komma steht bei 4 500 000 ganz hinten. Es wandert 6 Stellen nach links, bis hinter die 4: 4,5 mal 10 hoch 6."); zurueckBild(1e6);
beimZeigen.kurz = () => bewegung($("z5"), 4400, zurueckBild, 92);

const sonneErde = (add, y) => { add(el("circle", { cx: 70, cy: y, r: 44, fill: "#f6b800" })); add(el("circle", { cx: 670, cy: y, r: 15, fill: "#2f7fc4" })); add(el("path", { d: `M661 ${y - 6}q7 -8 12 -1q-1 7 -8 6zM668 ${y + 5}q8 -2 9 3q-5 5 -9 2z`, fill: "#5bb06a" })); };
const pfeile = (add, a, b, y) => add(el("path", { d: `M${a} ${y}H${b}m-14 -9l14 9l-14 9M${a + 14} ${y - 9}l-14 9l14 9`, fill: "none", stroke: TXT, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
function sonne(t) {
  const add = leeren($("z4"), t < 0 ? 330 : 352, oben(t)); sonneErde(add, 60); pfeile(add, 128, 642, 60); add(schrift([385, 24], "Sonne bis Erde"));
  add(gr(schrift([385, 98], `150${NB}000${NB}000 km`), 40));
  if (t < 0) return void add(term([360, 230], "= ? · 10^?", { g: 84 }));
  komma(add, t, { z: "150000000", von: 9, nach: 1, y: 186, b: 62, g: 58 }); if (t > 4900) add(term([360, 322], "= 1,5 · 10^8 km", { g: 46 }));
}
offen("z4", "Von der Sonne bis zur Erde sind es ungefähr 150 000 000 Kilometer. Kurz geschrieben: Fragezeichen mal 10 hoch Fragezeichen.", sonne);
kurzform($("a-sonne"), { frage: "Schreib 150 000 000 km kurz, vorn mit einer Zahl zwischen 1 und 10. In das kleine Feld oben kommt die Hochzahl.", einheit: "km", m: 1.5, e: 8, dann: laeuft("z4", 5300, sonne, "Das Komma wandert von ganz hinten 8 Stellen nach links: 1,5 mal 10 hoch 8 Kilometer.", 92),
  ok: "Von ganz hinten bis hinter die 1 sind es 8 Stellen. Also 150 000 000 = 1,5 · 10^8. Nullen sind es nur 7.",
  fehler: [{ e: 7, text: "Du hast die Nullen gezählt. Das Komma muss aber auch über die 5 wandern." }, { e: 9, text: "9 Ziffern hat die Zahl. Zähl die Sprünge vom Komma: von ganz hinten bis hinter die 1." }, { m: 15, text: "Vorn soll eine Zahl zwischen 1 und 10 stehen. 15 ist zu groß. Wo muss das Komma hin?" }],
  vorn: "Nimm die Ziffern 1 und 5. Wo muss das Komma stehen, damit die Zahl zwischen 1 und 10 liegt?", sonst: "Zähl, wie viele Stellen das Komma wandert: von ganz hinten bis hinter die 1.",
  hilfen: ["Vorn soll eine Zahl zwischen 1 und 10 stehen. Aus den Ziffern 1 und 5 wird 1,5.", "Am Ende von 150 000 000 kannst du dir ein Komma denken. Es wandert nach links, bis hinter die 1.", "Es springt über 7 Nullen und über die 5. Das sind 8 Stellen: 1,5 · 10^8."] });

/* ---------- 3 Kleine Zahlen ---------- */
/* Zeilen untereinander. Nach der Antwort zeigen Bögen links „− 1“ und rechts „: 10“ */
function muster(schritt, t) {
  const Z = [["10^2", "100"], ["10^1", "10"], ["10^0", "1"], ["10^{−1}", "0,1"], ["10^{−2}", "0,01"]].slice(0, 3 + schritt), n = Z.length, add = leeren($("k1"), n * 74 + 14), Y = i => 44 + i * 74, da = t > 500 * n - 200;
  Z.forEach(([a, b], i) => { const letzte = i === n - 1; add(term([308, Y(i)], a, { g: 54, anker: "end" })); add(term([340, Y(i)], "=", { g: 48 })); add(term([374, Y(i)], letzte && !da ? "?" : b, { g: 54, anker: "start" })); });
  if (t >= 0) for (let i = 0; i < n - 1; i++) { const u = (t - 200 - i * 500) / 250, m = (Y(i) + Y(i + 1)) / 2;
    for (const [x, r, s, kl] of [[170, -1, "− 1", "t-gross"], [510, 1, ": 10", "t-klein"]]) { zeigt(add(el("path", { d: `M${x} ${Y(i) + 8}q${r * 34} 29 0 58m${r * 17} -4l${-r * 17} 4l${r * 3} -17`, fill: "none", stroke: TXT, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" })), u); zeigt(add(schrift([x + r * 32, m + 2], s, kl, r < 0 ? "end" : "start")), u); } }
}
offen("k1", "10 hoch 2 gleich 100, 10 hoch 1 gleich 10, 10 hoch 0 gleich 1, 10 hoch minus 1 gleich Fragezeichen", t => muster(1, t));
rechne($("a-zehntel"), { frage: "Schritt 1 von 2: Wie viel ist 10^{−1} als Kommazahl?", einheit: "", zeichen: true, offen: true, wert: .1, dann: () => { $("a-hundertstel").hidden = false; document.querySelector("#muster h2").innerHTML = H("Wie viel ist 10^{−2}?"); $("k1").setAttribute("aria-label", "10 hoch 0 gleich 1, 10 hoch minus 1 gleich 0,1, 10 hoch minus 2 gleich Fragezeichen"); muster(2, -1); },
  ok: "Von Zeile zu Zeile wird durch 10 geteilt. 1 : 10 = 0,1. Bei Geld: 1 € geteilt durch 10 sind 10 Cent, also 0,10 €.",
  fehler: [HF(-10, "Du hast 10 · (−1) gerechnet. Schau auf die Ergebnisse 100, 10, 1. Was wird jedes Mal gerechnet?"), HF(-1, "Im Muster wird nichts abgezogen. 100, 10, 1: Was wird jedes Mal gerechnet?"), HF(0, "Teile 1 € in 10 gleiche Teile. Jeder Teil ist wenig, aber nicht nichts."), HF(-.1, "Die Zahl stimmt fast. Wird aus 1 etwas mit Minus, wenn du es teilst?"), HF(.01, "Das ist eine Zeile zu weit. Was kommt direkt nach der 1?"), HF(.5, "Von 100 zu 10 wird nicht halbiert. Was wird gerechnet?")],
  sonst: "Schau auf die Ergebnisse: 100, 10, 1. Was wird von Zeile zu Zeile gerechnet?", hilfen: ["Von 100 zu 10 und von 10 zu 1: Jedes Mal wird durch 10 geteilt.", "Die nächste Zeile ist 1 : 10. Denk an Geld: 1 € geteilt durch 10 sind 10 Cent.", "10 Cent sind 0,10 €. Also 1 : 10 = 0,1."] });
rechne($("a-hundertstel"), { frage: "Schritt 2 von 2: Wie viel ist 10^{−2} als Kommazahl?", einheit: "", zeichen: true, wert: .01, dann: laeuft("k1", 2700, t => muster(2, t), "Von Zeile zu Zeile wird die Hochzahl um 1 kleiner und das Ergebnis durch 10 geteilt. 10 hoch minus 2 ist 0,01.", 92),
  ok: "0,1 : 10 = 0,01. Bei „geteilt durch 10“ wandert das Komma eine Stelle nach links. Von der 1 aus sind es hier 2 Stellen. Das sagt die Hochzahl −2.",
  fehler: [HF(-20, "Du hast 10 · (−2) gerechnet. Teile lieber im Muster weiter durch 10."), HF(-100, "10^2 ist 100. Ein Minus in der Hochzahl heißt aber: durch 10 teilen."), HF(.001, "Das ist eine Zeile zu weit."), HF(.05, "Hier wird durch 10 geteilt, nicht durch 2."), HF(-.01, "Die Zahl stimmt fast. Wird aus 0,1 etwas mit Minus, wenn du es teilst?"), HF(.1, "0,1 ist 10^{−1}. Teile noch einmal durch 10."), HF(0, "Teile 10 Cent in 10 gleiche Teile. Jeder Teil ist wenig, aber nicht nichts.")],
  sonst: "Teile 0,1 noch einmal durch 10.", hilfen: ["Teile die Zeile darüber durch 10: 0,1 : 10.", "Bei Geld: 10 Cent geteilt durch 10 ist 1 Cent.", "1 Cent sind 0,01 €. Also 10^{−2} = 0,01."] });
$("a-hundertstel").hidden = true;

function strahl(t) {
  if (t < 0) {
    const add = leeren($("k2"), 230); add(term([360, 40], "Wo liegt 10^{−3}?", { g: 52, kl: "t-z" })); add(linie([24, 140], [696, 140], { stroke: TXT, "stroke-width": 5 })); for (const [x, s] of [[190, "−1"], [360, "0"], [530, "1"]]) { add(linie([x, 122], [x, 158], { stroke: TXT, "stroke-width": 5 })); add(gr(schrift([x, 192], s), 42)); } return;
  }
  const add = leeren($("k2"), 372, oben(t)), A = 70, B = 640; // drei Zahlengeraden, jeder zeigt das erste Zehntel vom vorigen
  [["1", "0,1", "10^{−1}"], ["0,1", "0,01", "10^{−2}"], ["0,01", "0,001", "10^{−3}"]].forEach(([ende, z, p], i) => { const y = 62 + i * 124, u = i ? (t - i * 1400) / 300 : 1; if (u <= 0) return; const g = zeigt(el("g"), u), a = e => (g.append(e), e); add(g);
    if (i) { const v = weich(t, i * 1400, 700); a(el("path", { d: `M${A} ${y - 118}L${A} ${y}H${A + (B - A) * (.1 + .9 * v)}L${A + (B - A) / 10} ${y - 118}Z`, fill: HOCH, "fill-opacity": .1 })); }
    a(linie([A, y], [A + (B - A) * (i ? weich(t, i * 1400, 700) * .9 + .1 : 1), y], { stroke: TXT, "stroke-width": 5 })); if (t < i * 1400 + 700 && i) return;
    for (let k = 0; k <= 10; k++) { const x = A + (B - A) * k / 10; a(linie([x, y - (k % 10 ? 8 : 14)], [x, y + (k % 10 ? 8 : 14)], { stroke: TXT, "stroke-width": 4 })); }
    a(schrift([A, y + 38], "0")); a(schrift([B, y + 38], ende)); a(el("circle", { cx: A + (B - A) / 10, cy: y, r: 9, fill: LILA })); a(term([A + 80, y - 34], `${p} = ${z}`, { g: 34, anker: "start" })); });
}
offen("k2", "Eine Zahlengerade mit minus 1, 0 und 1. Wo liegt 10 hoch minus 3?", strahl);
waehle($("a-falle"), { frage: "Wo liegt 10^{−3} auf der Zahlengeraden?", dann: laeuft("k2", 3900, strahl, "0,1, dann 0,01, dann 0,001: Die Zahl rückt immer näher an die 0, bleibt aber größer als 0.", 92), hilfe: "10^{−1} = 0,1 und 10^{−2} = 0,01. Teile noch einmal durch 10: 0,001. Ist das mehr oder weniger als 0?", antworten: [
  ["Links von der 0", false, "Dort liegen Minuszahlen. Du rechnest aber 1 : 10 : 10 : 10. Wird das eine Minuszahl?"],
  ["Zwischen 0 und 1", true, "10^{−3} = 1 : 10 : 10 : 10 = 0,001. Das ist winzig, aber mehr als 0. Ein Minus in der Hochzahl heißt also „durch 10 teilen“. Eine Minuszahl erkennst du am Minus ganz vorn: −10^3 = −1000."],
  ["Rechts von der 1", false, "Dort liegen Zahlen wie 10^3 = 1000. Bei 10^{−3} wird durch 10 geteilt, nicht malgenommen."]] });

function kleinBild(t) {
  const add = leeren($("k3"), 330);
  if (t < 0) { komma(add, 1e6, { z: "003", von: 1, nach: 3, y: 50, b: 68, g: 56, mitte: 300, bleibt: true }); add(schrift([36, 50], "Beispiel:", "", "start")); add(term([424, 50], "= 3 · 10^{−2}", { g: 52, anker: "start" })); add(linie([30, 164], [690, 164], { stroke: "var(--linie)", "stroke-width": 3 })); return void add(term([360, 252], "0,00003 = 3 · 10^?", { g: 66 })); }
  add(term([360, 48], t > 3200 ? "0,00003 = 3 · 10^{−5}" : "0,00003 = 3 · 10^?", { g: 54 })); komma(add, t, { z: "000003", von: 1, nach: 6, y: 176, b: 86, g: 86 });
}
offen("k3", "Beispiel: Von 0,03 zur 3 wandert das Komma zwei Stellen, 0,03 gleich 3 mal 10 hoch minus 2. Gefragt: 0,00003 gleich 3 mal 10 hoch Fragezeichen.", kleinBild);
rechne($("a-klein"), { frage: "0,00003 = 3 · 10^{?}<br>Welche Hochzahl steht statt „?“", einheit: "", zeichen: true, wert: -5, dann: laeuft("k3", 3700, kleinBild, "Von 0,00003 bis zur 3 wandert das Komma 5 Stellen: 3 mal 10 hoch minus 5.", 92),
  ok: "Von 0,00003 bis zur 3 wandert das Komma 5 Stellen. Der letzte Sprung geht über die 3. Du musst die 3 also 5‑mal durch 10 teilen, damit 0,00003 herauskommt. Darum −5.",
  fehler: [HF(-4, "Du hast die Nullen hinter dem Komma gezählt. Das Komma muss aber auch noch über die 3 springen."), HF(5, "Die 5 Stellen stimmen. Aber 3 · 10^5 ist 300 000. Welches Vorzeichen braucht die Hochzahl?"), HF(4, "Zähl alle Sprünge, auch den letzten über die 3. Und: Mit Hochzahl plus wird die Zahl groß."), HF(-6, "Ein Sprung zu viel. Das Komma startet hinter der ersten Null."), HF(-3, "Zähl noch einmal: Das Komma springt über jede Null hinter dem Komma und dann über die 3.")],
  sonst: "Zähl, wie viele Stellen das Komma von 0,00003 bis hinter die 3 wandert.", hilfen: ["Setz den Finger auf das Komma. Es soll hinter die 3.", "Es springt über 4 Nullen und dann über die 3. Das sind 5 Stellen.", "0,00003 ist kleiner als 1. Darum bekommt die Hochzahl ein Minus: 3 · 10^{−5}."] });

{ const add = leeren($("h1"), 130); $("h1").setAttribute("aria-label", "0,00072 gleich Fragezeichen mal 10 hoch Fragezeichen"); add(term([360, 72], "0,00072 = ? · 10^?", { g: 64 })); }
$("heft-1").innerHTML = heftSchritte([["Vorn soll eine Zahl zwischen 1 und 10 stehen. Setz das Komma hinter die erste Ziffer, die keine Null ist. Die Nullen davor fallen weg.", "7,2"], ["Zähl, wie viele Stellen das Komma wandert, von 0,00072 bis 7,2.", "4 Stellen"], ["0,00072 ist kleiner als 1. Darum bekommt die Hochzahl ein Minus. Bei Zahlen ab 10 steht kein Minus.", "0,00072 = 7,2 · 10^{−4}"], ["Mach die Probe: Teile 7,2 viermal durch 10.", "7,2 → 0,72 → 0,072 → 0,0072 → 0,00072"]].map(z => z.map(H)));

const scheibe = (add, x, y, r) => { add(el("circle", { cx: x, cy: y, r, fill: "#c8372d" })); add(el("circle", { cx: x, cy: y, r: r * .5, fill: "#a5261e" })); add(el("path", { d: `M${x - r * .72} ${y - r * .3}A${r * .78} ${r * .78} 0 0 1 ${x - r * .1} ${y - r * .77}`, fill: "none", stroke: "#f0a59e", "stroke-width": r * .08, "stroke-linecap": "round" })); };
function blut(t) {
  const add = leeren($("k4"), t < 0 ? 346 : 330);
  if (t < 0) { scheibe(add, 360, 96, 80); pfeile(add, 280, 440, 204); add(gr(schrift([360, 246], "0,0000075 m"), 46)); return void add(term([360, 310], "= ? · 10^? m", { g: 46 })); }
  scheibe(add, 610, 46, 38); add(term([320, 44], t > 3800 ? "= 7,5 · 10^{−6} m" : "= ? · 10^? m", { g: 50 })); komma(add, t, { z: "00000075", von: 1, nach: 7, y: 176, b: 78, g: 78 });
}
offen("k4", "Ein rotes Blutkörperchen, stark vergrößert. Es ist ungefähr 0,0000075 Meter breit. Kurz geschrieben: Fragezeichen mal 10 hoch Fragezeichen.", blut);
kurzform($("a-blut"), { frage: "Schreib 0,0000075 m kurz, vorn mit einer Zahl zwischen 1 und 10.", einheit: "m", m: 7.5, e: -6, dann: laeuft("k4", 4200, blut, "Das Komma wandert 6 Stellen nach rechts, bis hinter die 7: 7,5 mal 10 hoch minus 6 Meter.", 8),
  ok: "Bis hinter die 7 wandert das Komma 6 Stellen. Die Zahl ist kleiner als 1, also −6: 0,0000075 = 7,5 · 10^{−6}.",
  fehler: [{ e: -5, text: "Du hast die Nullen hinter dem Komma gezählt. Das Komma muss auch noch über die 7 springen." }, { e: -7, text: "Das Komma soll zwischen 7 und 5 stehen bleiben. Du bist einen Sprung zu weit." }, { m: 75, text: "Vorn soll eine Zahl zwischen 1 und 10 stehen. 75 ist zu groß." }],
  vorn: "Nimm die Ziffern 7 und 5. Wo muss das Komma stehen, damit die Zahl zwischen 1 und 10 liegt?", sonst: "Zähl die Stellen, die das Komma wandert, bis es hinter der 7 steht.",
  hilfen: ["Vorn soll eine Zahl zwischen 1 und 10 stehen. Aus den Ziffern 7 und 5 wird 7,5.", "Das Komma wandert nach rechts bis hinter die 7: über 5 Nullen und über die 7. Das sind 6 Stellen.", "Die Zahl ist kleiner als 1, also Minus: 7,5 · 10^{−6}."] });

/* ---------- 4 Vergleichen ---------- */
function strecken(t) {
  const add = leeren($("v1"), t < 0 ? 320 : 250, oben(t)), Z = [["Licht in 1 Sekunde", "3 · 10^5 km", 300000, HOCH], ["Einmal um die Erde", "4 · 10^4 km", 40000, GRUND]];
  Z.forEach(([n, s, w, f], i) => { const y = 34 + i * 134; add(schrift([30, y], n, "", "start")); add(term([690, y], t > 500 + i * 800 ? s.replace(/ km/, "") + ` = ${ZB(w)} km` : s, { g: 36, anker: "end" })); if (t > 0) add(el("rect", { x: 30, y: y + 28, width: Math.max(2, 660 * w / 300000 * weich(t, 1700, 1200)), height: 34, rx: 4, fill: f })); });
  if (t < 0) add(gr(schrift([360, 278], "Was ist länger?", "t-z"), 44));
}
offen("v1", "Licht in einer Sekunde: 3 mal 10 hoch 5 Kilometer. Einmal um die Erde: 4 mal 10 hoch 4 Kilometer. Was ist länger?", strecken);
waehle($("a-weiter"), { frage: "Welche Strecke ist länger?", dann: laeuft("v1", 3100, strecken, "Licht in einer Sekunde: 300 000 Kilometer. Einmal um die Erde: 40 000 Kilometer.", 92), hilfe: "Schreib beide Zahlen aus: 3 · 10^5 ist 3 mit 5 Nullen, 4 · 10^4 ist 4 mit 4 Nullen.", antworten: [
  ["Der Weg vom Licht in 1 Sekunde", true, "300 000 km sind mehr als 40 000 km. Steht vorn immer eine Zahl zwischen 1 und 10, dann vergleichst du zuerst die Hochzahlen: Die größere Hochzahl gewinnt. Nur wenn sie gleich sind, entscheidet die Zahl vorn."],
  ["Einmal um die Erde", false, "4 ist mehr als 3, das stimmt. Aber schau auf die Hochzahlen: Schreib beide Zahlen aus."],
  ["Beide sind gleich lang", false, "Schreib beide Zahlen aus und zähl die Nullen."]] });

function minusBild(t) {
  const add = leeren($("v4"), 270, oben(t));
  if (t < 0) { add(term([180, 96], "10^{−2}", { g: 100 })); add(schrift([360, 100], "oder")); add(term([540, 96], "10^{−3}", { g: 100 })); return void add(gr(schrift([360, 216], "Was ist mehr?", "t-z"), 46)); }
  [["10^{−2}", "0,01", 640, HOCH], ["10^{−3}", "0,001", 64, GRUND]].forEach(([a, b, w, f], i) => { const y = 34 + i * 128; add(term([40, y], t > 400 + i * 700 ? `${a} = ${b}` : a, { g: 50, anker: "start" })); add(el("rect", { x: 40, y: y + 36, width: Math.max(1, w * weich(t, 1600, 1100)), height: 32, rx: 4, fill: f })); });
}
offen("v4", "10 hoch minus 2 oder 10 hoch minus 3: Was ist mehr?", minusBild);
waehle($("a-minus"), { frage: "Was ist mehr: 10^{−2} oder 10^{−3}?", dann: laeuft("v4", 2900, minusBild, "10 hoch minus 2 ist 0,01. 10 hoch minus 3 ist 0,001. Der Balken für 0,01 ist zehnmal so lang.", 92), hilfe: "10^{−2} = 1 : 10 : 10 = 0,01. Bei 10^{−3} teilst du noch einmal durch 10. Wird die Zahl dabei größer oder kleiner?", antworten: [
  ["10^{−3}", false, "3 ist mehr als 2. Hier steht aber ein Minus davor. Schreib beide Zahlen als Kommazahl."],
  ["10^{−2}", true, "0,01 ist 10‑mal so viel wie 0,001. Auch bei Hochzahlen mit Minus gilt: Die größere Hochzahl gewinnt. −2 ist größer als −3."],
  ["Beides ist gleich viel", false, "Schreib beide Zahlen als Kommazahl. An welcher Stelle steht die 1?"]] });

const DINGE = [
  { n: "Breite vom Virus", w: "1 · 10^{−7} m", mal: (a, y) => { for (let i = 0; i < 10; i++) { const w = i * Math.PI / 5, c = Math.cos(w), s = Math.sin(w); a(linie([60 + 15 * c, y + 15 * s], [60 + 27 * c, y + 27 * s], { stroke: "#2f8f57", "stroke-width": 4 })); } a(el("circle", { cx: 60, cy: y, r: 19, fill: "#3fae6d" })); } },
  { n: "Breite vom Blutkörperchen", w: "7,5 · 10^{−6} m", mal: (a, y) => scheibe(a, 60, y, 26) },
  { n: "Dicke vom Haar", w: "7 · 10^{−5} m", mal: (a, y) => a(el("path", { d: `M30 ${y + 22}C50 ${y - 40} 66 ${y + 44} 90 ${y - 24}`, fill: "none", stroke: "#7a4b2a", "stroke-width": 6, "stroke-linecap": "round" })) },
  { n: "Breite vom Salzkorn", w: "3 · 10^{−4} m", mal: (a, y) => a(el("path", { d: `M36 ${y - 14}l14 -12h34v36l-14 12h-34zM36 ${y - 14}h34v36M70 ${y - 14}l14 -12`, fill: "#e9f1f6", stroke: "#6a7f8d", "stroke-width": 4, "stroke-linejoin": "round" })) }];
function reihe(n) {
  const add = leeren($("v2"), 360); for (let i = 0; i < 4; i++) { const y = 48 + i * 88; if (i) add(linie([20, y - 44], [700, y - 44], { stroke: "var(--linie)", "stroke-width": 3 }));
    if (i < n) { DINGE[i].mal(add, y); const w = DINGE[i].n.split(" "); add(schrift([112, y - 19], w.slice(0, 2).join(" "), "", "start")); add(schrift([112, y + 19], w[2], "", "start")); add(term([696, y], DINGE[i].w, { g: 40, anker: "end" })); } else { add(gr(schrift([60, y], "?", "t-z"), 56)); add(schrift([112, y], ["am kleinsten", "am zweitkleinsten", "am drittkleinsten", "am größten"][i], "", "start")); } }
  $("v2").setAttribute("aria-label", `Eine Liste von klein nach groß. ${DINGE.slice(0, n).map(d => d.n).join(", ")}${n < 4 ? (n ? ". Dann ein Fragezeichen: " : "Fragezeichen: ") + ["Was ist am kleinsten?", "Was kommt als Nächstes?", "Was kommt als Nächstes?", "Was ist am größten?"][n] : ""}`);
}
reihe(0);
{ const ziel = $("a-ordnen"), misch4 = [2, 0, 3, 1]; let n = 0;
  ziel.innerHTML = `<div class="aufgabe"><p>Ordne von klein nach groß. Tipp zuerst an, was am kleinsten ist, dann das Nächste.</p><div class="auswahl"></div><p><button type="button" class="hilfe" data-symbol="lightbulb">Hilf mir</button></p><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), sag = (t, art = "hinweis") => { aus.className = "antwort " + art; aus.innerHTML = `<p>${H(t)}</p>`; };
  h.onclick = () => { sag("Vergleich zuerst die Hochzahlen: −7, −6, −5 und −4. Je weiter links die Hochzahl auf der Zahlengeraden liegt, desto kleiner ist die Größe. −7 liegt am weitesten links."); inSicht(aus); };
  misch4.forEach(i => { const b = document.createElement("button"), d = DINGE[i]; b.type = "button"; b.innerHTML = H(`${d.n}: ${d.w}`); box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (i < n) return; if (i !== n) { sag(`Die ${d.n} kommt noch nicht. ${Math.abs(i - n) === 3 || n === 0 ? "−7 ist kleiner als −4: Bei 10^{−7} wird 7‑mal durch 10 geteilt, bei 10^{−4} nur 4‑mal." : "Vergleich die Hochzahlen, die noch übrig sind. Welche ist die kleinste?"}`); return inSicht(aus); }
      n++; b.disabled = true; b.style.borderColor = "var(--gut)"; b.style.opacity = .6; reihe(n); if (n < 4) return sag(`Die ${d.n} passt. Was kommt als Nächstes?`, "ok");
      box.classList.add("geloest"); h.hidden = true; sag("<strong>Richtig.</strong> Die Hochzahl entscheidet: −7 ist am kleinsten, dann −6, −5 und −4. Darum ist das Haar dicker als ein Blutkörperchen, obwohl vorn nur 7 statt 7,5 steht.", "ok"); geloest(ziel, aus); inSicht(aus); }; }); }

function rechner(t) {
  const add = leeren($("v3"), 330, oben(t));
  [["4.5E12", "4,5 · 10^{12}", 185], ["2.5E−11", t < 0 ? "?" : "2,5 · 10^{−11}", 535]].forEach(([a, b, x], i) => { add(el("rect", { x: x - 155, y: 14, width: 310, height: 190, rx: 18, fill: "#3b4048" })); add(el("rect", { x: x - 133, y: 34, width: 266, height: 84, rx: 6, fill: "#cfe0c6" })); const s = add(gr(schrift([x + 118, 78], a, "", "end"), 54)); s.style.cssText += ";fill:#1c2418;stroke:none;font-family:ui-monospace,monospace";
    for (let k = 0; k < 10; k++) add(el("rect", { x: x - 131 + (k % 5) * 54, y: 134 + Math.floor(k / 5) * 32, width: 44, height: 22, rx: 5, fill: "#8d949e" }));
    if (i && t >= 0) { const u = weich(t, 200, 900), e = add(term([x, 78 + 188 * u], b, { g: 50 })); zeigt(e, u * 1.4); } else add(term([x, 266], b, { g: b === "?" ? 72 : 50 })); });
}
offen("v3", "Zwei Taschenrechner. Der erste zeigt 4.5E12, das heißt 4,5 mal 10 hoch 12. Der zweite zeigt 2.5E−11. Was heißt das?", rechner);
waehle($("a-rechner"), { frage: "Der rechte Taschenrechner zeigt 2.5E−11. Welche Zahl ist das?", dann: laeuft("v3", 1300, rechner, "2.5E−11 heißt 2,5 mal 10 hoch minus 11.", 92), hilfe: "Vor dem E steht die Zahl vorn, mit Punkt statt Komma. Nach dem E steht die Hochzahl. Hier ist das −11.", antworten: [
  ["−2,5 · 10^{11}", false, "Das Minus steht nach dem E, also gehört es zur Hochzahl."], ["2,5 − 11", false, "Das E bedeutet „mal 10 hoch“. Es wird nichts abgezogen."],
  ["2,5 · 10^{−11}", true, "Ausgeschrieben ist das 0,000 000 000 025. Zum Eintippen gibt es am Taschenrechner eine eigene Taste. Sie heißt EXP, EE oder ×10^x."], ["2,5^{−11}", false, "Das E bedeutet „mal 10 hoch“. Die Hochzahl gehört zur 10, nicht zur 2,5."]] });

/* ---------- 5 Rechnen ---------- */
const karte = (x, y, s, f, b = 112) => { const k = el("g"); k.append(el("rect", { x: x - b / 2, y: y - 40, width: b, height: 80, rx: 10, fill: f, "fill-opacity": .15, stroke: f, "stroke-width": 4 }), term([x, y + 2], s, { g: 48 })); return k; };
function mal(t) {
  const add = leeren($("r1"), 320, oben(t)), y = 150, u = weich(t, 400, 1200), hub = Math.sin(Math.PI * u) * 86, P = [92, 270, 450, 628], x = [P[0], P[1] + (P[2] - P[1]) * u, P[2] + (P[1] - P[2]) * u, P[3]];
  add(term([360, 40], t > 2700 ? "(2 · 10^3) · (3 · 10^4) = 6 · 10^7" : "(2 · 10^3) · (3 · 10^4) = …", { g: 44 }));
  [["2", TXT, 0], ["10^3", GRUND, hub], ["3", TXT, -hub * .4], ["10^4", GRUND, 0]].forEach(([s, f, d], i) => add(karte(x[i], y + d, s, f, 122))); if (!u || u === 1) for (let i = 1; i < 4; i++) add(punkt((P[i] + P[i - 1]) / 2, y));
  if (t < 0) return void add(term([360, 266], "= ? · 10^?", { g: 60 }));
  for (const [a, b, s, ab] of [[0, 1, "6", 1800], [2, 3, "10^7", 2200]]) { const v = (t - ab) / 200; zeigt(add(el("path", { d: `M${P[a] - 55} 206v14H${P[b] + 55}v-14`, fill: "none", stroke: HOCH, "stroke-width": 4 })), v); zeigt(add(term([(P[a] + P[b]) / 2, 262], s, { g: 58 })), v); } if (t > 2400) add(punkt(360, 262));
}
offen("r1", "2 mal 10 hoch 3 mal 3 mal 10 hoch 4 gleich Fragezeichen mal 10 hoch Fragezeichen", mal);
kurzform($("a-mal"), { frage: "Wie viel ist (2 · 10^3) · (3 · 10^4)? Schreib das Ergebnis vorn mit einer Zahl zwischen 1 und 10.", m: 6, e: 7, dann: laeuft("r1", 3100, mal, "Umgestellt: 2 mal 3 gleich 6, 10 hoch 3 mal 10 hoch 4 gleich 10 hoch 7. Zusammen 6 mal 10 hoch 7.", 92),
  ok: "Die Zahlen vorn: 2 · 3 = 6. Die Zehnerpotenzen: 10^3 · 10^4 = 10^7, denn bei gleicher Grundzahl zählst du die Hochzahlen zusammen. Ergebnis: 6 · 10^7.",
  fehler: [{ e: 12, text: "Du hast 3 · 4 gerechnet. Bei 10^3 steht die 10 dreimal da, bei 10^4 noch viermal, immer mit Malzeichen. Wie oft steht sie zusammen da?" }, { m: 5, text: "Du hast 2 + 3 gerechnet. Zwischen den Kärtchen stehen Malzeichen." }, { e: 1, text: "Beim Malnehmen werden die Hochzahlen nicht abgezogen." }],
  vorn: "Nimm zuerst nur die beiden Zahlen ohne Hochzahl mal: 2 und 3.", sonst: "Sortiere um: erst die beiden Zahlen ohne Hochzahl, dann die beiden Zehnerpotenzen.", hilfen: ["Sortiere um: 2 · 3 · 10^3 · 10^4.", "2 · 3 = 6. Das steht vorn.", "10^3 · 10^4 = 10^7, denn 3 + 4 = 7. Also 6 · 10^7."] });

function zehner(t) {
  const add = leeren($("r2"), 300), y = 200, a = weich(t, 300, 700), b = weich(t, 1500, 900);
  if (t < 0) { add(term([360, 90], "40 · 10^5", { g: 84 })); return void add(term([360, 214], "= 4 · 10^?", { g: 84 })); }
  add(term([360, 50], t > 2500 ? "40 · 10^5 = 4 · 10^6" : "40 · 10^5 = 4 · 10^?", { g: 54 })); const x4 = 270 - 120 * a + 90 * b, xp = 470 + 60 * a - 90 * b, x10 = 270 + 40 * a + (xp - 310) * b;
  if (!a) add(karte(270, y, "40", TXT, 130)); else { add(karte(x4, y, "4", TXT, 110)); if (b < 1) add(karte(x10, y, "10", GRUND, 110)); }
  add(karte(xp, y, b === 1 ? "10^6" : "10^5", GRUND, 140)); if (!a) add(punkt(370, y)); if (a === 1 && (!b || b === 1)) add(punkt(b ? 332 : 230, y)); if (a === 1 && !b) add(punkt(412, y));
}
offen("r2", "40 mal 10 hoch 5 gleich 4 mal 10 hoch Fragezeichen", zehner);
rechne($("a-zehner"), { frage: "40 · 10^5 = 4 · 10^{?}<br>Welche Hochzahl steht statt „?“", einheit: "", zeichen: true, wert: 6, dann: laeuft("r2", 2900, zehner, "40 wird zerlegt in 4 mal 10. Die 10 kommt zu 10 hoch 5 dazu, das ergibt 10 hoch 6."),
  ok: "40 = 4 · 10. Diese 10 kommt zu 10^5 dazu: 10 · 10^5 = 10^6. Wird die Zahl vorn 10‑mal kleiner, wird die Hochzahl um 1 größer. Umgekehrt genauso: 0,4 · 10^5 = 4 · 10^4.",
  fehler: [HF(5, "Dann wäre das Ergebnis 10‑mal kleiner als vorher. Schreib beide Zahlen aus und vergleich."), HF(4, "Falsche Richtung: 4 ist kleiner als 40. Die Zehnerpotenz muss das ausgleichen."), HF(50, "Gefragt ist nur die Hochzahl. Zerleg die 40 in 4 mal …"), HF(7, "Ein Schritt zu viel. In 40 = 4 · 10 steckt nur eine 10.")],
  sonst: "Zerleg die 40 in 4 mal … Was passiert mit dem zweiten Teil?", hilfen: ["40 ist 4 · 10.", "Also ist 40 · 10^5 = 4 · 10 · 10^5.", "10 · 10^5 = 10^6. Also 4 · 10^6."] });

{ const add = leeren($("h2"), 130); $("h2").setAttribute("aria-label", "2 mal 10 hoch 9, geteilt durch 5 mal 10 hoch 3, gleich Fragezeichen mal 10 hoch Fragezeichen"); add(term([360, 72], "(2 · 10^9) : (5 · 10^3) = ?", { g: 52 })); }
$("heft-2").innerHTML = heftSchritte([["Teile die Zahlen vorn.", "2 : 5 = 0,4"], ["Teile die Zehnerpotenzen. Oben steht die 10 neunmal, unten dreimal. Drei davon kürzen sich weg. Darum ziehst du die Hochzahlen ab, 9 − 3 = 6.", "10^9 : 10^3 = 10^6"], ["Setz beides zusammen.", "0,4 · 10^6"], ["Vorn soll eine Zahl zwischen 1 und 10 stehen. 0,4 ist zu klein. Mach vorn 10‑mal so viel und die Hochzahl um 1 kleiner.", "= 4 · 10^5"]].map(z => z.map(H)));

/* Zwei Städte als Balken. st: so viele Schritte sind gelöst. Ein Kästchen sind 10^5 Einwohner. */
function staedte(st, t = 1e6) {
  const add = leeren($("r3"), 316, st ? oben(t) : 14), x = 38, b = 28, h = 54, u = weich(t, 300, 1300), balken = (n, x0, y, f, deck, teile) => { add(el("rect", { x: x0, y, width: n * b, height: h, fill: f, "fill-opacity": deck, stroke: f, "stroke-width": 4 })); for (let i = 1; i < teile * n; i++) add(linie([x0 + i * b, y], [x0 + i * b, y + h], { stroke: f, "stroke-width": 2 })); };
  const an = st < 2 ? 0 : st === 2 ? u : 1, ab = st === 3 ? u : 0, kx = x + 20 * b * an - 3 * b * ab, ky = 146 + (44 - 146) * an;
  add(term([x, 20], `große Stadt: ${st ? "20 · 10^5" : "2 · 10^6"}`, { g: 36, anker: "start" })); balken(20, x, 44, HOCH, .2, st ? st === 1 ? Math.min(1, Math.max(0, t / 1200)) : 1 : 0); balken(3, kx, ky, GRUND, ab ? .75 : .4, st ? 1 : 0);
  if (st < 2) add(term([x + 3 * b + 20, 176], "kleine Stadt: 3 · 10^5", { g: 36, anker: "start" })); else if (an === 1) add(gr(schrift([Math.min(kx + 1.5 * b, 560), 126], ab ? "kleine Stadt weg" : "kleine Stadt dazu", ""), 32));
  if (!st) return void add(term([360, 256], "2 · 10^6 = ? · 10^5", { g: 48 })); const fertig = t > 1700;
  add(term([x, 236], `zusammen: ${st > 2 || st === 2 && fertig ? "23 · 10^5 = 2,3 · 10^6" : "?"}`, { g: 40, anker: "start" })); if (st > 2 || st === 2 && fertig) add(term([x, 290], `Unterschied: ${st > 2 && fertig ? "17 · 10^5 = 1,7 · 10^6" : "?"}`, { g: 40, anker: "start" }));
}
offen("r3", "Zwei Balken. Große Stadt: 2 mal 10 hoch 6 Einwohner. Kleine Stadt: 3 mal 10 hoch 5 Einwohner. Gesucht ist, wie viel mal 10 hoch 5 die große Stadt hat.", () => staedte(0));
const stadtBild = (st, sag) => laeuft("r3", 2000, t => staedte(st, t), sag, 92);
rechne($("a-plus1"), { frage: "Schritt 1 von 3: 2 · 10^6 = ? · 10^5<br>Welche Zahl steht statt „?“", einheit: "", offen: true, wert: 20, dann: () => { $("a-plus2").hidden = false; stadtBild(1, "Der Balken der großen Stadt hat 20 Kästchen, jedes steht für 10 hoch 5 Einwohner. Die kleine Stadt hat 3 Kästchen.")(); },
  ok: "10^6 ist 10‑mal so viel wie 10^5. Darum steht vorn 10‑mal so viel: 20.", fehler: [HF(2, "10^5 ist 10‑mal kleiner als 10^6. Zum Ausgleich muss die Zahl vorn größer werden."), HF(.2, "Falsche Richtung: 10^5 ist kleiner als 10^6. Also muss die Zahl vorn größer werden."), HF(200, "Ein Schritt zu viel. Von 10^6 zu 10^5 ist es nur einmal geteilt durch 10."), HF(12, "Du hast 10 dazugezählt. Nimm die 2 mal 10.")],
  sonst: "Wie oft passt 10^5 in 10^6? So viel Mal größer wird die Zahl vorn.", hilfen: ["10^6 = 10 · 10^5.", "Also ist 2 · 10^6 = 2 · 10 · 10^5.", "2 · 10 = 20."] });
kurzform($("a-plus2"), { frage: "Schritt 2 von 3: Wie viele Einwohner haben beide Städte zusammen? Schreib vorn eine Zahl zwischen 1 und 10.", einheit: "", offen: true, m: 2.3, e: 6, zwischen: { m: 23, text: "23 · 10^5 stimmt. Vorn soll aber eine Zahl zwischen 1 und 10 stehen. Teile 23 durch 10 und mach die Hochzahl um 1 größer." }, dann: () => { $("a-plus3").hidden = false; stadtBild(2, "Beide Balken hängen aneinander: 23 Kästchen. Das sind 2,3 mal 10 hoch 6 Einwohner. Gesucht ist noch der Unterschied.")(); },
  ok: "20 · 10^5 + 3 · 10^5 = 23 · 10^5. Umgeschrieben: 2,3 · 10^6.", fehler: [{ m: 5, text: "Du hast 2 + 3 gerechnet. Die Zehnerpotenzen sind aber verschieden. Nimm 20 · 10^5 und 3 · 10^5." }, { e: 11, text: "Du hast die Hochzahlen zusammengezählt. Das machst du nur beim Malnehmen." }, { e: 5, text: "Es sind 23 · 10^5. Wird vorn aus 23 eine 2,3, dann wird die Hochzahl um 1 größer." }, { e: 4, text: "Falsche Richtung: Vorn wird die Zahl kleiner, also muss die Hochzahl größer werden." }, { m: 23, e: 10, text: "Vorn stimmt 23. Die Hochzahlen zählst du bei Plus nicht zusammen, 10^5 bleibt." }, { m: 23, e: 6, text: "Es sind 23 Stück von 10^5, nicht von 10^6." }],
  vorn: "Zähl die Kästchen zusammen: 20 · 10^5 + 3 · 10^5.", sonst: "Rechne zuerst 20 · 10^5 + 3 · 10^5. Schreib das Ergebnis dann um.", hilfen: ["Beide Zahlen haben jetzt 10^5. Rechne nur vorn: 20 + 3 = 23.", "Das sind 23 · 10^5.", "23 = 2,3 · 10. Also 2,3 · 10^6."] });
kurzform($("a-plus3"), { frage: "Schritt 3 von 3: Wie viele Einwohner hat die große Stadt mehr als die kleine? Schreib vorn eine Zahl zwischen 1 und 10.", einheit: "", m: 1.7, e: 6, zwischen: { m: 17, text: "17 · 10^5 stimmt. Vorn soll aber eine Zahl zwischen 1 und 10 stehen. Teile 17 durch 10 und mach die Hochzahl um 1 größer." }, dann: () => { $("plus-merke").hidden = false; stadtBild(3, "Vom Balken der großen Stadt sind 3 Kästchen weggenommen. 17 Kästchen bleiben, das sind 1,7 mal 10 hoch 6 Einwohner.")(); },
  ok: "20 · 10^5 − 3 · 10^5 = 17 · 10^5. Umgeschrieben: 1,7 · 10^6.", fehler: [{ m: 2.3, text: "Du hast zusammengezählt. Gefragt ist der Unterschied, also zieh ab." }, { m: 1, text: "Du hast 3 − 2 gerechnet. Die Zehnerpotenzen sind aber verschieden. Nimm 20 · 10^5 und 3 · 10^5." }, { e: 1, text: "Du hast die Hochzahlen abgezogen. Das machst du nur beim Teilen." }, { e: 5, text: "Es sind 17 · 10^5. Wird vorn aus 17 eine 1,7, dann wird die Hochzahl um 1 größer." }],
  vorn: "Zieh die Kästchen ab: 20 · 10^5 − 3 · 10^5.", sonst: "Rechne zuerst 20 · 10^5 − 3 · 10^5. Schreib das Ergebnis dann um.", hilfen: ["Rechne nur vorn: 20 − 3 = 17.", "Das sind 17 · 10^5.", "17 = 1,7 · 10. Also 1,7 · 10^6."] });
$("a-plus2").hidden = $("a-plus3").hidden = true;

/* ---------- 6 Im Alltag ---------- */
function fotos(t) {
  const add = leeren($("t1"), 330, oben(t)), da = t < 0 ? 0 : weich(t, 300, 1800);
  add(el("rect", { x: 60, y: 6, width: 190, height: 306, rx: 24, fill: "#2b2f36" })); add(el("rect", { x: 72, y: 32, width: 166, height: 252, rx: 6, fill: "#e8eef4" }));
  if (t < 0) { const h = (y, s) => { const e = add(gr(schrift([155, y], s), 42)); e.style.cssText += ";fill:#24221f;stroke:none"; }; h(136, "8 GB"); h(184, "frei"); }
  const bild = (x, y, b) => { add(el("rect", { x, y, width: b, height: b * .75, fill: "#8fd0f2", stroke: "#fff", "stroke-width": b * .05 })); add(el("path", { d: `M${x + b * .04} ${y + b * .71}l${b * .3} ${-b * .36}l${b * .2} ${b * .18}l${b * .16} ${-b * .12}l${b * .26} ${b * .3}Z`, fill: "#3f8f55" })); add(el("circle", { cx: x + b * .76, cy: y + b * .2, r: b * .08, fill: "#f6b800" })); };
  bild(300, 40, 130); add(gr(schrift([452, 88], "1 Foto: 4 MB", "", "start"), 36));
  if (t < 0) return void add(gr(schrift([500, 236], "Wie viele Fotos?", "t-z"), 44));
  for (let i = 0; i < Math.floor(40 * da); i++) bild(76 + (i % 4) * 40, 38 + Math.floor(i / 4) * 24.4, 36); add(gr(schrift([500, 206], `${ZB(Math.round(20 * da) * 100)} Fotos`, "t-gross"), 54)); if (t > 2200) add(term([500, 276], "= 2 · 10^3", { g: 48 }));
}
offen("t1", "Ein Handy mit 8 GB freiem Speicher. Daneben ein Foto mit 4 MB. Wie viele Fotos passen darauf?", fotos);
waehle($("a-fotos1"), { frage: "Schritt 1 von 2: Mit welcher Rechnung findest du die Zahl der Fotos?", weiter: true, dann: () => { $("a-fotos2").hidden = false; }, hilfe: "Du willst wissen, wie oft die 4 MB in die 8 GB passen. Also wird geteilt. GB heißt mal 10^9, MB heißt mal 10^6.", antworten: [
  ["(8 · 10^9) · (4 · 10^6)", false, "Beim Malnehmen käme eine riesige Zahl heraus. Du willst wissen, wie oft das Foto in den freien Speicher passt."],
  ["(8 · 10^6) : (4 · 10^9)", false, "Teilen passt. Aber schau noch einmal nach: Wofür steht G und wofür M?"],
  ["(8 · 10^9) : (4 · 10^6)", true, "8 GB sind 8 · 10^9 Byte, 4 MB sind 4 · 10^6 Byte. Du teilst, um zu sehen, wie oft ein Foto hineinpasst."]] });
kurzform($("a-fotos2"), { frage: "Schritt 2 von 2: Wie viele Fotos passen noch aufs Handy? Du darfst die Zahl auch ausschreiben, dann bleibt das kleine Feld leer.", einheit: "Fotos", m: 2, e: 3, frei: true, dann: laeuft("t1", 2600, fotos, "Das Handy füllt sich mit Fotos. Es sind 2000, also 2 mal 10 hoch 3.", 92),
  ok: "8 : 4 = 2 und 10^9 : 10^6 = 10^3. Das sind 2 · 10^3 = 2000 Fotos. Du kennst die Vorsilben auch von Kilogramm: 1 kg = 10^3 g.",
  fehler: [{ e: 15, text: "Du hast die Hochzahlen zusammengezählt. Beim Teilen ziehst du sie ab." }, { e: -3, text: "Zieh in der richtigen Reihenfolge ab: 9 − 6." }, { m: 4, text: "Du hast 8 − 4 gerechnet. Hier wird geteilt." }, { m: 32, text: "Du hast 8 · 4 gerechnet. Hier wird geteilt." }],
  vorn: "Teile zuerst nur die Zahlen vorn: 8 : 4.", sonst: "Teile die Zahlen vorn und die Zehnerpotenzen getrennt.", hilfen: ["Teile die Zahlen vorn: 8 : 4 = 2.", "Teile die Zehnerpotenzen: 10^9 : 10^6. Zieh die Hochzahlen ab: 9 − 6 = 3.", "2 · 10^3 = 2000."] });
$("a-fotos2").hidden = true;

function peta(t) {
  const add = leeren($("t3"), 344, oben(t)), da = t < 0 ? 0 : weich(t, 300, 1800);
  const platte = (x, y, b, op = 1) => { const g = add(el("g", { transform: `translate(${x} ${y}) scale(${b / 100})`, opacity: op })); g.append(el("rect", { x: 2, y: 2, width: 96, height: 66, rx: 8, fill: "#b9bdc9", stroke: "#24221f", "stroke-width": 4 }), el("circle", { cx: 40, cy: 35, r: 24, fill: "#eef1f5", stroke: "#24221f", "stroke-width": 3 }), el("circle", { cx: 40, cy: 35, r: 6, fill: "#24221f" }), el("path", { d: "M84 56L52 40", stroke: "#24221f", "stroke-width": 5, "stroke-linecap": "round" })); };
  if (t < 0) {
    add(el("rect", { x: 24, y: 20, width: 300, height: 190, rx: 14, fill: "#2b2f36" })); add(el("path", { d: "M148 72L216 115L148 158Z", fill: "#f6b800", stroke: "#fff", "stroke-width": 4, "stroke-linejoin": "round" })); add(gr(schrift([174, 252], "alle Filme: 2 PB"), 40));
    platte(430, 50, 190); add(gr(schrift([526, 252], "1 Festplatte: 4 TB"), 40)); return void add(gr(schrift([360, 308], "Wie viele Festplatten?", "t-z"), 44));
  }
  for (let i = 0; i < Math.floor(50 * da); i++) platte(20 + (i % 10) * 42, 20 + Math.floor(i / 10) * 40, 38);
  add(gr(schrift([576, 76], ZB(Math.round(50 * da) * 10), "t-gross"), 64)); add(gr(schrift([576, 136], "Festplatten"), 40)); if (t > 2200) { add(term([576, 196], "= 5 · 10^2", { g: 46 })); add(gr(schrift([230, 262], "Jede im Bild steht für 10."), 36)); }
}
offen("t3", "Alle Filme brauchen 2 PB. Auf eine Festplatte passen 4 TB. Wie viele Festplatten sind das?", peta);
rechne($("a-peta1"), { frage: "Schritt 1 von 2: Wie viele Terabyte sind 1 Petabyte?", einheit: "TB", wert: 1000, zeichen: true, offen: true, dann: () => { $("a-peta2").hidden = false; }, ok: "10^{15} : 10^{12} = 10^3 = 1000. Von einer Vorsilbe zur nächsten sind es hier immer 1000-mal so viel.",
  fehler: [HF(3, "3 ist der Unterschied der Hochzahlen. Gesucht ist 10^3."), HF(.001, "Umgekehrt. Peta ist größer als Tera, also sind es viele Terabyte."), HF(100, "15 − 12 = 3. Also drei Nullen, nicht zwei."), HF(2000, "Das gilt für 2 Petabyte. Gefragt ist erst nach 1 Petabyte.")], sonst: "Teile 10^{15} durch 10^{12}.", hilfen: ["1 PB sind 10^{15} Byte, 1 TB sind 10^{12} Byte.", "10^{15} : 10^{12}. Zieh die Hochzahlen ab: 15 − 12 = 3.", "10^3 = 1000."] });
kurzform($("a-peta2"), { frage: "Schritt 2 von 2: Wie viele Festplatten mit 4 TB braucht der Videodienst für 2 PB? Du darfst die Zahl auch ausschreiben, dann bleibt das kleine Feld leer.", einheit: "Festplatten", m: 5, e: 2, frei: true, dann: laeuft("t3", 2600, peta, "Immer mehr Festplatten erscheinen. Es sind 500, also 5 mal 10 hoch 2.", 92),
  ok: "2 PB = 2000 TB. Dann 2000 : 4 = 500. Mit Zehnerpotenzen: (2 · 10^{15}) : (4 · 10^{12}) = 0,5 · 10^3 = 5 · 10^2.",
  fehler: [{ e: 3, text: "Fast. 2 : 4 ist 0,5 und nicht 5." }, { m: 2, text: "Du hast 4 : 2 gerechnet. Die 2 PB werden aufgeteilt, also 2 : 4." }, { m: .5, text: "0,5 stimmt vorn. Prüf die Hochzahl: 15 − 12 = 3." }, { m: 8, text: "Du hast malgenommen. Die Filme werden aber auf Festplatten verteilt, also teilst du." }],
  vorn: "Wandle zuerst um: 2 PB sind 2000 TB. Dann teile durch 4.", sonst: "Wandle zuerst um: 2 PB = 2000 TB. Wie oft passen 4 TB hinein?", hilfen: ["2 PB = 2 · 1000 TB = 2000 TB.", "Auf eine Festplatte passen 4 TB. Also 2000 : 4.", "2000 : 4 = 500. Kurz: 5 · 10^2."] });
$("a-peta2").hidden = true;

function nano(t) {
  const add = leeren($("t4"), 330, oben(t)), da = t < 0 ? 0 : weich(t, 300, 1800), virus = (x, y, r) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; add(el("path", { d: `M${x} ${y}L${x + Math.cos(a) * r * 1.5} ${y + Math.sin(a) * r * 1.5}`, stroke: "#2f7465", "stroke-width": r * .28, "stroke-linecap": "round" })); } add(el("circle", { cx: x, cy: y, r, fill: "#55ab97", stroke: "#24221f", "stroke-width": Math.min(3, r * .2) })); };
  add(el("rect", { x: 30, y: 84, width: 420, height: 130, fill: "#8a5a34", stroke: "#24221f", "stroke-width": 3 })); for (const x of [30, 450]) add(linie([x, 30], [x, 78], { stroke: TXT, "stroke-width": 3 })); add(linie([30, 54], [450, 54], { stroke: TXT, "stroke-width": 3 }));
  add(gr(schrift([240, 26], "Haar: 70 µm"), 32));
  if (t < 0) { virus(590, 118, 34); add(gr(schrift([590, 206], "1 Virus: 100 nm"), 32)); add(gr(schrift([590, 244], "stark vergrößert"), 28)); return void add(gr(schrift([300, 296], "Wie viele nebeneinander?", "t-z"), 44)); }
  for (let i = 0; i < Math.floor(70 * da); i++) add(el("circle", { cx: 33 + i * 6, cy: 149, r: 2.7, fill: "#7fe0c6" }));
  add(gr(schrift([590, 110], ZB(Math.round(70 * da) * 10), "t-gross"), 64)); add(gr(schrift([590, 168], "Viren"), 40)); if (t > 2200) { add(term([590, 226], "= 7 · 10^2", { g: 46 })); add(gr(schrift([240, 262], "Jeder Punkt steht für 10."), 36)); }
}
offen("t4", "Ein Haar ist 70 Mikrometer dick. Ein Virus ist 100 Nanometer breit. Wie viele Viren passen nebeneinander auf das Haar?", nano);
rechne($("a-nano1"), { frage: "Schritt 1 von 2: Wie viele Nanometer sind 1 Mikrometer?", einheit: "nm", wert: 1000, zeichen: true, offen: true, dann: () => { $("a-nano2").hidden = false; }, ok: "10^{−6} : 10^{−9} = 10^3 = 1000. Auch hier sind es von einer Vorsilbe zur nächsten 1000.",
  fehler: [HF(3, "3 ist der Unterschied der Hochzahlen. Gesucht ist 10^3."), HF(.001, "Umgekehrt. Ein Nanometer ist kleiner, also passen viele in einen Mikrometer."), HF(-1000, "Das Minus gehört nur zu den Hochzahlen. Es passen 1000 Stück hinein."), HF(100, "Von −9 bis −6 sind es 3 Schritte. Also drei Nullen, nicht zwei.")], sonst: "Von 10^{−9} bis 10^{−6} sind es 3 Schritte, jeder mal 10.", hilfen: ["1 nm sind 10^{−9} m, 1 µm sind 10^{−6} m.", "Von −9 bis −6 sind es 3 Schritte. Jeder Schritt heißt mal 10.", "10 · 10 · 10 = 1000."] });
kurzform($("a-nano2"), { frage: "Schritt 2 von 2: Wie viele Viren mit 100 nm passen nebeneinander auf 70 µm? Du darfst die Zahl auch ausschreiben, dann bleibt das kleine Feld leer.", einheit: "Viren", m: 7, e: 2, frei: true, dann: laeuft("t4", 2600, nano, "Punkt für Punkt füllt sich das Haar. Es sind 700 Viren, also 7 mal 10 hoch 2.", 92),
  ok: "70 µm = 70 000 nm. Dann 70 000 : 100 = 700. Kurz: 7 · 10^2. Viren sieht man deshalb auch im Lichtmikroskop meistens nicht.",
  fehler: [{ e: 4, text: "70 000 nm stimmt für das Haar. Teile noch durch die 100 nm von einem Virus." }, { e: 3, text: "Eine Null zu viel. 70 000 : 100 streicht zwei Nullen." }, { e: 1, text: "Eine Null zu wenig. 70 000 : 100 streicht nur zwei Nullen." }, { e: -1, text: "Du hast 70 durch 100 geteilt. Die Einheiten sind aber verschieden. Wandle zuerst 70 µm in Nanometer um." }],
  vorn: "Wandle zuerst um: 70 µm sind 70 000 nm. Dann teile durch 100.", sonst: "Wandle zuerst um: 70 µm = 70 000 nm. Wie oft passen 100 nm hinein?", hilfen: ["70 µm = 70 · 1000 nm = 70 000 nm.", "Ein Virus braucht 100 nm. Also 70 000 : 100.", "70 000 : 100 = 700. Kurz: 7 · 10^2."] });
$("a-nano2").hidden = true;

function licht(t) {
  const add = leeren($("t2"), 316, oben(t)), u = t < 0 ? 0 : weich(t, 300, 2600); sonneErde(add, 100); pfeile(add, 128, 642, 172);
  add(linie([120, 100], [648, 100], { stroke: "var(--linie)", "stroke-width": 3, "stroke-dasharray": "3 12" })); if (t >= 0) add(linie([120, 100], [120 + 528 * u, 100], { stroke: "#e39a00", "stroke-width": 8 }));
  else { add(el("rect", { x: 120, y: 84, width: 1.6, height: 32, fill: "#e39a00" })); add(el("path", { d: "M196 52L128 80m14 -13l-14 13l19 1", fill: "none", stroke: TXT, "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" })); } // eine Sekunde ist ein Fünfhundertstel vom Weg
  add(term([385, 212], "1,5 · 10^8 km", { g: 44 })); add(term([385, 34], t < 0 ? "in 1 Sekunde 3 · 10^5 km" : `${Math.round(500 * u)} Sekunden`, { g: 38, kl: t < 0 ? "" : "t-gross" }));
  if (t < 0) add(gr(schrift([385, 272], "Wie viele Sekunden?", "t-z"), 44)); else if (t > 2900) add(gr(schrift([385, 272], "≈ 8 Minuten", ""), 44));
}
offen("t2", "Licht fliegt von der Sonne zur Erde. Der Weg ist ungefähr 1,5 mal 10 hoch 8 Kilometer lang. In einer Sekunde schafft das Licht ungefähr 3 mal 10 hoch 5 Kilometer. Wie viele Sekunden braucht es?", licht);
waehle($("a-licht1"), { frage: "Schritt 1 von 2: Mit welcher Rechnung findest du die Zeit?", weiter: true, dann: () => { $("a-licht2").hidden = false; }, hilfe: "Denk an kleine Zahlen: 6 km Weg, 2 km in jeder Sekunde. Das dauert 3 Sekunden. Was hast du gerechnet?", antworten: [
  ["(1,5 · 10^8) : (3 · 10^5)", true, "Du willst wissen, wie oft der Weg von einer Sekunde in den ganzen Weg passt. Also ganzer Weg geteilt durch Weg in einer Sekunde."],
  ["(3 · 10^5) : (1,5 · 10^8)", false, "Umgekehrt. Der ganze Weg wird aufgeteilt, in Stücke für je eine Sekunde."],
  ["(1,5 · 10^8) · (3 · 10^5)", false, "Dann wären es mehr Sekunden als Kilometer. Das Licht schafft aber in jeder Sekunde sehr viele Kilometer."]] });
kurzform($("a-licht2"), { frage: "Schritt 2 von 2: Wie viele Sekunden braucht das Licht ungefähr? Du darfst die Zahl auch ausschreiben, dann bleibt das kleine Feld leer.", einheit: "Sekunden", m: 5, e: 2, frei: true, dann: laeuft("t2", 3300, licht, "Das Licht kommt nach ungefähr 500 Sekunden an, das sind ungefähr 8 Minuten.", 92),
  ok: "1,5 : 3 = 0,5 und 10^8 : 10^5 = 10^3. Also 0,5 · 10^3 = 5 · 10^2 = 500 Sekunden, ungefähr 8 Minuten (≈ heißt „ungefähr gleich“). Das Licht, das jetzt ankommt, ist also vor etwa 8 Minuten an der Sonne losgeflogen.",
  fehler: [{ e: 3, text: "Fast. 1,5 : 3 ist 0,5 und nicht 5." }, { m: 2, text: "Du hast 3 : 1,5 gerechnet. Der Weg steht vorn: 1,5 : 3." }, { m: .5, text: "0,5 stimmt vorn. Prüf die Hochzahl: Beim Teilen ziehst du ab, 8 − 5." }, { e: 13, text: "Du hast die Hochzahlen zusammengezählt. Beim Teilen ziehst du sie ab." }, { e: 4, text: "1,5 : 3 ist 0,5. Wird vorn aus 0,5 eine 5, dann wird die Hochzahl kleiner, nicht größer." }],
  vorn: "Teile zuerst nur die Zahlen vorn: 1,5 : 3. Tipp dann auch die Hochzahl dazu.", sonst: "Teile die Zahlen vorn und die Zehnerpotenzen getrennt.", hilfen: ["Teile die Zahlen vorn: 1,5 : 3 = 0,5.", "Teile die Zehnerpotenzen: 10^8 : 10^5 = 10^3, denn 8 − 5 = 3.", "0,5 · 10^3 = 0,5 · 1000 = 500. Oder kurz: 5 · 10^2."] });
$("a-licht2").hidden = true;

/* ---------- 7 Üben ---------- */
const PLAN = ["gross", "rueck", "klein"], ARTEN = ["gross", "klein", "rueck", "rueck", "norm", "mal", "teil", "anzeige", "vorsilbe", "vorsilbe"];
const SCHON = [4.5, 1.5, 7.2, 7.5, 2.5, 6.2]; // stehen schon auf den Seiten davor
let richtig = 0, nr = 0, letzte = "";
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const vorne = () => { let m; do m = zwischen(12, 98) / 10; while (SCHON.includes(m) || Number.isInteger(m)); return m; };
/* Bild vom wandernden Komma, für fertig gelöste Aufgaben. lang: von der langen Zahl zur kurzen */
function wanderung(add, m, e, lang, y) {
  const s = String(m).replace(".", ""), d = s.length - 1, z = e > 0 ? s + "0".repeat(Math.max(0, e - d)) : "0".repeat(-e) + s, hin = e > 0 ? e + 1 : 1, her = e > 0 ? 1 : 1 - e;
  komma(add, 1e6, lang ? { z, von: hin, nach: her, y } : { z, von: her, nach: hin, y, da: e > 0 ? [0, s.length] : [-e, z.length] });
}
function neueAufgabe(art) {
  if (art === "gross" || art === "klein") {
    const m = vorne(), g = art === "gross", e = g ? zwischen(4, 8) : -zwischen(3, 6), w = ZB(m * 10 ** e), z = String(m)[0], n = Math.abs(e);
    return { m, e, form: true, q: `${w} = ? · 10^?`, fertig: `${w} = ${KF(m, e)}`, komma: true, lang: true, frage: `Schreib ${w} kurz, vorn mit einer Zahl zwischen 1 und 10.`, frage1: `Schritt 1 von 2: Du sollst ${w} kurz schreiben. Welche Zahl zwischen 1 und 10 steht dann vorn?`, frage2: `Schritt 2 von 2: ${w} = ${ZB(m)} · 10^{?}. Welche Hochzahl steht statt „?“`,
      ok: `Das Komma wandert ${n} Stellen${g ? "" : ", und die Zahl ist kleiner als 1"}: ${w} = ${KF(m, e)}.`,
      fehler: [{ e: g ? e - 1 : e + 1, text: g ? `Hast du die Nullen gezählt? Das Komma muss von ganz hinten bis hinter die ${z}.` : `Hast du die Nullen hinter dem Komma gezählt? Das Komma muss auch noch über die ${z} springen.` }, { e: g ? e + 1 : e - 1, text: `Ein Sprung zu viel. Das Komma soll direkt hinter der ${z} stehen bleiben.` }],
      vorn: `Setz das Komma direkt hinter die ${z}. Dann liegt die Zahl zwischen 1 und 10.`, sonst: `Zähl die Stellen, die das Komma wandert, bis es hinter der ${z} steht.`,
      hilfen: [`Vorn steht ${ZB(m)}, das liegt zwischen 1 und 10.`, `Zähl die Sprünge vom Komma${g ? ", von ganz hinten" : ""} bis hinter die ${z}.`, g ? `Es sind ${n} Sprünge, und die Zahl ist größer als 10. Also ${KF(m, e)}.` : `Es sind ${n} Sprünge, und die Zahl ist kleiner als 1. Also ${KF(m, e)}.`] };
  }
  if (art === "vorsilbe") {
    const [kurz, name, e, ein] = wuerfel([["MB", "Mega", 6, "Byte"], ["GB", "Giga", 9, "Byte"], ["TB", "Tera", 12, "Byte"], ["PB", "Peta", 15, "Byte"], ["mm", "Milli", -3, "m"], ["µm", "Mikro", -6, "m"], ["nm", "Nano", -9, "m"]]), m = vorne(), wort = ein === "m" ? "Meter" : "Byte";
    return { m, e, form: true, q: `${ZB(m)} ${kurz} = ? · 10^? ${ein}`, fertig: `${ZB(m)} ${kurz} = ${KF(m, e)} ${ein}`, wie: `${name} heißt: mal ${e < 0 ? "10 hoch −" + -e : "10 hoch " + e}`, frage: `Schreib ${ZB(m)} ${kurz} in ${wort}, mit einer Zehnerpotenz.`,
      ok: `${kurz[0]} steht für ${name}, und ${name} heißt mal ${PZ(e)}. Also ${ZB(m)} ${kurz} = ${KF(m, e)} ${ein}.`,
      fehler: [{ e: -e, text: e > 0 ? `${name} macht die Zahl groß. Die Hochzahl ist also größer als 0.` : `${name} macht die Zahl winzig. Die Hochzahl hat also ein Minus.` }, { e: e + 3, text: `Das ist eine Vorsilbe zu weit oben. ${kurz[0]} steht für ${name}.` }, { e: e - 3, text: `Das ist eine Vorsilbe zu weit unten. ${kurz[0]} steht für ${name}.` }],
      vorn: `Vorn bleibt ${ZB(m)} stehen. Die Vorsilbe wird zur Zehnerpotenz.`, sonst: `${kurz[0]} steht für ${name}. Welche Zehnerpotenz gehört dazu?`,
      hilfen: [`${kurz[0]} steht für ${name}.`, e > 0 ? "Die Reihe geht in Dreierschritten: Kilo 10^3, Mega 10^6, Giga 10^9, Tera 10^{12}, Peta 10^{15}." : "Die Reihe geht in Dreierschritten: Milli 10^{−3}, Mikro 10^{−6}, Nano 10^{−9}.", `${name} heißt mal ${PZ(e)}. Also ${KF(m, e)} ${ein}.`] };
  }
  if (art === "rueck" || art === "anzeige") {
    const m = vorne(), e = Math.random() < .5 ? zwischen(3, 6) : -zwischen(2, 4), l = +(m * 10 ** e).toPrecision(8), n = Math.abs(e), g = e > 0, A = art === "anzeige", s = A ? `${m}E${String(e).replace("-", "−")}` : KF(m, e);
    return { l, komma: true, m, e, lang: false, q: A ? s : `${s} = ?`, unter: A ? "Welche Zahl ist das?" : "", fertig: `${KF(m, e)} = ${ZB(l)}`, frage: A ? `Ein Taschenrechner ist auf die kurze Anzeige eingestellt. Er zeigt ${s}. Schreib die Zahl ohne E und ohne Hochzahl aus.` : `Schreib ${s} ohne Hochzahl aus.`,
      ok: `${A ? `Das heißt ${KF(m, e)}. ` : ""}Das Komma wandert ${n} Stellen nach ${g ? "rechts" : "links"}: ${ZB(l)}.`, sonst: `Schreib ${ZB(m)} auf. Lass das Komma ${n} Stellen wandern und füll leere Plätze mit Nullen.`,
      hilfen: [...(A ? [`Das E heißt „mal 10 hoch“: ${KF(m, e)}.`] : []), g ? "Die Hochzahl ist größer als 0. Die Zahl wird groß, das Komma wandert nach rechts." : "Die Hochzahl hat ein Minus. Die Zahl wird klein, das Komma wandert nach links.", `Schreib ${ZB(m)} auf und zähl ${n} Sprünge. Leere Plätze bekommen eine Null.`, `Das ergibt ${ZB(l)}.`],
      fehler: [[l * 10, g ? `Hast du ${n} Nullen angehängt? Der erste Sprung geht über die ${String(m)[2]}, dafür brauchst du keine Null.` : "Das Komma ist einen Sprung zu wenig gewandert."], [l / 10, g ? "Das Komma ist einen Sprung zu wenig gewandert." : `Hast du ${n} Nullen hinter das Komma gesetzt? Der erste Sprung geht über die ${String(m)[0]}, dafür brauchst du keine Null.`], [m * 10 ** -e, g ? "Falsche Richtung. Die Hochzahl ist größer als 0, also wird die Zahl groß." : "Falsche Richtung. Die Hochzahl hat ein Minus, also wird die Zahl klein."], [-l, "Das Minus gehört zur Hochzahl. Die Zahl selbst ist größer als 0."], [-m * 10 ** n, "Das Minus gehört zur Hochzahl. Es heißt: durch 10 teilen."]] };
  }
  if (art === "norm") {
    const hoch = Math.random() < .6, m = vorne(), M = hoch ? +(m * 10).toFixed(1) : +(m / 10).toFixed(2), a = Math.random() < .6 ? zwischen(3, 8) : -zwischen(3, 7), e = hoch ? a + 1 : a - 1;
    return { m, e, form: true, q: `${KF(M, a)} = ? · 10^?`, fertig: `${KF(M, a)} = ${KF(m, e)}`, wie: `${ZB(M)} = ${ZB(m)} ${hoch ? "·" : ":"} 10`, frage: `Vorn steht ${ZB(M)}. Schreib ${KF(M, a)} so um, dass vorn eine Zahl zwischen 1 und 10 steht.`,
      ok: `${ZB(M)} = ${ZB(m)} ${hoch ? "·" : ":"} 10. Darum wird die Hochzahl um 1 ${hoch ? "größer" : "kleiner"}: ${KF(m, e)}.`,
      fehler: [{ e: a, text: `Vorn hast du ${ZB(M)} geändert. Dann muss sich auch die Hochzahl ändern, sonst ist es nicht mehr gleich viel.` }, { e: hoch ? a - 1 : a + 1, text: "Falsche Richtung: Wird die Zahl vorn kleiner, muss die Hochzahl größer werden. Und umgekehrt." }],
      sonst: `Zuerst die Zahl vorn: Aus ${ZB(M)} wird eine Zahl zwischen 1 und 10. Dann gleichst du das mit der Hochzahl aus.`,
      hilfen: [`Vorn wird aus ${ZB(M)} die Zahl ${ZB(m)}.`, `${ZB(M)} ist ${ZB(m)} ${hoch ? "· 10. Eine 10 kommt also zur Zehnerpotenz dazu" : ": 10. Eine 10 geht also von der Zehnerpotenz weg"}.`, `Aus ${PZ(a)} wird ${PZ(e)}. Also ${KF(m, e)}.`] };
  }
  const mal = art === "mal"; let a, b, x, y;
  if (mal) { do { a = zwischen(2, 9); b = zwischen(2, 9); } while (a * b === 10 || a * b === 40); x = zwischen(2, 7); y = Math.random() < .3 ? -zwischen(2, 5) : zwischen(2, 7); } else { [a, b] = wuerfel([[9, 3], [6, 2], [8, 2], [6, 3], [8, 4], [3, 5], [1, 5], [3, 6], [4, 5], [4, 8], [2, 4]]); y = zwischen(2, 5); x = y + zwischen(2, 6); }
  const P = mal ? a * b : +(a / b).toFixed(3), E0 = mal ? x + y : x - y, k = P >= 10 ? 1 : P < 1 ? -1 : 0, m = +(P / 10 ** k).toFixed(3), e = E0 + k, z = mal ? "·" : ":";
  return { m, e, q: `(${KF(a, x)}) ${z} (${KF(b, y)}) = ?`, fertig: `= ${k ? `${KF(P, E0)} = ` : ""}${KF(m, e)}`, bleibt: true, frage: `Wie viel ist (${KF(a, x)}) ${z} (${KF(b, y)})? Schreib das Ergebnis vorn mit einer Zahl zwischen 1 und 10.`,
    ok: `Vorn: ${a} ${z} ${b} = ${ZB(P)}. Zehnerpotenzen: ${PZ(x)} ${z} ${PZ(y)} = ${PZ(E0)}. ${k ? `Dann umschreiben, damit vorn eine Zahl zwischen 1 und 10 steht: ${KF(P, E0)} = ${KF(m, e)}.` : `Zusammen: ${KF(m, e)}.`}`,
    fehler: [...(k ? [{ e: E0, text: `${a} ${z} ${b} ist ${ZB(P)}, nicht ${ZB(m)}. Wenn du vorn umschreibst, ändert sich auch die Hochzahl.` }] : []), ...(k ? [{ e: E0 - k, text: "Falsche Richtung: Wird die Zahl vorn kleiner, muss die Hochzahl größer werden. Und umgekehrt." }] : []), { e: mal ? x * y : x + y, text: mal ? "Du hast die Hochzahlen malgenommen. Beim Malnehmen zählst du sie zusammen." : "Du hast die Hochzahlen zusammengezählt. Beim Teilen ziehst du sie ab." }],
    vorn: `Rechne zuerst nur mit den Zahlen vorn: ${a} ${z} ${b}.`, sonst: "Rechne die Zahlen vorn und die Zehnerpotenzen getrennt.",
    hilfen: [`Die Zahlen vorn: ${a} ${z} ${b} = ${ZB(P)}.`, `Die Zehnerpotenzen: ${mal ? "Zähl die Hochzahlen zusammen" : "Zieh die Hochzahlen ab"}. Das ergibt ${PZ(E0)}.`, k ? `${KF(P, E0)} schreibst du um: ${KF(m, e)}.` : `Zusammen ist das ${KF(m, e)}.`] };
}
const alsText = s => s.replace(/\^/g, " hoch ").replace(/[{}]/g, "").replaceAll("?", "Fragezeichen").replace(/ · /g, " mal ");
const passt = (s, max, h) => Math.min(max, h / (s.replace(/\^|[{}]/g, "").length * .52));
function uebBild(a, geloest = false) {
  const add = leeren($("s7"), 250);
  if (!geloest) { add(term([360, a.unter ? 86 : 125], a.q, { g: passt(a.q, 88, 660) })); if (a.unter) add(gr(schrift([360, 196], a.unter, "t-z"), 44)); return void $("s7").setAttribute("aria-label", alsText(a.q)); }
  $("s7").setAttribute("aria-label", alsText(a.fertig));
  if (a.komma) { add(term([360, 40], a.fertig, { g: passt(a.fertig, 50, 680) })); return wanderung(add, a.m, a.e, a.lang, 142); }
  if (a.bleibt) { const f = a.q.replace(" = ?", ""); add(term([360, 76], f, { g: passt(f, 60, 660) })); return void add(term([360, 174], a.fertig, { g: passt(a.fertig, 60, 660) })); }
  add(term([360, 90], a.fertig, { g: passt(a.fertig, 60, 680) })); if (a.wie) add(gr(schrift([360, 184], a.wie), 44));
}
function ueben() {
  const art = PLAN[nr] || wuerfel(ARTEN), gefuehrt = nr === 0; let a; nr++;
  do a = neueAufgabe(art); while (a.q === letzte || a.e === 0); letzte = a.q; $("ueb-neu").classList.remove("haupt"); uebBild(a);
  const dann = (v, stufe) => {
    uebBild(a, true);
    if (stufe >= a.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  if (a.l === undefined) return kurzform($("a-ueben"), { ...a, frage: gefuehrt ? a.frage1 : a.frage, frage2: gefuehrt ? a.frage2 : a.form ? a.frage : undefined, gefuehrt, offen: true, dann });
  fig = { l: a.l }; const F = a.fehler.filter(([w], i, alle) => !gleich(w, a.l) && !alle.slice(0, i).some(([v]) => gleich(v, w))).map(([wert, text]) => ({ wert, text, tol: Math.abs(wert) * 1e-6 }));
  rechne($("a-ueben"), { ...a, wert: a.l, tol: a.l * 1e-6, einheit: "", breit: true, zeichen: true, offen: true, fehler: F, dann });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.l; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
/* Die Zahl von der Tafel in Dreiergruppen. Das Komma springt immer über eine ganze Gruppe, zuletzt über 0 und 3 */
function wasser(svg, t, unten) {
  const add = leeren(svg, 270, oben(t)), b = 23, A = i => 22 + i * b + (i ? 10 + Math.floor((i - 1) / 3) * 8 : 0), y = 84, ENDEN = [3, 6, 9, 12, 15, 18, 21, 23], K = n => n ? A(n) + b + (n === 23 ? 5 : 4) : A(0) + b + 5; // Komma hinter Ziffer n
  for (let i = 0; i < 24; i++) add(gr(schrift([A(i) + b / 2, y], WZ[i]), 40)); const h = t < 0 ? 0 : Math.min(8, Math.max(0, (t - 400) / 600)), v = Math.floor(h), u = h - v, S = [0, ...ENDEN];
  for (let j = 0; j < Math.ceil(h); j++) { const p = K(S[j]), e = K(S[j + 1]), w = j < v ? 1 : u, m = p + (e - p) * w; add(el("path", { d: `M${p} ${y + 28}Q${(p + m) / 2} ${y + 28 + 44 * w} ${m} ${y + 28}`, fill: "none", stroke: HOCH, "stroke-width": 4, "stroke-linecap": "round" })); if (w === 1) add(schrift([(p + e) / 2, y + 74], S[j + 1], "t-gross")); }
  const k = v < 8 ? K(S[v]) + (K(S[v + 1]) - K(S[v])) * u : K(23); zeigt(add(gr(schrift([k, y - 3 - Math.sin(Math.PI * u) * 26], ",", "t-gross"), 52)), h === 8 ? .45 : 1);
  add(gr(schrift([682, y], "g"), 40)); add(term([360, 218], unten, { g: 56 }));
}
const LANG = "0,000 000 000 000 000 000 000 03 Gramm";
wasser($("e1"), -1, "Wo steckt der Fehler?"); $("e1").lastChild.setAttribute("class", "t-z"); [...$("e1").lastChild.children].forEach(x => x.setAttribute("class", "t-z")); $("e1").setAttribute("aria-label", LANG + ". Wo steckt der Fehler in der Rechnung?");
wasser($("e2"), -1, "= ? · 10^? g"); $("e2").setAttribute("aria-label", LANG + " gleich Fragezeichen mal 10 hoch Fragezeichen Gramm");
erwisch([["Hinter dem Komma stehen 22 Nullen.", "Diese Zeile stimmt. 7 Dreiergruppen sind 21 Nullen, und vor der 3 steht noch eine."], ["Bis hinter die 3 wandert das Komma also 22 Stellen.", null], ["Die Zahl ist kleiner als 1. Also bekommt die Hochzahl ein Minus.", "Diese Zeile stimmt. Kleiner als 1 heißt: Hochzahl mit Minus."], ["Das Teilchen wiegt ungefähr 3 · 10^{−22} g.", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 2: "Das Komma wandert über die 22 Nullen und dann noch über die 3.", 4: "" }, tipp: "Denk an 0,03. Wie viele Nullen stehen dort hinter dem Komma, und wie viele Stellen wandert das Komma bis hinter die 3?", ok: "Er hat nur die Nullen gezählt. Das Komma muss aber auch noch über die 3 springen." });
document.querySelectorAll("#zeilen button").forEach(b => { b.innerHTML = H(b.textContent.replace(/^(\d\.) /, `$1${NB}`)); });
kurzform($("a-wasser"), { frage: "Wie viel Gramm wiegt ein Wasserteilchen ungefähr? Schreib die Zahl kurz, vorn mit einer Zahl zwischen 1 und 10.", einheit: "g", m: 3, e: -23, dann: laeuft("e2", 5700, t => wasser($("e2"), t, t > 5300 ? "= 3 · 10^{−23} g" : "= ? · 10^? g"), "Das Komma springt über sieben Dreiergruppen und dann noch über 0 und 3, zusammen 23 Stellen: 3 mal 10 hoch minus 23 Gramm.", 92),
  ok: "7 Dreiergruppen sind 21 Stellen, dazu die letzte 0 und die 3: 23 Stellen. Ein Wasserteilchen wiegt ungefähr 3 · 10^{−23} g. Du hast die Aufgabe vom Professor gelöst.",
  fehler: [{ e: -22, text: "So hat der Professor gerechnet. Das sind nur die Nullen hinter dem Komma. Das Komma muss auch noch über die 3 springen." }, { e: -24, text: "Eine Stelle zu viel. Die Null vor dem Komma zählt nicht mit, denn das Komma startet hinter ihr." }, { e: -21, text: "21 Stellen sind es bis zum Ende der letzten Dreiergruppe. Danach geht es noch weiter." }],
  vorn: "Welche Ziffer ist nicht null? Sie steht vorn.", sonst: "Zähl die Stellen in Dreiergruppen: 3, 6, 9 … Vergiss am Ende die 0 und die 3 nicht.", hilfen: ["Vorn steht 3.", "Das Komma springt über 7 Dreiergruppen. 7 · 3 = 21 Stellen.", "Dann kommen noch die 0 und die 3 dazu: 21 + 2 = 23 Stellen. Die Zahl ist kleiner als 1, also 3 · 10^{−23}."] });

{ const svg = $("szene-ende").appendChild(el("svg", { viewBox: "20 96 560 330", role: "img", "aria-label": "An der Tafel steht 3 mal 10 hoch minus 23 Gramm. Professor Daumen steht davor und dreht uns den Rücken zu. Auf seiner Jacke steht dieselbe Zahl in Spiegelschrift." })), add = e => (svg.append(e), e);
  add(el("rect", { width: 720, height: 480, fill: WAND })); add(el("rect", { y: BODEN - 14, width: 720, height: 80, fill: "#c9a27a" })); add(el("rect", { x: 34, y: 112, width: 330, height: 196, rx: 4, fill: TAFEL, stroke: "#b88a57", "stroke-width": 9 })); add(kreide([54, 156], "1 Wasserteilchen:", 31, "start"));
  const z = g => { const k = kreide([0, 0], "", g), s = (t, a = {}) => k.append(el("tspan", a, t)); s("3 · 10"); s("−23", { dy: -g * .38, style: `font-size:${g * .66}px` }); s(" g", { dy: g * .38, style: `font-size:${g}px` }); return k; };
  const a = add(z(56)); a.setAttribute("transform", "translate(198 236)");
  const p = figur(svg); p.setAttribute("transform", "translate(480 478) scale(2.4)"); profHaltung(p, "ruecken"); const k = p.querySelector(".koerper"), auf = document.createElementNS(NS, "g"); // von hinten
  k.append(auf);
  const r = z(9.8); r.setAttribute("transform", "translate(.6 -68) scale(-.62 .62)"); auf.append(r);
  $("blase-ende").textContent = "Professor Daumen: „Jetzt habe ich sie immer dabei.“"; $("blase-ende").hidden = false; }
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-klein", { seite: "links" });
nachAntwort("a-fotos2", { satz: "„Platz für 2000 Fotos. Auf 1999 ist mein Daumen drauf.“" });
nachAntwort("zeilen-text", { gesicht: "verlegen" });
starten();
