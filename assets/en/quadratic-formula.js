/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const LILA = "var(--z)", BLAU = "var(--gross)", OR = "var(--klein)", GRUEN = "var(--gut)", TX = "var(--text)";
const leeren = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const kreis = (x, y, r, fill) => el("circle", { cx: x, cy: y, r, fill });
const nw = t => `<span class="nowrap">${t}</span>`, um = t => `<span class="um">| ${t}</span>`, W = t => `√<span class="ol">${t}</span>`;
const imBild = (p, t, farbe = "#24221f", anker = "middle") => { const e = schrift(p, t, "", anker); e.style.fill = farbe; e.style.stroke = "#fff"; return e; };
const bunt = (p, teile, px = 46, anker = "middle") => { const e = gross(schrift(p, null, "", anker), px); for (const t of teile) { const s = el("tspan", {}, typeof t === "string" ? t : t[0]); if (typeof t !== "string") s.style.fill = t[1]; e.append(s); } e.setAttribute("xml:space", "preserve"); e.style.whiteSpace = "pre"; return e; };
const inKlammer = v => v < 0 ? `(${zahl(v)})` : zahl(v), plus = v => v < 0 ? `− ${zahl(-v)}` : `+ ${zahl(v)}`;
const vorX = (k, x) => `${k === 1 ? "" : k === -1 ? "−" : zahl(k)}${x}`, dazu = (k, x) => k ? ` ${k < 0 ? "−" : "+"} ${Math.abs(k) === 1 && x ? "" : zahl(Math.abs(k))}${x}` : "";
const linkeSeite = (a, b, c) => vorX(a, "x²") + dazu(b, "x") + dazu(c, ""), gl = (a, b, c) => linkeSeite(a, b, c) + " = 0";
const glBunt = (a, b, c) => [[vorX(a, "x²"), OR], [dazu(b, "x"), BLAU], [dazu(c, ""), GRUEN], " = 0"];
function liesZahlen(t) {
  const s = gemischtAlsKomma(t).replace(/[−–—‐‑]/g, "-").replace(/\+\s*\/?\s*-/g, "±").replace(/[a-z]\s*_?[12₁₂]?\s*=/gi, " ").replace(/(\d)\.(\d)/g, "$1,$2"), aus = [];
  for (const m of s.matchAll(/(±)?\s*([-+])?\s*(\d+(?:,\d+)?)/g)) { const v = +m[3].replace(",", ".") * (m[2] === "-" ? -1 : 1) + 0; aus.push(v); if (m[1]) aus.push(-v + 0); }
  return [...new Set(aus)];
}
let offenJetzt = null;
const NOCHEINE = () => "Now use the other sign from ±, too.";
function zahlen(ziel, { frage, soll, einheit = "", mehrere = soll.length > 1, tol = .001, ok, fehler = [], sonst = "", probe, fehlt = NOCHEINE, kein = "At least one number works here. Check your work again.", hilfen, auch, dann, offen = false }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe"><span class="gefunden" hidden></span><input type="text" class="${mehrere ? "breit" : ""}" inputmode="decimal" autocomplete="off" aria-label="Your answer${einheit ? " in " + einheit : ""}">${einheit ? `<span>${einheit}</span>` : ""}\n    <span class="tasten"><button type="button" aria-label="Insert minus sign">−</button>${mehrere ? '<button type="button" aria-label="Insert plus or minus sign">±</button><button type="button">and</button>' : ""}</span>\n    ${mehrere ? '<span class="hinweis-klein">Separate several numbers with “and.”</span>' : ""}<button class="haupt">${symbol("check")}Check</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), da = [], schon = box.querySelector(".gefunden"), passt = v => soll.find(s => nahe(s, v, tol));
  let feld = box.querySelector("input"), versuche = 0, stufe = 0, zu = false; const rest = () => soll.find(s => !da.includes(s)); if (ziel.id === "a-ueben") offenJetzt = rest;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  box.querySelectorAll(".tasten button").forEach(b => { b.onpointerdown = e => e.preventDefault();
    b.onclick = () => { if (zu) return; const t = b.textContent === "and" ? " and " : b.textContent; feld.focus({ preventScroll: true }); feld.setRangeText(t, feld.selectionStart, feld.selectionEnd, "end"); }; });
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (/√|root|sqrt|wurzel/i.test(feld.value)) return zeig("<p>Work out the square root, too. Type the number.</p>", "hinweis");
    if (/\bno\b|none|nothing|kein/i.test(feld.value)) return zeig(`<p>${kein}</p>`, "hinweis");
    const n = liesZahlen(feld.value); if (!n.length) return zeig("<p>Please type a number, no words.</p>", "hinweis");
    if (auch && n.length === 1 && nahe(n[0], auch.wert, .001)) { soll = n; ok = auch.ok; }
    const gut = n.map(passt).filter(v => v !== undefined), falsch = n.filter(v => passt(v) === undefined);
    if (!falsch.length) {
      const neu = gut.filter(v => !da.includes(v)); da.push(...neu);
      if (da.length === soll.length) {
        if (mehrere) { schon.hidden = true; feld.value = da.map(v => zahl(v)).join(" and "); }
        zu = true; feld.readOnly = true; box.classList.add("geloest"); box.querySelector(".haupt").hidden = h.hidden = true; box.querySelector(".tasten").hidden = true; box.querySelector(".hinweis-klein")?.remove();
        zeig(`<p><strong>Correct.</strong> ${ok}</p>`, "ok"); if (!offen) geloest(ziel, aus); dann && dann(versuche, stufe, ok); return;
      }
      const leer = feld.cloneNode(); leer.value = ""; feld.replaceWith(leer); feld = leer; schon.hidden = false; schon.textContent = `Found: ${da.map(v => zahl(v)).join(" and ")}`; feld.focus({ preventScroll: true });
      return zeig(neu.length ? `<p>${zahl(da[0])} works. But the question asks for all numbers, and one is still missing. ${fehlt(da[0])}</p>` : `<p>You already found ${zahl(da[0])}. Another number is still missing. ${fehlt(da[0])}</p>`, "hinweis");
    }
    versuche++;
    const v = falsch[0], f = naechsterFehler(fehler, v, .02);
    let t = `<p>${gut.length ? `${zahl(gut[0])} works. ${zahl(v)} does not work. ` : ""}${f ? f.text : sonst}${!f && probe ? " " + probe(v) : ""}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Let’s go through it together:</strong></p>" + hilfeText(); }
    zeig(t, "hinweis"); feld.select();
  };
}
function schritte(ziel, liste, i = 0, vorher = "") {
  const s = liste[i], letzter = i === liste.length - 1;
  zahlen(ziel, { ...s, offen: !letzter || s.offen, frage: (vorher ? `<span class="schon"><strong>Correct.</strong> ${vorher}</span>` : "") + `Step ${i + 1} of ${liste.length}: ` + s.frage,
    dann: (v, h, ok) => { s.dann?.(v, h); if (!letzter) { schritte(ziel, liste, i + 1, ok); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel); } } });
}
function hilfeDazu(ziel, saetze) {
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), b = document.createElement("button"); let n = 0;
  b.type = "button"; b.className = "hilfe"; b.innerHTML = `${symbol("lightbulb")}<span>Help me</span>`; b.style.marginTop = ".6rem"; aus.before(b);
  b.onclick = () => { if (box.classList.contains("geloest")) return; n++; aus.className = "antwort hinweis"; aus.innerHTML = saetze.slice(0, n).map(t => `<p>${t}</p>`).join(""); if (n === saetze.length) b.hidden = true; else b.lastChild.textContent = "One more step"; inSicht(aus); };
}
const D = (a, b, c) => b * b - 4 * a * c;
const dText = (a, b, c) => nw(`${inKlammer(b)}² − 4 · ${a} · ${inKlammer(c)}`), dWert = (a, b, c) => nw(`${b * b} ${plus(-4 * a * c)} = ${zahl(D(a, b, c))}`);
const probeMit = (a, b, c) => v => `Check with ${zahl(v)}: the left side comes out to ${zahl(a * v * v + b * v + c)}, but it has to be 0.`;
const sauber = (alle, soll) => alle.filter((f, i) => Number.isFinite(f.wert) && !soll.some(s => Math.abs(f.wert - s) < .03) && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));
function dFehler(a, b, c) {
  const p = 4 * a * c, d = D(a, b, c), w = Math.sqrt(d), minus = c < 0 ? `Watch the signs in − 4 · ${a} · ${inKlammer(c)}: a negative times a negative is a positive.` : `Watch the signs: ${c} is positive, so you subtract 4 · ${a} · ${c}.`, quadrat = b < 0 ? `b² is ${inKlammer(b)} · ${inKlammer(b)} = ${b * b}, so it is positive. On a calculator you need the parentheses.` : `b² is ${b} · ${b} = ${b * b}, so it is positive.`;
  return sauber([{ wert: b * b + p, text: minus }, { wert: -b * b - p, text: quadrat }, { wert: -b * b + p, text: quadrat + " " + minus }, { wert: b * b - a * c, text: "You forgot the 4. The formula has 4ac." }, { wert: b * b - 4 * c, text: `You forgot a. Here a = ${a}.` }, { wert: 2 * b - p, text: `b² means ${inKlammer(b)} · ${inKlammer(b)}, not times 2.` },
    { wert: w, text: `${zahl(w)} is already the square root. First we want the number under the square root.` }, ...[(-b + w) / 2 / a, (-b - w) / 2 / a].map(v => ({ wert: v, text: `${zahl(v)} is already a solution of the equation. This step only asks for the number under the square root.` }))], [d]);
}
function lFehler(a, b, c) {
  const w = Math.sqrt(D(a, b, c)), n = 2 * a, vz = `Watch −b: b is ${zahl(b)}, so −b = ${zahl(-b)}.`, durch = `The fraction is still missing: at the end, divide by 2a, which is ${n}.`, ganz = `The fraction bar applies to everything on top. Finish the top first, then divide by ${n}.`, d = `You forgot the square root: √${w * w} = ${zahl(w)}.`;
  return sauber([...[1, -1].map(s => ({ wert: (b + s * w) / n, text: vz })), ...[1, -1].map(s => ({ wert: -b + s * w, text: durch })), ...(a > 1 ? [1, -1].map(s => ({ wert: (-b + s * w) / 2, text: `The bottom is 2a. a is ${a}, so you divide by ${n}.` })) : []), ...[1, -1].map(s => ({ wert: -b + s * w / n, text: ganz })), ...[1, -1].map(s => ({ wert: (-b + s * w * w) / n, text: d })), { wert: w, text: `${zahl(w)} is the square root. Now put it into the formula.` }], [(-b + w) / n, (-b - w) / n]);
}
let mitD = false;
const dFrage = a => (a > 1 ? `Use a = ${a}. ` : "") + (mitD ? "What is D = b² − 4ac, the number under the square root?" : "What is the number under the square root, b² − 4ac?"), dBild = () => mitD ? "D = ?" : "b² − 4ac = ?";
const geteilt = (a, b, c) => { const d = D(a, b, c) / a / a; return a > 1 ? { wert: d, ok: `${zahl(d)} is right if you first divide the whole equation by ${a}. That way also leads to the same solutions. With a = ${a} it is ${dText(a, b, c)} = ${dWert(a, b, c)}, and its square root is ${zahl(Math.sqrt(D(a, b, c)))}. We will keep going this way.` } : undefined; };
const durchA = (a, b, c) => { const g = geteilt(a, b, c); return g ? [{ wert: g.wert, text: `${zahl(g.wert)} is the number under the square root if you first divide by ${a}. That way is correct, too. Now take the square root and keep going until you have x.` }] : []; };
const oben = (b, s, w) => `${zahl(-b)} ${s} ${zahl(w)}`;
function lHilfen(a, b, c) { const w = Math.sqrt(D(a, b, c)), n = 2 * a, x1 = (-b + w) / n, x2 = (-b - w) / n;
  return [`√${w * w} = ${zahl(w)}. And −b is ${zahl(-b)} because b is ${zahl(b)}.`, `Plug in: ${nw("x₁,₂ = " + bruch(oben(b, "±", w), n))}`, `With plus: ${nw(`(${oben(b, "+", w)}) ÷ ${n} = ${zahl(x1)}`)}. With minus: ${nw(`(${oben(b, "−", w)}) ÷ ${n} = ${zahl(x2)}`)}.`]; }
const abc = (a, b, c) => `Read off: ${nw(`a = ${a}`)}, ${nw(`b = ${zahl(b)}`)}, ${nw(`c = ${zahl(c)}`)}.`;
const dHilfen = (a, b, c) => [abc(a, b, c), mitD ? `D = b² − 4ac, so ${dText(a, b, c)}.` : `Under the square root is b² − 4ac, so ${dText(a, b, c)}.`, `${dWert(a, b, c)}.`];
const formelSchritte = (a, b, c, vor = []) => { const w = Math.sqrt(D(a, b, c)), n = 2 * a;
  return [{ frage: dFrage(a), auch: geteilt(a, b, c), soll: [D(a, b, c)], ok: `${dText(a, b, c)} = ${dWert(a, b, c)}. Its square root is ${zahl(w)}.`, fehler: dFehler(a, b, c), sonst: `Work out b² − 4ac: ${dText(a, b, c)}.`, hilfen: [...vor, ...dHilfen(a, b, c)] },
    { frage: `Give all solutions of ${nw(gl(a, b, c))}.`, soll: [(-b + w) / n, (-b - w) / n], ok: loesungsSatz(a, b, c), fehler: lFehler(a, b, c), sonst: "", probe: probeMit(a, b, c), hilfen: lHilfen(a, b, c) }]; };
function loesungsSatz(a, b, c) { const w = Math.sqrt(D(a, b, c)), n = 2 * a, x = [(-b + w) / n, (-b - w) / n]; return `${nw(`(${oben(b, "+", w)}) ÷ ${n} = ${zahl(x[0])}`)} and ${nw(`(${oben(b, "−", w)}) ÷ ${n} = ${zahl(x[1])}`)}. Write it as: ${nw(`x₁ = ${zahl(x[0])}, x₂ = ${zahl(x[1])}`)}.`; }
const ORT = (X, Y, hoch = 0) => [44 + X * 50 + Y * 25, 432 - Y * 34 - hoch], FARBE = "#2f7fc4", RAND = .628;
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
const LAG = ["steht", { arm: [140, 172, 1.2], arm2: [-120, -150], bein1: [30, -30], bein2: [-8, 14], gesicht: "verlegen" }];
const profFigur = (svg, wie = "steht") => { const g = el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(wie); svg.append(g); return g; };
const stelle = (g, p, gr = .8, blick = 1, dreh = 0) => g.setAttribute("transform", `translate(${p[0]} ${p[1]}) rotate(${dreh}) scale(${gr * blick} ${gr})`);
const blaueHose = g => g.querySelectorAll(".bein1 path:first-child, .bein2 path:first-child").forEach(e => e.setAttribute("stroke", FARBE));
const zeit = (ms, f, alt = () => false) => new Promise(g => { if (ruhig) { f(1); return g(); } const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const FILMTEXT = "Two children want a bowling lane on the schoolyard, 6 meters longer than it is wide. The paint in the bucket is enough for 16 square meters. Professor Thumb works out the square root of 16 equals 4 and paints a square, 4 meters wide. To measure it, he rolls across the paint. Lengthwise it takes 3 turns, and across it also takes 3 turns. He gets bluer and bluer until he has soaked up the paint from the ground and can’t be seen anymore. Suddenly two white eyes and a wide grin open up right in front of a child’s feet. The child jumps. Then the square is crossed out in red: 4 meters is wrong, the square root of 16 only fits a square. The question: the lane is 16 square meters and 6 meters longer than it is wide. How wide is it?";
const L1 = () => hof($("l1"), { voll: .4, mass: ["10 m", "4 m"], nach: add => { add(gross(imBild(ORT(5.6, 2), "? m²", "#8a1660"), 50)); stelle(profFigur($("l1"), "verlegen"), ORT(8.7, .5)); } });
L1(); beimZeigen["bahn-1"] = einmal(filmBuehne($("bahn-1"), szeneFilm("quadratische-gleichungen-1", FILMTEXT)));
zahlen($("a-bahn"), { frage: "If the lane stays 4 m wide and gets 6 m longer, it is 10 m long. How many square meters would that be?", einheit: "m²", soll: [40],
  dann: () => { $("l1").setAttribute("aria-label", "The lane with 40 square meters. 16 of them are blue, and 24 are still gray."); bewegung($("l1"), 2600, t => { const n = Math.floor(Math.min(16, Math.max(0, (t - 300) / 90))); hof($("l1"), { felder: n, voll: t < 300 ? .4 : 0, mass: ["10 m", "4 m"], nach: add => { if (t > 1900) { add(gross(imBild(ORT(2, 2), "16 m²", "#1259a8"), 40)); add(gross(imBild(ORT(7, 2), "24 m² missing", "#8a1660"), 40)); } } }); }, 6); },
  ok: "10 · 4 = 40. But the paint is only enough for 16 m². He only thought of a square: <span class=\"nowrap\">4 · 4 = 16.</span> The 6 m that make his lane longer need paint, too. Soon you will find the right width yourself.",
  fehler: [{ wert: 16, text: "He has already painted 16 m². That is the blue part. We want the whole lane, including the gray part." }, { wert: 24, text: "24 m² is the gray part. We want the whole lane." }, { wert: 28, text: "28 m is the distance all around. We want the area." }, { wert: 14, text: "You worked out 10 + 4. An area is length times width." }],
  sonst: "An area is length times width.", hilfen: ["The lane is 10 m long and 4 m wide.", "Area is length times width: 10 · 4.", "10 · 4 = 40."] });
const feld = (add, k, farbe, op = .22) => add(rechteck(...k, { fill: farbe, "fill-opacity": op, stroke: farbe, "stroke-width": 4 }));
function massLinie(add, p, q, t, farbe = TX) { const w = p[1] === q[1], s = { stroke: "var(--leise)", "stroke-width": 3 }; add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 8], [r[0], r[1] + 8], s) : linie([r[0] - 8, r[1]], [r[0] + 8, r[1]], s)); const e = add(w ? schrift([(p[0] + q[0]) / 2, p[1] + 30], t) : schrift([p[0] - 16, (p[1] + q[1]) / 2], t, "", "end")); e.style.fill = farbe; return e; }
const QX = 120, QS = 180, X0 = 200;
function quadrat(svg, { u = 1, ecke = "?", e = 1, zeile = null, schnitt = 1, spur = false } = {}) {
  const add = leeren(svg, zeile ? 460 : 400), y = 200, unten = y + QX; let r;
  feld(add, [X0, y, QX, QX], OR); add(gross(schrift([X0 + QX / 2, y + QX / 2], "x²", "t-klein"), 42));
  if (schnitt < 1) { feld(add, [X0 + QX, y, 2 * QS, QX], BLAU); add(gross(schrift([X0 + QX + (schnitt ? QS / 2 : QS), y + QX / 2], schnitt ? "" : "6x", "t-gross"), 40)); if (schnitt) add(linie([X0 + QX + QS, y - 16], [X0 + QX + QS, y - 16 + (QX + 32) * schnitt], { stroke: TX, "stroke-width": 5, "stroke-dasharray": "12 10" }));
    massLinie(add, [X0, unten + 18], [X0 + QX, unten + 18], "x"); massLinie(add, [X0 + QX, unten + 18], [X0 + QX + 2 * QS, unten + 18], "6"); massLinie(add, [X0 - 18, y], [X0 - 18, unten], "x"); if (zeile) add(bunt([360, 424], zeile, 42)); return { add }; }
  if (spur) { add(rechteck(X0 + QX + QS, y, QS, QX, { fill: "none", stroke: BLAU, "stroke-width": 3, "stroke-dasharray": "10 10" })); if (u > .6) add(schrift([X0 + QX + 1.5 * QS, y + QX / 2], "was here", "t-gross")); massLinie(add, [X0 + QX + QS, unten + 18], [X0 + QX + 2 * QS, unten + 18], "3"); }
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
function bahnRechteck(svg, t = -1) {
  const add = leeren(svg, t < 0 ? 290 : 360), x = 130, y = 62, k = 58, h = 2 * k, da = t >= 0; const f = [];
  if (da) { f.push(feld(add, [x, y, h, h], OR), feld(add, [x + h, y, 6 * k, h], BLAU)); } else { add(rechteck(x, y, 8 * k, h, { fill: "var(--leise)", "fill-opacity": .12, stroke: TX, "stroke-width": 4 })); add(linie([x + h, y], [x + h, y + h], { stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "8 9" }));  }
  massLinie(add, [x, y + h + 18], [x + h, y + h + 18], "x"); massLinie(add, [x + h, y + h + 18], [x + 8 * k, y + h + 18], "6 m"); add(gross(schrift([x + 4 * k, 30], "whole lane: 16 m²"), 36)); massLinie(add, [x - 18, y], [x - 18, y + h], "x");
  if (da) { const e = add(gross(schrift([x + h / 2, y + h / 2], "x²", "t-klein"), 42)), g = add(gross(schrift([x + h + 3 * k, y + h / 2], "6x", "t-gross"), 42)); nameFliegt(e, t, 200, [x + h / 2, y + h + 48], [f[0]]); nameFliegt(g, t, 1300, [x + h + 3 * k, y + h + 48], [f[1]]);
    if (t > 2500) add(bunt([360, 322], [["x²", OR], " + ", ["6x", BLAU], " = 16"], 46)); }
}
bahnRechteck($("g1"));
auswahl($("a-gleichung"), { frage: "With which equation can you find the width x?", dann: () => bewegung($("g1"), 3000, t => bahnRechteck($("g1"), t), 6), antworten: [
  ["x² + 6x = 16", true, "The area is length times width: (x + 6) · x. The left piece is x · x = x², and the right one is 6 · x = 6x. Together they are 16 m²."],
  ["x² + 6 = 16", false, "x² is the left piece. But the right piece is 6 m long and x wide. What is its area?"],
  ["x + (x + 6) = 16", false, "That is width plus length. For an area you multiply length times width."]] });
hilfeDazu($("a-gleichung"), ["The left piece is x long and x wide.", "The right piece is 6 m long and x wide.", "Left: x · x = x². Right: 6 · x = 6x. Together 16."]);
function karte(svg, teile, frage = "x = ?", px = 60) { const add = leeren(svg, 210); add(bunt([360, 70], teile, px)); add(gross(schrift([360, 156], frage, "t-z"), 46)); return add; }
function zweimal(t) {
  const add = leeren($("k1"), 210), da = t >= 0, e = add(bunt([360, 70], [["x²", da ? LILA : TX], " + 6", ["x", da ? LILA : TX], " = 16"], 60)); if (!da) return add(gross(schrift([360, 156], "x = ?", "t-z"), 46));
  for (const [i, ab] of [[0, 300], [6, 1200]]) { const c = add(el("circle", { cx: e.getExtentOfChar(i).x + 16, cy: 74, r: 34, fill: "none", stroke: LILA, "stroke-width": 5, opacity: weich(t, ab, 500) })); blinkt(c, t, ab + 300); }
  if (t > 2000) add(gross(schrift([360, 166], "x shows up twice", "t-z"), 40));
}
zweimal(-1);
auswahl($("a-allein"), { frage: "After which step does x show up only once in the equation?", dann: () => bewegung($("k1"), 2700, zweimal, 6), antworten: [
  ["Subtract 6x from both sides", false, "Then you have x² = 16 − 6x. x is on the left and on the right. You can’t work out the square root of that."],
  ["Divide both sides by 6", false, "Then 6x turns into x, but x² turns into x² ÷ 6. x still shows up twice."],
  ["Take the square root of both sides", false, "On the left there is a sum: x² + 6x. Under the square root, x still shows up twice. The professor only worked out √16 and forgot the 6x."],
  ["None of these", true, "You can’t combine x² and 6x, and none of these steps turns the two into a single x. We need a new idea: a square."]] });
hilfeDazu($("a-allein"), ["Write down what is on the left and on the right after the step. Then count how often x shows up.", "After subtracting 6x you have x² = 16 − 6x. After dividing by 6 you have x² ÷ 6 + x = 16 ÷ 6. Both times x shows up twice.", "In √(x² + 6x), x also shows up twice. So none of the three steps helps."]);
const Z1 = [["x²", OR], " + ", ["6x", BLAU], " = 16"], Z2 = [["x²", OR], " + ", ["6x", BLAU], " + ", ["9", LILA], " = 16 + ", ["9", LILA]], Z3 = ["(x + 3)² = 25"];
quadrat($("q1"), { u: 0, schnitt: 0, zeile: Z1 });
const loesen = svg => svg.closest(".rahmen").classList.remove("klebt");
beimZeigen["ecke-1"] = einmal(() => { bewegung($("q1"), 9000, t => quadrat($("q1"), { schnitt: weich(t, 2500, 1200), u: weich(t, 6500, 2200), spur: t > 3700, zeile: Z1 }), 6); loesen($("q1")); });
schritte($("a-ecke"), [
  { frage: "What is the area of the corner that is missing from the big square?", soll: [9], ok: "The corner is 3 wide and 3 high, so 3 · 3 = 9.", fehler: [{ wert: 3, text: "3 is the width of the corner. We want its area." }, { wert: 6, text: "You worked out 3 + 3 or 3 · 2. The corner is 3 wide and 3 high. What is its area?" }, { wert: 36, text: "You worked out 6 · 6. But the 6 was split into two strips, and each one is 3 wide." }, { wert: 12, text: "12 is the distance around the corner. We want the area." }, { wert: 16, text: "16 is x² and the two strips together. We only want the missing corner." }, { wert: 25, text: "25 is the area of the whole square with the corner. First we only want the corner." }],
    sonst: "The corner is as wide as the right strip and as high as the top strip.", hilfen: ["Read it off the edges: the corner is 3 wide and 3 high.", "Area is width times height: 3 · 3 = 9."],
    dann: () => bewegung($("q1"), 1900, t => { const g = quadrat($("q1"), { ecke: "9", e: weich(t, 200, 1000), zeile: [["x²", OR], " + ", ["6x", BLAU], " + ", ["9", LILA], " = ?"] }); blinkt(g.r, t, 1000); }, 6) },
  { frage: "The corner 9 is added on the left. The equation has to stay true. Which number goes on the right in place of 16?", soll: [25], ok: "Add 9 to both sides: 16 + 9 = 25. The big square has side x + 3. So you can write the left side as (x + 3)²: <strong>(x + 3)² = 25</strong>.", fehler: [{ wert: 16, text: "9 was added on the left. What do you have to do on the right, too?" }, { wert: 9, text: "9 is added to the 16 on the right." }, { wert: 7, text: "You subtracted 9. But the corner is added on the left." }, { wert: 144, text: "You multiplied by 9. The corner is added, so use plus." }],
    sonst: "Do the same thing to both sides: add 9.", hilfen: ["An equation is like a balance scale: do the same thing to both sides.", "Add 9 on the left, so add 9 on the right, too.", "16 + 9 = 25."],
    dann: () => bewegung($("q1"), 2600, t => { quadrat($("q1"), { ecke: "9", zeile: t < 1400 ? Z2 : Z3 }); if (t > 1400) $("q1").append(rechteck(X0, 20, 300, 300, { fill: "none", stroke: TX, "stroke-width": 4 + 6 * Math.sin(Math.min(1, (t - 1400) / 900) * Math.PI) })); }, 6) }]);
function strahl(svg, stufe = 0, t = 1e6) {
  if (!stufe) return karte(svg, ["(x + 3)² = 25"], "x + 3 = ?");
  const add = leeren(svg, 330), y = 236, X = v => 30 + (v + 10) * 38.8; add(bunt([360, 46], ["(x + 3)² = 25"], 54));
  add(linie([20, y], [700, y], { stroke: TX, "stroke-width": 4 })); for (let i = -10; i <= 7; i++) add(linie([X(i), y - (i ? 8 : 14)], [X(i), y + (i ? 8 : 14)], { stroke: TX, "stroke-width": 3 })); add(schrift([X(0), y + 44], "0"));
  const o = stufe > 1 ? 1 : weich(t, 200, 500), u = stufe > 1 ? weich(t, 400, 1300) : 0;
  for (const [v, l] of [[5, 2], [-5, -8]]) { add(kreis(X(v), y, 11, BLAU)).setAttribute("opacity", o); add(schrift([X(v) - (v > 0 ? 20 : 0), y - 72], `x + 3 = ${zahl(v)}`, "t-gross")).setAttribute("opacity", o); add(schrift([X(v), y + 44], zahl(v), "t-gross")).setAttribute("opacity", o);
    if (u) { const x = X(v - 3 * u); add(el("path", { d: `M${X(v)} ${y - 14}Q${(X(v) + x) / 2} ${y - 14 - 44 * u} ${x} ${y - 14}`, fill: "none", stroke: OR, "stroke-width": 5 })); add(kreis(x, y, 12, LILA)); if (u === 1) { add(gross(schrift([X(l), y + 44], zahl(l), "t-z"), 42)); } } }
  if (u === 1) add(schrift([X(-1.5), y - 118], "both minus 3", "t-klein")); else if (stufe < 2) add(gross(schrift([X(-1.5), y - 118], "x = ?", "t-z"), 42)).setAttribute("opacity", o);
}
strahl($("w1"));
schritte($("a-klammer"), [
  { frage: "Which numbers can x + 3 be? Give all of them.", soll: [5, -5], ok: "5 · 5 = 25 and (−5) · (−5) = 25. So x + 3 = ±5.", fehlt: () => "Which other number also gives 25 when you multiply it by itself?", fehler: [{ wert: 2, text: "2 is already a number for x. First we want to know what the whole expression x + 3 can be." }, { wert: -8, text: "−8 is already a number for x. First we want to know what the whole expression x + 3 can be." }, { wert: 12.5, text: "You took half. We want a number that gives 25 when you multiply it by itself." }, { wert: 25, text: "25 is already the square. Which number times itself gives 25?" }],
    sonst: "Check it:", probe: v => `${inKlammer(v)} · ${inKlammer(v)} = ${zahl(v * v)}. It has to be 25.`, hilfen: ["Which number times itself gives 25? You can find one with √25.", "√25 = 5. And which negative number works, too?", "(−5) · (−5) = 25. So 5 and −5."], dann: () => bewegung($("w1"), 900, t => strahl($("w1"), 1, t), 6) },
  { frage: "Give all solutions for x.", soll: [2, -8], fehlt: v => v > 0 ? "Also work out x + 3 = −5." : "Also work out x + 3 = 5.", ok: "5 − 3 = 2 and −5 − 3 = −8. Both also solve x² + 6x = 16. But there is no such thing as a width of −8 m. The bowling lane will be 2 m wide and 8 m long: 2 · 8 = 16 m². Now there is enough paint.",
    fehler: [{ wert: 8, text: "You added 3 or forgot the minus. The opposite of plus 3 is minus 3." }, { wert: -2, text: "Look closely: −5 minus 3, not −5 plus 3. From −5 you go 3 more to the left." }, { wert: 5, text: "5 is x + 3. To get x you still have to subtract 3." }, { wert: -5, text: "−5 is x + 3. To get x you still have to subtract 3." }], sonst: "Subtract 3 from 5 and from −5.", probe: v => `Check: (${zahl(v)} + 3)² = ${zahl((v + 3) ** 2)}. It has to be 25.`,
    hilfen: ["These are two small equations: x + 3 = 5 and x + 3 = −5.", "Subtract 3 in both.", "5 − 3 = 2 and −5 − 3 = −8. So 2 and −8."], dann: () => bewegung($("w1"), 2000, t => strahl($("w1"), 2, t), 6) }]);
quadrat($("h1"), { ecke: "9" });
$("heft-1").innerHTML = heftSchritte([["Take half of the number in front of x: 6 ÷ 2 = 3. That is how wide each strip is. The missing corner is 3² = 9.", "x² + 6x = 16" + um("+ 9")], ["Add 9 to both sides. On the right: 16 + 9 = 25.", "x² + 6x + 9 = 25"], ["Now the left side is a complete square with side x + 3. Take the square root and remember ±.", "(x + 3)² = 25" + um("√")], ["The 3 on the left is still in the way. The opposite of plus 3 is minus 3.", "x + 3 = ±5" + um("− 3")], ["Work it out once with 5 and once with −5.", "x₁ = 5 − 3 = 2<br>x₂ = −5 − 3 = −8"], ["Check: put both numbers into the original equation. You have to get 16.", "2² + 6 · 2 = 4 + 12 = 16<br>(−8)² + 6 · (−8)<br>= 64 − 48 = 16"]]);
const SP = [130, 330, 530], TONE = ["t-klein", "t-gross", "t-gut"];
function ablesen(svg, k, n = 3, t = 1e6, alleFliegen = false) {
  const add = leeren(svg, 300), mal = (y, w, px) => { w.forEach((s, i) => s && add(gross(schrift([SP[i], y], s, TONE[i]), px))); };
  mal(44, ["ax²", "bx", "c"], 46); for (const x of [230, 430]) add(gross(schrift([x, 44], "+"), 46)); add(gross(schrift([640, 44], "= 0"), 46)); add(linie([40, 86], [680, 86], { stroke: "var(--linie)", "stroke-width": 4 }));
  mal(136, [vorX(k[0], "x²"), dazu(k[1], "x").trim(), dazu(k[2], "").trim()], 46); add(gross(schrift([640, 136], "= 0"), 46));
  [..."abc"].forEach((b, i) => { const da = i < n, e = add(gross(schrift([SP[i], 234], `${b} = ${da ? zahl(k[i]) : "?"}`, TONE[i]), 42)); if (da && (alleFliegen || i === n - 1)) nameFliegt(e, t, alleFliegen ? 300 + i * 1000 : 200, [SP[i], 136]); });
}
ablesen($("f1"), [1, 6, -16]); beimZeigen["formel-1"] = einmal(() => { bewegung($("f1"), 3300, t => ablesen($("f1"), [1, 6, -16], 3, t, true), 6); loesen($("f1")); });
function rechnung(svg, zeilen, { n = zeilen.length, frage = "" } = {}) {
  const add = leeren(svg, 34 + 72 * (zeilen.length + (frage ? 1 : 0))), d = zeilen.some(z => z[2]) ? -26 : 40;
  zeilen.slice(0, Math.ceil(n)).forEach(([l, r, s], i) => { const y = 50 + 72 * i, o = Math.min(1, n - i); for (const [x, t, a, kl] of [[320, l, "end", ""], [350, "=", "middle", ""], [380, r, "start", ""], ...(s ? [[640, "| " + s, "middle", "t-klein"]] : [])]) add(gross(schrift([x + d, y], t, kl, a), 44)).setAttribute("opacity", o); });
  if (frage) add(gross(schrift([360, 54 + 72 * zeilen.length], frage, "t-z"), 44));
}
rechnung($("o1"), [["x²", "3x + 10"]], { frage: "? = 0" });
auswahl($("a-ordnen"), { frage: "Which equation is the standard form of x² = 3x + 10?", dann: () => bewegung($("o1"), 3200, t => rechnung($("o1"), [["x²", "3x + 10", "− 3x"], ["x² − 3x", "10", "− 10"], ["x² − 3x − 10", "0"]], { n: 1 + weich(t, 400, 700) + weich(t, 1900, 700) }), 6), antworten: [
  ["x² + 3x + 10 = 0", false, "The right side has plus 3x and plus 10. To leave 0 on the right, you have to subtract both from both sides."],
  ["x² − 3x = 10", false, "This equation is true, but there is still a 10 on the right. Only 0 should be there."],
  ["x² − 3x − 10 = 0", true, "Subtract 3x from both sides, then subtract 10. That leaves 0 on the right. On the left you have x² first, then x, then the number without x."]] });
hilfeDazu($("a-ordnen"), ["3x and 10 have to disappear from the right side.", "Subtract 3x from both sides: x² − 3x = 10.", "Subtract 10 from both sides: x² − 3x − 10 = 0."]);
const K1 = [1, -3, -10]; ablesen($("a1"), K1, 0);
const nenne = n => () => bewegung($("a1"), 1900, t => ablesen($("a1"), K1, n, t), 6);
schritte($("a-ablesen"), [
  { frage: "What is a?", soll: [1], ok: "x² is the same as 1 · x². So a = 1.", kein: "There is no number in front of x². But x² is the same as a certain number times x². Which one?", fehler: [{ wert: 0, text: "0 · x² would be 0, and then there would be no x². How many x² are there?" }, { wert: 2, text: "The small 2 is part of the square. a is the number that x² is multiplied by." }], sonst: "a is the number in front of x². How many x² are there?", hilfen: ["a is the number in front of x².", "There is no number there. That means there is exactly one x²: a = 1."], dann: nenne(1) },
  { frage: "What is b?", soll: [-3], ok: "− 3x is the same as + (−3) · x. So b = −3, with the minus.", fehler: [{ wert: 3, text: "Look at the sign in front: it says minus 3x. Standard form has plus bx. So the minus belongs to b." }, { wert: -10, text: "−10 is the number without x. b is the number in front of x." }], sonst: "b is the number in front of x, together with its sign.", hilfen: ["b is the number in front of x. Watch the sign in front of it.", "It says − 3x. So b = −3."], dann: nenne(2) },
  { frage: "What is c?", soll: [-10], ok: "c is the number without x, together with its sign: c = −10.", fehler: [{ wert: 10, text: "Look at the sign in front: the minus belongs to c." }, { wert: 0, text: "The 0 is on the right. c is the number without x on the left." }], sonst: "c is the number without x on the left, together with its sign.", hilfen: ["c is the number without x on the left. Watch the sign in front of it.", "It says − 10. So c = −10."], dann: nenne(3) }]);
ablesen($("h2"), [2, -4, -30]);
$("heft-2").innerHTML = heftSchritte([["Rearrange: the right side should be 0.", "2x² − 4x = 30" + um("− 30") + "<br>2x² − 4x − 30 = 0"], ["Find a, b and c. The sign in front is part of each one.", '<span class="t1">a = 2</span>, <span class="t3">b = −4</span>, <span class="t4">c = −30</span>'], ["First work out only the number under the square root: b² − 4ac. Negative numbers go in parentheses.", "(−4)² − 4 · 2 · (−30)<br>= 16 + 240 = 256"], ["Plug in. b is −4, so −b = 4. The bottom is 2a, so 2 · 2 = 4.", `x₁,₂ = ${bruch("4 ± " + W("256"), "2 · 2")} = ${bruch("4 ± 16", "4")}`], ["Work it out once with plus and once with minus.", `x₁ = ${bruch("4 + 16", "4")} = ${bruch("20", "4")} = 5<br>x₂ = ${bruch("4 − 16", "4")} = ${bruch("−12", "4")} = −3`], ["Check: put in both numbers. You have to get 30.", "2 · 5² − 4 · 5 = 50 − 20 = 30<br>2 · (−3)² − 4 · (−3)<br>= 18 + 12 = 30"]]);
function baum(svg, a, b, c, t = 1e6, einheit = "") {
  const add = leeren(svg, 350), w = Math.sqrt(D(a, b, c)), n = 2 * a, auf = weich(t, 300, 700), zu = weich(t, 1400, 500), ein = e => (e.setAttribute("opacity", zu), e);
  add(gross(schrift([236, 62], "x₁,₂ ="), 42)); add(gross(schrift([400, 34], oben(b, "±", w)), 42)); add(linie([310, 62], [490, 62], { stroke: TX, "stroke-width": 4 })); add(gross(schrift([400, 94], String(n)), 42));
  for (const [x, s, k, i] of [[186, "+", "x₁", 1], [534, "−", "x₂", -1]]) { if (auf) add(linie([400 - (400 - x) * .12, 124], misch([400 - (400 - x) * .12, 124], [x, 186], auf), { stroke: "var(--leise)", "stroke-width": 5 })); if (zu) { ein(add(gross(schrift([x, 222], `(${oben(b, s, w)}) ÷ ${n}`), 38))); ein(add(gross(schrift([x, 290], `${k} = ${zahl((-b + i * w) / n)}${einheit}`, "t-z"), 46))); } }
}
const mitBaum = (id, k, liste) => { karte($(id), glBunt(...k), dBild()); liste[0].dann = () => karte($(id), glBunt(...k)); liste[1].dann = () => bewegung($(id), 2100, t => baum($(id), ...k, t), 6); return liste; };
schritte($("a-loesen"), mitBaum("l2", K1, formelSchritte(...K1)));
karte($("l3"), ["2x² + 2x = 24"], dBild());
{ const k = [2, 2, -24], f = formelSchritte(...k, ["Rearrange first: subtract 24 from both sides. Then you have 2x² + 2x − 24 = 0."]); f[0].fehler.unshift({ wert: 4 - 4 * 2 * 24, text: "First get “= 0” on the right. Then you have − 24 on the left, so c = −24." }); f[0].dann = () => karte($("l3"), glBunt(...k)); f[1].dann = () => bewegung($("l3"), 2100, t => baum($("l3"), ...k, t), 6); schritte($("a-loesen2"), f); }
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
    return `${nw(`c = ${zahl(c)}`)}. Under the square root: ${nw(`(−4)² − 4 · 1 · ${inKlammer(c)} = ${zahl(d)}`)}. ` + (d > 0 ? `They meet twice, at ${glatt ? "" : "about "}${zahl(2 - w)} and ${zahl(2 + w)}.` : d ? "The parabola does not meet the x-axis." : "They meet once."); };
  r.oninput = () => { if (zu) return; aus.className = "meldung"; aus.innerHTML = mal(); };
  r.onchange = () => { if (zu || +r.value !== 4) return; zu = true; r.disabled = true; mal(); aus.className = "meldung gut"; aus.innerHTML = `Correct, at c = 4. Under the square root you then have ${nw("16 − 16 = 0")}. It does not matter whether you add 0 or subtract it: there is only one solution, x = 2. The number under the square root decides how many solutions there are. That is why it has a name: the <strong>discriminant</strong>, or D for short. It comes from the Latin word for “to tell apart.”`;
    $("treffer-merke").hidden = false; fertigMit($("treffer-1")); inSicht($("treffer-merke"));
    bewegung(svg, 4200, t => { const c = t < 1400 ? 4 - 4 * Math.sin(Math.PI * weich(t, 200, 1200)) : t < 2900 ? 4 + 4 * Math.sin(Math.PI * weich(t, 1500, 1400)) : 4; parabel(svg, -4, Math.round(c * 50) / 50, { dick: t > 3000 ? 10 * Math.sin(Math.PI * weich(t, 3100, 900)) : 0 }); }, 84); };
  aus.innerHTML = mal();
})();
const DREI = [[-6, 9, 1], [2, 5, 0], [-2, -8, 2]];
function dreiBilder(svg, da, neu = -1, t = 1e6) {
  const add = leeren(svg, 444);
  DREI.forEach(([b, c, n], i) => { const y = 8 + i * 146, u = i === neu ? weich(t, 200, 1100) : 1; if (i) add(linie([24, y - 3], [696, y - 3], { stroke: "var(--linie)", "stroke-width": 3 }));
    add(gross(schrift([30, y + 46], gl(1, b, c), "t-gross", "start"), 38)); add(gross(schrift([30, y + 102], da[i] && u === 1 ? ["no real solution", "one solution", "two solutions"][n] : "?", "t-z", "start"), 38)); if (!da[i]) return;
    const m = 590, s = -D(1, b, c) / 4, v = s + (12 - s) * (1 - u), X = k => m + k * 17, Y = h => y + 84 - h * 4.6, q = [], w = Math.sqrt(17 - v); for (let k = -20; k <= 20; k++) q.push([X(k * w / 20), Y((k * w / 20) ** 2 + v)]);
    add(linie([m - 108, Y(0)], [m + 108, Y(0)], { stroke: TX, "stroke-width": 4 })); add(schrift([m + 114, Y(0) - 24], "x")); add(el("polyline", { points: punkte(q), fill: "none", stroke: BLAU, "stroke-width": 5 }));
    if (u === 1 && n) for (const k of new Set([Math.sqrt(-s), -Math.sqrt(-s) + 0])) add(kreis(X(k + 0), Y(0), 10, LILA)); });
}
(() => {
  const da = [false, false, false], ziel = $("a-anzahl"), daneben = [0, 0, 0]; dreiBilder($("n3"), da);
  ziel.innerHTML = '<div class="aufgabe"><p>In each row, tap how many solutions there are: 0, 1 or 2.</p><div class="wieviele"></div><div class="antwort" role="status"></div></div>';
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), satz = [`D = ${dText(1, -6, 9)} = ${dWert(1, -6, 9)}. One solution. The parabola touches the x-axis at just one point.`, `D = ${dText(1, 2, 5)} = ${dWert(1, 2, 5)}. No real number times itself gives −16, so there is no real solution. The parabola is completely above the x-axis.`, `D = ${dText(1, -2, -8)} = ${dWert(1, -2, -8)}. Two solutions, two points on the x-axis.`];
  DREI.forEach(([b, c, n], i) => { const z = document.createElement("div"), g = gl(1, b, c); z.innerHTML = `<b>${g}</b>`; box.querySelector(".wieviele").append(z);
    [0, 1, 2].forEach(k => { const kn = document.createElement("button"); kn.type = "button"; kn.textContent = k; kn.setAttribute("aria-label", `${g}: ${k} ${k === 1 ? "solution" : "solutions"}`); z.append(kn);
      kn.onclick = () => { if (da[i]) return; if (k !== n) { kn.className = "nein"; aus.className = "antwort hinweis"; aus.innerHTML = `<p>${nw(g)}: ${abc(1, b, c)} ${daneben[i]++ ? `D = ${dText(1, b, c)} = ${dWert(1, b, c)}. Is that greater than 0, equal to 0 or less than 0?` : "Work out D = b² − 4ac."}</p>`; return inSicht(aus); }
        da[i] = true; kn.className = "ja"; { const jetztDa = [...da]; bewegung($("n3"), 1500, t => dreiBilder($("n3"), jetztDa, i, t), 60); } aus.className = "antwort ok"; if (!da.every(Boolean)) { aus.innerHTML = `<p>${satz[i]}</p>`; return inSicht(aus); }
        box.classList.add("geloest"); aus.innerHTML = `<div><p><strong>Correct.</strong> ${satz[i]}</p></div>`; geloest(ziel, aus); inSicht(aus); }; }); });
})();
mitD = true;
function faktoren(svg, k, t = -1) {
  const add = leeren(svg, t < 0 ? 230 : 330), s = { rx: 14, fill: "none", "stroke-width": 5 }; const l = add(rechteck(110, 24, 120, 90, { ...s, stroke: LILA })), r = add(rechteck(300, 24, 230, 90, { ...s, stroke: BLAU }));
  add(gross(schrift([170, 70], "x", "t-z"), 52)); add(gross(schrift([265, 70], "·"), 52)); add(gross(schrift([415, 70], `x ${plus(k)}`, "t-gross"), 52)); add(gross(schrift([600, 70], "= 0"), 52));
  if (t < 0) return add(gross(schrift([360, 176], "x = ?", "t-z"), 46));
  for (const [y, x, ab, e] of [[170, 0, 200, l], [262, -k, 1500, r]]) { const o = weich(t, ab, 500); blinkt(e, t, ab); add(gross(schrift([20, y], `x = ${zahl(x)}:`, "t-z", "start"), 38)).setAttribute("opacity", o); add(gross(schrift([460, y], `${inKlammer(x)} · ${inKlammer(x + k)} = 0`), 42)).setAttribute("opacity", o); }
}
faktoren($("m1"), 5);
const ausFehler = k => [{ wert: k, text: `Put ${zahl(k)} into the parentheses: ${zahl(k)} ${plus(k)} = ${zahl(2 * k)}. But the parentheses should equal 0.` }];
zahlen($("a-aus"), { frage: "Give all solutions of x² + 5x = 0.", soll: [0, -5], fehler: ausFehler(5), sonst: "", probe: probeMit(1, 5, 0), fehlt: v => v ? "What if the first number, the x by itself, is 0?" : "When is the second number, the expression x + 5, equal to 0?", dann: () => bewegung($("m1"), 2600, t => faktoren($("m1"), 5, t), 6),
  ok: "The first number is 0 when x = 0. The second one is 0 when x + 5 = 0, that is, when x = −5. 0 is a perfectly normal solution. If you divide by x at the start, you lose it.<br>This only works with 0. For x · (x + 6) = 16 it does not help: for x = 16 you would get 16 · 22 = 352, not 16. There, write it with = 0 first.", hilfen: ["Either the first number is 0. It is called x, so then x = 0.", "Or the second number is 0: x + 5 should be 0. Which number plus 5 gives 0?", "−5 + 5 = 0. So 0 and −5."] });
function wurf(svg, { h0, v, T, t = 0, text = "t = ? s", zeile = "" }) {
  const add = leeren(svg, 430), px = Math.min(52, 290 / (h0 + v * v / 20)), G = 366, X = s => 190 + s / T * 380, Y = h => G - h * px, fl = Math.max(0, h0 - 2), b = Y(fl), hand = [X(0), Y(h0)], k = h0 - fl, kh = k < 1.5 ? 1.75 : k / 1.15;
  add(rechteck(0, 0, 720, G, { fill: "#cdeafc" })); add(rechteck(0, G, 720, 64, { fill: "#8cc36c" })); if (fl) { add(rechteck(60, b, 122, G - b, { fill: "#d98f6a", stroke: "#8f4d35", "stroke-width": 3 })); add(rechteck(88, b + 26, 34, 40, { fill: "#cfe8ff", stroke: "#8f4d35", "stroke-width": 3 })); }
  const q = []; for (let i = 0; i <= 60; i++) { const s = T * i / 60; q.push([X(s), Y(h0 + v * s - 5 * s * s)]); } add(el("polyline", { points: punkte(q), fill: "none", stroke: "#1259a8", "stroke-width": 5, "stroke-dasharray": "3 13", "stroke-linecap": "round" }));
  const f = { stroke: "#24221f", "stroke-width": 7 }, x = X(0) - 30, kopf = b - (kh - .14) * px, schulter = b - kh * .78 * px, huefte = b - kh * .47 * px; add(linie([x, schulter], [x, huefte], { stroke: "#d6402b", "stroke-width": 20 })); for (const s of [-9, 9]) add(linie([x + s * .6, huefte], [x + s, b - 3], f)); add(linie([x + 4, schulter + 4], hand, { ...f, stroke: "#e0a87e" })); add(linie([x - 6, schulter + 4], [x - 17, huefte - 6], { ...f, stroke: "#e0a87e" })); add(kreis(x, kopf, .14 * px + 5, "#e0a87e")); add(el("path", { d: `M${x - .14 * px - 5} ${kopf}a${.14 * px + 5} ${.14 * px + 5} 0 0 1 ${.28 * px + 10} 0z`, fill: "#5a3a22" }));
  const m = { stroke: "#24221f", "stroke-width": 3 }, mx = fl ? 40 : 110; add(linie([mx, G], [mx, Y(h0)], m)); for (const y of [G, Y(h0)]) add(linie([mx - 9, y], [mx + 9, y], m)); add(linie([mx + 12, Y(h0)], [hand[0] - 14, Y(h0)], { ...m, "stroke-dasharray": "3 9" })); add(imBild(fl ? [mx - 24, Y(h0) - 26] : [mx - 16, (G + Y(h0)) / 2], h0 + " m", "#1259a8", fl ? "start" : "end"));
  add(kreis(X(t), Y(h0 + v * t - 5 * t * t) - (t === T ? 11 : 0), 13, "#e8781e")).setAttribute("stroke", "#24221f"); add(imBild([X(T), G + 34], text, "#8a1660")); if (zeile) add(gross(imBild([440, 40], zeile, "#1259a8"), 36));
}
const B1 = { h0: 2, v: 9, T: 2 }; wurf($("b1"), B1); wurf($("b2"), { ...B1, zeile: "Step 1: D = ?" });
auswahl($("a-wurf"), { frage: "You want to know when the ball lands on the ground. With which equation can you find the time t?", dann: () => bewegung($("b1"), 2600, t => { const s = Math.min(2, Math.max(0, t - 300) / 1000); wurf($("b1"), { ...B1, t: s, text: s === 2 ? "Height 0" : "", zeile: s === 2 ? "2 + 9t − 5t² = 0" : "" }); }, 6), antworten: [
  ["2 + 9t − 5t² = 2", false, "Then the ball would be 2 m high, just as high as at the start. How high is it when it lands on the ground?"],
  ["2 + 9t − 5t² = 0", true, "On the ground the height is 0. The equation has t and t². Here the number we want is called t instead of x."],
  ["2 + 9 · 0 − 5 · 0² = t", false, "Here 0 is put in for the time, which is the moment you let go. But you are still looking for the time t."]] });
hilfeDazu($("a-wurf"), ["On the left is the height of the ball: 2 + 9t − 5t².", "Think about how high the ball is when it lands on the ground.", "On the ground the height is 0. So 2 + 9t − 5t² = 0."]);
schritte($("a-zeit"), [{ ...formelSchritte(5, -9, -2)[0], dann: () => wurf($("b2"), B1), ok: "(−9)² − 4 · 5 · (−2) = 81 + 40 = 121. Its square root is 11." },
  { frage: "How many seconds is the ball in the air until it lands?", soll: [2], einheit: "s", mehrere: false, dann: () => bewegung($("b2"), 2500, t => { const s = Math.min(2, Math.max(0, t - 300) / 1000); wurf($("b2"), { ...B1, t: s, text: s === 2 ? "after 2 s" : "" }); }, 6),
    ok: "(9 + 11) ÷ 10 = 2. The other solution is (9 − 11) ÷ 10 = −0.2. It does not fit here: t is counted from the moment you let go, and 0.2 seconds before that the ball was still in your hand. Check: 2 + 9 · 2 − 5 · 2² = 2 + 18 − 20 = 0.",
    fehler: [{ wert: -.2, text: "−0.2 does solve the equation. But t is counted from the moment you let go. 0.2 seconds before that, the ball was still in your hand. Use the other sign from ±." }, { wert: .2, text: "Watch −b: b is −9, so −b = 9." }, ...lFehler(5, -9, -2)], sonst: "Plug into the formula: −b = 9, the square root is 11, and 2a = 10.", hilfen: [lHilfen(5, -9, -2)[0], lHilfen(5, -9, -2)[1], "With plus: (9 + 11) ÷ 10 = 2. With minus: (9 − 11) ÷ 10 = −0.2.", "A time in the air is never less than 0. The ball flies for 2 seconds."] }]);
const PLAN = ["einfach", "ordnen"], UEBEN = sortenZiel({ aus: "No number by itself", einfach: "Use the formula", anzahl: "How many solutions?", ordnen: "Rearrange first" }), ARTEN = ["einfach", "einfach", "ordnen", "vorzahl", "aus", "anzahl", "beet", "ball", "rueck"];
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), nichtNull = (a, b) => { let n; do n = zwischen(a, b); while (!n); return n; };
const zweiLoesungen = m => { let p, q; do { p = nichtNull(-m, m); q = nichtNull(-m, m); } while (p === q || p === -q); return [p, q]; };
function beet(svg, d, A, x = null) { const add = leeren(svg, 290), l = 160, b = 460, h = 170, f = { fill: "#7a5436", stroke: "#5a3a22", "stroke-width": 4 }; add(rechteck(0, 0, 720, 290, { fill: "#8cc36c" })); add(rechteck(l, 24, b, h, f)); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) add(kreis(l + 32 + i * 49, 58 + j * 50, 13, "#62ad4a")); add(gross(imBild([l + b / 2, 109], A + " m²", "#1259a8"), 42));
  const m = { stroke: "#24221f", "stroke-width": 3 }; add(linie([l, 216], [l + b, 216], m)); for (const r of [l, l + b]) add(linie([r, 207], [r, 225], m)); add(linie([l - 20, 24], [l - 20, 24 + h], m)); for (const y of [24, 24 + h]) add(linie([l - 29, y], [l - 11, y], m)); add(imBild([l + b / 2, 252], x ? x + d + " m" : `x + ${d}`)); add(gross(imBild([l - 38, 109], x ? x + " m" : "x = ?", "#8a1660", "end"), 36)); }
let nr = 0; const alte = ["1,6,-16", "1,-3,-10", "2,-4,-30", "2,2,-24", "1,-5,-14", "1,6,-27", "1,5,0", "1,-6,9", "1,2,5", "1,-2,-8"], letzte = [...alte, ""];
function neueAufgabe(art) {
  const svg = $("s7");
  if (art === "rueck") { const [r] = zweiLoesungen(6), b = nichtNull(-6, 6), c = -r * r - b * r; if (!c || Math.abs(b) === 1) return neueAufgabe(art); const ohneC = zahl(r * r + b * r), l = `x²${dazu(b, "x")} + c = 0`;
    return { titel: `rueck ${b} ${c}`, geg: `x = ${zahl(r)} is a solution of this equation. The number c is still missing.`, mal: da => karte(svg, [["x²", OR], [dazu(b, "x"), BLAU], ...(da ? [[dazu(c, ""), GRUEN]] : [" + ", ["c", GRUEN]]), " = 0"], da ? `x = ${zahl(r)} works` : "c = ?"),
      liste: [{ frage: `What is c in ${nw(l)}?`, soll: [c], ok: `${nw(`${inKlammer(r)}² ${b < 0 ? "−" : "+"} ${Math.abs(b)} · ${inKlammer(r)} = ${ohneC}`)}. To get 0, c must be ${zahl(c)}.`, fehler: sauber([{ wert: -c, text: `Without c you already get ${ohneC}. With c it should be 0. Which number do you have to add?` }, { wert: r * r - b * r, text: "Watch the sign of the middle term." }, { wert: -r * r + b * r, text: "Watch the sign of the middle term." }, { wert: r, text: `${zahl(r)} is x. Put it in and look for c.` }], [c]), sonst: `Put ${zahl(r)} in for x. Together with c the result has to be 0.`,
        hilfen: [`Put ${zahl(r)} in for x: ${nw(`${inKlammer(r)}² ${b < 0 ? "−" : "+"} ${Math.abs(b)} · ${inKlammer(r)} + c = 0`)}.`, `Worked out: ${nw(`${ohneC} + c = 0`)}.`, `So c = ${zahl(c)}.`] }] }; }
  if (art === "aus") { const k = nichtNull(-9, 9); if (Math.abs(k) === 1) return neueAufgabe(art); const l = `x²${dazu(k, "x")} = 0`;
    return { titel: `1,${k},0`, geg: "", mal: da => da ? faktoren(svg, k, 1e6) : karte(svg, [l]), liste: [{ frage: `Give all solutions of ${nw(l)}.`, soll: [0, -k], ok: `${nw(`x · (x ${plus(k)}) = 0`)}. One of the two numbers must be 0: x = 0 or x = ${zahl(-k)}.`, fehler: ausFehler(k), sonst: "", probe: probeMit(1, k, 0), fehlt: v => v ? "What if the x in front of the parentheses is 0?" : "Factor out x. When do the parentheses equal 0?", hilfen: [`Factor out x: ${nw(`x · (x ${plus(k)}) = 0`)}.`, "A product is 0 only if one of the numbers is 0. The first number is x. It is 0 when x = 0.", `The parentheses equal 0 when x = ${zahl(-k)}. So 0 and ${zahl(-k)}.`] }] }; }
  if (art === "anzahl") { const n = zwischen(0, 2); let b, c; if (n === 2) { const [p, q] = zweiLoesungen(6); b = -p - q; c = p * q; } else { const m = nichtNull(-6, 6); b = 2 * m; c = m * m + (n ? 0 : zwischen(1, 9)); } const d = D(1, b, c), wort = ["no real solution", "one solution", "two solutions"][n], g = gl(1, b, c);
    return { titel: `1,${b},${c}`, geg: "You don’t have to solve anything. D = b² − 4ac is enough.", mal: da => karte(svg, glBunt(1, b, c), da ? wort : "How many solutions?", 54), liste: [{ frage: `How many solutions does ${nw(g)} have? Type 0, 1 or 2.`, soll: [n], kein: "For “no real solution,” type the number 0.", ok: `D = ${dWert(1, b, c)}. ${n === 2 ? "Greater than 0: two solutions." : n ? "Exactly 0: one solution." : "Less than 0: no real solution."}`, fehler: sauber([{ wert: d, text: `${zahl(d)} is D. The question asks how many solutions there are.` }], [n]), sonst: "Work out D = b² − 4ac. Is D greater than 0, equal to 0 or less than 0?", hilfen: [...dHilfen(1, b, c).slice(0, 2), `D = ${dWert(1, b, c)}. ${d > 0 ? "That is greater than 0" : d ? "That is less than 0" : "That is exactly 0"}.`, `So the equation has ${wort}. Type ${n}.`] }] }; }
  if (art === "beet") { const n = zwischen(2, 7), d = zwischen(2, 7), A = n * (n + d), w = 2 * n + d; if (d === 6) return neueAufgabe(art);
    return { titel: `beet ${n} ${d}`, geg: `A garden bed is ${d} m longer than it is wide and has an area of ${A} m². x is the width in meters. Then x² + ${d}x = ${A}.`, mal: da => beet(svg, d, A, da ? n : null), liste: [{ frage: "How wide is the garden bed?", soll: [n], einheit: "m", mehrere: false, ok: `The solutions are ${n} and −${n + d}. A width is never negative, so only ${n} fits. Check: ${n} · ${n + d} = ${A}.`, fehler: sauber([{ wert: -n - d, text: `−${n + d} does solve the equation. But a width cannot be negative.` }, { wert: n + d, text: `${n + d} m is the length. The question asks for the width.` }, { wert: Math.sqrt(A), tol: .06, text: `You only took the square root of ${A}. But the left side also has ${d}x.` }, ...lFehler(1, d, -A)], [n]), sonst: "Write it with “= 0” and use the quadratic formula.",
        hilfen: [`Rearrange: x² + ${d}x − ${A} = 0. ${abc(1, d, -A)}`, `D = ${dText(1, d, -A)} = ${dWert(1, d, -A)}. Its square root is ${w}.`, `(−${d} + ${w}) ÷ 2 = ${n} and (−${d} − ${w}) ÷ 2 = −${n + d}.`, `A width is never negative. The garden bed is ${n} m wide.`] }] }; }
  if (art === "ball") { const [T, h0, v] = wuerfel([[1, 1, 4], [1, 2, 3], [2, 4, 8]]), zwei = -h0 / T / 5, w = 10 * T - v;
    return { titel: `ball ${v}`, geg: `Someone is standing ${h0 > 2 ? "on a balcony" : "on the schoolyard"} and throws a ball upward. When they let go, their hand is ${h0} m above the ground. t is the time in seconds after that. This equation tells you about when the ball lands: 5t² − ${v}t − ${h0} = 0.`, mal: da => wurf(svg, { h0, v, T, t: da ? T : 0, text: da ? `after ${T} s` : "t = ? s" }), liste: [{ frage: "After how many seconds does the ball land?", soll: [T], einheit: "s", mehrere: false, ok: `The solutions are ${T} and ${zahl(zwei)}. A time below 0 would be before the ball was let go, so only ${T} fits.`, fehler: sauber([{ wert: zwei, text: `${zahl(zwei)} does solve the equation. But a time below 0 would be before the ball was let go.` }, ...lFehler(5, -v, -h0)], [T]), sonst: "Use the quadratic formula. Here the number we want is called t instead of x.",
        hilfen: [abc(5, -v, -h0), `D = ${dText(5, -v, -h0)} = ${dWert(5, -v, -h0)}. Its square root is ${w}.`, `(${v} + ${w}) ÷ 10 = ${T} and (${v} − ${w}) ÷ 10 = ${zahl(zwei)}.`, `A time in the air is never less than 0. The ball lands after ${T} ${T === 1 ? "second" : "seconds"}.`] }] }; }
  const a = art === "vorzahl" ? zwischen(2, 3) : 1, [p, q] = zweiLoesungen(a > 1 ? 4 : 7), b = -a * (p + q), c = a * p * q, k = [a, b, c], ordnen = art === "ordnen", rechts = `${vorX(-b, "x")}${dazu(-c, "")}`, l = ordnen ? `${vorX(a, "x²")} = ${rechts}` : gl(...k), f = formelSchritte(...k, ordnen ? [`First write it with “= 0”: ${nw(gl(...k))}.`] : []);
  if (ordnen) f[0].frage = "Write it with “= 0”. Then what is D = b² − 4ac, the number under the square root?"; if (ordnen) f[0].sonst = `In standard form the equation is ${nw(gl(...k))}. Use that to work out D = b² − 4ac.`;
  const alles = { ...f[1], frage: `Give all solutions of ${nw(l)}.`, hilfen: [...f[0].hilfen, ...f[1].hilfen], fehler: sauber([...f[1].fehler, { wert: D(...k), text: `${D(...k)} is D, the number under the square root. Take the square root and put it into the formula.` }, ...durchA(...k)], f[1].soll) };
  return { titel: k.join(), geg: ordnen ? "The right side is not 0 yet." : "", mal: (da, frage = "x = ?") => da ? baum(svg, ...k) : karte(svg, ordnen ? [l] : glBunt(...k), frage, 54), liste: f, alles };
}
function ueben() {
  const gefuehrt = nr < 2, art = PLAN[nr] || UEBEN.naechste() || wuerfel(ARTEN); let a; nr++;
  do a = neueAufgabe(art); while (letzte.includes(a.titel)); letzte[letzte.length - 1] = a.titel;
  const liste = a.alles && !gefuehrt ? [a.alles] : a.liste, l = liste[liste.length - 1];
  if (liste.length > 1) { a.mal(false, dBild()); liste[0].dann = () => a.mal(false); } else a.mal(false); $("s7").closest(".rahmen").classList.remove("klebt");
  $("s7").setAttribute("aria-label", `${a.geg} ${l.frage.replace(/<[^>]+>/g, "")}`.trim()); $("ueb-gegeben").textContent = a.geg; $("ueb-gegeben").hidden = !a.geg; $("ueb-neu").classList.remove("haupt");
  l.offen = true; l.dann = (v, stufe) => { a.mal(true); $("s7").closest(".rahmen").classList.add("klebt");
    UEBEN.erledigt(art, { gefuehrt }); };
  liste.length > 1 ? schritte($("a-ueben"), liste) : zahlen($("a-ueben"), l);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => offenJetzt();
const E1 = [1, -5, -14]; karte($("e1"), glBunt(...E1), "Which line?");
erwisch([["Read off: a = 1, b = −5, c = −14", "This line is right. The signs are included."], ["D = (−5)² − 4 · 1 · (−14) = 25 + 56 = 81. √81 = 9", "This line is right. Negative 4 times negative 14 is positive 56."], ["Plug in: x₁,₂ = (−5 ± 9) ÷ 2", null], ["x₁ = 2 and x₂ = −7", "Yes, 2 and −7 are wrong. But a line before this one is already wrong."]],
  { richtig: { 3: "Plug in: x₁,₂ = (5 ± 9) ÷ 2", 4: "" }, tipp: "The formula has −b. What is b?", ok: "The formula has −b. b is −5, so −b = 5. It has to start with 5, not −5. On a calculator: −(−5) = 5." });
{ const s = formelSchritte(...E1)[1]; karte($("e2"), glBunt(...E1)); s.fehler = [{ wert: 2, text: "2 is what the professor got. Here −b is 5, not −5." }, { wert: -7, text: "−7 is what the professor got. Here −b is 5, not −5." }, ...s.fehler]; s.hilfen = [...dHilfen(...E1), ...s.hilfen];
  zahlen($("a-erwisch"), { ...s, dann: () => bewegung($("e2"), 2100, t => baum($("e2"), ...E1, t), 6), ok: s.ok + " Check with 7: 49 − 35 − 14 = 0. Check with −2: 4 + 10 − 14 = 0." }); }
{ const Z = { L: 9, B: 3 }, svg = $("z1"), leer = () => { hof(svg, { ...Z, mass: ["x + 6", "x = ?"], eimer: "27 m²" }); stelle(profFigur(svg), ORT(2.2, 4.3), .8); }; leer();
  zahlen($("a-bahn2"), { frage: "How wide will the new lane be?", soll: [3], einheit: "m", mehrere: false, ok: "x · (x + 6) = 27 has the solutions 3 and −9. There is no such thing as a width of −9 m, because a tape measure always shows more than 0. So it is 3 m. The length is 3 + 6 = 9 m. Check: 3 · 9 = 27.",
    dann: () => { svg.setAttribute("aria-label", "Professor Thumb paints the whole lane blue, 3 meters wide and 9 meters long."); bewegung(svg, 3600, t => { const u = weich(t, 500, 2700), F = ORT(9 * u, 1.5); hof(svg, { ...Z, voll: u, mass: ["9 m", "3 m"] }); const o = ORT(8.2 * u + .3, 3.3), p = profFigur(svg, u < 1 ? ["steht", { ...MALT[1], ...(u > 0 ? { schritt: -t / 83 } : {}) }] : "stolz"); stelle(p, [o[0], o[1] - 4 * Math.abs(Math.sin(t / 70)) * (u < 1)], .8); if (u < 1) { svg.append(linie([o[0] - 8, o[1] - 48], F, { stroke: "#7a4b2a", "stroke-width": 6 }), rechteck(F[0] - 9, F[1] - 14, 18, 28, { rx: 6, fill: "#5b9fd8", stroke: "#24221f", "stroke-width": 2.5 })); } }, 6); },
    fehler: sauber([{ wert: -9, text: "−9 does solve the equation. But a width cannot be negative: a tape measure always shows more than 0. What is the other solution?" }, { wert: 9, text: "9 m is the length. The question asks for the width." }, { wert: 5.2, tol: .06, text: "That is how the professor did it the first time: just the square root. But the 6x is part of the area, too." }, { wert: 2, text: "2 m would be the width with paint for 16 m². Now there is enough paint for 27 m²." }, ...lFehler(1, 6, -27)], [3]), sonst: "First set up the equation: width times length should be 27. Then write it with “= 0” and use the quadratic formula.",
    hilfen: ["The width is x, and the length is x + 6. Width times length is the area: x · (x + 6) = 27, so x² + 6x = 27.", `Rearrange: x² + 6x − 27 = 0. ${abc(1, 6, -27)}`, `D = ${dText(1, 6, -27)} = ${dWert(1, 6, -27)}. Its square root is 12.`, "(−6 + 12) ÷ 2 = 3 and (−6 − 12) ÷ 2 = −9.", "A width is never negative. The lane will be 3 m wide."] }); }
async function szeneEndeBahn() {
  const svg = $("szene-ende").appendChild(el("svg", { viewBox: "0 0 720 510", role: "img", "aria-label": "The bowling lane is completely blue. Professor Thumb slipped on the wet paint and slid all the way to the pins. All nine pins have fallen over." })), h = svg.appendChild(el("svg", { width: 720, height: 510 })), p = profFigur(svg), kugel = svg.appendChild(kreis(0, 0, 15, "#6b2fa0")), q = s => p.querySelector(s), b = $("blase-ende"), Z = { L: 9, B: 3, voll: 1 };
  const rollt = (x, y) => { kugel.setAttribute("cx", x); kugel.setAttribute("cy", y); };
  const ende = () => { hof(h, { ...Z, kegel: 1 }); profHaltung(p, LAG); blaueHose(p); stelle(p, ORT(7.4, 1.2), .8, 1, -80); rollt(...ORT(3.2, .5, 12)); b.textContent = "Professor Thumb: “All nine down. Only the ball is still lying there.”"; b.hidden = false; };
  if (ruhig) return ende();
  hof(h, { ...Z, kegel: 0 }); const start = ORT(.2, 1.3), halt = o => rollt(o[0] + 26, o[1] - 38); profHaltung(p, ["steht", { arm: [40, 10] }]); stelle(p, start, .8, -1); halt(start); await warte(1000);
  laufen(q, 900); await zeit(900, u => { const o = ORT(.2 + 2.2 * u, 1.3); stelle(p, o, .8, -1); halt(o); });
  profHaltung(p, "erschrickt"); await zeit(450, u => { const o = ORT(2.4 + 1.2 * u, 1.3), z = ORT(3.2, .5, 12), a = ORT(2.4, 1.3); stelle(p, [o[0], o[1] - 46 * Math.sin(Math.PI * u)], .8, 1, -80 * u); rollt(a[0] + 26 + (z[0] - a[0] - 26) * u, a[1] - 38 + (z[1] - a[1] + 38) * u * u); });
  await zeit(1000, u => stelle(p, ORT(3.6 + 3.8 * u, 1.3 - .1 * u), .8, 1, -80)); await zeit(500, u => hof(h, { ...Z, kegel: u })); ende();
}
beimZeigen.ende = einmal(szeneEndeBahn);
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (/\d²? [·] .* [·] /.test(n.data) && n.data.length > 40) continue; const t = n.data.replace(/ ([=≈·:+−±]) (?=\S)/g, "\u00a0$1\u00a0"); if (t !== n.data) n.data = t; } };
document.querySelectorAll("main p, main h1, main h2").forEach(fest);
{ const o = new MutationObserver(l => new Set(l.map(m => m.target)).forEach(fest)); document.querySelectorAll('main [id^="a-"], .meldung, .blase, #ueb-gegeben').forEach(e => o.observe(e, { childList: true, subtree: true })); }
nachAntwort("a-bahn");
nachHilfe("a-zeit", { seite: "links" });
nachAntwort("a-bahn2", { satz: "“I looked for −9 m on the tape measure. It starts at 0.”" });
starten();
