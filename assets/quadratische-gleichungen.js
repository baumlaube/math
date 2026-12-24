"use strict";
/* Lektion Quadratische Gleichungen: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: a und x² orange, b und die Streifen blau, c grün, Ecke und Lösungen lila. */
const LILA = "var(--z)", BLAU = "var(--gross)", OR = "var(--klein)", GRUEN = "var(--gut)", TX = "var(--text)";
const leeren = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const kreis = (x, y, r, fill) => el("circle", { cx: x, cy: y, r, fill });
const nw = t => `<span class="nowrap">${t}</span>`, um = t => `<span class="um">| ${t}</span>`, W = t => `√<span class="ol">${t}</span>`;
/* Schrift im Freien: gleiche Farben im hellen und im dunklen Modus */
const imBild = (p, t, farbe = "#24221f", anker = "middle") => { const e = schrift(p, t, "", anker); e.style.fill = farbe; e.style.stroke = "#fff"; return e; };
/* Eine Zeile mit bunten Teilen: "Text" oder ["Text", Farbe] */
const bunt = (p, teile, px = 46, anker = "middle") => { const e = gross(schrift(p, null, "", anker), px); for (const t of teile) { const s = el("tspan", {}, typeof t === "string" ? t : t[0]); if (typeof t !== "string") s.style.fill = t[1]; e.append(s); } e.setAttribute("xml:space", "preserve"); e.style.whiteSpace = "pre"; return e; };
/* Gleichungen schreiben */
const inKlammer = v => v < 0 ? `(${zahl(v)})` : zahl(v), plus = v => v < 0 ? `− ${zahl(-v)}` : `+ ${zahl(v)}`;
const vorX = (k, x) => `${k === 1 ? "" : k === -1 ? "−" : zahl(k)}${x}`, dazu = (k, x) => k ? ` ${k < 0 ? "−" : "+"} ${Math.abs(k) === 1 && x ? "" : zahl(Math.abs(k))}${x}` : "";
const linkeSeite = (a, b, c) => vorX(a, "x²") + dazu(b, "x") + dazu(c, ""), gl = (a, b, c) => linkeSeite(a, b, c) + " = 0";
const glBunt = (a, b, c) => [[vorX(a, "x²"), OR], [dazu(b, "x"), BLAU], [dazu(c, ""), GRUEN], " = 0"];

/* ---------- Eingabe: eine oder mehrere Zahlen, wie bei x² = 25 ----------
   Liest „5 und −5“, „-5; 5“, „±5“, „x₁ = 5, x₂ = −5“. Komma vor einer Stelle ist ein Dezimalkomma, sonst trennt es. */
function liesZahlen(t) {
  const s = t.replace(/[−–—‐‑]/g, "-").replace(/\+\s*\/?\s*-/g, "±").replace(/[a-z]\s*_?[12₁₂]?\s*=/gi, " ").replace(/(\d)\.(\d)/g, "$1,$2"), aus = [];
  for (const m of s.matchAll(/(±)?\s*([-+])?\s*(\d+(?:,\d+)?)/g)) { const v = +m[3].replace(",", ".") * (m[2] === "-" ? -1 : 1) + 0; aus.push(v); if (m[1]) aus.push(-v + 0); }
  return [...new Set(aus)];
}
/* auch: { wert, ok } ist das Ergebnis eines anderen richtigen Wegs und zählt als gelöst. soll: alle richtigen Zahlen. fehler: [{ wert, text }], das Vorzeichen zählt. probe(v): Satz zur Probe einer falschen Zahl. fehlt(da): Satz, wenn noch eine Lösung fehlt.
   mehrere: Die Frage verlangt alle Lösungen. Fehlt eine, bleibt die gefundene stehen und das Feld wird leer. */
let offenJetzt = null; // die noch gesuchte Zahl, für tools/pruefen.mjs
const NOCHEINE = () => "Rechne auch mit dem anderen Zeichen von ±.";
function zahlen(ziel, { frage, soll, einheit = "", mehrere = soll.length > 1, tol = .001, ok, fehler = [], sonst = "", probe, fehlt = NOCHEINE, kein = "Hier passt mindestens eine Zahl. Rechne noch einmal nach.", hilfen, auch, dann, offen = false }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe"><span class="gefunden" hidden></span><input type="text" class="${mehrere ? "breit" : ""}" inputmode="decimal" autocomplete="off" aria-label="Deine Antwort${einheit ? " in " + einheit : ""}">${einheit ? `<span>${einheit}</span>` : ""}
    <span class="tasten"><button type="button" aria-label="Minus einfügen">−</button>${mehrere ? '<button type="button" aria-label="Plus oder minus einfügen">±</button><button type="button">und</button>' : ""}</span>
    ${mehrere ? '<span class="hinweis-klein">Mehrere Zahlen trennst du mit „und“.</span>' : ""}<button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), da = [], schon = box.querySelector(".gefunden"), passt = v => soll.find(s => nahe(s, v, tol));
  let feld = box.querySelector("input"), versuche = 0, stufe = 0, zu = false; const rest = () => soll.find(s => !da.includes(s)); if (ziel.id === "a-ueben") offenJetzt = rest;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  box.querySelectorAll(".tasten button").forEach(b => { b.onpointerdown = e => e.preventDefault(); // das Feld behält den Cursor, die Tastatur bleibt offen
    b.onclick = () => { if (zu) return; const t = b.textContent === "und" ? " und " : b.textContent; feld.focus({ preventScroll: true }); feld.setRangeText(t, feld.selectionStart, feld.selectionEnd, "end"); }; });
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (/√|wurzel/i.test(feld.value)) return zeig("<p>Rechne die Wurzel noch aus. Tipp die Zahl ein.</p>", "hinweis");
    if (/kein/i.test(feld.value)) return zeig(`<p>${kein}</p>`, "hinweis");
    const n = liesZahlen(feld.value); if (!n.length) return zeig("<p>Tipp bitte eine Zahl ein, zum Beispiel 8 oder −8.</p>", "hinweis");
    if (auch && n.length === 1 && nahe(n[0], auch.wert, .001)) { soll = n; ok = auch.ok; }
    const gut = n.map(passt).filter(v => v !== undefined), falsch = n.filter(v => passt(v) === undefined);
    if (!falsch.length) {
      const neu = gut.filter(v => !da.includes(v)); da.push(...neu);
      if (da.length === soll.length) {
        if (mehrere) { schon.hidden = true; feld.value = da.map(v => zahl(v)).join(" und "); }
        zu = true; feld.readOnly = true; box.classList.add("geloest"); box.querySelector(".haupt").hidden = h.hidden = true; box.querySelector(".tasten").hidden = true; box.querySelector(".hinweis-klein")?.remove();
        zeig(`<p><strong>Richtig.</strong> ${ok}</p>`, "ok"); if (!offen) geloest(ziel, aus); dann && dann(versuche, stufe, ok); return;
      }
      // Eine Lösung stimmt, die andere fehlt: gefundene stehen lassen, neues leeres Feld
      const leer = feld.cloneNode(); leer.value = ""; feld.replaceWith(leer); feld = leer; schon.hidden = false; schon.textContent = `Gefunden: ${da.map(v => zahl(v)).join(" und ")}`; feld.focus({ preventScroll: true });
      return zeig(neu.length ? `<p>${zahl(da[0])} passt. Gefragt sind aber alle Zahlen, und eine fehlt noch. ${fehlt(da[0])}</p>` : `<p>${zahl(da[0])} hast du schon gefunden. Es fehlt noch eine andere Zahl. ${fehlt(da[0])}</p>`, "hinweis");
    }
    versuche++;
    const v = falsch[0], f = fehler.find(x => nahe(v, x.wert, x.tol ?? .02));
    let t = `<p>${gut.length ? `${zahl(gut[0])} passt. ${zahl(v)} passt nicht. ` : ""}${f ? f.text : sonst}${!f && probe ? " " + probe(v) : ""}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + hilfeText(); }
    zeig(t, "hinweis"); feld.select();
  };
}
/* Mehrere Zahlenfragen nacheinander auf einer Seite. Nur der letzte Schritt schließt sie ab. */
function schritte(ziel, liste, i = 0, vorher = "") {
  const s = liste[i], letzter = i === liste.length - 1;
  zahlen(ziel, { ...s, offen: !letzter || s.offen, frage: (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + `Schritt ${i + 1} von ${liste.length}: ` + s.frage,
    dann: (v, h, ok) => { s.dann?.(v, h); if (!letzter) { schritte(ziel, liste, i + 1, ok); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel); } } });
}
/* Hilfe zum Aufklappen für eine Auswahlfrage: ein Satz je Druck */
function hilfeDazu(ziel, saetze) {
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), b = document.createElement("button"); let n = 0;
  b.type = "button"; b.className = "hilfe"; b.innerHTML = `${symbol("lightbulb")}<span>Hilf mir</span>`; b.style.marginTop = ".6rem"; aus.before(b);
  b.onclick = () => { if (box.classList.contains("geloest")) return; n++; aus.className = "antwort hinweis"; aus.innerHTML = saetze.slice(0, n).map(t => `<p>${t}</p>`).join(""); if (n === saetze.length) b.hidden = true; else b.lastChild.textContent = "Noch ein Schritt"; inSicht(aus); };
}

/* ---------- Rechnen und typische Irrwege ---------- */
const D = (a, b, c) => b * b - 4 * a * c;
const dText = (a, b, c) => nw(`${inKlammer(b)}² − 4 · ${a} · ${inKlammer(c)}`), dWert = (a, b, c) => nw(`${b * b} ${plus(-4 * a * c)} = ${zahl(D(a, b, c))}`);
const probeMit = (a, b, c) => v => `Probe mit ${zahl(v)}: Links kommt ${zahl(a * v * v + b * v + c)} heraus, es muss aber 0 sein.`;
/* Irrwege ordnen: nichts, was richtig ist, und nichts doppelt */
const sauber = (alle, soll) => alle.filter((f, i) => Number.isFinite(f.wert) && !soll.some(s => Math.abs(f.wert - s) < .03) && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .03));
function dFehler(a, b, c) {
  const p = 4 * a * c, d = D(a, b, c), w = Math.sqrt(d), minus = c < 0 ? `Achte auf die Vorzeichen bei − 4 · ${a} · ${inKlammer(c)}: Minus mal minus ergibt plus.` : `Achte auf die Vorzeichen: ${c} ist positiv, also ziehst du 4 · ${a} · ${c} ab.`, quadrat = b < 0 ? `b² ist ${inKlammer(b)} · ${inKlammer(b)} = ${b * b}, also positiv. Am Taschenrechner brauchst du die Klammer.` : `b² ist ${b} · ${b} = ${b * b}, also positiv.`;
  return sauber([{ wert: b * b + p, text: minus }, { wert: -b * b - p, text: quadrat }, { wert: -b * b + p, text: quadrat + " " + minus }, { wert: b * b - a * c, text: "Du hast die 4 vergessen. In der Formel steht 4ac." }, { wert: b * b - 4 * c, text: `Du hast a vergessen. Hier ist a = ${a}.` }, { wert: 2 * b - p, text: `b² heißt ${inKlammer(b)} · ${inKlammer(b)}, nicht mal 2.` },
    { wert: w, text: `${zahl(w)} ist schon die Wurzel. Gefragt ist zuerst die Zahl unter der Wurzel.` }, ...[(-b + w) / 2 / a, (-b - w) / 2 / a].map(v => ({ wert: v, text: `${zahl(v)} ist schon eine Lösung der Gleichung. In diesem Schritt ist erst die Zahl unter der Wurzel gefragt.` }))], [d]);
}
function lFehler(a, b, c) {
  const w = Math.sqrt(D(a, b, c)), n = 2 * a, vz = `Achte auf −b: b ist ${zahl(b)}, also ist −b = ${zahl(-b)}.`, durch = `Der Bruch fehlt noch: Teile am Ende durch 2a, also durch ${n}.`, ganz = `Der Bruchstrich gilt für alles, was oben steht. Rechne zuerst oben fertig, dann teile durch ${n}.`, d = `Du hast die Wurzel vergessen: √${w * w} = ${zahl(w)}.`;
  return sauber([...[1, -1].map(s => ({ wert: (b + s * w) / n, text: vz })), ...[1, -1].map(s => ({ wert: -b + s * w, text: durch })), ...(a > 1 ? [1, -1].map(s => ({ wert: (-b + s * w) / 2, text: `Unten steht 2a. a ist ${a}, also teilst du durch ${n}.` })) : []), ...[1, -1].map(s => ({ wert: -b + s * w / n, text: ganz })), ...[1, -1].map(s => ({ wert: (-b + s * w * w) / n, text: d })), { wert: w, text: `${zahl(w)} ist die Wurzel. Setz sie jetzt in die Formel ein.` }], [(-b + w) / n, (-b - w) / n]);
}
/* Bis Seite „Zwei, eine, keine“ heißt es „Zahl unter der Wurzel“, danach hat sie den Namen D */
let mitD = false;
const dFrage = a => (a > 1 ? `Rechne mit a = ${a}. ` : "") + (mitD ? "Wie groß ist D = b² − 4ac, die Zahl unter der Wurzel?" : "Wie groß ist die Zahl unter der Wurzel, b² − 4ac?"), dBild = () => mitD ? "D = ?" : "b² − 4ac = ?";
/* Wer zuerst alles durch a teilt, rechnet auch richtig */
const geteilt = (a, b, c) => { const d = D(a, b, c) / a / a; return a > 1 ? { wert: d, ok: `${zahl(d)} stimmt, wenn du zuerst die ganze Gleichung durch ${a} teilst. Auch dieser Weg führt zu denselben Lösungen. Mit a = ${a} sind es ${dText(a, b, c)} = ${dWert(a, b, c)}, die Wurzel daraus ist ${zahl(Math.sqrt(D(a, b, c)))}. So rechnen wir hier weiter.` } : undefined; };
const durchA = (a, b, c) => { const g = geteilt(a, b, c); return g ? [{ wert: g.wert, text: `${zahl(g.wert)} ist die Zahl unter der Wurzel, wenn du zuerst durch ${a} teilst. Auch dieser Weg stimmt. Zieh jetzt die Wurzel und rechne weiter bis zu x.` }] : []; };
const oben = (b, s, w) => `${zahl(-b)} ${s} ${zahl(w)}`;
function lHilfen(a, b, c) { const w = Math.sqrt(D(a, b, c)), n = 2 * a, x1 = (-b + w) / n, x2 = (-b - w) / n;
  return [`√${w * w} = ${zahl(w)}. Und −b ist ${zahl(-b)}, denn b ist ${zahl(b)}.`, `Einsetzen: ${nw("x₁,₂ = " + bruch(oben(b, "±", w), n))}`, `Mit plus: ${nw(`(${oben(b, "+", w)}) : ${n} = ${zahl(x1)}`)}. Mit minus: ${nw(`(${oben(b, "−", w)}) : ${n} = ${zahl(x2)}`)}.`]; }
const abc = (a, b, c) => `Lies ab: ${nw(`a = ${a}`)}, ${nw(`b = ${zahl(b)}`)}, ${nw(`c = ${zahl(c)}`)}.`;
const dHilfen = (a, b, c) => [abc(a, b, c), mitD ? `D = b² − 4ac, also ${dText(a, b, c)}.` : `Unter der Wurzel steht b² − 4ac, also ${dText(a, b, c)}.`, `${dWert(a, b, c)}.`];
/* Die zwei Schritte jeder Formelaufgabe */
const formelSchritte = (a, b, c, vor = []) => { const w = Math.sqrt(D(a, b, c)), n = 2 * a;
  return [{ frage: dFrage(a), auch: geteilt(a, b, c), soll: [D(a, b, c)], ok: `${dText(a, b, c)} = ${dWert(a, b, c)}. Die Wurzel daraus ist ${zahl(w)}.`, fehler: dFehler(a, b, c), sonst: `Rechne b² − 4ac aus: ${dText(a, b, c)}.`, hilfen: [...vor, ...dHilfen(a, b, c)] },
    { frage: `Gib alle Lösungen von ${nw(gl(a, b, c))} an.`, soll: [(-b + w) / n, (-b - w) / n], ok: loesungsSatz(a, b, c), fehler: lFehler(a, b, c), sonst: "", probe: probeMit(a, b, c), hilfen: lHilfen(a, b, c) }]; };
function loesungsSatz(a, b, c) { const w = Math.sqrt(D(a, b, c)), n = 2 * a, x = [(-b + w) / n, (-b - w) / n]; return `${nw(`(${oben(b, "+", w)}) : ${n} = ${zahl(x[0])}`)} und ${nw(`(${oben(b, "−", w)}) : ${n} = ${zahl(x[1])}`)}. Im Heft: ${nw(`x₁ = ${zahl(x[0])}, x₂ = ${zahl(x[1])}`)}.`; }

/* ---------- Der Schulhof schräg von vorn. X nach rechts, Y nach hinten, in Metern ----------
   L, B: Länge und Breite der Bahn. rand: so viel vom Rand ist gestrichen (0 bis 1). voll: so viel der Bahn ist gestrichen, von links. felder: so viele einzelne Quadratmeter sind blau.
   mass: [Text Länge, Text Breite], eimer: Text, kegel: Weg der Kegel nach dem Treffer (null = keine) */
const ORT = (X, Y, hoch = 0) => [44 + X * 50 + Y * 25, 432 - Y * 34 - hoch], FARBE = "#2f7fc4", RAND = .628; // Rand so breit, dass er bei 10 m mal 4 m genau 16 m² hat
const viereck = (X, Y, X2, Y2, attr) => el("polygon", { points: punkte([ORT(X, Y), ORT(X2, Y), ORT(X2, Y2), ORT(X, Y2)]), ...attr });
const EIMER = '<path d="M-26 -44L-20 0H20L26 -44Z" fill="#9aa3b0" stroke="#4a5260" stroke-width="3"/><ellipse cy="-44" rx="26" ry="8" fill="#2f7fc4" stroke="#4a5260" stroke-width="3"/><path d="M-26 -44Q0 -92 26 -44" fill="none" stroke="#4a5260" stroke-width="3"/>';
const KEGEL = '<path d="M-7 0Q-12 -14 -4 -26Q-7 -38 0 -39Q7 -38 4 -26Q12 -14 7 0Z" fill="#fff" stroke="#24221f" stroke-width="2.5"/><path d="M-4 -27h8" stroke="#d6402b" stroke-width="4"/>';
function hof(svg, { L = 10, B = 4, rand = 0, voll = 0, felder = 0, mass = [], eimer = null, kegel = null, nach } = {}) {
  const add = leeren(svg, 510), b = RAND; add(rechteck(0, 0, 720, 260, { fill: "#cdeafc" })); add(kreis(424, 50, 26, "#ffd23f"));
  add(rechteck(0, 176, 720, 90, { fill: "#d98f6a" })); for (let i = 0; i < 9; i++) add(rechteck(24 + i * 80, 194, 38, 40, { fill: "#cfe8ff", stroke: "#8f4d35", "stroke-width": 3 })); add(rechteck(0, 254, 720, 256, { fill: "#c9c5bc" }));
  add(viereck(0, 0, L, B, { fill: "#dedad1" }));
  const f = { fill: FARBE }; if (voll) add(viereck(0, 0, L * voll, B, f));
  for (let i = 0; i < Math.min(felder, L * B); i++) { const X = Math.floor(i / B), Y = i % B; add(viereck(X, Y, X + 1, Y + 1, { ...f, stroke: "#dedad1", "stroke-width": 2 })); }
  let s = rand * (2 * L + 2 * B - 4 * b); for (const [l, m] of [[L, k => [0, 0, k, b]], [B - b, k => [L - b, b, L, b + k]], [L - b, k => [L - b, B - b, L - b - k, B]], [B - 2 * b, k => [0, B - b, b, B - b - k]]]) { if (s <= 0) break; add(viereck(...m(Math.min(s, l)), f)); s -= l; }
  add(viereck(0, 0, L, B, { fill: "none", stroke: "#fff", "stroke-width": 4 }));
  const ms = { stroke: "#24221f", "stroke-width": 3 }; if (mass[0]) { const [p, q] = [ORT(0, 0), ORT(L, 0)], y = 454; add(linie([p[0], y], [q[0], y], ms)); for (const x of [p[0], q[0]]) add(linie([x, y - 9], [x, y + 9], ms)); add(imBild([(p[0] + q[0]) / 2, 484], mass[0], "#1259a8")); }
  if (mass[1]) { const p = ORT(L, 0), q = ORT(L, B); add(linie([p[0] + 16, p[1]], [q[0] + 16, q[1]], ms)); for (const r of [p, q]) add(linie([r[0] + 7, r[1]], [r[0] + 25, r[1]], ms)); add(imBild([(p[0] + q[0]) / 2 + 30, (p[1] + q[1]) / 2 + 8], mass[1], "#8a1660", "start")); }
  if (kegel !== null) for (let i = 0; i < 9; i++) { const X = L - .3 - (i % 3) * .35, Y = B / 2 - .7 + Math.floor(i / 3) * .7, u = kegel; add(el("g", { transform: `translate(${ORT(X, Y)[0] + u * (30 + 9 * (i % 4))} ${ORT(X, Y)[1] - 150 * u * (1 - u) * (1 + i % 3 * .5) + u * (i % 3 * 9 - 6)}) rotate(${u * (i % 2 ? 90 : -90)})` })).innerHTML = KEGEL; }
  if (eimer) { add(el("g", { transform: "translate(38 330)" })).innerHTML = EIMER; add(imBild([68, 306], eimer, "#1259a8", "start")); }
  nach?.(add); return add;
}
/* Rolle in beiden Händen; so liegt er in der Farbe. profHaltung macht die Hose wieder normal, darum blaueHose immer danach */
const LAG = ["steht", { arm: [140, 172, 1.2], arm2: [-120, -150], bein1: [30, -30], bein2: [-8, 14], gesicht: "verlegen" }];
const profFigur = (svg, wie = "steht") => { const g = el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(wie); svg.append(g); return g; };
const stelle = (g, p, gr = .8, blick = 1, dreh = 0) => g.setAttribute("transform", `translate(${p[0]} ${p[1]}) rotate(${dreh}) scale(${gr * blick} ${gr})`);
const blaueHose = g => g.querySelectorAll(".bein1 path:first-child, .bein2 path:first-child").forEach(e => e.setAttribute("stroke", FARBE));
const zeit = (ms, f, alt = () => false) => new Promise(g => { if (ruhig) { f(1); return g(); } const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
/* ---------- Der Film: gezeichnet nach entwurf/drehbuecher/quadratische-gleichungen.md, Bild 390 × 260 ----------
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
  const tafel = (x, y, b, h, beine = 0) => gruppe({}, ...(beine ? [zug(`M${x + b * .14} ${y + h}V${y + h + beine}M${x + b * .86} ${y + h}V${y + h + beine}`, "#7a4b2a", 7)] : []), el("rect", { x, y, width: b, height: h, rx: 5, fill: "#2c5446", stroke: "#8a5a32", "stroke-width": 6 }));
  function denkblase({ x, y, b, h, kopf }, ...inhalt) { const g = el("g"), m = .5; gedankenblase(t => g.append(gruppe({ transform: `scale(${m})` }, t)), { x: x / m, y: y / m, b: b / m, h: h / m, kopf: kopf.map(v => v / m) }); g.append(...inhalt); return g; }
  const schrift2 = (x, y, t, gr = 16, farbe = "#24221f", anker = "middle") => zahlwert(x, y, t, gr, farbe, { "text-anchor": anker }), kasten = (x, y, b, h, fill, mehr = {}) => el("rect", { x, y, width: b, height: h, fill, ...mehr });
  Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779";
    return { zuckt: `<ellipse cx="-10.4" cy="-116" rx="6.6" ry="8" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="-11" cy="-115.6" r="1.8" fill="#1d1a19"/><path d="M-1.4-115.4Q4.6-111 10.8-115.8Q9.6-109.6 4.6-109.6Q-.4-109.6-1.4-115.4Z" fill="#fff" stroke="${R}" stroke-width="1"/><circle cx="4" cy="-112.6" r="1.7" fill="#1d1a19"/><path d="M-2-115.4Q4.6-124 11.2-115.8Q4.6-111-2-115.4Z" fill="#e9b48c" stroke="${R}" stroke-width="1.2"/>` + s("M-17-127.6q4-3.6 9-1.4M0-122.4q5-1 10.6-4.4", G, 2.8) + s("M13.4-119l3.4-2M14-115.8h3.8M13.4-112.8l3.2 1.8", "#c22a22", 1.5) + `<path d="M-11.6-101.4Q-2-96.4 10.4-104Q7-90.4-1.8-90.6Q-9.6-91-11.6-101.4Z" fill="#fff" stroke="${R}" stroke-width="1.4"/>` + s("M-10-97.4Q-1.6-93.4 8.8-98.4", R, .9),
      kuss: s("M-13.6-115.6q3.4 3 7 0M0-115.6q3.8 3.2 8 0", R, 2) + s("M-14-122.6q3-2.4 6.4-1M.4-123.6q4-2.6 7.6 0", G, 2.6) + `<path d="M-6.4-100.2q3-2.6 4.6.4q3-1.8 2.8 1.2q-.6 1.6-2 1.6q1.6 1.2.2 3q-2.4 1.6-4.4-.8z" fill="#c9675c" stroke="${R}" stroke-width="1"/>`,
      ratlos: `<ellipse cx="-9.8" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="-11" cy="-114" r="2" fill="#1d1a19"/><ellipse cx="4" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="2.6" cy="-114" r="2" fill="#1d1a19"/>` + s("M-15-122.4l7-1.6M.4-128.4q4.4-3 8 .4", G, 2.6) + s("M-8.4-97.4q3-3 5.6-.6t5.6-1.6", R, 1.9) }; })());
  Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779", a = x => `<ellipse cx="${x}" cy="-116" rx="6.4" ry="7.8" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="${x - 4}" cy="-115.4" r="2.2" fill="#1d1a19"/>`;
    return { hoeflich: a(-10.2) + a(4.6) + s("M-17.4-124.2L-8-129M1.6-129.4L11-124.8", G, 2.8) + s("M-6.6-98.6Q-3-95.8 1-98.8M-7.6-99.6l1.4 1.4M1.8-99.8l-1.2 1.4", R, 1.8) + `<path d="M12.6-126q-3.4 5.4 0 6.8q3.6-1.4 0-6.8z" fill="#a9dcf5" stroke="#3f8fd2" stroke-width="1"/>`,
      angestrengt: s("M-14-118l6 2.4l-6 2.4M9-118.4l-7 2.6l7 2.4", R, 2) + s("M-15-121.6l8 2M.4-119.8l9-2.4", G, 2.8) + `<path d="M-9.4-101.4H5.4V-94.6H-9.4Z" fill="#fff" stroke="${R}" stroke-width="1.3" stroke-linejoin="round"/>` + s("M-9-98H5M-5.6-101.2V-94.8M-2-101.2V-94.8M1.8-101.2V-94.8", R, .9) }; })());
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
  const schweiss = (...p) => gruppe({}, ...p.map(([x, y, m = 1, w = 0]) => flaeche("M0-8Q7 2 0 6Q-7 2 0-8Z", "#a9dcf5", { transform: `translate(${x} ${y}) rotate(${w}) scale(${m})`, stroke: "#3f8fd2", "stroke-width": 1.4 })));
  const vieleck = (p, fill, mehr = {}) => flaeche("M" + p.map(q => q.map(v => v.toFixed(1)).join(" ")).join("L") + "Z", fill, { "stroke-linejoin": "round", ...mehr });
  const sprechkasten = (x, y, b, h, spitze, ...innen) => { const cx = x + b / 2, cy = y + h / 2, d = Math.hypot(spitze[0] - cx, spitze[1] - cy), n = [-(spitze[1] - cy) / d * 9, (spitze[0] - cx) / d * 9]; return gruppe({}, kasten(x, y, b, h, "#fff", { rx: 12, stroke: "#24221f", "stroke-width": 2.4 }), flaeche(`M${cx + n[0]} ${cy + n[1]}L${spitze}L${cx - n[0]} ${cy - n[1]}Z`, "#fff", { stroke: "#24221f", "stroke-width": 2.4, "stroke-linejoin": "round" }), kasten(x + 1.2, y + 1.2, b - 2.4, h - 2.4, "#fff", { rx: 11 }), ...innen); };
  const hofort = ({ x, y, m }, X, Y, hoch = 0) => [x + (X + Y * .5) * m, y - (Y * .68 + hoch) * m], BAHNBLAU = "#2f7fc4";
  const hofeck = (o, X, Y, X2, Y2, f, mehr) => vieleck([[X, Y], [X2, Y], [X2, Y2], [X, Y2]].map(p => hofort(o, ...p)), f, mehr);
  const schulhof = (y = 96) => gruppe({}, kasten(0, 0, 390, 260, "#cdeafc"), kasten(0, y - 54, 390, 56, "#d98f6a"), ...Array.from({ length: 8 }, (_, i) => kasten(14 + i * 50, y - 42, 24, 26, "#cfe8ff", { stroke: "#8f4d35", "stroke-width": 2 })), kasten(0, y, 390, 260 - y, "#c9c5bc"));
  const kegelkugel = (x, y, r) => gruppe({}, el("circle", { cx: x, cy: y - r, r, fill: "#d6402b", stroke: RAND, "stroke-width": Math.max(1.6, r * .12) }), ...[[-.25, -.35], [.15, -.5], [.1, -.1]].map(([a, b]) => el("circle", { cx: x + a * r, cy: y - r + b * r, r: r * .11, fill: "#5e1712" })));
  const eimer16 = (x, y, m = 1, voll = true, dreh = 0) => gruppe({ transform: `translate(${x} ${y}) rotate(${dreh}) scale(${m})` }, zug("M-28-50Q0-88 28-50", "#4a5260", 3), flaeche("M-30-52L-23 0H23L30-52Z", "#aeb6c1", { stroke: "#4a5260", "stroke-width": 2.6 }), el("ellipse", { cx: 0, cy: -52, rx: 30, ry: 8, fill: voll ? BAHNBLAU : "#59616d", stroke: "#4a5260", "stroke-width": 2.6 }), kasten(-23, -38, 46, 30, "#fff", { rx: 2, stroke: "#4a5260", "stroke-width": 1.4 }), schrift2(0, -30, "für", 11), schrift2(0, -17, "16 m²", 15, "#1259a8"));
  const farbrolle = (h, z) => gruppe({}, linie(h, z, { stroke: "#7a4b2a", "stroke-width": 5 }), kasten(z[0] - 13, z[1] - 6, 26, 12, "#5b9fd8", { rx: 5, stroke: "#24221f", "stroke-width": 2 }));
  const farbdecke = (o, X0, Y0, L, { F = 16, falten = false, alt = 0 } = {}) => { const br = F / L, g = gruppe({ "data-mass": `Farbe ${zahl(L, 2)} m × ${zahl(br, 2)} m = ${zahl(L * br, 1)} m²` }); if (alt) g.append(hofeck(o, X0, Y0 - (alt - br) / 2, X0 + alt, Y0 + br + (alt - br) / 2, "none", { stroke: "#1259a8", "stroke-width": 2.4, "stroke-dasharray": "7 6" })); g.append(hofeck(o, X0, Y0, X0 + L, Y0 + br, BAHNBLAU, { stroke: "#1b5a93", "stroke-width": 2 })); if (falten) for (const q of [.25, .5, .75]) g.append(zug(`M${hofort(o, X0 + L * .55, Y0 + br * q)}L${hofort(o, X0 + L * .97, Y0 + br * (.5 + (q - .5) * .55))}`, "#8fc0ea", 2)); return g; };
  const lauf = (t, ab, ms) => Math.min(Math.max((t - ab) / ms, 0), 1), weich = (t, ab, ms) => { const u = lauf(t, ab, ms); return u * u * (3 - 2 * u); }, von = (a, b, u) => a + (b - a) * u, blass = (op, ...teile) => gruppe({ opacity: op }, ...teile);
  const male = (svg, f, t = 1e9) => { svg.replaceChildren(); f(e => e && svg.append(e), t); };
  // Die Farbe bedeckt in jedem Bild genau 16 m²: farbdecke rechnet die Breite aus der Länge. In der Denkblase stimmen die Seiten absichtlich nicht im Verhältnis. Nie zu sehen: 2 m, 8 m, die Gleichung.
  const bahnfrage = (x, y, m = 1) => gruppe({ transform: `translate(${x} ${y}) scale(${m})` }, kasten(-66, -22, 132, 42, "#9cc6ec", { stroke: "#1259a8", "stroke-width": 2.5 }), zahlwert(-84, -1, "?", 34, LILA), zug("M-66-22V20", LILA, 5), zug("M-24-22V20", "#1259a8", 2, { "stroke-dasharray": "4 4" }), schrift2(21, 0, "16 m²", 22, "#0d3f78"), zug("M-24 29H66M-24 24v10M66 24v10", "#1259a8", 3), schrift2(2, 45, "6 m länger als breit", 16, "#1259a8"));
  const wunsch = (x, y) => gruppe({ transform: `translate(${x} ${y})` }, kasten(-62, -14, 124, 28, "#9cc6ec", { stroke: "#1259a8", "stroke-width": 2.5 }), zug("M-24-14V14", "#1259a8", 2, { "stroke-dasharray": "4 4" }), zug("M-24 22H62M-24 17v10M62 17v10", "#1259a8", 3), schrift2(0, 39, "6 m länger als breit", 15, "#1259a8"));
  /* Gelbes Maßband, rollt sich von A bis u ab */
  const gelbband = (A, C, u, t, tx, ty) => { if (!u) return null; const E = [von(A[0], C[0], u), von(A[1], C[1], u)]; return gruppe({}, linie(A, E, { stroke: "#24221f", "stroke-width": 14 }), linie(A, E, { stroke: "#ffd21f", "stroke-width": 10.5 }), linie(A, E, { stroke: "#24221f", "stroke-width": 5, "stroke-dasharray": "1.6 9.4", transform: "translate(0 2.6)" }), u === 1 && kasten(tx - 25, ty - 14, 50, 28, "#fff", { rx: 4, stroke: "#24221f", "stroke-width": 1.8 }), u === 1 && schrift2(tx, ty + 1, t, 21)); };
  const kugelrollt = (x, y, r) => gruppe({}, el("ellipse", { cx: x + 3, cy: y + r * .82, rx: r, ry: r * .3, fill: "#24221f", opacity: .25 }), gruppe({ transform: `translate(${x} ${y}) rotate(${(x / r) * 180 / Math.PI})` }, kegelkugel(0, r, r)));
  const zieht = (b, t, O, L, kind1, dreh) => { // Er zieht die Farbe wie eine Decke. Gestrichelt liegt noch das alte Quadrat
    b(schulhof(84)); b(farbdecke(O, 0, 2 - 8 / L, L, { falten: true, alt: 4 })); b(kind1); const r = 2 * Math.sin(t / 60), h = hofort(O, L - .1, 2, .28);
    b(professor({ x: h[0] + 44 + r, y: h[1] + 42, gr: 110, gesicht: "angestrengt", greift: h, greift2: [h[0] + 3, h[1] + 9], dreh: dreh + r })); b(schweiss([h[0] + 14, h[1] - 72 - (t % 500) / 40, .9, -30], [h[0] + 4, h[1] - 50 - (t % 400) / 40, .8, -60])); };
  const BILDER = [
    [3300, (b, t) => { // 1 Die Kinder wollen eine Bahn, die Farbe reicht für 16 m². Wie breit wird sie?
      const da = lauf(t, 700, 300); b(schulhof(104)); b(eimer16(334, 248, 1.25)); b(kind({ x: 218, y: 236, gr: 104, nr: 3, haelt: true, blick: [-.9, -.2] })); b(kegelkugel(258, 190, 13)); b(kind({ x: 168, y: 228, gr: 100, nr: 1, blick: [-.9, -.2] }));
      b(professor({ x: 58, y: 246, gr: 150, spiegel: true, gesicht: da ? "augenhoch" : "freundlich" })); if (da) b(blass(da, denkblase({ x: 74, y: -8, b: 262, h: 134, kopf: [88, 122] }, bahnfrage(213, 47, 1.05))));
    }],
    [2400, (b, t) => { // 2 √16 = 4: Er streicht ein Quadrat, die Farbe ist leer. Er ist stolz
      const O = { x: 34, y: 244, m: 48 }, u = weich(t, 500, 900), fertig = u === 1; b(schulhof(84)); if (u) b(hofeck(O, 0, 0, 4 * u, 4, BAHNBLAU, { stroke: "#1b5a93", "stroke-width": 2 })); if (fertig) { const [x, y] = hofort(O, 2, 2); b(schrift2(x, y, "16 m²", 34, "#fff")); }
      b(tafel(20, 8, 140, 48)); b(schrift2(90, 33, "√16 = 4", 28, "#fff")); const [x, y] = hofort(O, von(1.1, 5.6, u), .7), w = fertig ? 0 : 8 * Math.sin(t / 70); b(eimer16(...hofort(O, 4.75, .1), .75, !fertig)); b(professor({ x, y, gr: 108, gesicht: fertig ? "stolz" : "freundlich", ...(fertig ? {} : { greift: [x - 20, y - 44 + w * .3] }) }));
      b(fertig ? farbrolle([x + 22, y - 44], [x + 40, y - 2]) : farbrolle([x - 20, y - 44 + w * .3], [x - 32, y - 2 + w * .5]));
    }],
    [3300, (b, t) => { // 3 Das Kind misst nach: gleich lang und breit. Gewünscht war 6 m länger als breit
      const O = { x: 26, y: 218, m: 44 }, e = (X, Y) => hofort(O, X, Y), s = lauf(t, 1700, 250); b(schulhof(84)); b(farbdecke(O, 0, 0, 4)); b(gelbband(e(0, -.14), e(4, -.14), weich(t, 100, 500), "4 m", e(2, 0)[0], e(2, 0)[1] + 20)); b(gelbband(e(4.12, 0), e(4.12, 4), weich(t, 800, 500), "4 m", e(4.1, 2)[0] - 40, e(4.1, 2)[1] + 4));
      const [x, y] = e(5.35, .1); b(kind({ x, y, gr: 92, nr: 1, blick: s ? [.5, -.6] : [-.8, .6], mund: s ? "offen" : "ernst", zeigt: !!s })); b(professor({ x: 356, y: 250, gr: 124, gesicht: s ? "ratlos" : "stolz" })); if (s) b(blass(s, sprechkasten(196, 4, 172, 76, [284, 142], wunsch(282, 27))));
    }],
    [1700, (b, t) => zieht(b, t, { x: 18, y: 232, m: 44 }, von(4, 5.9, weich(t, 200, 1500)), kind({ x: 40, y: 146, gr: 70, nr: 1, blick: [.9, .5], mund: "offen" }), 12)], // 4 Länger, aber schmaler
    [1600, (b, t) => zieht(b, t, { x: 8, y: 222, m: 20 }, von(6.6, 14, lauf(t, 0, 1600)), kind({ x: 60, y: 146, gr: 66, nr: 1, blick: [.9, .5], mund: "offen" }), 25)], // 5 Noch länger, noch schmaler. Kein Halt bei der richtigen Länge
    [2700, (b, t) => { // 6 Die Bahn ist nur noch ein Strich. Die Kugel rollt darauf und ragt auf beiden Seiten darüber
      const u = weich(t, 300, 1300), da = t > 1500, O = { x: -1310, y: 240, m: 34 }; b(schulhof(84)); b(kind({ x: 88, y: 214, gr: 122, nr: 1, blick: [von(-.7, .8, u), .9], mund: "ernst" })); b(farbdecke(O, 0, 0, 45.7)); b(professor({ x: 316, y: 254, gr: 186, gesicht: da ? "verlegen" : "ratlos" })); b(kugelrollt(von(-24, 190, u), 236, 18));
    }],
    [600, b => ende(b)]
  ];
  /* 7 Quadrat und Streifen haben beide 16 m². Dazwischen liegt die Bahn, die genau 6 m länger als breit ist */
  function ende(b) {
    b(kasten(0, 0, 390, 260, "#c9c5bc")); const m = 23, q = (x, y, L, t, gr) => gruppe({}, kasten(x, y, L * m, 16 / L * m, BAHNBLAU, { stroke: "#1b5a93", "stroke-width": 2 }), schrift2(x + L * m / 2, y + 8 / L * m + 1, t, gr, "#fff"));
    b(q(20, 12, 4, "16 m²", 26)); b(q(20, 222, 12.8, "16 m²", 21)); b(bahnfrage(134, 146, 1.12)); b(professor({ x: 318, y: 214, gr: 168, gesicht: "augenhoch" }));
  }
  const TEXT = "Die Farbe reicht für 16 Quadratmeter, die Kegelbahn soll 6 Meter länger als breit sein. Professor Daumen rechnet Wurzel aus 16 gleich 4 und streicht ein Quadrat. Ein Kind misst nach: 4 Meter lang und 4 Meter breit. Er zieht die Farbe wie eine Decke in die Länge, dabei wird sie immer schmaler. Am Ende ist die Kugel breiter als die Bahn. Die Frage ist noch offen.";
  async function szene(ziel, blase, fertig = () => {}) {
    const nr = ++filmLauf, alt = () => nr !== filmLauf; blase.hidden = true; ziel.innerHTML = `<svg class="hell" viewBox="0 0 390 260" role="img" aria-label="${TEXT}"></svg>`;
    const svg = ziel.firstChild; if (ruhig) { male(svg, ende); return fertig(); }
    for (const [ms, f] of BILDER) { await new Promise(g => { let t = 0, vor = null; male(svg, f, 0); requestAnimationFrame(function s(jetzt) { if (alt()) return g(); if (vor !== null) t += Math.min(jetzt - vor, 100); vor = jetzt; male(svg, f, Math.min(t, ms)); t < ms ? requestAnimationFrame(s) : g(); }); }); if (alt()) return; }
    male(svg, ende); fertig();
  }
  return { szene, male, ende };
})();
const L1 = () => hof($("l1"), { voll: .4, mass: ["10 m", "4 m"], nach: add => { add(gross(imBild(ORT(5.6, 2), "? m²", "#8a1660"), 50)); stelle(profFigur($("l1"), "verlegen"), ORT(8.7, .5)); } });
L1(); beimZeigen["bahn-1"] = einmal(filmBuehne($("bahn-1"), FILM.szene));
zahlen($("a-bahn"), { frage: "Bleibt die Bahn 4 m breit und wird 6 m länger, ist sie 10 m lang. Wie viele Quadratmeter wären das?", einheit: "m²", soll: [40],
  dann: () => { $("l1").setAttribute("aria-label", "Die Bahn in 40 Quadratmetern. 16 davon sind blau, 24 sind noch grau."); bewegung($("l1"), 2600, t => { const n = Math.floor(Math.min(16, Math.max(0, (t - 300) / 90))); hof($("l1"), { felder: n, voll: t < 300 ? .4 : 0, mass: ["10 m", "4 m"], nach: add => { if (t > 1900) { add(gross(imBild(ORT(2, 2), "16 m²", "#1259a8"), 40)); add(gross(imBild(ORT(7, 2), "24 m² fehlen", "#8a1660"), 40)); } } }); }, 6); },
  ok: "10 · 4 = 40. Die Farbe reicht aber nur für 16 m². Er hat nur an ein Quadrat gedacht: 4 · 4 = 16. Die 6 m, um die seine Bahn länger ist, brauchen auch Farbe. Die richtige Breite findest du bald selbst heraus.",
  fehler: [{ wert: 16, text: "16 m² hat er schon gestrichen, das ist der blaue Teil. Gefragt ist die ganze Bahn mit dem grauen Rest." }, { wert: 24, text: "24 m² ist der graue Rest. Gefragt ist die ganze Bahn." }, { wert: 28, text: "28 m ist der Weg außen herum. Gefragt ist die Fläche." }, { wert: 14, text: "Du hast 10 + 4 gerechnet. Eine Fläche ist Länge mal Breite." }],
  sonst: "Eine Fläche ist Länge mal Breite.", hilfen: ["Die Bahn ist 10 m lang und 4 m breit.", "Fläche ist Länge mal Breite: 10 · 4.", "10 · 4 = 40."] });

/* ---------- Flächenbild: x = 2 und 6 in echtem Verhältnis, 60 Pixel je Einheit ----------
   u: 0 = Rechteck, 1 = zweiter Streifen liegt oben. schnitt: 0 = das blaue Rechteck ist noch ganz, 1 = durchgeschnitten. spur: zeigt, wo der obere Streifen herkommt. ecke: Text in der Ecke, e: wie weit die Ecke schon hineingerutscht ist, zeile: bunte Zeile darunter */
const feld = (add, k, farbe, op = .22) => add(rechteck(...k, { fill: farbe, "fill-opacity": op, stroke: farbe, "stroke-width": 4 }));
function massLinie(add, p, q, t, farbe = TX) { const w = p[1] === q[1], s = { stroke: "var(--leise)", "stroke-width": 3 }; add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 8], [r[0], r[1] + 8], s) : linie([r[0] - 8, r[1]], [r[0] + 8, r[1]], s)); const e = add(w ? schrift([(p[0] + q[0]) / 2, p[1] + 30], t) : schrift([p[0] - 16, (p[1] + q[1]) / 2], t, "", "end")); e.style.fill = farbe; return e; }
const QX = 120, QS = 180, X0 = 200;
function quadrat(svg, { u = 1, ecke = "?", e = 1, zeile = null, schnitt = 1, spur = false } = {}) {
  const add = leeren(svg, zeile ? 460 : 400), y = 200, unten = y + QX; let r;
  feld(add, [X0, y, QX, QX], OR); add(gross(schrift([X0 + QX / 2, y + QX / 2], "x²", "t-klein"), 42));
  if (schnitt < 1) { feld(add, [X0 + QX, y, 2 * QS, QX], BLAU); add(gross(schrift([X0 + QX + (schnitt ? QS / 2 : QS), y + QX / 2], schnitt ? "" : "6x", "t-gross"), 40)); if (schnitt) add(linie([X0 + QX + QS, y - 16], [X0 + QX + QS, y - 16 + (QX + 32) * schnitt], { stroke: TX, "stroke-width": 5, "stroke-dasharray": "12 10" }));
    massLinie(add, [X0, unten + 18], [X0 + QX, unten + 18], "x"); massLinie(add, [X0 + QX, unten + 18], [X0 + QX + 2 * QS, unten + 18], "6"); massLinie(add, [X0 - 18, y], [X0 - 18, unten], "x"); if (zeile) add(bunt([360, 424], zeile, 42)); return { add }; }
  if (spur) { add(rechteck(X0 + QX + QS, y, QS, QX, { fill: "none", stroke: BLAU, "stroke-width": 3, "stroke-dasharray": "10 10" })); if (u > .6) add(schrift([X0 + QX + 1.5 * QS, y + QX / 2], "war hier", "t-gross")); massLinie(add, [X0 + QX + QS, unten + 18], [X0 + QX + 2 * QS, unten + 18], "3"); }
  feld(add, [X0 + QX, y, QS, QX], BLAU); add(gross(schrift([X0 + QX + QS / 2, y + QX / 2], "3x", "t-gross"), 40));
  const [cx, cy, w] = misch([X0 + QX + 1.5 * QS, y + QX / 2, 0], [X0 + QX / 2, y - QS / 2, -90], u);
  add(rechteck(-QS / 2, -QX / 2, QS, QX, { fill: BLAU, "fill-opacity": .22, stroke: BLAU, "stroke-width": 4, transform: `translate(${cx} ${cy}) rotate(${w})` })); add(gross(schrift([cx, cy], "3x", "t-gross"), 40));
  massLinie(add, [X0, unten + 18], [X0 + QX, unten + 18], "x"); massLinie(add, [X0 + QX, unten + 18], [X0 + QX + QS, unten + 18], "3");
  if (u === 1) { massLinie(add, [X0 - 18, y], [X0 - 18, unten], "x"); massLinie(add, [X0 - 18, y - QS], [X0 - 18, y], "3");
    const E = [X0 + QX, y - QS, QS, QS]; if (ecke === "?") { add(rechteck(...E, { fill: "none", stroke: LILA, "stroke-width": 4, "stroke-dasharray": "12 10" })); add(gross(schrift([E[0] + QS / 2, E[1] + QS / 2], "?", "t-z"), 56)); }
    else { const p = misch([530, 20], [E[0], E[1]], e); r = feld(add, [...p, QS, QS], LILA, .28); add(gross(schrift([p[0] + QS / 2, p[1] + QS / 2], ecke, "t-z"), 50)); } }
  else massLinie(add, [X0 - 18, y], [X0 - 18, unten], "x");
  if (zeile) add(bunt([360, 424], zeile, 42)); return { add, r };
}
/* Die Bahn als Rechteck: x hoch, x + 6 lang */
function bahnRechteck(svg, t = -1) {
  const add = leeren(svg, t < 0 ? 290 : 360), x = 130, y = 62, k = 58, h = 2 * k, da = t >= 0; const f = [];
  if (da) { f.push(feld(add, [x, y, h, h], OR), feld(add, [x + h, y, 6 * k, h], BLAU)); } else { add(rechteck(x, y, 8 * k, h, { fill: "var(--leise)", "fill-opacity": .12, stroke: TX, "stroke-width": 4 })); add(linie([x + h, y], [x + h, y + h], { stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "8 9" }));  }
  massLinie(add, [x, y + h + 18], [x + h, y + h + 18], "x"); massLinie(add, [x + h, y + h + 18], [x + 8 * k, y + h + 18], "6 m"); add(gross(schrift([x + 4 * k, 30], "ganze Bahn: 16 m²"), 36)); massLinie(add, [x - 18, y], [x - 18, y + h], "x");
  if (da) { const e = add(gross(schrift([x + h / 2, y + h / 2], "x²", "t-klein"), 42)), g = add(gross(schrift([x + h + 3 * k, y + h / 2], "6x", "t-gross"), 42)); nameFliegt(e, t, 200, [x + h / 2, y + h + 48], [f[0]]); nameFliegt(g, t, 1300, [x + h + 3 * k, y + h + 48], [f[1]]);
    if (t > 2500) add(bunt([360, 322], [["x²", OR], " + ", ["6x", BLAU], " = 16"], 46)); }
}
bahnRechteck($("g1"));
auswahl($("a-gleichung"), { frage: "Mit welcher Gleichung findest du die Breite x?", dann: () => bewegung($("g1"), 3000, t => bahnRechteck($("g1"), t), 6), antworten: [
  ["x² + 6 = 16", false, "x² ist das linke Stück. Das rechte Stück ist aber 6 m lang und x breit. Welche Fläche hat es?"],
  ["x² + 6x = 16", true, "Die Fläche ist Länge mal Breite: (x + 6) · x. Das linke Stück ist x · x = x² groß, das rechte 6 · x = 6x. Zusammen sind es 16 m²."],
  ["x + (x + 6) = 16", false, "Das ist Breite plus Länge. Für eine Fläche rechnest du Länge mal Breite."]] });
hilfeDazu($("a-gleichung"), ["Das linke Stück ist x lang und x breit.", "Das rechte Stück ist 6 m lang und x breit.", "Links x · x = x², rechts 6 · x = 6x. Zusammen 16."]);

/* ---------- 2 Zum Quadrat ---------- */
/* Karte: eine Gleichung, darunter die Frage */
function karte(svg, teile, frage = "x = ?", px = 60) { const add = leeren(svg, 210); add(bunt([360, 70], teile, px)); add(gross(schrift([360, 156], frage, "t-z"), 46)); return add; }
function zweimal(t) {
  const add = leeren($("k1"), 210), da = t >= 0, e = add(bunt([360, 70], [["x²", da ? LILA : TX], " + 6", ["x", da ? LILA : TX], " = 16"], 60)); if (!da) return add(gross(schrift([360, 156], "x = ?", "t-z"), 46));
  for (const [i, ab] of [[0, 300], [6, 1200]]) { const c = add(el("circle", { cx: e.getExtentOfChar(i).x + 16, cy: 74, r: 34, fill: "none", stroke: LILA, "stroke-width": 5, opacity: weich(t, ab, 500) })); blinkt(c, t, ab + 300); } // die beiden x einkreisen
  if (t > 2000) add(gross(schrift([360, 166], "x kommt zweimal vor", "t-z"), 40));
}
zweimal(-1);
auswahl($("a-allein"), { frage: "Nach welchem Schritt kommt x in der Gleichung nur noch einmal vor?", dann: () => bewegung($("k1"), 2700, zweimal, 6), antworten: [
  ["Auf beiden Seiten minus 6x", false, "Dann steht da x² = 16 − 6x. Links kommt x vor und rechts auch. Die Wurzel daraus kannst du nicht ausrechnen."],
  ["Auf beiden Seiten geteilt durch 6", false, "Dann werden aus 6x zwar x, aber aus x² wird x² : 6. x kommt weiter zweimal vor."],
  ["Auf beiden Seiten die Wurzel ziehen", false, "Links steht eine Summe: x² + 6x. Unter der Wurzel kommt x weiter zweimal vor. Der Professor hat nur √16 gerechnet und die 6x vergessen."],
  ["Nach keinem davon", true, "x² und 6x kannst du nicht zusammenfassen, und keiner dieser Schritte macht aus beiden ein einziges x. Wir brauchen eine neue Idee: ein Quadrat."]] });
hilfeDazu($("a-allein"), ["Schreib auf, was nach dem Schritt links und rechts steht. Zähl dann, wie oft x vorkommt.", "Nach minus 6x steht da x² = 16 − 6x. Nach geteilt durch 6 steht da x² : 6 + x = 16 : 6. Beide Male kommt x zweimal vor.", "Auch in √(x² + 6x) kommt x zweimal vor. Also hilft keiner der drei Schritte."]);

const Z1 = [["x²", OR], " + ", ["6x", BLAU], " = 16"], Z2 = [["x²", OR], " + ", ["6x", BLAU], " + ", ["9", LILA], " = 16 + ", ["9", LILA]], Z3 = ["(x + 3)² = 25"];
quadrat($("q1"), { u: 0, schnitt: 0, zeile: Z1 });
/* Bewegung beim Öffnen: Das Bild klebt nicht, sonst verdeckt es den Text darunter */
const loesen = svg => svg.closest(".rahmen").classList.remove("klebt");
beimZeigen["ecke-1"] = einmal(() => { bewegung($("q1"), 9000, t => quadrat($("q1"), { schnitt: weich(t, 2500, 1200), u: weich(t, 6500, 2200), spur: t > 3700, zeile: Z1 }), 6); loesen($("q1")); });
schritte($("a-ecke"), [
  { frage: "Welche Fläche hat die Ecke, die zum großen Quadrat fehlt?", soll: [9], ok: "Die Ecke ist 3 breit und 3 hoch, also 3 · 3 = 9.", fehler: [{ wert: 3, text: "3 ist die Breite der Ecke. Gefragt ist ihre Fläche." }, { wert: 6, text: "Du hast 3 + 3 oder 3 · 2 gerechnet. Die Ecke ist 3 breit und 3 hoch. Wie groß ist die Fläche?" }, { wert: 36, text: "Du hast 6 · 6 gerechnet. Die 6 wurde aber in zwei Streifen geteilt, jeder ist 3 breit." }, { wert: 12, text: "12 ist der Weg um die Ecke herum. Gefragt ist die Fläche." }, { wert: 16, text: "16 sind x² und die beiden Streifen zusammen. Gefragt ist nur die fehlende Ecke." }, { wert: 25, text: "25 hat das ganze Quadrat mit Ecke. Gefragt ist zuerst nur die Ecke." }],
    sonst: "Die Ecke ist so breit wie der rechte Streifen und so hoch wie der obere.", hilfen: ["Lies am Rand ab: Die Ecke ist 3 breit und 3 hoch.", "Fläche ist Breite mal Höhe: 3 · 3 = 9."],
    dann: () => bewegung($("q1"), 1900, t => { const g = quadrat($("q1"), { ecke: "9", e: weich(t, 200, 1000), zeile: [["x²", OR], " + ", ["6x", BLAU], " + ", ["9", LILA], " = ?"] }); blinkt(g.r, t, 1000); }, 6) },
  { frage: "Links kommt die Ecke 9 dazu. Die Gleichung soll weiter stimmen. Welche Zahl steht dann rechts statt der 16?", soll: [25], ok: "Auf beiden Seiten plus 9: 16 + 9 = 25. Das große Quadrat hat die Seite x + 3. Darum kannst du links (x + 3)² schreiben: <strong>(x + 3)² = 25</strong>.", fehler: [{ wert: 16, text: "Links sind 9 dazugekommen. Was musst du dann rechts auch tun?" }, { wert: 9, text: "9 kommt rechts zu der 16 dazu." }, { wert: 7, text: "Du hast 9 abgezogen. Links kommt die Ecke aber dazu." }, { wert: 144, text: "Du hast mal 9 gerechnet. Die Ecke kommt dazu, also plus." }],
    sonst: "Tu auf beiden Seiten dasselbe: plus 9.", hilfen: ["Eine Gleichung ist wie eine Waage: Tu auf beiden Seiten dasselbe.", "Links plus 9, also auch rechts plus 9.", "16 + 9 = 25."],
    dann: () => bewegung($("q1"), 2600, t => { quadrat($("q1"), { ecke: "9", zeile: t < 1400 ? Z2 : Z3 }); if (t > 1400) $("q1").append(rechteck(X0, 20, 300, 300, { fill: "none", stroke: TX, "stroke-width": 4 + 6 * Math.sin(Math.min(1, (t - 1400) / 900) * Math.PI) })); }, 6) }]);

/* Zahlenstrahl von −10 bis 7. t: Zeit nach der Antwort. stufe 1: 5 und −5 erscheinen, stufe 2: beide rutschen 3 nach links */
function strahl(svg, stufe = 0, t = 1e6) {
  if (!stufe) return karte(svg, ["(x + 3)² = 25"], "x + 3 = ?");
  const add = leeren(svg, 330), y = 236, X = v => 30 + (v + 10) * 38.8; add(bunt([360, 46], ["(x + 3)² = 25"], 54));
  add(linie([20, y], [700, y], { stroke: TX, "stroke-width": 4 })); for (let i = -10; i <= 7; i++) add(linie([X(i), y - (i ? 8 : 14)], [X(i), y + (i ? 8 : 14)], { stroke: TX, "stroke-width": 3 })); add(schrift([X(0), y + 44], "0"));
  const o = stufe > 1 ? 1 : weich(t, 200, 500), u = stufe > 1 ? weich(t, 400, 1300) : 0;
  for (const [v, l] of [[5, 2], [-5, -8]]) { add(kreis(X(v), y, 11, BLAU)).setAttribute("opacity", o); add(schrift([X(v) - (v > 0 ? 20 : 0), y - 72], `x + 3 = ${zahl(v)}`, "t-gross")).setAttribute("opacity", o); add(schrift([X(v), y + 44], zahl(v), "t-gross")).setAttribute("opacity", o);
    if (u) { const x = X(v - 3 * u); add(el("path", { d: `M${X(v)} ${y - 14}Q${(X(v) + x) / 2} ${y - 14 - 44 * u} ${x} ${y - 14}`, fill: "none", stroke: OR, "stroke-width": 5 })); add(kreis(x, y, 12, LILA)); if (u === 1) { add(gross(schrift([X(l), y + 44], zahl(l), "t-z"), 42)); } } }
  if (u === 1) add(schrift([X(-1.5), y - 118], "beide minus 3", "t-klein")); else if (stufe < 2) add(gross(schrift([X(-1.5), y - 118], "x = ?", "t-z"), 42)).setAttribute("opacity", o);
}
strahl($("w1"));
schritte($("a-klammer"), [
  { frage: "Welche Zahlen kann x + 3 sein? Gib alle an.", soll: [5, -5], ok: "5 · 5 = 25 und (−5) · (−5) = 25. Also ist x + 3 = ±5.", fehlt: () => "Welche andere Zahl ergibt mal sich selbst auch 25?", fehler: [{ wert: 2, text: "2 ist schon eine Zahl für x. Gefragt ist zuerst, was die ganze Klammer x + 3 sein kann." }, { wert: -8, text: "−8 ist schon eine Zahl für x. Gefragt ist zuerst, was die ganze Klammer x + 3 sein kann." }, { wert: 12.5, text: "Du hast halbiert. Gesucht ist eine Zahl, die mal sich selbst 25 ergibt." }, { wert: 25, text: "25 ist schon das Quadrat. Welche Zahl ergibt mal sich selbst 25?" }],
    sonst: "Mach die Probe:", probe: v => `${inKlammer(v)} · ${inKlammer(v)} = ${zahl(v * v)}. Es müssen 25 sein.`, hilfen: ["Welche Zahl mal sich selbst ergibt 25? Eine findest du mit √25.", "√25 = 5. Und welche Minuszahl passt auch?", "(−5) · (−5) = 25. Also 5 und −5."], dann: () => bewegung($("w1"), 900, t => strahl($("w1"), 1, t), 6) },
  { frage: "Gib alle Lösungen für x an.", soll: [2, -8], fehlt: v => v > 0 ? "Rechne auch x + 3 = −5 aus." : "Rechne auch x + 3 = 5 aus.", ok: "5 − 3 = 2 und −5 − 3 = −8. Beide lösen auch x² + 6x = 16. Eine Breite von −8 m gibt es aber nicht. Die Kegelbahn wird 2 m breit und 8 m lang: 2 · 8 = 16 m². Jetzt reicht die Farbe.",
    fehler: [{ wert: 8, text: "Du hast 3 dazugezählt oder das Minus vergessen. Das Gegenteil von plus 3 ist minus 3." }, { wert: -2, text: "Rechne genau: −5 minus 3, nicht −5 plus 3. Von −5 geht es noch 3 weiter nach links." }, { wert: 5, text: "5 ist x + 3. Für x musst du noch 3 abziehen." }, { wert: -5, text: "−5 ist x + 3. Für x musst du noch 3 abziehen." }], sonst: "Zieh von 5 und von −5 jeweils 3 ab.", probe: v => `Probe: (${zahl(v)} + 3)² = ${zahl((v + 3) ** 2)}. Es müssen 25 sein.`,
    hilfen: ["Das sind zwei kleine Gleichungen: x + 3 = 5 und x + 3 = −5.", "Rechne in beiden minus 3.", "5 − 3 = 2 und −5 − 3 = −8. Also 2 und −8."], dann: () => bewegung($("w1"), 2000, t => strahl($("w1"), 2, t), 6) }]);

quadrat($("h1"), { ecke: "9" });
$("heft-1").innerHTML = heftSchritte([["Halbiere die Zahl vor x: 6 : 2 = 3. So breit ist jeder Streifen. Die fehlende Ecke ist 3² = 9.", "x² + 6x = 16" + um("+ 9")], ["Auf beiden Seiten kommt 9 dazu. Rechts: 16 + 9 = 25.", "x² + 6x + 9 = 25"], ["Links steht jetzt ein ganzes Quadrat mit der Seite x + 3. Zieh die Wurzel und denk an ±.", "(x + 3)² = 25" + um("√")], ["Links stört noch die 3. Das Gegenteil von plus 3 ist minus 3.", "x + 3 = ±5" + um("− 3")], ["Rechne einmal mit 5 und einmal mit −5.", "x₁ = 5 − 3 = 2<br>x₂ = −5 − 3 = −8"], ["Probe: Setz beide Zahlen in die erste Gleichung ein. Es muss 16 herauskommen.", "2² + 6 · 2 = 4 + 12 = 16<br>(−8)² + 6 · (−8)<br>= 64 − 48 = 16"]]);

/* ---------- 3 Die Formel ---------- */
/* Oben die geordnete Form, darunter die Gleichung, unten a, b und c. n: so viele davon sind bekannt. t: der letzte Name fliegt */
const SP = [130, 330, 530], TONE = ["t-klein", "t-gross", "t-gut"];
function ablesen(svg, k, n = 3, t = 1e6, alleFliegen = false) {
  const add = leeren(svg, 300), mal = (y, w, px) => { w.forEach((s, i) => s && add(gross(schrift([SP[i], y], s, TONE[i]), px))); };
  mal(44, ["ax²", "bx", "c"], 46); for (const x of [230, 430]) add(gross(schrift([x, 44], "+"), 46)); add(gross(schrift([640, 44], "= 0"), 46)); add(linie([40, 86], [680, 86], { stroke: "var(--linie)", "stroke-width": 4 }));
  mal(136, [vorX(k[0], "x²"), dazu(k[1], "x").trim(), dazu(k[2], "").trim()], 46); add(gross(schrift([640, 136], "= 0"), 46));
  [..."abc"].forEach((b, i) => { const da = i < n, e = add(gross(schrift([SP[i], 234], `${b} = ${da ? zahl(k[i]) : "?"}`, TONE[i]), 42)); if (da && (alleFliegen || i === n - 1)) nameFliegt(e, t, alleFliegen ? 300 + i * 1000 : 200, [SP[i], 136]); });
}
ablesen($("f1"), [1, 6, -16]); beimZeigen["formel-1"] = einmal(() => { bewegung($("f1"), 3300, t => ablesen($("f1"), [1, 6, -16], 3, t, true), 6); loesen($("f1")); });
/* Gleichungen untereinander. zeilen: [[links, rechts, Strich]], n: so viele sind zu sehen */
function rechnung(svg, zeilen, { n = zeilen.length, frage = "" } = {}) {
  const add = leeren(svg, 34 + 72 * (zeilen.length + (frage ? 1 : 0))), d = zeilen.some(z => z[2]) ? -26 : 40;
  zeilen.slice(0, Math.ceil(n)).forEach(([l, r, s], i) => { const y = 50 + 72 * i, o = Math.min(1, n - i); for (const [x, t, a, kl] of [[320, l, "end", ""], [350, "=", "middle", ""], [380, r, "start", ""], ...(s ? [[640, "| " + s, "middle", "t-klein"]] : [])]) add(gross(schrift([x + d, y], t, kl, a), 44)).setAttribute("opacity", o); });
  if (frage) add(gross(schrift([360, 54 + 72 * zeilen.length], frage, "t-z"), 44));
}
rechnung($("o1"), [["x²", "3x + 10"]], { frage: "? = 0" });
auswahl($("a-ordnen"), { frage: "Welche Gleichung ist die geordnete Form von x² = 3x + 10?", dann: () => bewegung($("o1"), 3200, t => rechnung($("o1"), [["x²", "3x + 10", "− 3x"], ["x² − 3x", "10", "− 10"], ["x² − 3x − 10", "0"]], { n: 1 + weich(t, 400, 700) + weich(t, 1900, 700) }), 6), antworten: [
  ["x² + 3x + 10 = 0", false, "Rechts steht plus 3x und plus 10. Damit rechts 0 bleibt, musst du beides auf beiden Seiten abziehen."],
  ["x² − 3x = 10", false, "Diese Gleichung stimmt zwar, aber rechts steht noch 10. Dort soll nur 0 stehen."],
  ["x² − 3x − 10 = 0", true, "Auf beiden Seiten minus 3x, dann minus 10. Rechts bleibt 0. Links stehen erst x², dann x, dann die Zahl ohne x."]] });
hilfeDazu($("a-ordnen"), ["Rechts sollen 3x und 10 verschwinden.", "Rechne auf beiden Seiten minus 3x: x² − 3x = 10.", "Rechne auf beiden Seiten minus 10: x² − 3x − 10 = 0."]);

const K1 = [1, -3, -10]; ablesen($("a1"), K1, 0);
const nenne = n => () => bewegung($("a1"), 1900, t => ablesen($("a1"), K1, n, t), 6);
schritte($("a-ablesen"), [
  { frage: "Wie groß ist a?", soll: [1], ok: "x² ist dasselbe wie 1 · x². Also ist a = 1.", kein: "Vor x² steht zwar keine Zahl. Aber x² ist dasselbe wie eine bestimmte Zahl mal x². Welche?", fehler: [{ wert: 0, text: "0 · x² wäre 0, dann gäbe es kein x². Wie oft ist x² da?" }, { wert: 2, text: "Die kleine 2 gehört zum Quadrat. a ist die Zahl, mit der x² malgenommen wird." }], sonst: "a ist die Zahl vor x². Wie oft ist x² da?", hilfen: ["a ist die Zahl vor x².", "Dort steht keine Zahl. Dann ist x² genau einmal da: a = 1."], dann: nenne(1) },
  { frage: "Wie groß ist b?", soll: [-3], ok: "− 3x ist dasselbe wie + (−3) · x. Also ist b = −3, mit Minus.", fehler: [{ wert: 3, text: "Schau auf das Zeichen davor: Da steht minus 3x. In der geordneten Form steht plus bx. Das Minus gehört darum zu b." }, { wert: -10, text: "−10 ist die Zahl ohne x. b ist die Zahl vor x." }], sonst: "b ist die Zahl vor x, mit dem Zeichen davor.", hilfen: ["b ist die Zahl vor x. Achte auf das Zeichen davor.", "Dort steht − 3x. Also ist b = −3."], dann: nenne(2) },
  { frage: "Wie groß ist c?", soll: [-10], ok: "c ist die Zahl ohne x, auch mit dem Zeichen davor: c = −10.", fehler: [{ wert: 10, text: "Schau auf das Zeichen davor: Das Minus gehört zu c." }, { wert: 0, text: "Die 0 steht rechts. c ist links die Zahl ohne x." }], sonst: "c ist links die Zahl ohne x, mit dem Zeichen davor.", hilfen: ["c ist links die Zahl ohne x. Achte auf das Zeichen davor.", "Dort steht − 10. Also ist c = −10."], dann: nenne(3) }]);

ablesen($("h2"), [2, -4, -30]);
$("heft-2").innerHTML = heftSchritte([["Ordne: Rechts soll 0 stehen.", "2x² − 4x = 30" + um("− 30") + "<br>2x² − 4x − 30 = 0"], ["Lies a, b und c ab. Das Zeichen davor gehört dazu.", '<span class="t1">a = 2</span>, <span class="t3">b = −4</span>, <span class="t4">c = −30</span>'], ["Rechne zuerst nur die Zahl unter der Wurzel aus: b² − 4ac. Negative Zahlen kommen in Klammern.", "(−4)² − 4 · 2 · (−30)<br>= 16 + 240 = 256"], ["Setz ein. b ist −4, also ist −b = 4. Unten steht 2a, also 2 · 2 = 4.", `x₁,₂ = ${bruch("4 ± " + W("256"), "2 · 2")} = ${bruch("4 ± 16", "4")}`], ["Rechne einmal mit plus und einmal mit minus.", `x₁ = ${bruch("4 + 16", "4")} = ${bruch("20", "4")} = 5<br>x₂ = ${bruch("4 − 16", "4")} = ${bruch("−12", "4")} = −3`], ["Probe: Setz beide Zahlen ein. Es muss 30 herauskommen.", "2 · 5² − 4 · 5 = 50 − 20 = 30<br>2 · (−3)² − 4 · (−3)<br>= 18 + 12 = 30"]]);

/* Aus ± werden zwei Rechnungen: oben der Bruch, darunter links plus, rechts minus */
function baum(svg, a, b, c, t = 1e6, einheit = "") {
  const add = leeren(svg, 350), w = Math.sqrt(D(a, b, c)), n = 2 * a, auf = weich(t, 300, 700), zu = weich(t, 1400, 500), ein = e => (e.setAttribute("opacity", zu), e);
  add(gross(schrift([236, 62], "x₁,₂ ="), 42)); add(gross(schrift([400, 34], oben(b, "±", w)), 42)); add(linie([310, 62], [490, 62], { stroke: TX, "stroke-width": 4 })); add(gross(schrift([400, 94], String(n)), 42));
  for (const [x, s, k, i] of [[186, "+", "x₁", 1], [534, "−", "x₂", -1]]) { if (auf) add(linie([400 - (400 - x) * .12, 124], misch([400 - (400 - x) * .12, 124], [x, 186], auf), { stroke: "var(--leise)", "stroke-width": 5 })); if (zu) { ein(add(gross(schrift([x, 222], `(${oben(b, s, w)}) : ${n}`), 38))); ein(add(gross(schrift([x, 290], `${k} = ${zahl((-b + i * w) / n)}${einheit}`, "t-z"), 46))); } }
}
const mitBaum = (id, k, liste) => { karte($(id), glBunt(...k), dBild()); liste[0].dann = () => karte($(id), glBunt(...k)); liste[1].dann = () => bewegung($(id), 2100, t => baum($(id), ...k, t), 6); return liste; };
schritte($("a-loesen"), mitBaum("l2", K1, formelSchritte(...K1)));
karte($("l3"), ["2x² + 2x = 24"], dBild());
{ const k = [2, 2, -24], f = formelSchritte(...k, ["Ordne zuerst: Auf beiden Seiten minus 24. Dann steht da 2x² + 2x − 24 = 0."]); f[0].fehler.unshift({ wert: 4 - 4 * 2 * 24, text: "Ordne zuerst auf „= 0“. Dann steht links − 24, also ist c = −24." }); f[0].dann = () => karte($("l3"), glBunt(...k)); f[1].dann = () => bewegung($("l3"), 2100, t => baum($("l3"), ...k, t), 6); schritte($("a-loesen2"), f); }

/* ---------- 4 Zwei, eine, keine ---------- */
/* Parabel y = x² + bx + c im Fenster. treffer: Lösungen mit Punkt und Zahl */
function parabel(svg, b, c, { x0 = -2.4, x1 = 6.4, y0 = -11, y1 = 15, H = 420, dick = 0 } = {}) {
  const add = leeren(svg, H), X = v => 24 + (v - x0) * 660 / (x1 - x0), Y = v => 34 + (y1 - v) * (H - 44) / (y1 - y0), s = { stroke: TX, "stroke-width": 4 }, d = b * b - 4 * c, m = -b / 2;
  add(linie([X(x0), Y(0)], [690, Y(0)], s)); add(el("path", { d: `M706 ${Y(0)}l-18 -10v20z`, fill: TX })); add(linie([X(0), H - 8], [X(0), 24], s)); add(el("path", { d: `M${X(0)} 8l-10 18h20z`, fill: TX })); add(schrift([X(0) - 24, 20], "y")); add(schrift([694, Y(0) - 30], "x"));
  for (const v of [-10, -5, 5, 10]) { add(linie([X(0) - 9, Y(v)], [X(0) + 9, Y(v)], { stroke: TX, "stroke-width": 3 })); add(schrift([X(0) + (v > 0 ? 18 : -18), Y(v)], zahl(v), "", v > 0 ? "start" : "end")); }
  for (let i = Math.ceil(x0); i <= x1; i++) if (i) add(linie([X(i), Y(0) - 8], [X(i), Y(0) + 8], { stroke: TX, "stroke-width": 3 }));
  const h = Math.sqrt(Math.max(0, y1 - c + m * m)), q = []; for (let i = 0; i <= 80; i++) { const x = Math.max(x0, m - h) + (Math.min(x1, m + h) - Math.max(x0, m - h)) * i / 80; q.push([X(x), Y(x * x + b * x + c)]); }
  add(el("polyline", { points: punkte(q), fill: "none", stroke: BLAU, "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  if (d >= 0) for (const v of new Set([m - Math.sqrt(d) / 2, m + Math.sqrt(d) / 2])) { add(kreis(X(v), Y(0), 12 + dick, LILA)); if (Number.isInteger(v)) add(gross(schrift([X(v) + (v === 0 ? 24 : d ? Math.sign(v - m) * 18 : 0), Y(0) + 38], zahl(v), "t-z"), 38)); }
}
(() => {
  const r = $("schub"), aus = $("schub-text"), svg = $("p1"); let zu = false;
  const mal = () => { const c = +r.value, d = 16 - 4 * c, w = Math.sqrt(Math.max(d, 0)) / 2, glatt = Number.isInteger(w); parabel(svg, -4, c); r.setAttribute("aria-valuetext", `c = ${zahl(c)}`);
    return `${nw(`c = ${zahl(c)}`)}. Unter der Wurzel: ${nw(`(−4)² − 4 · 1 · ${inKlammer(c)} = ${zahl(d)}`)}. ` + (d > 0 ? `Zwei Treffer, bei ${glatt ? "" : "ungefähr "}${zahl(2 - w)} und ${zahl(2 + w)}.` : d ? "Die Parabel trifft die x-Achse nicht." : "Ein Treffer."); };
  r.oninput = () => { if (zu) return; aus.className = "meldung"; aus.innerHTML = mal(); };
  r.onchange = () => { if (zu || +r.value !== 4) return; zu = true; r.disabled = true; mal(); aus.className = "meldung gut"; aus.innerHTML = `Richtig, bei c = 4. Unter der Wurzel steht dann ${nw("16 − 16 = 0")}. Ob du 0 dazuzählst oder abziehst, ist egal: Es gibt nur eine Lösung, x = 2. Die Zahl unter der Wurzel entscheidet, wie viele Lösungen es gibt. Darum hat sie einen Namen: <strong>Diskriminante</strong>, kurz D. Das kommt vom lateinischen Wort für „unterscheiden“.`;
    $("treffer-merke").hidden = false; fertigMit($("treffer-1")); inSicht($("treffer-merke"));
    bewegung(svg, 4200, t => { const c = t < 1400 ? 4 - 4 * Math.sin(Math.PI * weich(t, 200, 1200)) : t < 2900 ? 4 + 4 * Math.sin(Math.PI * weich(t, 1500, 1400)) : 4; parabel(svg, -4, Math.round(c * 50) / 50, { dick: t > 3000 ? 10 * Math.sin(Math.PI * weich(t, 3100, 900)) : 0 }); }, 84); };
  aus.innerHTML = mal();
})();
/* Drei Gleichungen untereinander. Vor der Antwort nur Gleichung und „?“, danach daneben eine kleine Parabel, die an ihren Platz sinkt */
const DREI = [[-6, 9, 1], [2, 5, 0], [-2, -8, 2]];
function dreiBilder(svg, da, neu = -1, t = 1e6) {
  const add = leeren(svg, 444);
  DREI.forEach(([b, c, n], i) => { const y = 8 + i * 146, u = i === neu ? weich(t, 200, 1100) : 1; if (i) add(linie([24, y - 3], [696, y - 3], { stroke: "var(--linie)", "stroke-width": 3 }));
    add(gross(schrift([30, y + 46], gl(1, b, c), "t-gross", "start"), 38)); add(gross(schrift([30, y + 102], da[i] && u === 1 ? ["keine Lösung", "eine Lösung", "zwei Lösungen"][n] : "?", "t-z", "start"), 38)); if (!da[i]) return;
    const m = 590, s = -D(1, b, c) / 4, v = s + (12 - s) * (1 - u), X = k => m + k * 17, Y = h => y + 84 - h * 4.6, q = [], w = Math.sqrt(17 - v); for (let k = -20; k <= 20; k++) q.push([X(k * w / 20), Y((k * w / 20) ** 2 + v)]);
    add(linie([m - 108, Y(0)], [m + 108, Y(0)], { stroke: TX, "stroke-width": 4 })); add(schrift([m + 114, Y(0) - 24], "x")); add(el("polyline", { points: punkte(q), fill: "none", stroke: BLAU, "stroke-width": 5 }));
    if (u === 1 && n) for (const k of new Set([Math.sqrt(-s), -Math.sqrt(-s) + 0])) add(kreis(X(k + 0), Y(0), 10, LILA)); });
}
(() => {
  const da = [false, false, false], ziel = $("a-anzahl"), daneben = [0, 0, 0]; dreiBilder($("n3"), da);
  ziel.innerHTML = '<div class="aufgabe"><p>Tipp in jeder Zeile an, wie viele Lösungen es gibt: 0, 1 oder 2.</p><div class="wieviele"></div><div class="antwort" role="status"></div></div>';
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), satz = [`D = ${dText(1, -6, 9)} = ${dWert(1, -6, 9)}. Eine Lösung. Die Parabel berührt die x-Achse nur an einer Stelle.`, `D = ${dText(1, 2, 5)} = ${dWert(1, 2, 5)}. Keine Zahl mal sich selbst ergibt −16, also gibt es die Wurzel nicht. Die Parabel liegt ganz über der x-Achse.`, `D = ${dText(1, -2, -8)} = ${dWert(1, -2, -8)}. Zwei Lösungen, zwei Treffer.`];
  DREI.forEach(([b, c, n], i) => { const z = document.createElement("div"), g = gl(1, b, c); z.innerHTML = `<b>${g}</b>`; box.querySelector(".wieviele").append(z);
    [0, 1, 2].forEach(k => { const kn = document.createElement("button"); kn.type = "button"; kn.textContent = k; kn.setAttribute("aria-label", `${g}: ${k} ${k === 1 ? "Lösung" : "Lösungen"}`); z.append(kn);
      kn.onclick = () => { if (da[i]) return; if (k !== n) { kn.className = "nein"; aus.className = "antwort hinweis"; aus.innerHTML = `<p>${nw(g)}: ${abc(1, b, c)} ${daneben[i]++ ? `D = ${dText(1, b, c)} = ${dWert(1, b, c)}. Ist das größer als 0, gleich 0 oder kleiner als 0?` : "Rechne D = b² − 4ac aus."}</p>`; return inSicht(aus); }
        da[i] = true; kn.className = "ja"; { const jetztDa = [...da]; bewegung($("n3"), 1500, t => dreiBilder($("n3"), jetztDa, i, t), 60); } aus.className = "antwort ok"; if (!da.every(Boolean)) { aus.innerHTML = `<p>${satz[i]}</p>`; return inSicht(aus); }
        box.classList.add("geloest"); aus.innerHTML = `<div><p><strong>Richtig.</strong> ${satz[i]}</p></div>`; geloest(ziel, aus); inSicht(aus); }; }); });
})();

mitD = true;
/* ---------- 5 Ohne Formel ---------- */
/* x · (x + k) = 0 als zwei Kästen. t: Zeit nach der Antwort, dann werden beide Lösungen eingesetzt */
function faktoren(svg, k, t = -1) {
  const add = leeren(svg, t < 0 ? 230 : 330), s = { rx: 14, fill: "none", "stroke-width": 5 }; const l = add(rechteck(110, 24, 120, 90, { ...s, stroke: LILA })), r = add(rechteck(300, 24, 230, 90, { ...s, stroke: BLAU }));
  add(gross(schrift([170, 70], "x", "t-z"), 52)); add(gross(schrift([265, 70], "·"), 52)); add(gross(schrift([415, 70], `x ${plus(k)}`, "t-gross"), 52)); add(gross(schrift([600, 70], "= 0"), 52));
  if (t < 0) return add(gross(schrift([360, 176], "x = ?", "t-z"), 46));
  for (const [y, x, ab, e] of [[170, 0, 200, l], [262, -k, 1500, r]]) { const o = weich(t, ab, 500); blinkt(e, t, ab); add(gross(schrift([20, y], `x = ${zahl(x)}:`, "t-z", "start"), 38)).setAttribute("opacity", o); add(gross(schrift([460, y], `${inKlammer(x)} · ${inKlammer(x + k)} = 0`), 42)).setAttribute("opacity", o); }
}
faktoren($("m1"), 5);
const ausFehler = k => [{ wert: k, text: `Setz ${zahl(k)} in die Klammer ein: ${zahl(k)} ${plus(k)} = ${zahl(2 * k)}. Die Klammer soll aber 0 werden.` }];
zahlen($("a-aus"), { frage: "Gib alle Lösungen von x² + 5x = 0 an.", soll: [0, -5], fehler: ausFehler(5), sonst: "", probe: probeMit(1, 5, 0), fehlt: v => v ? "Was ist, wenn die erste Zahl, das x allein, 0 ist?" : "Wann ist die zweite Zahl, also die Klammer x + 5, gleich 0?", dann: () => bewegung($("m1"), 2600, t => faktoren($("m1"), 5, t), 6),
  ok: "Die erste Zahl ist 0, wenn x = 0 ist. Die zweite ist 0, wenn x + 5 = 0 ist, also bei x = −5. Die 0 ist eine ganz normale Lösung. Wer am Anfang durch x teilt, verliert sie.<br>Das klappt nur bei 0. Bei x · (x + 6) = 16 hilft es nicht: Für x = 16 wäre 16 · 22 = 352, nicht 16. Ordne dort zuerst auf = 0.", hilfen: ["Entweder ist die erste Zahl 0. Sie heißt x, also ist dann x = 0.", "Oder die zweite Zahl ist 0: x + 5 soll 0 sein. Welche Zahl plus 5 ergibt 0?", "−5 + 5 = 0. Also 0 und −5."] });

/* ---------- 6 Im Alltag ---------- */
/* Ein Kind wirft einen Ball. h0: Höhe der Hand, v: Schwung, T: Flugzeit, t: Zeit seit dem Loslassen, text: am Boden, zeile: Gleichung oben */
function wurf(svg, { h0, v, T, t = 0, text = "t = ? s", zeile = "" }) {
  const add = leeren(svg, 430), px = Math.min(52, 290 / (h0 + v * v / 20)), G = 366, X = s => 190 + s / T * 380, Y = h => G - h * px, fl = Math.max(0, h0 - 2), b = Y(fl), hand = [X(0), Y(h0)], k = h0 - fl, kh = k < 1.5 ? 1.75 : k / 1.15; // k: Hand über dem Standplatz
  add(rechteck(0, 0, 720, G, { fill: "#cdeafc" })); add(rechteck(0, G, 720, 64, { fill: "#8cc36c" })); if (fl) { add(rechteck(60, b, 122, G - b, { fill: "#d98f6a", stroke: "#8f4d35", "stroke-width": 3 })); add(rechteck(88, b + 26, 34, 40, { fill: "#cfe8ff", stroke: "#8f4d35", "stroke-width": 3 })); }
  const q = []; for (let i = 0; i <= 60; i++) { const s = T * i / 60; q.push([X(s), Y(h0 + v * s - 5 * s * s)]); } add(el("polyline", { points: punkte(q), fill: "none", stroke: "#1259a8", "stroke-width": 5, "stroke-dasharray": "3 13", "stroke-linecap": "round" }));
  const f = { stroke: "#24221f", "stroke-width": 7 }, x = X(0) - 30, kopf = b - (kh - .14) * px, schulter = b - kh * .78 * px, huefte = b - kh * .47 * px; add(linie([x, schulter], [x, huefte], { stroke: "#d6402b", "stroke-width": 20 })); for (const s of [-9, 9]) add(linie([x + s * .6, huefte], [x + s, b - 3], f)); add(linie([x + 4, schulter + 4], hand, { ...f, stroke: "#e0a87e" })); add(linie([x - 6, schulter + 4], [x - 17, huefte - 6], { ...f, stroke: "#e0a87e" })); add(kreis(x, kopf, .14 * px + 5, "#e0a87e")); add(el("path", { d: `M${x - .14 * px - 5} ${kopf}a${.14 * px + 5} ${.14 * px + 5} 0 0 1 ${.28 * px + 10} 0z`, fill: "#5a3a22" }));
  const m = { stroke: "#24221f", "stroke-width": 3 }, mx = fl ? 40 : 110; add(linie([mx, G], [mx, Y(h0)], m)); for (const y of [G, Y(h0)]) add(linie([mx - 9, y], [mx + 9, y], m)); add(linie([mx + 12, Y(h0)], [hand[0] - 14, Y(h0)], { ...m, "stroke-dasharray": "3 9" })); add(imBild(fl ? [mx - 24, Y(h0) - 26] : [mx - 16, (G + Y(h0)) / 2], h0 + " m", "#1259a8", fl ? "start" : "end"));
  add(kreis(X(t), Y(h0 + v * t - 5 * t * t) - (t === T ? 11 : 0), 13, "#e8781e")).setAttribute("stroke", "#24221f"); add(imBild([X(T), G + 34], text, "#8a1660")); if (zeile) add(gross(imBild([440, 40], zeile, "#1259a8"), 36));
}
const B1 = { h0: 2, v: 9, T: 2 }; wurf($("b1"), B1); wurf($("b2"), { ...B1, zeile: "Schritt 1: D = ?" });
auswahl($("a-wurf"), { frage: "Du willst wissen, wann der Ball auf dem Boden landet. Mit welcher Gleichung findest du die Zeit t?", dann: () => bewegung($("b1"), 2600, t => { const s = Math.min(2, Math.max(0, t - 300) / 1000); wurf($("b1"), { ...B1, t: s, text: s === 2 ? "Höhe 0" : "", zeile: s === 2 ? "2 + 9t − 5t² = 0" : "" }); }, 6), antworten: [
  ["2 + 9t − 5t² = 2", false, "Dann wäre der Ball 2 m hoch, also so hoch wie am Anfang. Wie hoch ist er, wenn er auf dem Boden landet?"],
  ["2 + 9t − 5t² = 0", true, "Am Boden ist die Höhe 0. In der Gleichung kommen t und t² vor. Statt x heißt die gesuchte Zahl hier t."],
  ["2 + 9 · 0 − 5 · 0² = t", false, "Hier ist für die Zeit 0 eingesetzt, also der Moment beim Loslassen. Die Zeit t suchst du aber noch."]] });
hilfeDazu($("a-wurf"), ["Links steht die Höhe vom Ball: 2 + 9t − 5t².", "Überleg, wie hoch der Ball ist, wenn er auf dem Boden landet.", "Am Boden ist die Höhe 0. Also 2 + 9t − 5t² = 0."]);
schritte($("a-zeit"), [{ ...formelSchritte(5, -9, -2)[0], dann: () => wurf($("b2"), B1), ok: "(−9)² − 4 · 5 · (−2) = 81 + 40 = 121. Die Wurzel daraus ist 11." },
  { frage: "Wie viele Sekunden fliegt der Ball, bis er landet?", soll: [2], einheit: "s", mehrere: false, dann: () => bewegung($("b2"), 2500, t => { const s = Math.min(2, Math.max(0, t - 300) / 1000); wurf($("b2"), { ...B1, t: s, text: s === 2 ? "nach 2 s" : "" }); }, 6),
    ok: "(9 + 11) : 10 = 2. Die andere Lösung ist (9 − 11) : 10 = −0,2. Sie passt hier nicht: t zählt ab dem Loslassen, und 0,2 Sekunden davor war der Ball noch in deiner Hand. Probe: 2 + 9 · 2 − 5 · 2² = 2 + 18 − 20 = 0.",
    fehler: [{ wert: -.2, text: "−0,2 löst zwar die Gleichung. t zählt aber ab dem Loslassen. 0,2 Sekunden davor war der Ball noch in deiner Hand. Rechne mit dem anderen Zeichen von ±." }, { wert: .2, text: "Achte auf −b: b ist −9, also ist −b = 9." }, ...lFehler(5, -9, -2)], sonst: "Setz in die Formel ein: −b = 9, die Wurzel ist 11, und 2a = 10.", hilfen: [lHilfen(5, -9, -2)[0], lHilfen(5, -9, -2)[1], "Mit plus: (9 + 11) : 10 = 2. Mit minus: (9 − 11) : 10 = −0,2.", "Eine Flugzeit ist nie kleiner als 0. Der Ball fliegt 2 Sekunden."] }]);

/* ---------- 7 Üben ---------- */
const PLAN = ["einfach", "rueck", "ordnen"], ARTEN = ["einfach", "einfach", "ordnen", "vorzahl", "aus", "anzahl", "beet", "ball", "rueck"];
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), nichtNull = (a, b) => { let n; do n = zwischen(a, b); while (!n); return n; };
const zweiLoesungen = m => { let p, q; do { p = nichtNull(-m, m); q = nichtNull(-m, m); } while (p === q || p === -q); return [p, q]; };
/* Beet: x breit und x + d lang, A m² */
function beet(svg, d, A, x = null) { const add = leeren(svg, 290), l = 160, b = 460, h = 170, f = { fill: "#7a5436", stroke: "#5a3a22", "stroke-width": 4 }; add(rechteck(0, 0, 720, 290, { fill: "#8cc36c" })); add(rechteck(l, 24, b, h, f)); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) add(kreis(l + 32 + i * 49, 58 + j * 50, 13, "#62ad4a")); add(gross(imBild([l + b / 2, 109], A + " m²", "#1259a8"), 42));
  const m = { stroke: "#24221f", "stroke-width": 3 }; add(linie([l, 216], [l + b, 216], m)); for (const r of [l, l + b]) add(linie([r, 207], [r, 225], m)); add(linie([l - 20, 24], [l - 20, 24 + h], m)); for (const y of [24, 24 + h]) add(linie([l - 29, y], [l - 11, y], m)); add(imBild([l + b / 2, 252], x ? x + d + " m" : `x + ${d}`)); add(gross(imBild([l - 38, 109], x ? x + " m" : "x = ?", "#8a1660", "end"), 36)); }
let richtig = 0, nr = 0; const alte = ["1,6,-16", "1,-3,-10", "2,-4,-30", "2,2,-24", "1,-5,-14", "1,6,-27", "1,5,0", "1,-6,9", "1,2,5", "1,-2,-8"], letzte = [...alte, ""]; // Beispiele aus der Lektion kommen beim Üben nicht vor
function neueAufgabe(art) {
  const svg = $("s7");
  if (art === "rueck") { const [r] = zweiLoesungen(6), b = nichtNull(-6, 6), c = -r * r - b * r; if (!c || Math.abs(b) === 1) return neueAufgabe(art); const ohneC = zahl(r * r + b * r), l = `x²${dazu(b, "x")} + c = 0`;
    return { titel: `rueck ${b} ${c}`, geg: `x = ${zahl(r)} ist eine Lösung dieser Gleichung. Die Zahl c fehlt noch.`, mal: da => karte(svg, [["x²", OR], [dazu(b, "x"), BLAU], ...(da ? [[dazu(c, ""), GRUEN]] : [" + ", ["c", GRUEN]]), " = 0"], da ? `x = ${zahl(r)} passt` : "c = ?"),
      liste: [{ frage: `Wie groß ist c in ${nw(l)}?`, soll: [c], ok: `${nw(`${inKlammer(r)}² ${b < 0 ? "−" : "+"} ${Math.abs(b)} · ${inKlammer(r)} = ${ohneC}`)}. Damit 0 herauskommt, muss c = ${zahl(c)} sein.`, fehler: sauber([{ wert: -c, text: `Ohne c kommt schon ${ohneC} heraus. Mit c soll es 0 werden. Welche Zahl musst du dazuzählen?` }, { wert: r * r - b * r, text: "Achte auf das Vorzeichen beim mittleren Stück." }, { wert: -r * r + b * r, text: "Achte auf das Vorzeichen beim mittleren Stück." }, { wert: r, text: `${zahl(r)} ist x. Setz es ein und such c.` }], [c]), sonst: `Setz ${zahl(r)} für x ein. Mit c zusammen muss 0 herauskommen.`,
        hilfen: [`Setz ${zahl(r)} für x ein: ${nw(`${inKlammer(r)}² ${b < 0 ? "−" : "+"} ${Math.abs(b)} · ${inKlammer(r)} + c = 0`)}.`, `Ausgerechnet: ${nw(`${ohneC} + c = 0`)}.`, `Also ist c = ${zahl(c)}.`] }] }; }
  if (art === "aus") { const k = nichtNull(-9, 9); if (Math.abs(k) === 1) return neueAufgabe(art); const l = `x²${dazu(k, "x")} = 0`;
    return { titel: `1,${k},0`, geg: "", mal: da => da ? faktoren(svg, k, 1e6) : karte(svg, [l]), liste: [{ frage: `Gib alle Lösungen von ${nw(l)} an.`, soll: [0, -k], ok: `${nw(`x · (x ${plus(k)}) = 0`)}. Eine der beiden Zahlen muss 0 sein: x = 0 oder x = ${zahl(-k)}.`, fehler: ausFehler(k), sonst: "", probe: probeMit(1, k, 0), fehlt: v => v ? "Was ist, wenn das x vor der Klammer 0 ist?" : "Klammere x aus. Wann ist die Klammer 0?", hilfen: [`Klammere x aus: ${nw(`x · (x ${plus(k)}) = 0`)}.`, "Malnehmen ergibt nur dann 0, wenn eine der Zahlen 0 ist. Die erste Zahl ist x. Sie ist 0 bei x = 0.", `Die Klammer ist 0 bei x = ${zahl(-k)}. Also 0 und ${zahl(-k)}.`] }] }; }
  if (art === "anzahl") { const n = zwischen(0, 2); let b, c; if (n === 2) { const [p, q] = zweiLoesungen(6); b = -p - q; c = p * q; } else { const m = nichtNull(-6, 6); b = 2 * m; c = m * m + (n ? 0 : zwischen(1, 9)); } const d = D(1, b, c), wort = ["keine Lösung", "eine Lösung", "zwei Lösungen"][n], g = gl(1, b, c);
    return { titel: `1,${b},${c}`, geg: "Du musst nichts lösen. Es reicht D = b² − 4ac.", mal: da => karte(svg, glBunt(1, b, c), da ? wort : "Wie viele Lösungen?", 54), liste: [{ frage: `Wie viele Lösungen hat ${nw(g)}? Tipp 0, 1 oder 2 ein.`, soll: [n], kein: "Tipp für „keine Lösung“ die Zahl 0 ein.", ok: `D = ${dWert(1, b, c)}. ${n === 2 ? "Größer als 0: zwei Lösungen." : n ? "Genau 0: eine Lösung." : "Kleiner als 0: keine Lösung."}`, fehler: sauber([{ wert: d, text: `${zahl(d)} ist D. Gefragt ist, wie viele Lösungen es gibt.` }], [n]), sonst: "Rechne D = b² − 4ac aus. Ist D größer als 0, gleich 0 oder kleiner als 0?", hilfen: [...dHilfen(1, b, c).slice(0, 2), `D = ${dWert(1, b, c)}. ${d > 0 ? "Das ist größer als 0" : d ? "Das ist kleiner als 0" : "Das ist genau 0"}.`, `Es gibt also ${wort}. Tipp ${n} ein.`] }] }; }
  if (art === "beet") { const n = zwischen(2, 7), d = zwischen(2, 7), A = n * (n + d), w = 2 * n + d; if (d === 6) return neueAufgabe(art);
    return { titel: `beet ${n} ${d}`, geg: `Ein Beet ist ${d} m länger als breit und ${A} m² groß. x ist die Breite in Metern. Dann gilt: x² + ${d}x = ${A}.`, mal: da => beet(svg, d, A, da ? n : null), liste: [{ frage: "Wie breit ist das Beet?", soll: [n], einheit: "m", mehrere: false, ok: `Die Lösungen sind ${n} und −${n + d}. Eine Breite ist nie negativ, darum passt nur ${n}. Probe: ${n} · ${n + d} = ${A}.`, fehler: sauber([{ wert: -n - d, text: `−${n + d} löst zwar die Gleichung. Eine Breite kann aber nicht negativ sein.` }, { wert: n + d, text: `${n + d} m ist die Länge. Gefragt ist die Breite.` }, { wert: Math.sqrt(A), tol: .06, text: `Du hast nur die Wurzel aus ${A} gezogen. Links steht aber auch noch ${d}x.` }, ...lFehler(1, d, -A)], [n]), sonst: "Ordne auf „= 0“ und nimm die Lösungsformel.",
        hilfen: [`Ordne: x² + ${d}x − ${A} = 0. ${abc(1, d, -A)}`, `D = ${dText(1, d, -A)} = ${dWert(1, d, -A)}. Die Wurzel daraus ist ${w}.`, `(−${d} + ${w}) : 2 = ${n} und (−${d} − ${w}) : 2 = −${n + d}.`, `Eine Breite ist nie negativ. Das Beet ist ${n} m breit.`] }] }; }
  if (art === "ball") { const [T, h0, v] = wuerfel([[1, 1, 4], [1, 2, 3], [2, 4, 8]]), zwei = -h0 / T / 5, w = 10 * T - v;
    return { titel: `ball ${v}`, geg: `Jemand steht ${h0 > 2 ? "auf einem Balkon" : "auf dem Schulhof"} und wirft einen Ball nach oben. Beim Loslassen ist die Hand ${h0} m über dem Boden. t ist die Zeit in Sekunden danach. Der Ball landet ungefähr, wenn gilt: 5t² − ${v}t − ${h0} = 0.`, mal: da => wurf(svg, { h0, v, T, t: da ? T : 0, text: da ? `nach ${T} s` : "t = ? s" }), liste: [{ frage: "Nach wie vielen Sekunden landet der Ball?", soll: [T], einheit: "s", mehrere: false, ok: `Die Lösungen sind ${T} und ${zahl(zwei)}. Eine Zeit unter 0 läge vor dem Loslassen, darum passt nur ${T}.`, fehler: sauber([{ wert: zwei, text: `${zahl(zwei)} löst zwar die Gleichung. Eine Zeit unter 0 läge aber vor dem Loslassen.` }, ...lFehler(5, -v, -h0)], [T]), sonst: "Nimm die Lösungsformel. Statt x heißt die gesuchte Zahl t.",
        hilfen: [abc(5, -v, -h0), `D = ${dText(5, -v, -h0)} = ${dWert(5, -v, -h0)}. Die Wurzel daraus ist ${w}.`, `(${v} + ${w}) : 10 = ${T} und (${v} − ${w}) : 10 = ${zahl(zwei)}.`, `Eine Flugzeit ist nie kleiner als 0. Der Ball landet nach ${T} ${T === 1 ? "Sekunde" : "Sekunden"}.`] }] }; }
  const a = art === "vorzahl" ? zwischen(2, 3) : 1, [p, q] = zweiLoesungen(a > 1 ? 4 : 7), b = -a * (p + q), c = a * p * q, k = [a, b, c], ordnen = art === "ordnen", rechts = `${vorX(-b, "x")}${dazu(-c, "")}`, l = ordnen ? `${vorX(a, "x²")} = ${rechts}` : gl(...k), f = formelSchritte(...k, ordnen ? [`Ordne zuerst auf „= 0“: ${nw(gl(...k))}.`] : []);
  if (ordnen) f[0].frage = "Ordne auf „= 0“. Wie groß ist dann D = b² − 4ac, die Zahl unter der Wurzel?"; if (ordnen) f[0].sonst = `Geordnet heißt die Gleichung ${nw(gl(...k))}. Rechne damit D = b² − 4ac aus.`;
  const alles = { ...f[1], frage: `Gib alle Lösungen von ${nw(l)} an.`, hilfen: [...f[0].hilfen, ...f[1].hilfen], fehler: sauber([...f[1].fehler, { wert: D(...k), text: `${D(...k)} ist D, die Zahl unter der Wurzel. Zieh die Wurzel und setz sie in die Formel ein.` }, ...durchA(...k)], f[1].soll) };
  return { titel: k.join(), geg: ordnen ? "Rechts steht noch nicht 0." : "", mal: (da, frage = "x = ?") => da ? baum(svg, ...k) : karte(svg, ordnen ? [l] : glBunt(...k), frage, 54), liste: f, alles };
}
function ueben() {
  const gefuehrt = nr < 3, art = PLAN[nr] || wuerfel(ARTEN); let a; nr++;
  do a = neueAufgabe(art); while (letzte.includes(a.titel)); letzte[letzte.length - 1] = a.titel;
  const liste = a.alles && !gefuehrt ? [a.alles] : a.liste, l = liste[liste.length - 1];
  if (liste.length > 1) { a.mal(false, dBild()); liste[0].dann = () => a.mal(false); } else a.mal(false); $("s7").closest(".rahmen").classList.remove("klebt"); // das Bild fragt dasselbe wie der Schritt
  $("s7").setAttribute("aria-label", `${a.geg} ${l.frage.replace(/<[^>]+>/g, "")}`.trim()); $("ueb-gegeben").textContent = a.geg; $("ueb-gegeben").hidden = !a.geg; $("ueb-neu").classList.remove("haupt");
  l.offen = true; l.dann = (v, stufe) => { a.mal(true); $("s7").closest(".rahmen").classList.add("klebt");
    if (stufe >= l.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); };
  liste.length > 1 ? schritte($("a-ueben"), liste) : zahlen($("a-ueben"), l);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => offenJetzt(); // für tools/pruefen.mjs, bei zwei Lösungen erst die eine, dann die andere

/* ---------- 8 Erwisch ihn ---------- */
const E1 = [1, -5, -14]; karte($("e1"), glBunt(...E1), "Welche Zeile?");
erwisch([["Ablesen: a = 1, b = −5, c = −14", "Diese Zeile stimmt. Die Vorzeichen sind dabei."], ["D = (−5)² − 4 · 1 · (−14) = 25 + 56 = 81. √81 = 9", "Diese Zeile stimmt. Minus 4 mal minus 14 ergibt plus 56."], ["Einsetzen: x₁,₂ = (−5 ± 9) : 2", null], ["x₁ = 2 und x₂ = −7", "2 und −7 sind falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Einsetzen: x₁,₂ = (5 ± 9) : 2", 4: "" }, tipp: "In der Formel steht −b. Wie groß ist b?", ok: "In der Formel steht −b. b ist −5, also ist −b = 5. Vorne muss 5 stehen, nicht −5. Am Taschenrechner: −(−5) = 5." });
{ const s = formelSchritte(...E1)[1]; karte($("e2"), glBunt(...E1)); s.fehler = [{ wert: 2, text: "2 hat der Professor herausbekommen. −b ist hier 5, nicht −5." }, { wert: -7, text: "−7 hat der Professor herausbekommen. −b ist hier 5, nicht −5." }, ...s.fehler]; s.hilfen = [...dHilfen(...E1), ...s.hilfen];
  zahlen($("a-erwisch"), { ...s, dann: () => bewegung($("e2"), 2100, t => baum($("e2"), ...E1, t), 6), ok: s.ok + " Probe mit 7: 49 − 35 − 14 = 0. Probe mit −2: 4 + 10 − 14 = 0." }); }

/* Die neue Bahn: 27 m² Farbe, also 3 m mal 9 m */
{ const Z = { L: 9, B: 3 }, svg = $("z1"), leer = () => { hof(svg, { ...Z, mass: ["x + 6", "x = ?"], eimer: "27 m²" }); stelle(profFigur(svg), ORT(2.2, 4.3), .8); }; leer();
  zahlen($("a-bahn2"), { frage: "Wie breit wird die neue Bahn?", soll: [3], einheit: "m", mehrere: false, ok: "x · (x + 6) = 27 hat die Lösungen 3 und −9. Eine Breite von −9 m gibt es nicht, denn mit dem Maßband misst du immer mehr als 0. Also 3 m. Die Länge ist 3 + 6 = 9 m. Probe: 3 · 9 = 27.",
    dann: () => { svg.setAttribute("aria-label", "Professor Daumen streicht die ganze Bahn blau, 3 Meter breit und 9 Meter lang."); bewegung(svg, 3600, t => { const u = weich(t, 500, 2700), F = ORT(9 * u, 1.5); hof(svg, { ...Z, voll: u, mass: ["9 m", "3 m"] }); const o = ORT(8.2 * u + .3, 3.3), p = profFigur(svg, u < 1 ? ["steht", { ...MALT[1], ...(u > 0 ? { schritt: -t / 83 } : {}) }] : "stolz"); stelle(p, [o[0], o[1] - 4 * Math.abs(Math.sin(t / 70)) * (u < 1)], .8); if (u < 1) { svg.append(linie([o[0] - 8, o[1] - 48], F, { stroke: "#7a4b2a", "stroke-width": 6 }), rechteck(F[0] - 9, F[1] - 14, 18, 28, { rx: 6, fill: "#5b9fd8", stroke: "#24221f", "stroke-width": 2.5 })); } }, 6); },
    fehler: sauber([{ wert: -9, text: "−9 löst zwar die Gleichung. Eine Breite kann aber nicht negativ sein: Mit dem Maßband misst du immer mehr als 0. Welche andere Lösung gibt es?" }, { wert: 9, text: "9 m ist die Länge. Gefragt ist die Breite." }, { wert: 5.2, tol: .06, text: "So hat der Professor beim ersten Mal gerechnet: nur die Wurzel. Zur Fläche gehören aber auch noch die 6x." }, { wert: 2, text: "2 m wäre sie mit Farbe für 16 m². Jetzt reicht die Farbe für 27 m²." }, ...lFehler(1, 6, -27)], [3]), sonst: "Stell zuerst die Gleichung auf: Breite mal Länge soll 27 sein. Dann ordne auf „= 0“ und nimm die Lösungsformel.",
    hilfen: ["Die Breite ist x, die Länge x + 6. Breite mal Länge ist die Fläche: x · (x + 6) = 27, also x² + 6x = 27.", `Ordne: x² + 6x − 27 = 0. ${abc(1, 6, -27)}`, `D = ${dText(1, 6, -27)} = ${dWert(1, 6, -27)}. Die Wurzel daraus ist 12.`, "(−6 + 12) : 2 = 3 und (−6 − 12) : 2 = −9.", "Eine Breite ist nie negativ. Die Bahn wird 3 m breit."] }); }

/* Schluss: Er will die Kugel rollen, rutscht auf der nassen Farbe aus und räumt selbst ab */
async function szeneEndeBahn() {
  const svg = $("szene-ende").appendChild(el("svg", { viewBox: "0 0 720 510", role: "img", "aria-label": "Die Kegelbahn ist ganz blau. Professor Daumen ist auf der nassen Farbe ausgerutscht und bis zu den Kegeln gerutscht. Alle neun Kegel sind umgefallen." })), h = svg.appendChild(el("svg", { width: 720, height: 510 })), p = profFigur(svg), kugel = svg.appendChild(kreis(0, 0, 15, "#24221f")), q = s => p.querySelector(s), b = $("blase-ende"), Z = { L: 9, B: 3, voll: 1 };
  const rollt = (x, y) => { kugel.setAttribute("cx", x); kugel.setAttribute("cy", y); };
  const ende = () => { hof(h, { ...Z, kegel: 1 }); profHaltung(p, LAG); blaueHose(p); stelle(p, ORT(7.4, 1.2), .8, 1, -80); rollt(...ORT(3.2, .5, 12)); b.textContent = "Professor Daumen: „Alle neune. Nur die Kugel liegt noch da.“"; b.hidden = false; };
  if (ruhig) return ende();
  hof(h, { ...Z, kegel: 0 }); const start = ORT(.2, 1.3), halt = o => rollt(o[0] + 26, o[1] - 38); profHaltung(p, ["steht", { arm: [40, 10] }]); stelle(p, start, .8, -1); halt(start); await warte(1000);
  laufen(q, 900); await zeit(900, u => { const o = ORT(.2 + 2.2 * u, 1.3); stelle(p, o, .8, -1); halt(o); });
  profHaltung(p, "erschrickt"); await zeit(450, u => { const o = ORT(2.4 + 1.2 * u, 1.3), z = ORT(3.2, .5, 12), a = ORT(2.4, 1.3); stelle(p, [o[0], o[1] - 46 * Math.sin(Math.PI * u)], .8, 1, -80 * u); rollt(a[0] + 26 + (z[0] - a[0] - 26) * u, a[1] - 38 + (z[1] - a[1] + 38) * u * u); });
  await zeit(1000, u => stelle(p, ORT(3.6 + 3.8 * u, 1.3 - .1 * u), .8, 1, -80)); await zeit(500, u => hof(h, { ...Z, kegel: u })); ende();
}
beimZeigen.ende = einmal(szeneEndeBahn);
/* Kurze Rechnungen nicht am Zeilenende trennen: feste Leerzeichen um die Rechenzeichen */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (/\d²? [·] .* [·] /.test(n.data) && n.data.length > 40) continue; const t = n.data.replace(/ ([=≈·:+−±]) (?=\S)/g, "\u00a0$1\u00a0"); if (t !== n.data) n.data = t; } };
document.querySelectorAll("main p, main h1, main h2").forEach(fest);
{ const o = new MutationObserver(l => new Set(l.map(m => m.target)).forEach(fest)); document.querySelectorAll('main [id^="a-"], .meldung, .blase, #ueb-gegeben').forEach(e => o.observe(e, { childList: true, subtree: true })); }
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-bahn", { satz: "„16 m² Farbe. Ich könnte ja noch ein bisschen ziehen.“" });
nachHilfe("a-zeit", { seite: "links" });
nachAntwort("a-bahn2", { satz: "„−9 m habe ich auf dem Maßband gesucht. Es fängt bei 0 an.“" });
starten();
