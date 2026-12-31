"use strict";
/* Lektion Promille und Preise kalkulieren. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Hauptbild ist die Treppe: Zeile für Zeile vom Einkaufspreis zum Endpreis, Balken im Maßstab.
   Farben: Orange = Einkauf, Blau = Geschäftskosten, Grün = Gewinn, Grau = Steuer und Abzug, Sand = Summen, Lila = gesucht. */
const KL = "var(--klein)", GR = "var(--gross)", GUT = "var(--gut)", ZZ = "var(--z)", TX = "var(--text)", LEISE = "var(--leise)", ST = "var(--schatten)", RAND = "#3b2c21", ROT = "#c22a22";
const FA = [KL, GR, GUT, ST], SUM = "#c4ab7c"; // SUM: Summen und Preise ohne eigene Farbe
const reihe = n => Array.from({ length: n }, (_, i) => i), kleinst = (v, a, b) => Math.min(Math.max(v, a), b);
const tsd = s => s.replace(/^(\d{2,3})(\d{3})(?=,|$)/, "$1\u00a0$2");
const geld = n => tsd(Number.isInteger(rund(n, 6)) ? zahl(n) : rund(n).toFixed(2).replace(".", ",")) + " €", Z = n => tsd(zahl(n, 4));
const neuBild = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: Math.max(b, 0), height: h, ...attr });
const text = (add, x, y, t, px = 34, kl = "", anker = "middle") => { const e = add(schrift([x, y], t, kl, anker)); e.style.fontSize = px + "px"; return e; };
const sicht = (e, u) => (e.setAttribute("opacity", kleinst(u, 0, 1)), e);
const still = svg => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild), name = (svg, t) => svg.setAttribute("aria-label", t), frag = t => String(t ?? "").includes("?") ? "t-z" : "";
const vorlesen = t => String(t || "noch leer").replace("?", "gesucht");

/* kurs.js liest Zahlen ohne ‰ und ohne Lücke bei den Tausendern. Beides wegnehmen, bevor geprüft wird. */
document.addEventListener("submit", e => { const i = e.target.querySelector?.("input[type=text]"); if (i && !i.readOnly) { if (!/(^|\D)0\.\d/.test(i.value)) i.value = i.value.replace(/(\d)[\s\u00a0.](?=\d{3}(\D|$))/g, "$1"); } }, true);
/* „40 €“, „3 ‰“ und Rechnungen brechen nicht mitten in der Zeile um */
const festMachen = t => t.replace(/(\d) (?=\d{3}(\D|$))/g, "$1\u00a0").replace(/(^|[ \u00a0(„])([+−·:=]) (?=[\d?(])/g, "$1$2\u00a0").replace(/([\d?…]) (?=€|%|‰|kg|g\b|m\b)/g, "$1\u00a0");
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data) e.data = t; } return; }
  if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));

/* ---------- Fragen nacheinander, wie in ungleichungen.js ----------
   Arten: wert (Zahl), antworten (Auswahl), bau (eigener Baustein, ruft schritt.fertig(aus, stufe)).
   zeig(i): Bild vor Schritt i, zeig(n): nach dem letzten. ende: Wer gleich das Endergebnis eintippt, ist fertig. */
function folge(ziel, schritte, { zeig = () => {}, ende = null, offen = false, nummer = true, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false, daneben = 0, geholfen = 0;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + (n > 1 && nummer ? `<span class="nr">Schritt ${i + 1} von ${n}</span>` : "") + s.frage;
    const ok = () => s.antworten ? s.antworten.find(a => a[1])[2] : s.ok;
    const fertig = (aus, stufe = 0, frueh = false) => {
      geholfen += stufe; if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt || frueh) { if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten, daneben, geholfen); }
      los(i + 1, ok()); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, fertig });
    if (s.bau) return s.bau(ziel, { ...s, frage, fertig });
    const fertigWert = !letzt && ende !== null && ende !== s.wert ? ende : null;
    aufgabe(ziel, { einheit: "", tol: .0004, ...s, auch: fertigWert ?? s.auch ?? s.wert, fehler: (s.fehler || []).filter(([w]) => !nahe(w, s.wert, 1e-6) && !nahe(w, s.auch ?? s.wert, 1e-6) && (fertigWert === null || !nahe(w, fertigWert, 1e-6))).map(([wert, text]) => ({ wert, text })), frage, offen: true, dann: (v, h) => { daneben += v;
      const aus = ziel.querySelector(".antwort"), frueh = fertigWert !== null && nahe(lies(ziel.querySelector("input").value), fertigWert, .006); if (frueh) aus.innerHTML = `<p><strong>Richtig, das ist schon das Endergebnis.</strong> ${schritte[n - 1].ok}</p>`; fertig(aus, h, frueh); } });
  };
  los(0);
}
function huelle(ziel, frage, innen) { ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p>${innen}<div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort"); return { box, aus, sag: (gut, t) => { aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Richtig.</strong> " : ""}${t}</p>`; inSicht(aus); } }; }
function wahl(ziel, { frage, antworten, fertig }) {
  const { box, aus, sag } = huelle(ziel, frage, '<div class="auswahl"></div>');
  antworten.forEach(([t, stimmt, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; sag(stimmt, rueck); if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; fertig(aus); } }; });
}
/* Knopf „Hilf mir“, der Schritt für Schritt bis zur Lösung führt */
function hilfeKnopf(h, aus, hilfen) { let stufe = 0; h.onclick = () => { stufe = Math.min(stufe + 1, hilfen.length); aus.className = "antwort hinweis"; aus.innerHTML = hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join(""); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; inSicht(aus); }; return () => stufe; }
const HILFE = `<button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button>`, PRUEFEN = `<button type="button" class="haupt">${symbol("check")}Prüfen</button>`;

/* ---------- Die Treppe ----------
   zeilen: [{ n: Name, v: Wert, t: Text }], t mit „?“ = gesucht, t leer = noch offen. schritte: [{ n, t, f }] stehen zwischen den Zeilen (f = Farbe).
   hoch: Pfeile zeigen nach oben. ab: Preis fällt, das Weggenommene bleibt gestrichelt. neu: Reihenfolge, in der etwas neu dazukommt („z1“ = Zeile 1, „s0“ = Schritt 0). */
function treppe(svg, { zeilen, schritte = [], hoch = false, ab = false, neu = [], von = 0, unten = "" }, t = 9e4) {
  const SH = schritte.length ? 48 : 12, H = 76, add = neuBild(svg, 8 + zeilen.length * H + (zeilen.length - 1) * SH + (unten ? 50 : 4)), max = Math.max(...zeilen.map(z => z.v)), B = 680, da = k => { const i = neu.indexOf(k); return i < 0 ? 1 : weich(t, 300 + i * 800, 650); };
  zeilen.forEach((z, i) => {
    const y = 8 + i * (H + SH), w = z.v / max * B, offen = !z.t || frag(z.t), u = da("z" + i), vor = i ? zeilen[i - 1].v / max * B : 0, einfach = ab || z.farbe !== undefined, bis = einfach || hoch || !i ? w * u : vor + (w - vor) * u;
    text(add, 20, y + 19, z.n, 34, "", "start"); sicht(text(add, 700, y + 19, z.t || "", 36, frag(z.t), "end"), u);
    if (ab && i) add(kasten(20 + w, y + 38, vor - w, 28, { fill: ST, "fill-opacity": .8, stroke: TX, "stroke-width": 2.5 }));
    if (offen) return add(kasten(20, y + 38, w, 28, { fill: z.t ? ZZ : LEISE, "fill-opacity": .08, stroke: z.t ? ZZ : LEISE, "stroke-width": 3, "stroke-dasharray": "9 7" }));
    let x = 0; (einfach ? [z] : zeilen.slice(0, i + 1)).forEach((q, k) => { const e = Math.min(q.v / max * B, bis); if (e > x) add(kasten(20 + x, y + 38, e - x, 28, { fill: z.farbe ?? (einfach || (von && !k) ? SUM : FA[k && k + von]), "fill-opacity": .8 })); x = Math.max(x, e); });
    add(kasten(20, y + 38, bis, 28, { fill: "none", stroke: TX, "stroke-width": 2.5 }));
  });
  schritte.forEach((s, i) => {
    const y = 8 + i * (H + SH) + H + SH / 2 - 2, u = da("s" + i);
    add(el("path", { d: hoch ? `M34 ${y + 17}V${y - 15}m-9 10l9-10l9 10` : `M34 ${y - 17}V${y + 15}m-9-10l9 10l9-10`, fill: "none", stroke: TX, "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    add(kasten(56, y - 11, 22, 22, { fill: s.f ?? FA[i + 1], "fill-opacity": .8, stroke: TX, "stroke-width": 2 })); text(add, 90, y + 1, s.n, 32, frag(s.n), "start"); sicht(text(add, 700, y + 1, s.t || "", 32, frag(s.t), "end"), u);
  });
  if (unten) text(add, 360, svg.viewBox.baseVal.height - 26, unten, 34, frag(unten));
  name(svg, "Balken untereinander. " + zeilen.map((z, i) => `${z.n}: ${vorlesen(z.t)}.` + (schritte[i] ? ` ${hoch ? "Dazwischen" : "Dann"} ${vorlesen(schritte[i].n)}${schritte[i].t ? ": " + vorlesen(schritte[i].t) : ""}.` : "")).join(" ") + " " + unten);
}
const NAMEN = ["Einkaufspreis", "Selbstkosten", "Nettoverkaufspreis", "Endpreis"], WAS = ["Geschäftskosten", "Gewinn", "Mehrwertsteuer"];
/* Preise einer Ware. texte: Texte für die Zeilen, plus: Texte rechts an den Schritten, n: so viele Zeilen */
const preise = (E, k, g, m) => { const S = E * (1 + k / 100), N = S * (1 + g / 100), M = N * m / 100; return { E, k, g, m, K: S - E, S, G: N - S, N, M, B: N + M }; };
function ware(P, { texte, plus = [], n = 4, von = 0, prozent = [P.k, P.g, P.m], hoch = false, ...mehr }) {
  const v = [P.E, P.S, P.N, P.B]; return { zeilen: v.slice(von, n).map((w, i) => ({ n: NAMEN[von + i], v: w, t: texte[i] })), schritte: v.slice(von, n - 1).map((_, i) => { const p = prozent[von + i]; return { n: `${hoch ? "" : "+ "}${p === null ? "" : `${typeof p === "number" ? Z(p) : p} % `}${WAS[von + i]}`, t: plus[i], f: FA[von + i + 1] }; }), hoch: !!hoch, von, ...mehr };
}
const zeichneTreppe = (svg, o) => { const k = o.neu?.length || 0; k ? spiel(svg, 400 + k * 800, t => treppe(svg, o, t)) : (still(svg), treppe(svg, o)); };

/* Ein Balken fürs Ganze, dazu die Liste seiner Teile. teile: [{ n, v, t, f }] */
function teiler(svg, { ganz, teile }, t = 9e4) {
  const add = neuBild(svg, 116 + teile.length * 50), G = teile.reduce((a, q) => a + q.v, 0); text(add, 20, 28, ganz[0], 36, "", "start"); text(add, 700, 28, ganz[1], 36, frag(ganz[1]), "end"); let x = 20;
  teile.forEach((q, i) => { const b = q.v / G * 680, y = 136 + i * 50, u = weich(t, 300 + i * 500, 400), e = [add(kasten(x, 54, b, 44, { fill: q.f, "fill-opacity": frag(q.t) ? .2 : .8, stroke: TX, "stroke-width": 2 })), add(kasten(24, y - 12, 24, 24, { fill: q.f, "fill-opacity": .8, stroke: TX, "stroke-width": 2 })), text(add, 62, y, q.n, 34, "", "start"), text(add, 700, y, q.t, 34, frag(q.t), "end")]; e.forEach(k => sicht(k, u)); x += b; });
  name(svg, `Ein Balken: ${ganz[0]} ${vorlesen(ganz[1])}. Er besteht aus: ${teile.map(q => `${q.n} ${vorlesen(q.t)}`).join(", ")}.`);
}

/* Tabelle für Promille: oben das Ganze als Balken, w = Teil in ‰ (null = nicht gezeigt). zeilen: [[links, rechts]], ops: Text am Pfeil zwischen den Zeilen */
function tabelle(svg, { w = null, zeilen, ops, ganz = "" }, t = 9e4) {
  const add = neuBild(svg, 122 + zeilen.length * 72), u = weich(t, 300, 900), y = i => 146 + i * 72; text(add, 360, 26, ganz, 34);
  add(kasten(20, 52, 680, 38, { fill: LEISE, "fill-opacity": .12, stroke: TX, "stroke-width": 2.5 })); if (w) add(kasten(20, 52, Math.max(680 * w / 1000, 3) * u, 38, { fill: ZZ }));
  zeilen.forEach(([a, b], i) => { if (i) add(linie([190, y(i) - 36], [700, y(i) - 36], { stroke: LEISE, "stroke-width": 1.5 })); text(add, 330, y(i), a, 38, frag(a), "end"); text(add, 690, y(i), b, 38, frag(b), "end"); });
  ops.forEach((o, i) => { add(el("path", { d: `M172 ${y(i) + 4}q-30 32 0 62m-12 -4l12 4l-1-13`, fill: "none", stroke: TX, "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round" })); text(add, 146, y(i) + 36, o, 32, frag(o), "end"); });
  name(svg, `${ganz}. Tabelle: ${zeilen.map(z => z.map(vorlesen).join(" sind ")).join("; ")}. ${ops.some(Boolean) ? `Rechenschritte: ${ops.filter(Boolean).join(", dann ")}.` : ""}`);
}

/* ---------- Ziehen im Bild ----------
   s: { svg, min, max, start, X: Wert → x, wert: Text, hintergrund(add, v), y, ziel, rueck(v), hilfen, ok, einheit } */
function schieber(ziel, s) {
  const svg = s.svg, { box, aus, sag } = huelle(ziel, s.frage, `<div class="stellen"><button type="button" class="viele" data-d="-10">− 10</button><button type="button" class="viele" data-d="-1">− 1</button><button type="button" class="viele" data-d="1">+ 1</button><button type="button" class="viele" data-d="10">+ 10</button></div><div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen);
  still(svg); let v = s.start, zug = null; const add = neuBild(svg, s.hoehe), G = add(el("g")), griff = add(el("g", { class: "griff", tabindex: 0, role: "slider", "aria-label": s.wert, "aria-valuemin": s.min, "aria-valuemax": s.max }));
  griff.append(el("circle", { r: 46, fill: "transparent" }), el("circle", { class: "rand", r: 25, fill: "var(--papier)", stroke: ZZ, "stroke-width": 4 }), el("path", { d: "M-6-9l-9 9l9 9M6-9l9 9l-9 9", fill: "none", stroke: ZZ, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  const mal = () => { G.replaceChildren(); s.hintergrund(e => (G.append(e), e), v); griff.setAttribute("transform", `translate(${s.X(v)} ${s.y})`); griff.setAttribute("aria-valuenow", v); griff.setAttribute("aria-valuetext", `${zahl(v)} ${s.einheit}`); name(svg, `${s.wert}: ${zahl(v)} ${s.einheit}. ${s.sag || ""}`); };
  const setz = n => { n = kleinst(Math.round(n), s.min, s.max); if (n === v || box.classList.contains("geloest")) return; v = n; if (aus.innerHTML) { aus.className = "antwort"; aus.innerHTML = ""; } mal(); };
  const wo = ev => { const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) * 720 / r.width; return s.min + (x - s.X(s.min)) / (s.X(s.max) - s.X(s.min)) * (s.max - s.min); };
  griff.onpointerdown = ev => { ev.preventDefault(); griff.focus({ preventScroll: true }); griff.setPointerCapture(ev.pointerId); zug = wo(ev) - v; };
  griff.onpointermove = ev => { if (zug !== null) setz(wo(ev) - zug); }; griff.onpointerup = griff.onpointercancel = () => { zug = null; };
  griff.onkeydown = ev => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1, PageUp: 10, PageDown: -10 }[ev.key]; if (d) { ev.preventDefault(); setz(v + d); } };
  box.querySelectorAll("[data-d]").forEach(b => { b.onclick = () => setz(v + +b.dataset.d); });
  box.querySelector(".haupt").onclick = () => { if (box.classList.contains("geloest")) return; if (v !== s.ziel) return sag(false, s.rueck(v)); box.classList.add("geloest"); box.querySelectorAll(".stellen,.fuss-knoepfe").forEach(e => { e.hidden = true; }); griff.style.pointerEvents = "none"; sag(true, s.ok); s.fertig(aus, stufe()); };
  mal();
}

/* Zeilen im Bild in die richtige Reihenfolge ziehen. Zeile 0 liegt fest. Karte antippen und mit den Knöpfen schieben geht auch. */
const KETTE = ["Einkaufspreis", "+ Geschäftskosten", "= Selbstkosten", "+ Gewinn", "= Nettoverkaufspreis", "+ Mehrwertsteuer", "= Endpreis"], KF = [KL, GR, "none", GUT, "none", ST, "none"], ZH = 62;
function kartenBild(add, i, u = 1) {
  const g = add(el("g")); g.append(kasten(20, -26, 680, 52, { rx: 9, class: "rand", fill: "var(--papier)", stroke: LEISE, "stroke-width": 3 }), kasten(20, -26, 16, 52, { rx: 6, fill: KF[i], "fill-opacity": .8 })); text(e => (g.append(e), e), 56, 1, KETTE[i], 36, "", "start"); return g;
}
function ordnen(ziel, s) {
  const svg = s.svg, { box, aus, sag } = huelle(ziel, s.frage, `<div class="stellen"><button type="button" data-d="-1">▲ nach oben</button><button type="button" data-d="1">▼ nach unten</button></div><div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen), n = KETTE.length, Y = i => 36 + i * ZH;
  still(svg); const add = neuBild(svg, 12 + n * ZH), folgeJ = [0, ...s.start]; let an = null, zug = null; const zu = () => box.classList.contains("geloest");
  const K = KETTE.map((_, i) => { const g = kartenBild(add, i); if (i) { g.setAttribute("class", "griff"); g.setAttribute("tabindex", 0); g.setAttribute("role", "button"); g.append(el("path", { d: "M664-7l9-9l9 9M664 7l9 9l9-9", fill: "none", stroke: LEISE, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" })); } else g.querySelector(".rand").setAttribute("stroke-dasharray", "9 7"); return g; });
  const mal = () => { folgeJ.forEach((k, i) => { K[k].setAttribute("transform", `translate(0 ${zug?.k === k ? zug.y : Y(i)})`); K[k].setAttribute("aria-label", `Zeile ${i + 1}: ${KETTE[k]}. Pfeiltasten verschieben.`); const r = K[k].querySelector(".rand"); r.setAttribute("stroke", an === k ? ZZ : LEISE); r.setAttribute("stroke-width", an === k ? 5 : 3); }); name(svg, "Zeilen von oben nach unten: " + folgeJ.map(k => KETTE[k]).join(", ")); };
  const setz = (k, nach) => { if (zu()) return; const von = folgeJ.indexOf(k); nach = kleinst(nach, 1, n - 1); if (von === nach) return; folgeJ.splice(von, 1); folgeJ.splice(nach, 0, k); if (aus.innerHTML) { aus.className = "antwort"; aus.innerHTML = ""; } };
  const wo = ev => { const r = svg.getBoundingClientRect(); return (ev.clientY - r.top) * 720 / r.width; };
  K.forEach((g, k) => { if (!k) return;
    g.onpointerdown = ev => { if (zu()) return; ev.preventDefault(); g.setPointerCapture(ev.pointerId); an = k; const y = Y(folgeJ.indexOf(k)); zug = { k, y, d: wo(ev) - y }; mal(); };
    g.onpointermove = ev => { if (!zug) return; zug.y = kleinst(wo(ev) - zug.d, Y(1) - 20, Y(n - 1) + 20); setz(k, Math.round((zug.y - 36) / ZH)); mal(); };
    g.onpointerup = g.onpointercancel = () => { if (zug) { zug = null; mal(); } };
    g.onkeydown = ev => { const d = { ArrowUp: -1, ArrowDown: 1 }[ev.key]; if (d) { ev.preventDefault(); an = k; setz(k, folgeJ.indexOf(k) + d); mal(); } };
    g.onfocus = () => { an = k; mal(); }; });
  box.querySelectorAll("[data-d]").forEach(b => { b.onclick = () => { if (zu()) return; if (an === null) return sag(false, "Tipp zuerst im Bild die Zeile an, die du verschieben willst."); setz(an, folgeJ.indexOf(an) + +b.dataset.d); mal(); }; });
  box.querySelector(".haupt").onclick = () => { if (zu()) return; const f = folgeJ.findIndex((k, i) => k !== i); if (f > 0) return sag(false, `Bis „${KETTE[f - 1]}“ stimmt alles. ${s.rueck[f]}`); box.classList.add("geloest"); an = null; mal(); box.querySelectorAll(".stellen,.fuss-knoepfe").forEach(e => { e.hidden = true; }); sag(true, s.ok); s.fertig(aus, stufe()); };
  mal();
}

/* ---------- Der Laden ----------
   Links die Kundin, daneben der Ständer mit dem Pulli, in der Mitte der Geldstapel mit dem Professor, rechts die Zettel. Boden bei y = 400.
   Der Stapel ist im Maßstab: teile = Beträge von unten nach oben, px = Höhe für 1 €. zug[i]: 0 = liegt da, 1 = weggezogen. fall[i]: 1 = alles darüber ist nachgerutscht. */
const BODEN = 400, SX = 372, SB = 116, FIG = { "stroke-linecap": "round", "stroke-linejoin": "round" };
const malen = (add, html, attr = {}) => { const g = add(el("g", attr)); g.innerHTML = html; return g; };
const PULLI = f => `<path d="M-24 0L-52 18L-66 74L-44 80L-34 44V104H34V44L44 80L66 74L52 18L24 0Q0 16 -24 0Z" fill="${f}" stroke="${RAND}" stroke-width="3"/><path d="M-34 60H34M-34 76H34" stroke="#f3e2b8" stroke-width="7"/><path d="M-24 0Q0 16 24 0" fill="none" stroke="#f3e2b8" stroke-width="6"/>`;
const KUNDIN = `<path d="M-14-52V-6M14-52V-6" stroke="#2f4870" stroke-width="17"/><path d="M-24-3H-6M4-3H22" stroke="#24221f" stroke-width="9"/><path d="M-26-50V-108Q-26-124 0-124Q26-124 26-108V-50Z" fill="#7a4fa3" stroke="${RAND}" stroke-width="3"/><path d="M22-110L44-78" stroke="#7a4fa3" stroke-width="13"/><circle cx="46" cy="-75" r="7" fill="#e2ad82" stroke="${RAND}" stroke-width="2"/><circle cx="0" cy="-146" r="21" fill="#e2ad82" stroke="${RAND}" stroke-width="3"/><path d="M-22-142Q-26-172 0-171Q26-172 22-144Q14-158 0-158Q-14-158-20-122Q-30-124-22-142Z" fill="#3b2415" stroke="${RAND}" stroke-width="2"/><circle cx="4" cy="-146" r="2.4"/><circle cx="16" cy="-146" r="2.4"/><path d="M5-135q6 4 11 0" fill="none" stroke="${RAND}" stroke-width="2.4"/>`;
const ZETTEL = [["Einkauf", `<path d="M6 16H54V52H6Z" fill="#d9ae72" stroke="${RAND}" stroke-width="3"/><path d="M6 16L14 6H46L54 16M30 16V30" fill="#e9c795" stroke="${RAND}" stroke-width="3"/>`], ["Miete, Strom", `<path d="M10 54V28L30 8L50 28V54Z" fill="#c8583f" stroke="${RAND}" stroke-width="3"/><path d="M24 54V36H36V54" fill="#f3e2b8" stroke="${RAND}" stroke-width="3"/>`], ["Steuer", `<path d="M4 22L30 6L56 22Z" fill="#d9c08a" stroke="${RAND}" stroke-width="3"/><path d="M13 24V46M30 24V46M47 24V46" stroke="#a88e55" stroke-width="7"/><path d="M4 52H56" stroke="${RAND}" stroke-width="7"/>`]], AERMEL = ["#b07a35", "#a8432e", "#5d6b7a"];
function laden(svg, { preis = "49,98 €", teile = [25, 15, 7.98, 2], px = 5, hoch = 1, zug = [0, 0, 0], fall = [0, 0, 0], zettel = [1, 1, 1], arm = null, prof = {}, pulli = 0, kunde = 0, muenzen = null, rest = "", betraege = teile.map(geld) } = {}) {
  svg.classList.add("hell"); svg.setAttribute("viewBox", "0 0 720 440"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  add(kasten(0, 0, 720, 440, { fill: "#f6ecd6" })); add(kasten(0, BODEN, 720, 40, { fill: "#c9a877" })); add(linie([0, BODEN], [720, BODEN], { stroke: "#8a6a3e", "stroke-width": 4 }));
  // Ständer mit Pulli und Preisschild
  malen(add, `<path d="M206 398V232M176 398H236M178 236H234" stroke="#7a4b2a" stroke-width="8" fill="none"/>`, FIG); if (pulli < 1 && pulli <= 0) malen(add, `<g transform="translate(206 238)">${PULLI("#3f8f7d")}</g>`);
  const kx = 78 - 190 * kunde; malen(add, KUNDIN, { transform: `translate(${kx} ${BODEN})`, ...FIG }); if (pulli > 0) { const [x, y] = misch([206, 238], [kx + 52, 300], pulli); malen(add, `<g transform="translate(${x} ${y}) scale(${1 - .3 * pulli})">${PULLI("#3f8f7d")}</g>`); }
  add(kasten(146, 348, 122, 42, { rx: 6, fill: "#fff", stroke: ROT, "stroke-width": 4 })); text(add, 207, 370, preis, 30);
  // Geldstapel: von unten nach oben, was weggezogen ist, fehlt
  let y = BODEN; const hell = "#ecc861";
  teile.forEach((v, i) => { const h = v * px * hoch, z = zug[i] || 0, f = fall[i] || 0; if (h < .5) return;
    if (z < 1) { const x = SX - SB / 2 + z * 470; add(kasten(x, y - h, SB, h, { fill: hell, stroke: RAND, "stroke-width": 2.5 })); for (let l = 5; l < h - 2; l += 5) add(linie([x + 3, y - l], [x + SB - 3, y - l], { stroke: "#b8902e", "stroke-width": 1.4 })); }
    y -= h * (1 - f); });
  if (arm) { const [i, u] = arm, h = teile[i] * px, x = SX + SB / 2 + 470 * (zug[i] || 0), xa = 760 + (x - 760) * u, ya = BODEN - h / 2; if (xa < 740) malen(add, `<path d="M760 ${ya}H${xa + 34}" stroke="${RAND}" stroke-width="34"/><path d="M760 ${ya}H${xa + 34}" stroke="${AERMEL[i]}" stroke-width="28"/><path d="M${xa + 14} ${ya}H${xa + 36}" stroke="#fff" stroke-width="28"/><rect x="${xa - 16}" y="${ya - 15}" width="36" height="30" rx="12" fill="#f2c6a0" stroke="${RAND}" stroke-width="3"/>`); }
  ZETTEL.forEach(([n, bild], i) => { if (!zettel[i]) return; const o = 12 + i * 76, g = add(el("g", { opacity: zettel[i] })), a = e => (g.append(e), e); a(kasten(466, o, 246, 70, { rx: 7, fill: "#fff", stroke: AERMEL[i], "stroke-width": 4 })); malen(a, `<g transform="translate(472 ${o + 6})">${bild}</g>`, FIG); text(a, 538, o + 21, n, 26, "", "start"); text(a, 540, o + 51, betraege[i], 30, "", "start"); });
  if (prof) { const { wie = "steht", rechts = false, dy = 0, x = SX } = prof; malen(add, profBild(wie), { transform: `translate(${x} ${y + dy}) scale(${rechts ? -.86 : .86} .86)`, ...FIG }); }
  if (muenzen !== null) reihe(9).forEach(k => { const u = (muenzen * 1.6 - k * .07); if (u <= 0 || u >= 1) return; const [x, q] = misch([124, 322], [SX - 20 + k * 5, y + 4], u); add(el("circle", { cx: x, cy: q - 90 * Math.sin(Math.PI * u), r: 9, fill: hell, stroke: RAND, "stroke-width": 2.5 })); });
  if (rest) text(add, 590, 372, rest, 40, frag(rest) || "");
  return y;
}
const SITZT = g => ["sitzt", { gesicht: g }], LINKSAB = "Drei Zettel: Einkauf 25 Euro, Miete und Strom 15 Euro, Steuer 7,98 Euro.";
/* Einstiegsfilm „Der Prachthut“. Drehbuch: entwurf/drehbuecher/preise.md, Szene: entwurf/3d/szenen/preise. Lässt er sich nicht abspielen, zeigt szeneFilm das Schlussbild. */
const FILMTEXT = "Professor Daumen verkauft in seinem Laden einen Pulli für 49,98 Euro. Er denkt an einen riesigen Hut für 49 Euro und setzt ihn auf. Dann kommen drei Leute mit Rechnungen und nehmen Geld mit: 25 Euro für den Einkauf, 15 Euro für Miete und Strom, 7,98 Euro Steuer. Jedes Mal wird sein Hut kleiner, er schaut trotzdem stolz. Der letzte ist winzig und rutscht ihm in die Haare. Über dem Rest vom Geld steht: Fragezeichen Euro.";

/* ---------- 1 Der Pulli ---------- */
beimZeigen["pulli-1"] = einmal(filmBuehne($("pulli-1"), szeneFilm("preise-1", FILMTEXT)));
/* Schlussbild vom Film. Nach der Antwort liegt „2 €“ über dem Schild „? €“ */
const S1 = $("b-pulli-1"); S1.setAttribute("viewBox", "0 0 780 520"); S1.append(el("image", { href: "../assets/filme/preise-1-ende.jpg", width: 780, height: 520 }));
const rest1 = da => { S1.querySelector("g")?.remove(); if (da) { const g = el("g"); g.append(kasten(172, 247, 128, 72, { rx: 8, fill: "#fff", stroke: "#1d6b34", "stroke-width": 5 })); text(e => (g.append(e), e), 236, 283, "2 €", 50).style.fill = "#1d6b34"; S1.append(g); } name(S1, `Professor Daumen hinter der Theke, sein winziger Hut steckt in den Haaren. ${LINKSAB} Über dem Rest vom Geld steht: ${da ? "2 Euro" : "Fragezeichen Euro"}.`); };
folge($("a-pulli-1"), [{ frage: "Wie viel Euro bleiben dem Professor von den 49,98 €?", einheit: "€", wert: 2, ok: "49,98 € − 25 € − 15 € − 7,98 € = 2 €. Das ist sein Gewinn an diesem Pulli. Wie so ein Preis entsteht, rechnest du gleich selbst nach.", fehler: [[24.98, "Du hast nur den Einkauf abgezogen. Miete, Strom und Steuer gehen auch noch weg."], [9.98, "Die Steuer fehlt noch: 7,98 € gehen auch weg."], [17, "Miete und Strom fehlen noch: 15 € gehen auch weg."], [47.98, "So viel geht weg. Gefragt ist, was von den 49,98 € übrig bleibt."], [27, "Der Einkauf fehlt noch: 25 € gehen auch weg."]], sonst: "Zieh von 49,98 € alle drei Beträge ab, die auf den Zetteln stehen.", hilfen: ["Zähl zusammen, was weggeht: 25 € + 15 € + 7,98 € = 47,98 €.", "49,98 € − 47,98 € = 2 €."] }], { zeig: i => rest1(i > 0) });

/* ---------- 2 Umsatz und Gewinn ---------- */
const S2 = $("b-umsatz-1"), U2 = (g, e, n = 4) => ({ ganz: ["eingenommen", g], teile: [{ n: "Einkauf", v: 250, t: "250 €", f: KL }, { n: "Miete, Strom", v: 150, t: "150 €", f: GR }, { n: "Steuer", v: 79.8, t: "79,80 €", f: ST }, { n: "bleibt übrig", v: 20, t: e, f: GUT }].slice(0, n) });
const nurBalken = g => { still(S2); const add = neuBild(S2, 116); text(add, 20, 28, "eingenommen", 36, "", "start"); text(add, 700, 28, g, 36, frag(g), "end"); reihe(10).forEach(i => { add(kasten(20 + i * 68, 54, 68, 44, { fill: SUM, "fill-opacity": .7, stroke: TX, "stroke-width": 2 })); }); name(S2, "Ein Balken aus 10 gleichen Stücken, für jeden Pulli eins. Eingenommen: gesucht."); };
folge($("a-umsatz-1"), [
  { frage: "Wie viel Geld nimmt er für die 10 Pullis ein?", einheit: "€", wert: 499.8, ok: "10 · 49,98 € = 499,80 €. Alles Geld, das ein Laden einnimmt, heißt <strong>Umsatz</strong>.", fehler: [[20, "Das ist, was am Ende übrig bleibt. Gefragt ist, wie viel die Kundinnen und Kunden zusammen bezahlen."], [4998, "Das Komma rückt nur eine Stelle: 10 · 49,98 €."], [500, "Das ist gerundet. Rechne genau: 10 · 49,98 €."]], sonst: "Jeder Pulli bringt 49,98 € ein. Es sind 10.", hilfen: ["Rechne 10 · 49,98 €.", "Bei mal 10 rückt das Komma eine Stelle nach rechts: 499,80 €."] },
  { frage: "Von den 499,80 € gehen Einkauf, Miete, Strom und Steuer weg. Wie viel bleibt übrig?", einheit: "€", wert: 20, ok: "499,80 € − 250 € − 150 € − 79,80 € = 20 €. Was übrig bleibt, heißt <strong>Gewinn</strong>. 499,80 € Umsatz, aber nur 20 € Gewinn: Die beiden darfst du nicht verwechseln.", fehler: [[2, "2 € bleiben bei einem Pulli. Es sind 10 Pullis."], [479.8, "So viel geht weg. Gefragt ist, was übrig bleibt."], [499.8, "Das ist das Geld, das hereinkommt. Davon geht noch viel weg."], [99.8, "Die Steuer fehlt noch: 79,80 €."]], sonst: "Zieh von 499,80 € alle drei Beträge ab.", hilfen: ["Es gehen weg: 250 € + 150 € + 79,80 € = 479,80 €.", "499,80 € − 479,80 € = 20 €."] }],
  { zeig: i => i === 0 ? nurBalken("? €") : i === 1 ? (still(S2), teiler(S2, U2("499,80 €", "? €"))) : spiel(S2, 2300, t => teiler(S2, U2("499,80 €", "20 €"), t)) });

/* ---------- 3 Selbstkosten ---------- */
const RU = preise(40, 50, 20, 19), bild = (id, P, liste) => i => zeichneTreppe($(id), ware(P, liste[i]));
folge($("a-kosten-1"), [
  { frage: "Wie viel Euro Geschäftskosten rechnet Samira für den Rucksack?", einheit: "€", wert: 20, ok: "50 % von 40 € sind 20 €.", fehler: [[50, "50 % sind nicht 50 €. Wie viel ist die Hälfte von 40 €?"], [2000, "Hier fehlt geteilt durch 100."], [.4, "Das ist 1 % von 40 €. Es sind 50 %."]], sonst: "Wie viel sind 50 % von 40 €?", hilfen: ["50 % ist die Hälfte.", "Die Hälfte von 40 € sind 20 €."] },
  { frage: "Einkaufspreis + Geschäftskosten = <strong>Selbstkosten</strong>. So viel kostet der Rucksack den Laden wirklich. Wie hoch sind die Selbstkosten?", einheit: "€", wert: 60, ok: "40 € + 20 € = 60 €. Für weniger als 60 € darf Samira ihn nicht hergeben, sonst zahlt sie drauf. Die Steuer kommt erst später dazu.", fehler: [[20, "20 € sind nur die Geschäftskosten. Zähl den Einkaufspreis dazu."], [90, "Du hast 40 + 50 gerechnet. 50 % sind hier aber 20 €."]], sonst: "Zähl die 40 € und die 20 € zusammen.", hilfen: ["Einkaufspreis: 40 €. Geschäftskosten: 20 €.", "40 € + 20 € = 60 €."] }],
  { zeig: bild("b-kosten-1", RU, [{ n: 2, texte: ["40 €", ""], plus: ["? €"] }, { n: 2, texte: ["40 €", "? €"], plus: ["20 €"] }, { n: 2, texte: ["40 €", "60 €"], plus: ["20 €"], neu: ["z1"] }]) });

/* ---------- 4 Gewinn ---------- */
folge($("a-gewinn-1"), [
  { frage: "Samira will an allen Kosten verdienen, auch an Miete und Strom. Wovon nimmt sie die 20 %?", antworten: [["vom Einkaufspreis, 40 €", false, "Der Rucksack hat sie aber mehr gekostet als 40 €. Miete, Strom und Lohn musste sie auch bezahlen."], ["von den Geschäftskosten, 20 €", false, "Das ist nur ein Teil von dem, was der Rucksack sie gekostet hat."], ["von den Selbstkosten, 60 €", true, "Der Rucksack hat sie 60 € gekostet. Diese 60 € sind jetzt die 100 %, also der neue Grundwert."]] },
  { frage: "Wie viel Euro sind 20 % von 60 €?", einheit: "€", wert: 12, ok: "1 % von 60 € sind 0,60 €. 20 % sind 12 €.", fehler: [[8, "Das sind 20 % von 40 €. Der Grundwert ist jetzt 60 €."], [20, "20 % sind nicht 20 €."], [3, "Du hast 60 durch 20 geteilt. Teile durch 100 und nimm mal 20."], [48, "Das sind 80 % von 60 €."]], sonst: "Teile 60 € durch 100. Nimm dann mal 20.", hilfen: ["1 % von 60 € sind 60 € : 100 = 0,60 €.", "20 % sind 20 · 0,60 € = 12 €."] },
  { frage: "Selbstkosten + Gewinn = <strong>Nettoverkaufspreis</strong>. Das ist der Preis ohne Mehrwertsteuer. Wie hoch ist der Nettoverkaufspreis?", einheit: "€", wert: 72, ok: "60 € + 12 € = 72 €. So viel soll nach dem Verkauf bei Samira ankommen.", fehler: [[12, "12 € ist nur der Gewinn. Zähl die Selbstkosten dazu."], [52, "Du hast den Gewinn zum Einkaufspreis gezählt. Nimm die Selbstkosten, 60 €."]], sonst: "Zähl die 60 € und die 12 € zusammen.", hilfen: ["Selbstkosten: 60 €. Gewinn: 12 €.", "60 € + 12 € = 72 €."] }],
  { zeig: i => zeichneTreppe($("b-gewinn-1"), ware(RU, { n: 3, texte: ["40 €", "60 €", ["", "", "? €", "72 €"][i]], plus: ["20 €", ["", "? €", "12 €", "12 €"][i]], neu: i === 3 ? ["z2"] : [] })) });

/* ---------- 5 Mehrwertsteuer ---------- */
folge($("a-steuer-1"), [
  { frage: "Wie viel Euro Mehrwertsteuer kommen auf die 72 € drauf? Rechne mit 19 %.", einheit: "€", wert: 13.68, auch: 13.68, ok: "1 % von 72 € sind 0,72 €. 19 % sind 19 · 0,72 € = 13,68 €.", fehler: [[19, "19 % sind nicht 19 €. Rechne 19 % von 72 €."], [11.4, "Das sind 19 % von 60 €. Die Steuer kommt aber auf die 72 € drauf."], [7.6, "Das sind 19 % von 40 €. Die Steuer kommt aber auf die 72 € drauf."], [5.04, "Das sind 7 %. Für einen Rucksack gelten 19 %."], [13.7, "Rechne auf den Cent genau: 72 · 0,19."], [1368, "Hier fehlt geteilt durch 100."]], sonst: "Wie viel sind 19 % von 72 €? Rechne 72 · 0,19.", hilfen: ["1 % von 72 € sind 0,72 €.", "19 % sind 19 · 0,72 € = 13,68 €."] },
  { frage: "Nettoverkaufspreis + Mehrwertsteuer = <strong>Endpreis</strong>. Das ist der Preis auf dem Preisschild. Wie hoch ist der Endpreis?", einheit: "€", wert: 85.68, ok: "72 € + 13,68 € = 85,68 €. So viel bezahlt man im Laden. Der Endpreis heißt auch Bruttoverkaufspreis.", fehler: [[58.32, "Du hast die Steuer abgezogen. Sie kommt aber dazu."], [13.68, "Das ist nur die Steuer. Zähl die 72 € dazu."]], sonst: "Zähl die 72 € und die 13,68 € zusammen.", hilfen: ["Nettoverkaufspreis: 72 €. Mehrwertsteuer: 13,68 €.", "72 € + 13,68 € = 85,68 €."] }],
  { zeig: i => zeichneTreppe($("b-steuer-1"), ware(RU, { texte: ["40 €", "60 €", "72 €", ["", "? €", "85,68 €"][i]], plus: ["20 €", "12 €", ["? €", "13,68 €", "13,68 €"][i]], neu: i === 2 ? ["z3"] : [] })) });

/* ---------- 6 Kette ordnen ---------- */
const S6 = $("b-kette-1"), KW = ["40 €", "20 €", "60 €", "12 €", "72 €", "13,68 €", "85,68 €"];
folge($("a-kette-1"), [{ frage: "Zieh die Zeilen in die richtige Reihenfolge, von oben nach unten. Oder tipp eine Zeile an und schieb sie mit den Knöpfen.", bau: (z, s) => ordnen(z, { ...s, svg: S6, start: [5, 4, 1, 6, 2, 3] }), rueck: ["", "Womit rechnet der Laden zuerst weiter: mit Kosten, Gewinn oder Steuer?", "Wie heißen Einkaufspreis und Geschäftskosten zusammen?", "Was will der Laden dann noch dazurechnen, damit etwas übrig bleibt?", "Wie heißt der Preis, wenn die Steuer noch fehlt?", "Was kommt ganz am Schluss dazu?", ""],
  hilfen: ["Zu jeder Zeile mit + gehört danach eine Zeile mit =.", "Erst die Geschäftskosten: Das ergibt die Selbstkosten. Dann der Gewinn: Das ergibt den Nettoverkaufspreis.", "Zuletzt die Mehrwertsteuer: Das ergibt den Endpreis."], ok: "So rechnet ein Laden, von oben nach unten. Die Zahlen gehören zu Samiras Rucksack." }],
  { zeig: i => i && spiel(S6, 7 * 350 + 500, t => { const add = neuBild(S6, 12 + 7 * ZH); KETTE.forEach((k, j) => { const g = kartenBild(add, j); g.setAttribute("transform", `translate(0 ${36 + j * ZH})`); sicht(text(e => (g.append(e), e), 684, 1, KW[j], 36, "", "end"), (t - 300 - j * 350) / 250); }); name(S6, KETTE.map((k, j) => `${k}: ${KW[j]}`).join(", ")); }) });

/* ---------- 7 Nicht addieren ---------- */
const S7 = $("b-kette-2"), zwei = (a, b, m = "", neu = []) => zeichneTreppe(S7, { zeilen: [{ n: "Zeile für Zeile", v: 85.68, t: a, farbe: SUM }, { n: "alles auf einmal", v: 75.6, t: b, farbe: ROT }], neu, unten: m });
folge($("a-kette-2"), [
  { frage: "Samira will den Endpreis in einer Rechnung ausrechnen. Welche passt?", antworten: [["40 € · 1,89", false, "Hier sind 50 %, 20 % und 19 % zusammengezählt. Dann werden alle drei vom Einkaufspreis genommen. Der Gewinn gilt aber für 60 €, die Steuer für 72 €."], ["40 € · 0,5 · 0,2 · 0,19", false, "Mal 0,5 gibt nur die Kosten, 20 €. Der Einkaufspreis soll aber erhalten bleiben: 100 % + 50 % = 150 %."], ["40 € · 1,5 · 1,2 · 1,19", true, "Mal 1,5 gibt 60 €. Mal 1,2 gibt 72 €. Mal 1,19 gibt 85,68 €. Jedes Mal wird mit dem neuen Preis weitergerechnet."]] },
  { frage: "Jemand zählt trotzdem zusammen: 50 % + 20 % + 19 % = 89 %. Er rechnet 40 € · 1,89. Welchen Preis bekommt er?", einheit: "€", wert: 75.6, ok: "40 € · 1,89 = 75,60 €. Das ist zu wenig.", fehler: [[35.6, "Das sind 89 % von 40 €. Mal 1,89 heißt: Die 40 € sind schon dabei."], [85.68, "Das ist der richtige Endpreis. Gefragt ist, was mit 1,89 herauskommt."]], sonst: "Rechne 40 · 1,89.", hilfen: ["4 · 1,89 = 7,56.", "40 · 1,89 = 75,60."] },
  { frage: "Richtig sind 85,68 €. Wie viel Euro sind 75,60 € zu wenig?", einheit: "€", wert: 10.08, ok: "85,68 € − 75,60 € = 10,08 €. Samira wollte 12 € Gewinn. Ist die Steuer bezahlt, bleiben ihr so nur ungefähr 3,50 €. Darum: Zähl die Prozente nicht zusammen, sondern rechne Zeile für Zeile.", fehler: [[161.28, "Du hast zusammengezählt. Gefragt ist der Unterschied."]], sonst: "Zieh 75,60 € von 85,68 € ab.", hilfen: ["Rechne 85,68 € − 75,60 €.", "85,68 − 75,60 = 10,08."] }],
  { zeig: i => i === 0 ? zeichneTreppe(S7, ware(RU, { texte: ["40 €", "", "", "? €"] })) : i === 1 ? zwei("85,68 €", "? €") : i === 2 ? zwei("85,68 €", "75,60 €", "Unterschied: ? €") : zwei("85,68 €", "75,60 €", "Unterschied: 10,08 €", ["z1"]) });

/* ---------- 8 Heft ---------- */
zeichneTreppe($("b-heft-1"), ware(preise(50, 30, 20, 19), { texte: ["50 €", "", "", "? €"] }));
$("heft-a").innerHTML = heftSchritte([
  ["Schreib den Einkaufspreis hin.", "Einkaufspreis: 50 €"],
  ["30 % Geschäftskosten vom Einkaufspreis: 50 € · 0,3 = 15 €. Zähl sie dazu.", "Selbstkosten:<br>50 € + 15 € = 65 €"],
  ["20 % Gewinn von den Selbstkosten: 65 € · 0,2 = 13 €. Zähl ihn dazu.", "Nettoverkaufspreis:<br>65 € + 13 € = 78 €"],
  ["19 % Mehrwertsteuer vom Nettoverkaufspreis: 78 € · 0,19 = 14,82 €. Zähl sie dazu.", "Endpreis:<br>78 € + 14,82 € = 92,82 €"],
  ["Mach die Probe in einer Rechnung.", "50 € · 1,3 · 1,2 · 1,19 = 92,82 €"],
  ["Schreib eine Antwort.", "Die Lampe kostet 92,82 €."]]);

/* ---------- 9 Äpfel ---------- */
const AP = preise(20, 40, 25, 7);
folge($("a-apfel-1"), [
  { frage: "Wie hoch sind die Selbstkosten?", einheit: "€", wert: 28, ok: "40 % von 20 € sind 8 €. 20 € + 8 € = 28 €.", fehler: [[8, "Das sind nur die Geschäftskosten. Zähl den Einkaufspreis dazu."], [60, "40 % sind nicht 40 €."], [12, "Du hast abgezogen. Die Kosten kommen dazu."]], sonst: "Rechne 40 % von 20 € aus und zähl sie zu den 20 € dazu.", hilfen: ["40 % von 20 €: 20 € · 0,4 = 8 €.", "20 € + 8 € = 28 €."] },
  { frage: "Die Selbstkosten sind 28 €. Wie hoch ist der Nettoverkaufspreis?", einheit: "€", wert: 35, ok: "25 % von 28 € sind 7 €. 28 € + 7 € = 35 €.", fehler: [[33, "Du hast 25 % vom Einkaufspreis genommen. Der Gewinn gilt für die Selbstkosten, also für 28 €."], [7, "7 € ist nur der Gewinn. Zähl die Selbstkosten dazu."], [53, "25 % sind nicht 25 €."]], sonst: "Rechne 25 % von 28 € aus und zähl sie dazu.", hilfen: ["25 % ist ein Viertel: 28 € : 4 = 7 €.", "28 € + 7 € = 35 €."] },
  { frage: "Der Nettoverkaufspreis ist 35 €. Was kostet die Kiste im Laden?", einheit: "€", wert: 37.45, ok: "7 % von 35 € sind 2,45 €. 35 € + 2,45 € = 37,45 €.", fehler: [[41.65, "Du hast 19 % genommen. Für Äpfel gelten 7 %."], [2.45, "Das ist nur die Steuer. Zähl die 35 € dazu."], [42, "7 % sind nicht 7 €."], [34.4, "Du hast alle Prozente zusammengezählt: 72 % von 20 €. Rechne Zeile für Zeile."]], sonst: "Rechne 7 % von 35 € aus und zähl sie dazu.", hilfen: ["7 % von 35 €: 35 € · 0,07 = 2,45 €.", "35 € + 2,45 € = 37,45 €."] }],
  { ende: 37.45, zeig: i => zeichneTreppe($("b-apfel-1"), ware(AP, { texte: ["20 €", ["? €", "28 €"][+(i > 0)], ["", "? €", "35 €", "35 €"][i], ["", "", "? €", "37,45 €"][i]], neu: i ? ["z" + i] : [] })) });

/* ---------- 9b Brutto, netto, Tara beim Gewicht ---------- */
function waage(da) {
  const svg = $("b-tara-1"), add = neuBild(svg, 268), B = 680, T = B * .2; name(svg, `Balken für brutto 15 kg. Darunter derselbe Balken in zwei Teilen: Tara ${da ? "3 kg" : "20 %"} und netto ${da ? "12 kg" : "gesucht"}.`);
  text(add, 20, 26, "brutto", 34, "", "start"); text(add, 700, 26, "15 kg", 36, "", "end"); add(kasten(20, 48, B, 46, { fill: SUM, stroke: TX, "stroke-width": 2.5 }));
  add(kasten(20, 116, T, 46, { fill: ST, stroke: TX, "stroke-width": 2.5 })); add(kasten(20 + T, 116, B - T, 46, da ? { fill: GUT, stroke: TX, "stroke-width": 2.5 } : { fill: ZZ, "fill-opacity": .08, stroke: ZZ, "stroke-width": 3, "stroke-dasharray": "9 7" }));
  text(add, 20 + T / 2, 190, "Tara", 34); text(add, 20 + T / 2, 236, da ? "3 kg" : "20 %", 36); text(add, 20 + (B + T) / 2, 190, "netto", 34); text(add, 20 + (B + T) / 2, 236, da ? "12 kg" : "? kg", 36, da ? "" : "t-z");
}
folge($("a-tara-1"), [{ frage: "Wie groß ist das Nettogewicht?", einheit: "kg", wert: 12, ok: "20 % von 15 kg sind 3 kg. So viel wiegt die leere Kiste. 15 kg − 3 kg = 12 kg.", fehler: [[3, "3 kg ist die Tara, also die leere Kiste. Zieh sie vom Bruttogewicht ab."], [18, "Du hast die Tara dazugezählt. In den 15 kg ist die Kiste aber schon dabei. Zieh sie ab."], [15, "15 kg wiegt alles zusammen. Zieh die Kiste ab."], [12.5, "Du hast durch 1,2 geteilt. Die 20 % gelten aber für die ganzen 15 kg. Rechne 20 % von 15 kg aus und zieh sie ab."], [14.8, "20 % sind nicht 0,2 kg. Rechne 20 % von 15 kg aus."]], sonst: "Rechne 20 % von 15 kg aus. So viel wiegt die Kiste. Zieh sie von den 15 kg ab.", hilfen: ["20 % von 15 kg: 15 kg · 0,2 = 3 kg. So schwer ist die leere Kiste.", "15 kg − 3 kg = 12 kg."] }],
  { zeig: i => waage(i === 1) });

/* ---------- 10 Rabatt und Skonto ---------- */
const RB = (r, z, b, neu = []) => ({ ab: true, zeilen: [{ n: "Listenpreis", v: 400, t: "400 €" }, { n: "mit Rabatt", v: 360, t: r }, { n: "mit Skonto", v: 352.8, t: b }], schritte: [{ n: "− 10 % Rabatt", t: z ? "40 €" : "", f: ST }, { n: "− 2 % Skonto", t: z || "", f: ST }], neu });
folge($("a-rabatt-1"), [
  { frage: "Wie viel kostet das Regal nach dem Rabatt?", einheit: "€", wert: 360, ok: "10 % von 400 € sind 40 €. 400 € − 40 € = 360 €.", fehler: [[40, "So viel fällt weg. Gefragt ist, was noch übrig bleibt."], [390, "10 % sind nicht 10 €."], [440, "Der Preis wird kleiner, nicht größer."]], sonst: "Rechne 10 % von 400 € aus und zieh sie ab.", hilfen: ["10 % von 400 € sind 40 €.", "400 € − 40 € = 360 €."] },
  { frage: "Nach dem Rabatt sind es 360 €. Davon darf das Café noch 2 % Skonto abziehen. Wie viel Euro sind das?", einheit: "€", wert: 7.2, ok: "2 % von 360 € sind 7,20 €.", fehler: [[8, "Das sind 2 % von 400 €. Die 400 € muss das Café aber gar nicht mehr bezahlen."], [2, "2 % sind nicht 2 €."], [72, "Das sind 20 %. Es sind nur 2 %."], [.8, "Das sind 2 % vom Rabatt. Nimm 2 % von dem, was noch zu zahlen ist."]], sonst: "Wie viel sind 2 % von 360 €?", hilfen: ["1 % von 360 € sind 3,60 €.", "2 % sind 7,20 €."] },
  { frage: "Wie viel Euro bezahlt das Café am Ende?", einheit: "€", wert: 352.8, ok: "360 € − 7,20 € = 352,80 €. Auch hier gilt jeder Prozentsatz für den Betrag direkt davor.", fehler: [[352, "Du hast 10 % und 2 % zusammengezählt. Die 2 % gelten aber nur für 360 €."], [367.2, "Skonto wird abgezogen, nicht dazugezählt."]], sonst: "Zieh die 7,20 € von den 360 € ab.", hilfen: ["Zu zahlen waren 360 €, Skonto sind 7,20 €.", "360 € − 7,20 € = 352,80 €."] }],
  { ende: 352.8, zeig: i => zeichneTreppe($("b-rabatt-1"), [RB("? €", 0, ""), RB("360 €", "? €", "", ["z1"]), RB("360 €", "7,20 €", "? €"), RB("360 €", "7,20 €", "352,80 €", ["z2"])][i]) });

/* ---------- 11 Steuer aus dem Endpreis ---------- */
const HE = (n, m, p = "", neu = []) => ({ zeilen: [{ n: "Preis ohne Steuer", v: 70, t: n }, { n: "Endpreis", v: 83.3, t: "83,30 €" }], schritte: [{ n: "+ 19 % Mehrwertsteuer", t: m, f: ST }], von: 2, neu, unten: p });
folge($("a-rueck-1"), [
  { frage: "Der Preis ohne Steuer ist 100 %. Dazu kommen 19 % Steuer. Wie viel Prozent sind dann die 83,30 €?", einheit: "%", wert: 119, ok: "100 % + 19 % = 119 %. Die 83,30 € sind also 119 %, nicht 100 %.", fehler: [[100, "100 % ist der Preis ohne Steuer. Beim Endpreis ist die Steuer schon dabei."], [81, "Du hast abgezogen. Die Steuer kommt dazu."], [19, "19 % ist nur die Steuer."]], sonst: "Zähl die 19 % zu den 100 % dazu.", hilfen: ["Ohne Steuer: 100 %. Steuer: 19 %.", "100 % + 19 % = 119 %."] },
  { frage: "83,30 € sind 119 %. Wie viel kostet der Helm ohne Steuer?", einheit: "€", wert: 70, ok: "83,30 € : 1,19 = 70 €. Mal 1,19 hin, geteilt durch 1,19 zurück.", fehler: [[67.47, "Du hast 19 % von 83,30 € abgezogen. Die 19 % gelten aber für den Preis ohne Steuer. Mach die Probe: 67,47 € · 1,19 ist nicht 83,30 €."], [15.83, "Das sind 19 % von 83,30 €. Die 19 % gelten aber für den Preis ohne Steuer."], [99.13, "Du hast noch einmal Steuer dazugerechnet. Ohne Steuer ist der Helm billiger."], [.7, "0,70 € sind 1 %. Gesucht sind 100 %."], [64.3, "19 % sind nicht 19 €."]], sonst: "Teile durch 1,19. Oder rechne erst 1 % aus und dann 100 %.", hilfen: ["1 % sind 83,30 € : 119 = 0,70 €.", "100 % sind 70 €. Kürzer: 83,30 € : 1,19 = 70 €."] },
  { frage: "Wie viel Euro Steuer stecken in den 83,30 €?", einheit: "€", wert: 13.3, ok: "83,30 € − 70 € = 13,30 €. Nimmt man einfach 19 % von 83,30 €, kommen rund 15,83 € heraus. Das ist zu viel, denn die 19 % gelten für den Preis ohne Steuer.", fehler: [[15.83, "Das sind 19 % von 83,30 €. Zieh lieber die beiden Preise voneinander ab."]], sonst: "Zieh den Preis ohne Steuer vom Endpreis ab.", hilfen: ["Endpreis: 83,30 €. Ohne Steuer: 70 €.", "83,30 € − 70 € = 13,30 €."] }],
  { zeig: i => zeichneTreppe($("b-rueck-1"), [HE("100 %", "", "83,30 € sind ? %"), HE("? €", ""), HE("70 €", "? €"), HE("70 €", "13,30 €", "", ["s0"])][i]) });

/* ---------- 12 Heft rückwärts ---------- */
zeichneTreppe($("b-heft-2"), ware(preise(80, 25, 20, 19), { texte: ["? €", "", "", "142,80 €"], plus: [": 1,25", ": 1,2", ": 1,19"], hoch: true }));
$("heft-b").innerHTML = heftSchritte([
  ["Fang beim Endpreis an und geh die Zeilen von unten nach oben.", "Endpreis: 142,80 €"],
  ["Der Endpreis ist 119 % vom Nettoverkaufspreis. Teile durch 1,19.", "Nettoverkaufspreis:<br>142,80 € : 1,19 = 120 €"],
  ["Der Nettoverkaufspreis ist 120 % von den Selbstkosten. Teile durch 1,2.", "Selbstkosten:<br>120 € : 1,2 = 100 €"],
  ["Die Selbstkosten sind 125 % vom Einkaufspreis. Teile durch 1,25.", "Einkaufspreis:<br>100 € : 1,25 = 80 €"],
  ["Mach die Probe vorwärts.", "80 € · 1,25 · 1,2 · 1,19 = 142,80 €"],
  ["Schreib eine Antwort.", "Das Skateboard kostet im Einkauf 80 €."]]);

/* ---------- 13 Fußball ---------- */
const FU = preise(20, 25, 20, 19);
folge($("a-rueck-2"), [
  { frage: "Wie hoch ist der Nettoverkaufspreis, also der Preis ohne Steuer?", einheit: "€", wert: 30, ok: "35,70 € : 1,19 = 30 €.", fehler: [[28.92, "Du hast 19 % vom Endpreis abgezogen. Teile stattdessen durch 1,19."], [42.48, "Du hast mal 1,19 genommen. Rückwärts wird geteilt."], [28.56, "Du hast durch 1,25 geteilt. Zuerst muss die Steuer weg."], [29.75, "Du hast durch 1,2 geteilt. Zuerst muss die Steuer weg."], [16.7, "19 % sind nicht 19 €."]], sonst: "Der Endpreis ist 119 % vom Nettoverkaufspreis. Teile durch 1,19.", hilfen: ["Die Steuer kam zuletzt dazu, also geht sie zuerst weg.", "35,70 € : 1,19 = 30 €."] },
  { frage: "Der Nettoverkaufspreis ist 30 €. Darin stecken 20 % Gewinn. Wie hoch sind die Selbstkosten?", einheit: "€", wert: 25, ok: "30 € : 1,2 = 25 €.", fehler: [[24, "Du hast 20 % von 30 € abgezogen. Der Gewinn gilt aber für die Selbstkosten. Teile durch 1,2."], [36, "Rückwärts wird es weniger. Teile durch 1,2."], [10, "20 % sind nicht 20 €."]], sonst: "30 € sind 120 % von den Selbstkosten. Teile durch 1,2.", hilfen: ["100 % + 20 % = 120 %, also teilst du durch 1,2.", "30 € : 1,2 = 25 €."] },
  { frage: "Die Selbstkosten sind 25 €. Darin stecken 25 % Geschäftskosten. Was hat der Ball im Einkauf gekostet?", einheit: "€", wert: 20, ok: "25 € : 1,25 = 20 €. Probe: 20 € · 1,25 · 1,2 · 1,19 = 35,70 €.", fehler: [[18.75, "Du hast 25 % von 25 € abgezogen. Die 25 % gelten aber für den Einkaufspreis. Teile durch 1,25."], [31.25, "Rückwärts wird es weniger. Teile durch 1,25."]], sonst: "25 € sind 125 % vom Einkaufspreis. Teile durch 1,25.", hilfen: ["100 % + 25 % = 125 %, also teilst du durch 1,25.", "25 € : 1,25 = 20 €."] }],
  { ende: 20, zeig: i => zeichneTreppe($("b-rueck-2"), ware(FU, { hoch: true, plus: [["", "", ": ?", ": 1,25"][i], ["", ": ?", ": 1,2", ": 1,2"][i], i ? ": 1,19" : ": ?"], texte: [["", "", "? €", "20 €"][i], ["", "? €", "25 €", "25 €"][i], i ? "30 €" : "? €", "35,70 €"], neu: i ? ["z" + (3 - i)] : [] })) });

/* ---------- 14 Gewinn in Prozent ---------- */
const PU = preise(25, 60, 5, 19);
folge($("a-prozent-1"), [
  { frage: "Wie hoch sind die Selbstkosten für den Pulli?", einheit: "€", wert: 40, ok: "25 € + 15 € = 40 €. Diese 40 € sind jetzt die 100 %.", fehler: [[42, "Da ist der Gewinn schon dabei. Selbstkosten sind nur Einkaufspreis und Geschäftskosten."], [10, "Du hast abgezogen. Die Geschäftskosten kommen dazu."]], sonst: "Zähl den Einkaufspreis und die Geschäftskosten zusammen.", hilfen: ["Einkaufspreis: 25 €. Geschäftskosten: 15 €.", "25 € + 15 € = 40 €."] },
  { frage: "Wie viel Prozent von 40 € sind die 2 € Gewinn?", einheit: "%", wert: 5, ok: "2 : 40 = 0,05, das sind 5 %.", fehler: [[8, "Das sind 2 € von 25 €. Der Gewinn gilt aber für die Selbstkosten, 40 €."], [.05, "Richtig geteilt. Wie viel Prozent sind 0,05?"], [20, "Du hast 40 : 2 gerechnet. Teile den Gewinn durch die Selbstkosten."], [4, "Das ist ungefähr der Teil vom Endpreis. Gefragt ist der Teil von 40 €."], [2, "2 € sind nicht 2 %."], [80, "Teile 2 durch 40, nicht mal."]], sonst: "1 % von 40 € sind 0,40 €. Wie oft passt das in 2 €?", hilfen: ["1 % von 40 € sind 0,40 €.", "2 € : 0,40 € = 5, also 5 %."] }],
  { zeig: i => zeichneTreppe($("b-prozent-1"), ware(PU, { n: 3, prozent: [60, [null, "?", 5][i]], texte: ["25 €", i ? "40 €" : "? €", "42 €"], plus: ["15 €", "2 €"], neu: i === 1 ? ["z1"] : [] })) });

/* ---------- 15 Verlust ---------- */
const S15 = $("b-verlust-1"), VX = v => 40 + v * 8;
const preisBild = (add, v) => { text(add, 40, 28, "Selbstkosten: 48 €", 36, "", "start"); add(kasten(40, 50, 48 * 8, 34, { fill: SUM, "fill-opacity": .8, stroke: TX, "stroke-width": 2.5 })); for (const [a, b] of [[44, 108], [156, 236]]) add(linie([VX(48), a], [VX(48), b], { stroke: TX, "stroke-width": 3.5, "stroke-dasharray": "9 8" }));
  text(add, 40, 134, `Nettoverkaufspreis: ${v} €`, 36, "", "start"); add(kasten(40, 160, Math.min(v, 48) * 8, 34, { fill: SUM, "fill-opacity": .8 })); if (v > 48) add(kasten(VX(48), 160, (v - 48) * 8, 34, { fill: GUT, "fill-opacity": .8 })); if (v < 48) add(kasten(VX(v), 160, (48 - v) * 8, 34, { fill: ROT, "fill-opacity": .25, stroke: ROT, "stroke-width": 2.5, "stroke-dasharray": "7 6" })); add(kasten(40, 160, v * 8, 34, { fill: "none", stroke: TX, "stroke-width": 2.5 })); };
const zieh = (z, s) => schieber(z, { ...s, svg: S15, min: 10, max: 80, X: VX, y: 177, hoehe: 250, wert: "Nettoverkaufspreis", einheit: "€", sag: "Die Selbstkosten sind 48 €.", hintergrund: preisBild });
const VJ = (n, u = "", neu = []) => zeichneTreppe(S15, { zeilen: [{ n: "Endpreis", v: 59.5, t: "59,50 €", farbe: SUM }, { n: "Nettoverkaufspreis", v: 50, t: n, farbe: SUM }, { n: "Selbstkosten", v: 55, t: "55 €", farbe: SUM }], neu, unten: u });
folge($("a-verlust-1"), [
  { frage: "Zieh den Nettoverkaufspreis so weit, dass der Laden genau 12 € Gewinn macht.", bau: zieh, start: 48, ziel: 60, rueck: v => v > 60 ? `Bei ${v} € ist der Gewinn größer als 12 €.` : v > 48 ? `Bei ${v} € ist der Gewinn kleiner als 12 €.` : v === 48 ? "Bei 48 € kommt gerade das Geld herein, das der Rucksack gekostet hat. Gewinn ist das noch keiner." : "Der Preis liegt unter den Selbstkosten. So bleibt nichts übrig.", hilfen: ["Gewinn heißt: Der Preis liegt über den Selbstkosten.", "48 € + 12 € = 60 €. Zieh bis 60 €."], ok: "60 € − 48 € = 12 € Gewinn." },
  { frage: "Der Laden will den Rucksack loswerden und macht ihn billiger. Liegt der Nettoverkaufspreis unter den Selbstkosten, zahlt der Laden drauf. Das heißt <strong>Verlust</strong>. Zieh ihn so weit, dass genau 6 € Verlust entstehen.", bau: zieh, start: 60, ziel: 42, rueck: v => v === 54 ? "Bei 54 € sind es 6 € Gewinn. Verlust heißt: weniger als die Selbstkosten." : v < 42 ? `Bei ${v} € ist der Verlust größer als 6 €.` : v < 48 ? `Bei ${v} € ist der Verlust kleiner als 6 €.` : v === 48 ? "Bei 48 € gibt es weder Gewinn noch Verlust." : `${v} € sind mehr als die Selbstkosten. Das ist noch Gewinn.`, hilfen: ["Verlust heißt: Der Preis liegt unter den Selbstkosten.", "48 € − 6 € = 42 €. Zieh bis 42 €."], ok: "48 € − 42 € = 6 € Verlust." },
  { frage: "Wie viel Euro bekommt der Laden für die Jacke, wenn die Steuer weg ist?", einheit: "€", wert: 50, ok: "59,50 € : 1,19 = 50 €.", fehler: [[48.2, "Du hast 19 % vom Endpreis abgezogen. Teile stattdessen durch 1,19."], [59.5, "Davon gehört die Steuer nicht dem Laden."], [4.5, "Du hast die Selbstkosten abgezogen. Rechne zuerst die Steuer heraus."], [70.81, "Du hast mal 1,19 genommen. Rückwärts wird geteilt."]], sonst: "59,50 € sind 119 %. Teile durch 1,19.", hilfen: ["Der Endpreis ist 119 % vom Nettoverkaufspreis.", "59,50 € : 1,19 = 50 €."] },
  { frage: "50 € kommen an, 55 € hat die Jacke den Laden gekostet. Was macht der Laden?", antworten: [["5 € Verlust", true, "55 € − 50 € = 5 €. Vergleich immer die Preise ohne Steuer, sonst sieht ein Verlust wie ein Gewinn aus."], ["4,50 € Gewinn", false, "So sieht es aus, wenn man 59,50 € mit 55 € vergleicht. In den 59,50 € steckt aber noch die Steuer."], ["5 € Gewinn", false, "Es kommt weniger herein, als die Jacke gekostet hat."]] }],
  { zeig: i => { $("verlust-text").innerHTML = i < 2 ? "<p>Ein anderer Rucksack: Seine Selbstkosten sind 48 €. Gewinn oder Verlust ist der Unterschied zwischen Nettoverkaufspreis und Selbstkosten.</p>" : "<p>Im Ausverkauf kostet eine Jacke noch 59,50 €. 19 % Mehrwertsteuer sind dabei. Ihre Selbstkosten sind 55 €.</p>"; if (i === 2) VJ("? €"); if (i === 3) VJ("50 €", "", ["z1"]); if (i === 4) VJ("50 €", "5 € Verlust", ["z2"]); } });

/* ---------- 16 Promille ---------- */
const S16 = $("b-promille-1");
/* 1000 Kästchen in 10 Blöcken zu 100. an: so viele sind gefärbt */
function tausend(an, t = 9e4) {
  const add = neuBild(S16, 330), C = 12.6, wo = i => { const b = Math.floor(i / 100), r = i % 100; return [24 + (b % 5) * 138 + Math.floor(r / 10) * C, 14 + Math.floor(b / 5) * 138 + (r % 10) * C]; };
  add(el("path", { d: reihe(1000).map(i => { const [x, y] = wo(i); return `M${x.toFixed(1)} ${y.toFixed(1)}h10.6v10.6h-10.6z`; }).join(""), fill: LEISE, "fill-opacity": .22 }));
  reihe(an).forEach(i => { const [x, y] = wo(i); sicht(add(kasten(x, y, 10.6, 10.6, { fill: ZZ })), (t - 300 - i * 180) / 150); });
  text(add, 24, 306, an ? an === 1 ? "1 von 1000 = 1 ‰" : "10 von 1000 = 10 ‰ = 1 %" : "1000 Kästchen", 36, "", "start"); name(S16, `1000 Kästchen in 10 Blöcken zu je 100. ${an ? `Gefärbt: ${an}.` : ""}`);
}
folge($("a-promille-1"), [
  { frage: "Wie viele von den 1000 Kästchen sind 1 %?", einheit: "Kästchen", wert: 10, ok: "1000 : 100 = 10. Bei Prozent teilst du durch 100.", fehler: [[1, "1 Kästchen von 1000 ist weniger als 1 %. 1 % heißt: der hundertste Teil."], [100, "100 Kästchen sind ein ganzer Block, also 10 %."]], sonst: "1 % ist der hundertste Teil. Teile 1000 durch 100.", hilfen: ["1 % heißt: geteilt durch 100.", "1000 : 100 = 10."] },
  { frage: "1 Kästchen von 1000 ist <strong>1 Promille</strong>. Man schreibt <strong>1 ‰</strong>. ‰ ist das Zeichen für Promille. Wie viel Promille sind dann 1 %?", einheit: "‰", wert: 10, ok: "1 % sind 10 Kästchen, also 10 ‰. 1 ‰ ist nur ein Zehntel von 1 %.", fehler: [[.1, "Umgekehrt: 1 ‰ sind 0,1 %. Wie viele Kästchen sind 1 %?"], [100, "1 % sind 10 Kästchen, und jedes Kästchen ist 1 ‰."], [1, "1 ‰ ist nur ein Kästchen. 1 % sind mehr."]], sonst: "1 % sind 10 Kästchen. Jedes Kästchen ist 1 ‰.", hilfen: ["1 % sind 10 Kästchen.", "Jedes Kästchen ist 1 ‰, also sind es 10 ‰."] }],
  { zeig: i => i === 2 ? spiel(S16, 2600, t => tausend(10, t)) : (still(S16), tausend(i)) });

/* ---------- 17 Umrechnen ---------- */
const S17 = $("b-promille-2"), PX = v => 44 + v * 12;
const skala = ziel => (add, v) => { text(add, 360, 32, ziel, 46, "t-z"); add(kasten(44, 118, 600, 26, { fill: "none", stroke: TX, "stroke-width": 2.5 })); add(kasten(44, 118, v * 12, 26, { fill: ZZ, "fill-opacity": .5 })); for (let k = 0; k <= 50; k += 5) add(linie([PX(k), 144], [PX(k), k % 10 ? 156 : 164], { stroke: TX, "stroke-width": 2.5 })); for (let k = 0; k <= 50; k += 10) text(add, PX(k), 186, `${k}`, 34); text(add, 694, 186, "‰", 34); text(add, 360, 228, `eingestellt: ${v} ‰`, 36); };
const stell = (p, ziel, start, falsch, ok) => ({ frage: `Wie viel Promille sind ${p} %? Zieh den Griff dorthin.`, start, ziel, ok, bau: (z, s) => schieber(z, { ...s, svg: S17, min: 0, max: 50, X: PX, y: 131, hoehe: 256, wert: "eingestellt", einheit: "‰", hintergrund: skala(`${p} % = ? ‰`) }), rueck: v => falsch[v] || (v < ziel ? `${v} ‰ sind weniger als ${p} %.` : `${v} ‰ sind mehr als ${p} %.`) + " 1 % sind 10 ‰.", hilfen: ["1 % sind 10 ‰. Nimm die Prozentzahl mal 10.", `${p} · 10 = ${ziel}. Zieh auf ${ziel} ‰.`] });
folge($("a-promille-2"), [
  stell("4", 40, 10, { 4: "4 ‰ sind nur 4 Kästchen von 1000. Bei 4 % sind es 4 von 100." }, "4 % = 40 ‰."),
  stell("2,5", 25, 0, { 2: "Das ist fast nichts. 1 % sind schon 10 ‰.", 3: "Das ist fast nichts. 1 % sind schon 10 ‰." }, "2,5 % = 25 ‰."),
  stell("0,8", 8, 25, { 1: "0,8 % ist etwas weniger als 1 %. 1 % sind 10 ‰.", 0: "Ein bisschen ist es schon. 1 % sind 10 ‰." }, "0,8 % = 8 ‰."),
  { frage: "Jetzt zurück: Wie viel Prozent sind 7 ‰?", einheit: "%", wert: .7, ok: "7 : 10 = 0,7. Von % zu ‰ mal 10, von ‰ zu % geteilt durch 10.", fehler: [[70, "Du hast mal 10 genommen. 10 ‰ sind 1 %, dann sind 7 ‰ weniger als 1 %."], [.07, "Das Komma ist eine Stelle zu weit. Teile nur durch 10."], [7, "7 ‰ sind weniger als 7 %. 10 ‰ sind 1 %."]], sonst: "10 ‰ sind 1 %. Teile durch 10.", hilfen: ["10 ‰ sind 1 %, 1 ‰ sind 0,1 %.", "7 ‰ sind 7 · 0,1 % = 0,7 %."] }],
  { zeig: i => { const zeile = t => { still(S17); const add = neuBild(S17, 100); text(add, 360, 50, t, 56, frag(t)); name(S17, vorlesen(t)); }; if (i === 3) zeile("7 ‰ = ? %"); if (i === 4) zeile("7 ‰ = 0,7 %"); } });

/* ---------- 18 Versicherung ---------- */
const S18 = $("b-promille-3"), VS = (a, b, w, k = 3) => ({ w, ganz: "Wert der Ware: 40\u00a0000 €", zeilen: [["1000 ‰", "40\u00a0000 €"], ["1 ‰", a], ["3 ‰", b]].slice(0, k), ops: [a.includes("?") ? "" : ": 1000", b.includes("?") ? "" : "· 3"].slice(0, k - 1) });
folge($("a-promille-3"), [
  { frage: "Der Wert der Ware ist das Ganze, also 1000 ‰. Wie viel Euro sind 1 ‰ davon?", einheit: "€", wert: 40, ok: "40 000 € : 1000 = 40 €.", fehler: [[400, "Du hast durch 100 geteilt. Das wäre 1 %. Bei Promille teilst du durch 1000."], [4, "Eine Null zu wenig. Teile durch 1000: drei Nullen weg."]], sonst: "Teile 40 000 € durch 1000.", hilfen: ["1 ‰ heißt: geteilt durch 1000.", "40 000 € : 1000 = 40 €."] },
  { frage: "Die Versicherung kostet 3 ‰. Wie viel Euro sind das?", einheit: "€", wert: 120, ok: "3 · 40 € = 120 € im Jahr.", fehler: [[1200, "Das wären 3 %. Es sind aber 3 ‰, zehnmal weniger."], [40, "40 € sind 1 ‰. Es sind 3 ‰."]], sonst: "1 ‰ sind 40 €. Nimm mal 3.", hilfen: ["1 ‰ sind 40 €.", "3 · 40 € = 120 €."] },
  { frage: "Das geht auch in einem Schritt: 40 000 € mal eine Kommazahl. Welche Rechnung passt für 3 ‰?", antworten: [["40 000 € · 0,03", false, "0,03 sind 3 Hundertstel, also 3 %. Das ergibt 1200 €."], ["40 000 € · 0,3", false, "0,3 sind 3 Zehntel, also 30 %."], ["40 000 € · 0,003", true, "3 ‰ sind 3 Tausendstel, also 0,003. Und 40 000 € · 0,003 = 120 €."]] }],
  { zeig: i => i === 0 ? (still(S18), tabelle(S18, VS("? €", "", null, 2))) : i === 1 ? (still(S18), tabelle(S18, VS("40 €", "? €", null))) : i === 2 ? spiel(S18, 1300, t => tabelle(S18, VS("40 €", "120 €", 3), t)) : 0 });

/* ---------- 19 Heft Promille ---------- */
tabelle($("b-heft-3"), { w: null, ganz: "ganze Kette: 40 g", zeilen: [["1000 ‰", "40 g"], ["1 ‰", ""], ["925 ‰", "? g"]], ops: [": 1000", "· 925"] });
$("heft-c").innerHTML = heftSchritte([
  ["Schreib auf, was du weißt. Die ganze Kette sind 1000 ‰.", "1000 ‰ sind 40 g"],
  ["Teile durch 1000, dann hast du 1 ‰.", "1 ‰: 40 g : 1000 = 0,04 g"],
  ["Nimm mal 925.", "925 ‰: 0,04 g · 925 = 37 g"],
  ["Oder kurz: 925 ‰ sind 925 Tausendstel, also 0,925.", "40 g · 0,925 = 37 g"],
  ["Prüf: 925 ‰ ist fast alles. 37 g sind fast 40 g. Das passt.", "37 g &lt; 40 g"],
  ["Schreib eine Antwort.", "In der Kette sind 37 g Silber."]]);

/* ---------- 20 Bahnstrecke ---------- */
const S20 = $("b-promille-4");
function bahn(lang, hoch, p, t = 9e4) {
  const add = neuBild(S20, 330), A = [40, 236], B = [560, 236], C = [560, 120], u = weich(t, 300, 1500), zug = misch([110, 220], [470, 140], u), w = -Math.atan2(116, 520) * 180 / Math.PI; add(el("polygon", { points: punkte([A, B, C]), fill: GUT, "fill-opacity": .2 })); add(linie(A, C, { stroke: TX, "stroke-width": 7 })); add(linie(A, B, { stroke: LEISE, "stroke-width": 4 })); add(linie(B, C, { stroke: ZZ, "stroke-width": 5 }));
  malen(add, `<g transform="rotate(${w})"><rect x="-54" y="-44" width="50" height="32" rx="5" fill="#c8452f" stroke="${RAND}" stroke-width="3"/><rect x="4" y="-44" width="50" height="32" rx="5" fill="#c8452f" stroke="${RAND}" stroke-width="3"/><path d="M-46-34H-12M12-34H46" stroke="#cfe8ff" stroke-width="9"/><g fill="#24221f"><circle cx="-42" cy="-9" r="6"/><circle cx="-16" cy="-9" r="6"/><circle cx="16" cy="-9" r="6"/><circle cx="42" cy="-9" r="6"/></g></g>`, { transform: `translate(${zug[0]} ${zug[1]})` });
  text(add, 300, 268, `waagrecht: ${lang}`, 34, frag(lang)); text(add, 576, 180, hoch, 36, frag(hoch), "start"); text(add, 40, 30, `Steigung: ${p}`, 36, frag(p), "start"); text(add, 40, 310, "viel steiler gezeichnet, als es ist", 28, "", "start"); name(S20, `Ein Zug fährt bergauf. Waagrecht ${vorlesen(lang)}, Höhenunterschied ${vorlesen(hoch)}, Steigung ${vorlesen(p)}.`);
}
folge($("a-promille-4"), [
  { frage: "Eine Strecke steigt überall mit 25 ‰. Wie viele Meter geht es auf 6000 m waagrechter Strecke hinauf?", einheit: "m", wert: 150, ok: "6000 m · 0,025 = 150 m. Oder: 6-mal 1000 m, jedes Mal 25 m hinauf.", fehler: [[1500, "Das sind 25 %. So steil fährt keine normale Bahn. Es sind 25 ‰."], [25, "25 m sind es auf 1000 m. Die Strecke ist 6000 m lang."], [240, "Du hast 6000 durch 25 geteilt. Teile durch 1000 und nimm mal 25."], [6, "Das ist 1 ‰. Es sind 25 ‰."], [15, "Eine Stelle zu wenig: 6000 · 0,025."]], sonst: "Auf 1000 m geht es 25 m hinauf. Wie oft passen 1000 m in 6000 m?", hilfen: ["1 ‰ von 6000 m sind 6 m.", "25 ‰ sind 25 · 6 m = 150 m."] },
  { frage: "Eine andere Strecke steigt auf 3000 m waagrechter Strecke gleichmäßig um 36 m. Wie viel Promille Steigung sind das?", einheit: "‰", wert: 12, ok: "1 ‰ von 3000 m sind 3 m. 36 : 3 = 12, also 12 ‰.", fehler: [[1.2, "1,2 % stimmt. Gefragt ist die Steigung in Promille."], [.012, "Richtig geteilt. Wie viele Tausendstel sind das?"], [108, "Du hast 36 · 3 gerechnet. Wie oft passen 3 m in 36 m?"], [3, "3 m sind 1 ‰. Wie oft passen sie in 36 m?"], [83.33, "Du hast 3000 durch 36 geteilt. Teile umgekehrt."], [120, "Eine Null zu viel: 36 : 3000 = 0,012."]], sonst: "Wie viele Meter sind 1 ‰ von 3000 m? Wie oft passt das in 36 m?", hilfen: ["1 ‰ von 3000 m sind 3 m.", "36 m : 3 m = 12, also 12 ‰."] }],
  { zeig: i => i === 0 ? (still(S20), bahn("6000 m", "? m", "25 ‰", 0)) : i === 1 ? (still(S20), bahn("3000 m", "36 m", "? ‰", 0)) : spiel(S20, 2000, t => bahn("3000 m", "36 m", "12 ‰", t)) });

/* ---------- 20b Das Ganze gesucht ---------- */
const S20B = $("b-promille-5"), HAUS = `<path d="M8 30V58H60V30" fill="#e9c58f"/><path d="M2 32L34 6L66 32Z" fill="#b5452f"/><path d="M28 58V40H42V58" fill="#6b4720"/>`, LOEFFEL = `<ellipse cx="20" cy="32" rx="17" ry="12" fill="#c9d2da"/><path d="M36 32H92" fill="none" stroke-width="9"/><path d="M36 32H92" fill="none" stroke="#c9d2da" stroke-width="4"/>`;
/* Tabelle vom Teil über 1 ‰ zum Ganzen. was: "haus" oder "loeffel", a und b: Texte bei 1 ‰ und bei 1000 ‰, k: so viele Zeilen */
function rueckTabelle(was, a, b, k = 3, t = 9e4) {
  const h = was === "haus", p = h ? 2 : 800; tabelle(S20B, { w: p, ganz: h ? b ? `ganzes Haus: ${b}` : "ganzes Haus" : `ganzer Löffel: ${b}`, zeilen: [[`${p} ‰`, h ? "640 €" : "24 g"], ["1 ‰", a], ["1000 ‰", b]].slice(0, k), ops: [!a || a.includes("?") ? "" : `: ${p}`, b.includes("?") ? "" : "· 1000"].slice(0, k - 1) }, t);
  malen(e => (S20B.append(e), e), h ? HAUS : LOEFFEL, { transform: h ? "translate(24 -2) scale(.8)" : "translate(24 -4)", stroke: RAND, "stroke-width": 2.5, "stroke-linejoin": "round" });
}
folge($("a-promille-5"), [
  { frage: "640 € sind 2 ‰ vom Wert des Hauses. Wie viel Euro sind 1 ‰?", einheit: "€", wert: 320, ok: "2 ‰ sind 640 €. 1 ‰ ist die Hälfte: 640 € : 2 = 320 €.", fehler: [[1280, "Du hast mal 2 genommen. 1 ‰ ist aber weniger als 2 ‰. Teile durch 2."], [.64, "Du hast 640 € durch 1000 geteilt. 640 € sind aber nicht das Ganze, sondern nur 2 ‰. Teile durch 2."], [1.28, "Du hast 2 ‰ von 640 € ausgerechnet. 640 € sind aber schon die 2 ‰. Teile durch 2."], [6.4, "Du hast durch 100 geteilt. 640 € sind 2 ‰. Teile durch 2."], [640, "640 € sind 2 ‰. Wie viel ist dann nur 1 ‰?"]], sonst: "640 € sind 2 gleiche Teile. Wie viel ist ein Teil?", hilfen: ["2 ‰ sind 640 €. 1 ‰ ist halb so viel.", "640 € : 2 = 320 €."] },
  { frage: "Das ganze Haus sind 1000 ‰. Wie viel Euro ist das Haus wert?", einheit: "€", wert: 320000, tol: .5, ok: "320 € · 1000 = 320 000 €. Prüf: 2 ‰ von 320 000 € sind 640 €.", fehler: [[32000, "Das sind erst 100 ‰. Das Ganze sind 1000 ‰. Nimm mal 1000: drei Nullen dazu."], [640000, "Du hast 640 € mal 1000 genommen. 640 € sind aber 2 ‰. Nimm die 320 €, das ist 1 ‰."], [3200000, "Eine Null zu viel. Mal 1000 heißt: drei Nullen dazu."], [.32, "Du hast durch 1000 geteilt. Das ganze Haus ist aber viel mehr wert als 1 ‰. Nimm mal 1000."], [320, "320 € sind nur 1 ‰. Das ganze Haus sind 1000 ‰."], [64000, "Du hast mal 200 gerechnet. 1 ‰ sind 320 €. Nimm das mal 1000."]], sonst: "1 ‰ sind 320 €. Wie viel sind dann 1000 ‰?", hilfen: ["1000 ‰ sind 1000-mal so viel wie 1 ‰.", "320 € · 1000 = 320 000 €."] },
  { frage: "Jetzt der Löffel: 24 g sind 800 ‰ vom Gewicht. Wie viel Gramm wiegt der ganze Löffel?", einheit: "g", wert: 30, tol: .004, ok: "1 ‰ ist 24 g : 800 = 0,03 g. Der ganze Löffel wiegt 0,03 g · 1000 = 30 g. Prüf: 24 g Silber sind etwas weniger als 30 g. Das passt.", fehler: [[19.2, "Du hast 800 ‰ von 24 g ausgerechnet. 24 g sind aber schon die 800 ‰. Teile durch 800 und nimm dann mal 1000."], [.03, "Das ist 1 ‰. Der ganze Löffel sind 1000 ‰."], [3, "Das Komma ist verrutscht. 1 ‰ sind 0,03 g. Nimm das mal 1000."], [300, "Eine Null zu viel. 1 ‰ sind 0,03 g. Nimm das mal 1000."], [.024, "Du hast 24 g durch 1000 geteilt. 24 g sind aber 800 ‰. Teile durch 800."], [28.8, "Du hast 200 ‰ von 24 g dazugezählt. Die 200 ‰ gehören aber zum ganzen Löffel. Rechne zuerst 1 ‰ aus: 24 g : 800."], [6, "So schwer ist das andere Metall. Gefragt ist der ganze Löffel."], [24, "24 g wiegt nur das Silber. Im Löffel ist noch ein anderes Metall."]], sonst: "Rechne zuerst 1 ‰ aus: Teile 24 g durch 800. Nimm das Ergebnis dann mal 1000.", hilfen: ["800 ‰ sind 24 g. Teile durch 800, dann hast du 1 ‰.", "24 g : 800 = 0,03 g.", "0,03 g · 1000 = 30 g."] }],
  { zeig: i => { if (i < 2) { still(S20B); return i ? rueckTabelle("haus", "320 €", "? €") : rueckTabelle("haus", "? €", "", 2); }
    if (i === 2) { still(S20B); $("promille-5-text").textContent = "In einen alten Löffel ist die Zahl 800 gestempelt. Das heißt: 800 ‰ vom Gewicht sind Silber. Der Rest ist ein anderes Metall. Im Löffel sind 24 g Silber."; return rueckTabelle("loeffel", "", "? g"); }
    $("promille-5-merke").hidden = false; spiel(S20B, 1300, t => rueckTabelle("loeffel", "0,03 g", "30 g", 3, t)); } });

/* ---------- 21 Üben ---------- */
const SU = $("b-ueben"), WAREN = [["Ein Schal", 19, [5, 10, 20]], ["Eine Trinkflasche", 19, [5, 10, 20]], ["Ein Spiel", 19, [10, 20, 40]], ["Ein Rucksack", 19, [20, 30, 50]], ["Ein Fahrradhelm", 19, [20, 30, 60]], ["Ein Schlafsack", 19, [40, 60, 80]], ["Ein Korb Birnen", 7, [5, 10, 20]], ["Eine Kiste Kartoffeln", 7, [10, 20, 30]]];
/* Diese Rechnungen stehen auf anderen Seiten schon da */
const BEKANNT = ["40/50/20", "50/30/20", "20/40/25", "80/25/20", "20/25/20", "25/60/25", "25/60/5"], glatt = n => Math.abs(n - rund(n)) < 1e-7;
const neueWare = pruef => { for (;;) { const [was, m, E] = wuerfel(WAREN), e = wuerfel(E), k = wuerfel([20, 25, 30, 40, 50, 60]), g = wuerfel([10, 20, 25, 30, 40, 50]), P = preise(e, k, g, m); if (k !== g && glatt(P.S) && Number.isInteger(rund(P.S, 6)) && Number.isInteger(rund(P.N, 6)) && !BEKANNT.includes(`${e}/${k}/${g}`) && (!pruef || pruef(P))) return { ...P, was, S: rund(P.S), N: rund(P.N), B: rund(P.B), K: rund(P.K), G: rund(P.G) }; } };
const satz = P => `Der Laden rechnet mit ${P.k} % Geschäftskosten vom Einkaufspreis, ${P.g} % Gewinn von den Selbstkosten und ${P.m} % Mehrwertsteuer vom Nettoverkaufspreis.`, fk = p => Z(1 + p / 100), kurzWas = w => w.replace(/^Eine? /, "");
const weg = (l, soll) => l.filter(([w], i) => w > 0 && Math.abs(w - soll) > .011 && !l.slice(0, i).some(([v]) => Math.abs(v - w) < 1e-6)).map(([w, t]) => [rund(w, 3), t]);
const ARTEN = {
  vor() { const P = neueWare(), gef = nr < 2, T = (s, n, b) => ware(P, { texte: [geld(P.E), s, n, b] });
    const falsch = weg([[P.E * (1 + (P.k + P.g + P.m) / 100), "Du hast alle Prozente zusammengezählt. Jeder Prozentsatz gilt aber für den Preis direkt davor."], [P.N, "Die Mehrwertsteuer fehlt noch."], [P.S, "Das sind erst die Selbstkosten. Gewinn und Steuer fehlen noch."], [P.N * (P.m === 7 ? 1.19 : 1.07), `Hier gelten ${P.m} % Mehrwertsteuer.`], [P.S * (1 + P.m / 100), "Der Gewinn fehlt noch."], [P.B - P.N, "Das ist nur die Steuer."]], P.B);
    const s3 = { frage: `${gef ? `Der Nettoverkaufspreis ist ${geld(P.N)}. ` : ""}Wie hoch ist der Endpreis?`, einheit: "€", wert: P.B, fehler: falsch, sonst: `Rechne Zeile für Zeile: · ${fk(P.k)}, dann · ${fk(P.g)}, dann · ${fk(P.m)}.`, ok: `${geld(P.N)} · ${fk(P.m)} = ${geld(P.B)}.`, hilfen: gef ? [`${P.m} % von ${geld(P.N)} sind ${geld(P.B - P.N)}.`, `${geld(P.N)} + ${geld(P.B - P.N)} = ${geld(P.B)}.`] : [`Selbstkosten: ${geld(P.E)} · ${fk(P.k)} = ${geld(P.S)}.`, `Nettoverkaufspreis: ${geld(P.S)} · ${fk(P.g)} = ${geld(P.N)}.`, `Endpreis: ${geld(P.N)} · ${fk(P.m)} = ${geld(P.B)}.`] };
    if (!gef) { s3.ok = `${geld(P.E)} · ${fk(P.k)} · ${fk(P.g)} · ${fk(P.m)} = ${geld(P.B)}.`; }
    return { kurz: "vor" + P.E + P.k, was: `${P.was} kostet im Einkauf ${geld(P.E)}. ${satz(P)}`, soll: gef ? [P.S, P.N, P.B] : [P.B], ende: gef ? P.B : null,
      schritte: gef ? [{ frage: "Wie hoch sind die Selbstkosten?", einheit: "€", wert: P.S, ok: `${geld(P.E)} + ${geld(P.K)} = ${geld(P.S)}.`, fehler: weg([[P.K, "Das sind nur die Geschäftskosten. Zähl den Einkaufspreis dazu."], [P.E + P.k, `${P.k} % sind nicht ${P.k} €.`], [P.E - P.K, "Die Kosten kommen dazu, sie werden nicht abgezogen."]], P.S), sonst: `Rechne ${P.k} % von ${geld(P.E)} aus und zähl sie dazu.`, hilfen: [`${P.k} % von ${geld(P.E)} sind ${geld(P.K)}.`, `${geld(P.E)} + ${geld(P.K)} = ${geld(P.S)}.`] },
        { frage: `Die Selbstkosten sind ${geld(P.S)}. Wie hoch ist der Nettoverkaufspreis?`, einheit: "€", wert: P.N, ok: `${geld(P.S)} + ${geld(P.G)} = ${geld(P.N)}.`, fehler: weg([[P.G, "Das ist nur der Gewinn. Zähl die Selbstkosten dazu."], [P.S + P.E * P.g / 100, "Du hast den Gewinn vom Einkaufspreis genommen. Er gilt für die Selbstkosten."], [P.S + P.g, `${P.g} % sind nicht ${P.g} €.`]], P.N), sonst: `Rechne ${P.g} % von ${geld(P.S)} aus und zähl sie dazu.`, hilfen: [`${P.g} % von ${geld(P.S)} sind ${geld(P.G)}.`, `${geld(P.S)} + ${geld(P.G)} = ${geld(P.N)}.`] }, s3] : [s3],
      zeig: i => { const o = gef ? [T("? €", "", ""), T(geld(P.S), "? €", ""), T(geld(P.S), geld(P.N), "? €")] : [T("", "", "? €")]; zeichneTreppe(SU, o[i] || { ...T(geld(P.S), geld(P.N), geld(P.B)), neu: gef ? ["z3"] : ["z1", "z2", "z3"] }); } }; },
  rueck() { const P = neueWare(), gef = nr < 2, T = (e, s, n, ...plus) => ware(P, { hoch: true, plus, texte: [e, s, n, geld(P.B)] });
    const s3 = { frage: `${gef ? `Die Selbstkosten sind ${geld(P.S)}. ` : ""}Wie hoch ist der Einkaufspreis?`, einheit: "€", wert: P.E, fehler: weg([[P.B * (1 - P.m / 100) * (1 - P.g / 100) * (1 - P.k / 100), "Du hast die Prozente abgezogen. Rückwärts teilst du."], [P.B / (1 + (P.k + P.g + P.m) / 100), "Du hast alle Prozente zusammengezählt. Geh Zeile für Zeile zurück."], [P.S * (1 - P.k / 100), `Du hast ${P.k} % von den Selbstkosten abgezogen. Teile durch ${fk(P.k)}.`], [P.S, "Das sind die Selbstkosten. Die Geschäftskosten müssen noch weg."], [P.N, "Das ist der Nettoverkaufspreis. Geh noch weiter zurück."]], P.E), sonst: `Teile durch ${fk(P.m)}, dann durch ${fk(P.g)}, dann durch ${fk(P.k)}.`, ok: gef ? `${geld(P.S)} : ${fk(P.k)} = ${geld(P.E)}.` : `${geld(P.B)} : ${fk(P.m)} : ${fk(P.g)} : ${fk(P.k)} = ${geld(P.E)}.`, hilfen: gef ? [`Die Selbstkosten sind ${100 + P.k} % vom Einkaufspreis.`, `${geld(P.S)} : ${fk(P.k)} = ${geld(P.E)}.`] : [`Nettoverkaufspreis: ${geld(P.B)} : ${fk(P.m)} = ${geld(P.N)}.`, `Selbstkosten: ${geld(P.N)} : ${fk(P.g)} = ${geld(P.S)}.`, `Einkaufspreis: ${geld(P.S)} : ${fk(P.k)} = ${geld(P.E)}.`] };
    return { kurz: "rueck" + P.E + P.k, was: `${P.was} kostet im Laden ${geld(P.B)}. ${satz(P).replace("rechnet mit", "hat mit").replace(/\.$/, " gerechnet.")}`, soll: gef ? [P.N, P.S, P.E] : [P.E], ende: gef ? P.E : null,
      schritte: gef ? [{ frage: "Geh von unten nach oben. Wie hoch ist der Nettoverkaufspreis?", einheit: "€", wert: P.N, ok: `${geld(P.B)} : ${fk(P.m)} = ${geld(P.N)}.`, fehler: weg([[P.B * (1 - P.m / 100), `Du hast ${P.m} % vom Endpreis abgezogen. Teile stattdessen durch ${fk(P.m)}.`], [P.B * (1 + P.m / 100), "Rückwärts wird es weniger. Teile."]], P.N), sonst: `Der Endpreis ist ${100 + P.m} % vom Nettoverkaufspreis. Teile durch ${fk(P.m)}.`, hilfen: ["Die Steuer kam zuletzt dazu, also geht sie zuerst weg.", `${geld(P.B)} : ${fk(P.m)} = ${geld(P.N)}.`] },
        { frage: `Der Nettoverkaufspreis ist ${geld(P.N)}. Wie hoch sind die Selbstkosten?`, einheit: "€", wert: P.S, ok: `${geld(P.N)} : ${fk(P.g)} = ${geld(P.S)}.`, fehler: weg([[P.N * (1 - P.g / 100), `Du hast ${P.g} % vom Nettoverkaufspreis abgezogen. Teile stattdessen durch ${fk(P.g)}.`], [P.N * (1 + P.g / 100), "Rückwärts wird es weniger. Teile."]], P.S), sonst: `Teile durch ${fk(P.g)}.`, hilfen: [`Der Nettoverkaufspreis ist ${100 + P.g} % von den Selbstkosten.`, `${geld(P.N)} : ${fk(P.g)} = ${geld(P.S)}.`] }, s3] : [s3],
      zeig: i => { const o = gef ? [T("", "", "? €", "", "", ": ?"), T("", "? €", geld(P.N), "", ": ?", `: ${fk(P.m)}`), T("? €", geld(P.S), geld(P.N), ": ?", `: ${fk(P.g)}`, `: ${fk(P.m)}`)] : [T("? €", "", "")]; zeichneTreppe(SU, o[i] || { ...T(geld(P.E), geld(P.S), geld(P.N), ...[P.k, P.g, P.m].map(x => `: ${fk(x)}`)), neu: gef ? ["z0"] : ["z2", "z1", "z0"] }); } }; },
  rabatt() { let R, r, s, A, B; do { R = wuerfel([150, 200, 250, 300, 500, 600, 800]); r = wuerfel([5, 10, 15, 20]); s = wuerfel([2, 3]); A = rund(R * (1 - r / 100), 4); B = A * (1 - s / 100); } while (!glatt(A) || !glatt(B)); B = rund(B); const wer = wuerfel(["Eine Schreinerei", "Ein Sportverein", "Ein Imbiss", "Ein Friseur"]);
    const T = (a, b, neu = []) => ({ ab: true, zeilen: [{ n: "Listenpreis", v: R, t: geld(R) }, { n: "mit Rabatt", v: A, t: a }, { n: "mit Skonto", v: B, t: b }], schritte: [{ n: `− ${r} % Rabatt`, f: ST }, { n: `− ${s} % Skonto`, f: ST }], neu });
    return { kurz: "rabatt" + R, was: `${wer} kauft neue Stühle. Der Listenpreis ist ${geld(R)}. Davon gehen ${r} % Rabatt ab. Vom Rest darf man noch ${s} % Skonto abziehen, wenn man in 10 Tagen bezahlt.`, soll: [B], schritte: [{ frage: "Es wird sofort bezahlt. Wie viel Euro sind es am Ende?", einheit: "€", wert: B, ok: `Nach ${r} % Rabatt bleiben ${geld(A)}. Nach ${s} % Skonto davon bleiben ${geld(B)}.`, fehler: weg([[R * (1 - (r + s) / 100), "Du hast die Prozente zusammengezählt. Das Skonto gilt nur für den Rest nach dem Rabatt."], [A, "Das Skonto fehlt noch."], [R * (1 - s / 100), "Der Rabatt fehlt noch."], [R - B, "So viel fällt weg. Gefragt ist, was bezahlt wird."], [R * (1 + r / 100) * (1 + s / 100), "Rabatt und Skonto werden abgezogen."]], B), sonst: "Zieh zuerst den Rabatt ab. Rechne dann das Skonto von dem, was übrig ist.", hilfen: [`${r} % von ${geld(R)} sind ${geld(R - A)}. Es bleiben ${geld(A)}.`, `${s} % von ${geld(A)} sind ${geld(A - B)}. Es bleiben ${geld(B)}.`] }],
      zeig: i => zeichneTreppe(SU, i ? T(geld(A), geld(B), ["z1", "z2"]) : T("", "? €")) }; },
  promille() { const a = wuerfel([["geld", "Ein Wohnhaus ist mit {G} versichert. Die Versicherung kostet im Jahr {p} ‰ davon.", "Wie viel Euro kostet sie im Jahr?", [150000, 200000, 250000, 300000, 400000], [0.5, 1.5, 2], "€", "versichert"], ["g", "Ein Armband wiegt {G}. {p} ‰ davon sind Silber.", "Wie viel Gramm Silber sind darin?", [20, 30, 50, 60], [800, 835, 925], "g", "ganzes Armband"], ["m", "Eine Bahnstrecke steigt gleichmäßig mit {p} ‰. Waagrecht ist sie {G} lang.", "Wie viele Meter geht es hinauf?", [2000, 4000, 5000, 8000], [8, 15, 20, 30], "m", "waagrecht"]]), G = wuerfel(a[3]), p = wuerfel(a[4]), W = rund(G * p / 1000, 4), e = a[5], T = n => a[0] === "geld" ? geld(n) : `${Z(n)} ${e}`, eins = G / 1000;
    const bildP = (b, c, w) => ({ w, ganz: `${a[6]}: ${T(G)}`, zeilen: [["1000 ‰", T(G)], ["1 ‰", b], [`${Z(p)} ‰`, c]], ops: b ? [": 1000", `· ${Z(p)}`] : ["", ""] });
    return { kurz: "pro" + G + p, was: a[1].replace("{G}", T(G)).replace("{p}", Z(p)), soll: [W], schritte: [{ frage: a[2], einheit: e, wert: W, tol: .004, ok: `1 ‰ von ${T(G)} sind ${T(eins)}. ${Z(p)} ‰ sind ${Z(p)} · ${T(eins)} = ${T(W)}.`, fehler: weg([[W * 10, "Du hast mit Prozent gerechnet. Bei Promille teilst du durch 1000."], [eins, "Das ist 1 ‰."], [W * 100, "Teile durch 1000, nicht durch 10."], [G - W, "Das ist der Rest. Gefragt ist der andere Teil."], [G + W, "Gefragt ist nur der Teil, nicht beides zusammen."]], W), sonst: "Teile durch 1000, dann hast du 1 ‰. Nimm dann mal die Promillezahl.", hilfen: [`1 ‰: ${T(G)} : 1000 = ${T(eins)}.`, `${Z(p)} ‰: ${Z(p)} · ${T(eins)} = ${T(W)}.`] }],
      zeig: i => i ? spiel(SU, 1300, t => tabelle(SU, bildP(T(eins), T(W), p), t)) : (still(SU), tabelle(SU, bildP("", `? ${e}`, null))) }; },
  satz() { const G = wuerfel([20000, 30000, 50000, 60000, 80000]), p = wuerfel([2, 4, 5, 6, 8]), W = G * p / 1000, eins = G / 1000, T = (b, l, w) => ({ w, ganz: `Wert der Ware: ${geld(G)}`, zeilen: [["1000 ‰", geld(G)], ["1 ‰", b], [l, geld(W)]], ops: b ? [": 1000", `· ${p}`] : ["", ""] });
    return { kurz: "satz" + G + p, was: `Ein Laden versichert Ware für ${geld(G)}. Die Versicherung kostet im Jahr ${geld(W)}.`, soll: [p], schritte: [{ frage: "Wie viel Promille vom Wert der Ware sind das?", einheit: "‰", wert: p, ok: `1 ‰ von ${geld(G)} sind ${geld(eins)}. ${geld(W)} : ${geld(eins)} = ${p}, also ${p} ‰.`, fehler: weg([[p / 10, "So viel Prozent sind es. Gefragt sind Promille."], [p / 1000, "Richtig geteilt. Wie viele Tausendstel sind das?"], [eins, "So viel Euro sind 1 ‰. Wie oft passt das in die Kosten?"], [p * 10, "Eine Null zu viel. Teile den Wert der Ware durch 1000."]], p).map(([w, t]) => [w, t]), sonst: `Wie viel Euro sind 1 ‰ von ${geld(G)}? Wie oft passt das in ${geld(W)}?`, hilfen: [`1 ‰: ${geld(G)} : 1000 = ${geld(eins)}.`, `${Z(W)} : ${Z(eins)} = ${p}, also ${p} ‰.`] }], zeig: i => i ? spiel(SU, 1300, t => tabelle(SU, T(geld(eins), `${p} ‰`, p), t)) : (still(SU), tabelle(SU, T("", "? ‰", null))) }; },
  gewinn() { const P = neueWare(q => q.S >= 10), verlust = Math.random() < .4, d = wuerfel([5, 10, 20]), N = verlust ? P.S * (1 - d / 100) : P.S * (1 + d / 100); if (!glatt(N) || !glatt(N * 1.19)) return ARTEN.gewinn(); const D = rund(Math.abs(P.S - N)), B = rund(N * 1.19), wort = verlust ? "Verlust" : "Gewinn", art = P.m === 7 ? "Eine Lampe" : P.was;
    const T = (n, u = "", neu = []) => ({ zeilen: [{ n: "Endpreis", v: B, t: geld(B), farbe: SUM }, { n: "Nettoverkaufspreis", v: N, t: n, farbe: SUM }, { n: "Selbstkosten", v: P.S, t: geld(P.S), farbe: SUM }], neu, unten: u });
    return { kurz: "gew" + P.S + d, was: `${art} kostet im Laden ${geld(B)}. Darin stecken 19 % Mehrwertsteuer. Die Selbstkosten sind ${geld(P.S)}.`, soll: [rund(N), D], ende: D, schritte: [{ frage: "Wie hoch ist der Nettoverkaufspreis?", einheit: "€", wert: rund(N), ok: `${geld(B)} : 1,19 = ${geld(N)}.`, fehler: weg([[B * .81, "Du hast 19 % vom Endpreis abgezogen. Teile stattdessen durch 1,19."], [B * 1.19, "Rückwärts wird es weniger. Teile durch 1,19."], [Math.abs(B - P.S), "Rechne zuerst die Steuer heraus."]], N), sonst: "Der Endpreis ist 119 % vom Nettoverkaufspreis. Teile durch 1,19.", hilfen: ["119 % sind der Endpreis, gesucht sind 100 %.", `${geld(B)} : 1,19 = ${geld(N)}.`] },
      { frage: `Der Nettoverkaufspreis ist ${geld(N)}, die Selbstkosten sind ${geld(P.S)}. Wie viel Euro ${wort} macht der Laden?`, einheit: "€", wert: D, ok: `Der Unterschied ist ${geld(D)}. Der Nettoverkaufspreis liegt ${verlust ? "unter" : "über"} den Selbstkosten, also ist es ${wort}.`, fehler: weg([[Math.abs(B - P.S), "Du hast mit dem Endpreis gerechnet. Die Steuer gehört nicht dem Laden."], [B - N, "Das ist die Steuer."]], D), sonst: "Vergleich den Nettoverkaufspreis mit den Selbstkosten. Wie groß ist der Unterschied?", hilfen: ["Zieh den kleineren Preis vom größeren ab.", `${geld(Math.max(N, P.S))} − ${geld(Math.min(N, P.S))} = ${geld(D)}.`] }],
      zeig: i => zeichneTreppe(SU, i === 0 ? T("? €") : i === 1 ? T(geld(N), `${wort}: ? €`, ["z1"]) : T(geld(N), `${wort}: ${geld(D)}`, ["z2"])) }; }
};
/* Die ersten Aufgaben gehen Schritt für Schritt. Danach kommt jede Sorte einmal allein (sortenZiel in wiederholen.js). */
const PLAN = ["vor", "rueck"], UEBEN = sortenZiel({ promille: "Promille", vor: "Endpreis gesucht", rabatt: "Rabatt und Skonto", rueck: "Einkaufspreis gesucht" }); let nr = 0, akt = null, soll = 0;
function ueben() {
  const art = PLAN[nr] || UEBEN.naechste() || wuerfel(Object.keys(ARTEN)), gefuehrt = nr < 2; let a; do a = ARTEN[art](); while (akt && a.kurz === akt.kurz); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; festIn($("ueb-gegeben")); const alt = $("a-ueben"); alt.replaceWith(alt.cloneNode(false));
  folge($("a-ueben"), a.schritte, { offen: true, ende: a.ende ?? null, zeig: i => { a.zeig(i); if (i < a.soll.length) soll = a.soll[i]; }, dann: (verraten, daneben, stufe) => UEBEN.erledigt(art, { gefuehrt, stufe }) });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 22 Erwisch ihn ---------- */
const PN = preise(25, 60, 25, 19);
zeichneTreppe($("b-erwisch-1"), ware(PN, { texte: ["25 €", "", "", "? €"] }));
erwisch([["Der Einkaufspreis ist 25 €.", "Diese Zeile stimmt. So viel bezahlt er dem Hersteller."], ["60 % + 25 % + 19 % = 104 %. Also kommen 104 % vom Einkaufspreis dazu.", null], ["104 % von 25 € sind 26 €.", "Ausgerechnet ist das richtig: 25 · 1,04 = 26. Aber darf er überhaupt 104 % von 25 € nehmen?"], ["25 € + 26 € = 51 €. Das schreibe ich auf das Schild.", "Der Preis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 2: "60 % vom Einkaufspreis, dann 25 % von den Selbstkosten, dann 19 % vom Nettoverkaufspreis.", 3: 0, 4: "" }, tipp: "Wovon nimmt man den Gewinn? Und wovon die Steuer?", ok: "Nur die 60 % gelten für den Einkaufspreis. Der Gewinn gilt für die Selbstkosten, die Steuer für den Nettoverkaufspreis. Mit 51 € hätte er wieder keine 3 € Gewinn." });

/* ---------- 23 Schluss ---------- */
const SE = $("b-ende"), NEU = { preis: "59,50 €", teile: [25, 15, 9.5, 10], px: 4.2 };
function schlussFilm(t) {
  const i = kleinst(Math.floor((t - 1500) / 1200), 0, 3), u = t < 1500 ? 0 : (t - 1500) / 1200 - i, w = k => k < i ? 1 : k > i || i > 2 ? 0 : weich(u, .3, .32), f = k => k < i ? 1 : k > i || i > 2 ? 0 : kleinst((u - .66) / .16, 0, 1) ** 2, aus = t > 5100;
  laden(SE, { ...NEU, pulli: aus ? 0 : 1, kunde: weich(t, 500, 700), hoch: weich(t, 200, 1100), zug: [0, 1, 2].map(w), fall: [0, 1, 2].map(f), zettel: [0, 1, 2].map(k => k < i ? 1 : t > 1500 && k === i ? weich(u, .02, .2) : 0), arm: !aus && t > 1500 && i < 3 ? [i, weich(u, 0, .28)] : null, prof: { wie: aus ? ["sitzt", { gesicht: "stolz" }] : t > 1500 && u > .3 ? "erschrickt" : "steht" }, rest: aus ? "bleiben: 10 €" : "" });
  $("blase-ende").hidden = !profAn || t < 5600; name(SE, "Der Professor verkauft den Pulli jetzt für 59,50 Euro. Wieder ziehen drei Hände Geld aus dem Stapel: 25 Euro, 15 Euro und 9,50 Euro. Diesmal bleiben 10 Euro.");
}
folge($("a-ende"), [
  { frage: "Wie hoch sind die Selbstkosten?", einheit: "€", wert: 40, ok: "60 % von 25 € sind 15 €. 25 € + 15 € = 40 €.", fehler: [[15, "Das sind nur die Geschäftskosten. Zähl den Einkaufspreis dazu."], [85, "60 % sind nicht 60 €."]], sonst: "Rechne 60 % von 25 € aus und zähl sie dazu.", hilfen: ["60 % von 25 €: 25 € · 0,6 = 15 €.", "25 € + 15 € = 40 €."] },
  { frage: "Die Selbstkosten sind 40 €. Wie hoch ist der Nettoverkaufspreis?", einheit: "€", wert: 50, ok: "25 % von 40 € sind 10 €. 40 € + 10 € = 50 €.", fehler: [[46.25, "Du hast 25 % vom Einkaufspreis genommen. Der Gewinn gilt für die Selbstkosten, 40 €."], [10, "Das ist nur der Gewinn. Zähl die Selbstkosten dazu."], [65, "25 % sind nicht 25 €."]], sonst: "Rechne 25 % von 40 € aus und zähl sie dazu.", hilfen: ["25 % ist ein Viertel: 40 € : 4 = 10 €.", "40 € + 10 € = 50 €."] },
  { frage: "Der Nettoverkaufspreis ist 50 €. Auf dem Preisschild steht der Endpreis. Wie hoch ist der Endpreis?", einheit: "€", wert: 59.5, ok: "19 % von 50 € sind 9,50 €. 50 € + 9,50 € = 59,50 €. Davon bleiben ihm 10 € statt 2 €.", fehler: [[51, "Das ist der falsche Preis vom Professor."], [9.5, "Das ist nur die Steuer. Zähl die 50 € dazu."], [69, "19 % sind nicht 19 €."], [53.5, "Für einen Pulli gelten 19 %, nicht 7 %."], [40.5, "Die Steuer kommt dazu, sie wird nicht abgezogen."]], sonst: "Rechne 19 % von 50 € aus und zähl sie dazu.", hilfen: ["19 % von 50 €: 50 € · 0,19 = 9,50 €.", "50 € + 9,50 € = 59,50 €."] }],
  { ende: 59.5, zeig: i => { if (i < 3) return zeichneTreppe(SE, ware(PN, { texte: ["25 €", i ? "40 €" : "? €", ["", "? €", "50 €"][i], ["", "", "? €"][i]], neu: i ? ["z" + i] : [] })); $("schluss").hidden = false; $("ende-titel").textContent = "Geschafft. An diesem Pulli verdient der Laden 10 €."; $("ende-text").hidden = true; $("blase-ende").textContent = "Professor Daumen: „10 € verdient! Dafür kaufe ich mir jetzt so einen Pulli.“"; spiel(SE, 5700, schlussFilm); } });

/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-rueck-1", { gesicht: "verlegen", satz: "„Ich habe 15,83 € Steuer bezahlt. Das Finanzamt hat sich bedankt.“" });
nachAntwort("a-promille-3", { gesicht: "erschrocken", seite: "links", satz: "„Ich habe 3 % bezahlt. Das waren 1200 €.“" });
nachAntwort("zeilen-text", { gesicht: "erschrocken", satz: "„51 € steht schon auf 200 Schildern.“" });
starten();
