"use strict";
/* Lektion Zinsen. Zwei Bilder ziehen sich durch: der Doppelbalken (oben Zinsen, unten Zeit oder Prozent, im Maßstab) und
   die Kette (Kapital → Zinsen für 1 Jahr → Zinsen für die Zeit, ohne Maßstab). Farben: Euro orange, Prozent blau, Zeit grün, Gesuchtes lila.
   Jede Bewegung zeichnet das ganze Bild zur Zeit t, siehe bewegung.js. */
const EUR = "var(--klein)", BLAU = "var(--gross)", ZEIT = "var(--gut)", TXT = "var(--text)";
const tsd = s => s.replace(/^(\d{2,3})(\d{3})(?=,|$)/, "$1\u00a0$2");
const geld = n => tsd(Number.isInteger(rund(n, 6)) ? zahl(n) : n.toFixed(2).replace(".", ",")) + " €";
const farbe = (t, kl) => String(t).includes("?") ? "t-z" : kl;
const monate = n => n === 1 ? "1 Monat" : `${n} Monate`, monaten = n => n === 1 ? "1 Monat" : `${n} Monaten`, tage = n => n === 1 ? "1 Tag" : `${n} Tage`;
const leeren = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const zeigt = (e, u) => (e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)), e);
const kasten = (x, y, b, h, op, f = EUR, mehr = {}) => el("rect", { x, y, width: Math.max(b, 0), height: Math.max(h, 0), fill: f, "fill-opacity": op, stroke: f, "stroke-width": 3, ...mehr });
const pfeilweg = (d, spitze, mehr = {}) => el("path", { d: d + spitze, fill: "none", stroke: TXT, "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round", ...mehr });
const vorlesen = s => String(s || "").replace("?", "gesucht");
/* Bild ohne Bewegung nimmt Wiederholknopf und Festhalten wieder weg. Mit Bewegung läuft es einmal ab. */
function steht(id, zeichne) { const svg = $(id), r = svg.closest(".rahmen"); laeufe.set(svg, (laeufe.get(svg) || 0) + 1); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); zeichne(svg, 1e9); }
const laeuft = (id, ms, zeichne, links = null) => bewegung($(id), ms, t => zeichne($(id), t), links);

/* ---------- Dinge aus den Aufgaben, je 120 × 100 ---------- */
const S = 'stroke="#24221f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const rad = (x, r = 15) => `<circle cx="${x}" cy="82" r="${r}" fill="#4a463f" ${S}/><circle cx="${x}" cy="82" r="5" fill="#d9d2c5"/>`;
const DING = {
  roller: `<path d="M22 74H84L98 18" fill="none" stroke="#1f7a8c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 18H108" stroke="#24221f" stroke-width="7" stroke-linecap="round"/>${rad(20, 12)}${rad(92, 12)}`,
  moped: `${rad(24)}${rad(98)}<path d="M24 80L40 48H78L98 80M78 48L84 26" fill="none" stroke="#24221f" stroke-width="5" stroke-linecap="round"/><path d="M34 46q18-14 46 2l-10 24H46z" fill="#c8452f" ${S}/><path d="M22 42h36v-9H26z" fill="#4a463f" ${S}/><path d="M74 24h20" stroke="#24221f" stroke-width="6" stroke-linecap="round"/><circle cx="92" cy="36" r="7" fill="#ffd34d" ${S}/>`,
  werkstatt: `<path d="M8 94V44L60 12L112 44V94Z" fill="#d9d2c5" ${S}/><path d="M26 94V54H94V94Z" fill="#8b8fa0" ${S}/><path d="M34 88v-12l10-12h30l10 12v12z" fill="#c8452f" ${S}/><circle cx="46" cy="88" r="7" fill="#24221f"/><circle cx="74" cy="88" r="7" fill="#24221f"/>`,
  ofen: `<rect x="14" y="8" width="92" height="86" rx="6" fill="#b9bdc9" ${S}/><rect x="24" y="36" width="72" height="44" rx="4" fill="#5b3a1e" ${S}/><path d="M32 72q8-20 26-14q4-6 14-2q14 2 16 16z" fill="#e0a14e" stroke="#8a5a20" stroke-width="2"/><circle cx="32" cy="22" r="5" fill="#24221f"/><circle cx="50" cy="22" r="5" fill="#24221f"/><path d="M70 22h22" stroke="#24221f" stroke-width="5"/>`,
  buch: `<path d="M60 22Q36 8 10 18V86Q36 76 60 90Q84 76 110 86V18Q84 8 60 22Z" fill="#fff" ${S}/><path d="M60 22V90M22 34q14-4 28 2M22 50q14-4 28 2M70 36q14-6 28-2M70 52q14-6 28-2" fill="none" ${S}/>`,
  ball: `<circle cx="60" cy="52" r="40" fill="#fff" ${S}/><path d="M60 34l17 12l-6 20H49l-6-20zM60 34V13M77 46l21-7M71 66l12 18M49 66L37 84M43 46l-21-7" fill="#24221f" ${S}/>`,
  karte: `<rect x="6" y="18" width="108" height="68" rx="9" fill="#2f6fb0" ${S}/><path d="M7 38H113" stroke="#24221f" stroke-width="13"/><rect x="18" y="56" width="24" height="18" rx="3" fill="#ffd34d" ${S}/><path d="M56 70h44" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  kaffee: `<path d="M22 38H82V70Q82 90 62 90H42Q22 90 22 70Z" fill="#fff" ${S}/><path d="M82 46h10q12 0 12 13t-12 13H81" fill="none" stroke="#24221f" stroke-width="6"/><path d="M40 28q-8-8 0-18M60 28q-8-8 0-18" fill="none" stroke="#8b8fa0" stroke-width="4" stroke-linecap="round"/><path d="M12 95H94" stroke="#24221f" stroke-width="5" stroke-linecap="round"/>`,
  schwein: `<path d="M34 78v14M78 78v14" stroke="#b9547f" stroke-width="12" stroke-linecap="round"/><ellipse cx="56" cy="58" rx="42" ry="29" fill="#f4a9c4" ${S}/><path d="M80 36l16-14l2 22z" fill="#f4a9c4" ${S}/><rect x="94" y="50" width="16" height="20" rx="6" fill="#ec8db1" ${S}/><circle cx="86" cy="52" r="3.5" fill="#24221f"/><path d="M44 36h20" stroke="#24221f" stroke-width="5" stroke-linecap="round"/><circle cx="54" cy="16" r="11" fill="#ffd34d" ${S}/>`,
  schirm: `<rect x="6" y="12" width="108" height="64" rx="5" fill="#24221f" ${S}/><rect x="13" y="19" width="94" height="50" fill="#7fb6e6"/><path d="M13 69L42 40L64 60L82 46L107 69Z" fill="#5d9c54"/><path d="M60 76V92M36 93H84" stroke="#24221f" stroke-width="7" stroke-linecap="round"/>`,
  waesche: `<rect x="16" y="4" width="88" height="92" rx="6" fill="#fff" ${S}/><path d="M16 26H104" ${S}/><circle cx="90" cy="15" r="5" fill="#c8452f"/><circle cx="60" cy="60" r="27" fill="#b9bdc9" ${S}/><circle cx="60" cy="60" r="18" fill="#7fb6e6" ${S}/>`,
  brief: `<rect x="8" y="20" width="104" height="68" rx="4" fill="#fff" ${S}/><path d="M8 22L60 60L112 22" fill="none" ${S}/><circle cx="98" cy="22" r="15" fill="#d6402b" ${S}/><path d="M98 14v9M98 29v.5" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  sofa: `<rect x="16" y="26" width="88" height="42" rx="10" fill="#3f8f7d" ${S}/><rect x="4" y="46" width="22" height="38" rx="8" fill="#2f7465" ${S}/><rect x="94" y="46" width="22" height="38" rx="8" fill="#2f7465" ${S}/><rect x="24" y="58" width="72" height="24" rx="5" fill="#55ab97" ${S}/><path d="M16 85v9M104 85v9" stroke="#5b3a1e" stroke-width="7" stroke-linecap="round"/>`,
  bank: `<path d="M8 40L60 8L112 40Z" fill="#d9c08a" ${S}/><path d="M22 42V80M47 42V80M73 42V80M98 42V80" stroke="#b9a06a" stroke-width="13"/><path d="M10 86H110" stroke="#24221f" stroke-width="13"/><path d="M10 42H110" ${S}/>`,
  kiosk: `<path d="M14 42H106V94H14Z" fill="#f3e2b8" ${S}/><rect x="28" y="50" width="64" height="24" fill="#5b7d95" ${S}/><path d="M6 20H114L108 44H12Z" fill="#d6402b" ${S}/><path d="M32 21L30 43M60 21V43M88 21L90 43" stroke="#fff" stroke-width="9"/>`,
  person: `<path d="M34 96V70Q34 52 60 52Q86 52 86 70V96Z" fill="#7a4fa3" ${S}/><circle cx="60" cy="30" r="20" fill="#e2ad82" ${S}/><path d="M39 32Q36 6 60 7Q84 6 81 32Q74 18 60 18Q46 18 39 32Z" fill="#3b2415" ${S}/><circle cx="53" cy="32" r="2.5"/><circle cx="67" cy="32" r="2.5"/><path d="M53 40q7 5 14 0" fill="none" ${S}/>`
};
const ding = (add, name, x, y, k = 1) => { const g = el("g", { transform: `translate(${x} ${y}) scale(${k})` }); g.innerHTML = `<rect class="hell" x="-6" y="-5" width="132" height="106" rx="10"/>` + DING[name]; return add(g); };

/* ---------- Doppelbalken ----------
   Oben Euro, unten unten ("Zeit" oder "Prozent"). marken: [{ p: Stelle in Prozent der Breite, oben, unten, neu }]. fuell: bis dahin farbig, teile: Striche in der Zeit.
   kopf: [Ding, Text] über dem Balken. Mit Bewegung wächst die Füllung, danach kommen die Marken mit neu. */
const X0 = 40, BREIT = 640, px = p => X0 + p / 100 * BREIT;
function doppel(svg, { marken, fuell = 0, teile = 0, oben = "Zinsen", unten = "Zeit", kopf = null, sag = "" }, t = 1e9) {
  const K = kopf ? 112 : 6, O = K + 74, H = 50, M = O + H, U = M + H, add = leeren(svg, K + 270), u = weich(t, 300, 1100), F = unten === "Zeit" ? ZEIT : BLAU, kl = unten === "Zeit" ? "t-zeit" : "t-gross";
  if (kopf) { ding(add, kopf[0], 30, 6); add(schrift([172, 58], kopf[1], farbe(kopf[1], "t-klein"), "start")); }
  for (const [y, f] of [[O, EUR], [M, F]]) { add(el("rect", { x: X0, y, width: BREIT, height: H, fill: f, "fill-opacity": .08 })); if (fuell) add(el("rect", { x: X0, y, width: fuell / 100 * BREIT * u, height: H, fill: f, "fill-opacity": .42 })); }
  if (teile) for (let i = 1; i < teile; i++) add(linie([px(i * 100 / teile), M], [px(i * 100 / teile), U], { stroke: F, "stroke-width": 2, opacity: .8 }));
  for (const [y, f] of [[O, EUR], [M, F]]) add(el("rect", { x: X0, y, width: BREIT, height: H, fill: "none", stroke: f, "stroke-width": 3 }));
  const mitte = fuell > 50 ? px(fuell / 2) : px((100 + fuell) / 2);
  add(schrift([mitte, O + H / 2 + 1], oben)); add(schrift([mitte, M + H / 2 + 1], unten));
  const m = [...marken].sort((a, b) => a.p - b.p), w = m.map(a => Math.max(String(a.oben || "").length, String(a.unten || "").length, 2) * 18.5), lx = m.map((a, i) => Math.min(Math.max(px(a.p), w[i] / 2 + 6), 708 - w[i] / 2));
  for (let i = 1; i < m.length; i++) lx[i] = Math.max(lx[i], lx[i - 1] + (w[i] + w[i - 1]) / 2 + 20);
  for (let i = m.length - 1, r = 714; i >= 0; i--) { lx[i] = Math.min(lx[i], r - 6 - w[i] / 2); r = lx[i] - w[i] / 2 - 8; }
  m.forEach((a, i) => {
    const x = px(a.p), da = a.neu ? (t - 1400) / 250 : 1;
    if (a.oben) { zeigt(add(pfeilweg(`M${lx[i]} ${O - 36}L${x} ${O - 10}V${O}`, "", { "stroke-width": 3 })), da); zeigt(add(schrift([lx[i], O - 54], a.oben, farbe(a.oben, "t-klein"))), da); }
    if (a.unten) { add(pfeilweg(`M${x} ${U}V${U + 10}L${lx[i]} ${U + 34}`, "", { "stroke-width": 3 })); add(schrift([lx[i], U + 56], a.unten, farbe(a.unten, kl))); }
  });
  svg.setAttribute("aria-label", (kopf ? kopf[1] + ". " : "") + (sag || `Balken, oben ${oben}, unten ${unten}. ` + m.map(a => `Oben ${vorlesen(a.oben) || "ohne Zahl"}, unten ${vorlesen(a.unten) || "ohne Zahl"}.`).join(" ")));
}
const doppelSteht = (id, o) => steht(id, (s, t) => doppel(s, o, t)), doppelLaeuft = (id, o) => laeuft(id, 1900, (s, t) => doppel(s, o, t), o.kopf ? 94 : 50);

/* ---------- Kette: drei Kästen untereinander ----------
   k, j, z: Text im Kasten (leer = noch leer). p, t: Text am Pfeil. auf: [Pfeil 1 nach oben?, Pfeil 2 nach oben?] für Rückwärtsaufgaben. zeit: „7 Monate“.
   lauf: Reihenfolge, in der Texte neu dazukommen, z. B. ["t", "z"]. ding: Zeichnung oben rechts. */
const KY = [10, 146, 282], KH = 66;
function kette(svg, { k = "", p = "", j = "", t: tt = "", z = "", zeit = "", auf = [false, false], ding: d = "", namen = ["Kapital", "Zinsen für 1 Jahr", `Zinsen für ${zeit}`], lauf = [], neben = "", sag = "" }, t = 1e9) {
  const add = leeren(svg, 360), B = 236, mx = 20 + B / 2, e = {}, r = {};
  if (d) ding(add, d, 588, 8, 1);
  [["k", k], ["j", j], ["z", z]].forEach(([n, txt], i) => {
    r[n] = add(kasten(20, KY[i], B, KH, txt && !String(txt).includes("?") ? .22 : .05, String(txt).includes("?") ? "var(--z)" : EUR, { rx: 10, ...(txt ? {} : { "stroke-dasharray": "9 8" }) }));
    if (txt) e[n] = add(schrift([mx, KY[i] + KH / 2 + 1], txt, farbe(txt, "t-klein")));
    add(schrift([20 + B + 18, KY[i] + KH / 2 + 1 - (neben && !i ? 17 : 0)], namen[i], farbe(namen[i], i === 2 ? "t-zeit" : ""), "start"));
  });
  if (neben) add(schrift([20 + B + 18, KY[0] + KH / 2 + 20], neben, "t-klein", "start"));
  [["p", p, "t-gross"], ["t", tt, "t-zeit"]].forEach(([n, txt, kl], i) => {
    const a = KY[i] + KH + 8, b = KY[i + 1] - 8; add(auf[i] ? pfeilweg(`M60 ${b}V${a}`, "m-10 11l10 -11l10 11") : pfeilweg(`M60 ${a}V${b}`, "m-10 -11l10 11l10 -11"));
    if (txt) e[n] = add(schrift([86, (a + b) / 2 + 1], txt, farbe(txt, kl), "start"));
  });
  lauf.forEach((n, i) => { if (!e[n]) return; const wo = { k: 0, j: 1, z: 2 }[n], vor = wo === 0 ? 1 : wo === 2 ? 1 : lauf.includes("k") || auf[1] ? 2 : 0;
    nameFliegt(e[n], t, 300 + i * 1000, wo === undefined ? [+e[n].getAttribute("x") + 160, +e[n].getAttribute("y")] : [mx, KY[vor] + KH / 2], r[n] ? [r[n]] : []); });
  svg.setAttribute("aria-label", sag || `Drei Kästen untereinander. ${namen.map((n, i) => `${vorlesen(n)}: ${vorlesen([k, j, z][i]) || "noch leer"}.`).join(" ")}${p ? ` Zwischen Kapital und Jahreszinsen steht: ${vorlesen(p)}.` : ""}${tt ? ` Zwischen Jahreszinsen und den Zinsen für die Zeit steht: ${vorlesen(tt)}.` : ""}`);
  return { e, r };
}
const ketteSteht = (id, o) => steht(id, s => kette(s, { ...o, lauf: [] }));
const ketteLaeuft = (id, o) => { $(id).closest(".rahmen").classList.add("unten"); laeuft(id, 1300 + o.lauf.length * 1000, (s, t) => kette(s, o, t)); };

/* ---------- Tage zwischen zwei Daten ----------
   Jeder Monat ist ein Kasten aus 30 Tagen. von, bis: [Monat ab 0, Tag, Text]. boegen: [von, bis, Text] in Tagen ab Anfang vom ersten Monat. */
function tageband(svg, { namen, von, bis, boegen = [], unten = "" }, t = 1e9) {
  const add = leeren(svg, 300), D = 684 / (namen.length * 30), X = d => 18 + d * D, a = von[0] * 30 + von[1], b = bis[0] * 30 + bis[1], Y = 112, H = 58;
  namen.forEach((n, i) => add(el("rect", { x: X(i * 30), y: Y, width: 30 * D, height: H, fill: ZEIT, "fill-opacity": .08 })));
  add(el("rect", { x: X(a), y: Y, width: (b - a) * D * weich(t, 200, 700), height: H, fill: ZEIT, "fill-opacity": .32 }));
  namen.forEach((n, i) => { add(el("rect", { x: X(i * 30), y: Y, width: 30 * D, height: H, fill: "none", stroke: ZEIT, "stroke-width": 3 })); add(schrift([X(i * 30 + 15), Y + H / 2 + 1], n)); });
  let l1 = Math.max(X(a), von[2].length * 9 + 4), l2 = Math.min(X(b), 716 - bis[2].length * 9); const eng = (von[2].length + bis[2].length) * 9 + 20 - (l2 - l1); if (eng > 0) { l1 -= eng / 2; l2 += eng / 2; }
  for (const [d, l, tx] of [[a, l1, von[2]], [b, l2, bis[2]]]) { add(linie([X(d), Y - 6], [X(d), Y + 9], { stroke: TXT, "stroke-width": 4 })); add(pfeilweg(`M${X(d)} ${Y + H - 9}V${Y + H + 12}L${l} ${Y + H + 36}`, "", { "stroke-width": 4 })); add(schrift([l, Y + H + 58], tx)); }
  boegen.forEach(([c, d, tx], i) => { const da = (t - 500 - i * 700) / 250; zeigt(add(pfeilweg(`M${X(c) + 5} ${Y - 14}Q${(X(c) + X(d)) / 2} ${Y - 66} ${X(d) - 5} ${Y - 14}`, "m-15 -5l15 5l-4 -15")), da); zeigt(add(schrift([Math.max((X(c) + X(d)) / 2, tx.length * 9 + 4), 34], tx, farbe(tx, "t-zeit"))), da); });
  if (unten) add(schrift([360, 280], unten, farbe(unten, "t-zeit")));
  svg.setAttribute("aria-label", `Monate nebeneinander: ${namen.join(", ")}. Jeder hat 30 Tage. Markiert ist die Zeit vom ${von[2]} bis zum ${bis[2]}. ${boegen.map(x => vorlesen(x[2])).join(", ")}. ${vorlesen(unten)}`);
}
const bandSteht = (id, o) => steht(id, s => tageband(s, o)), bandLaeuft = (id, o) => { $(id).closest(".rahmen").classList.add("unten"); laeuft(id, 900 + o.boegen.length * 700, (s, t) => tageband(s, o, t)); };

/* ---------- Geld hin, Geld zurück ---------- */
function tausch(svg, { links, rechts, hin, her, extra = "", unten = "", nachLinks = false }, t = 1e9) {
  const add = leeren(svg, 290), [dl, nl] = links, [dr, nr] = rechts;
  ding(add, dl, 14, 40, 1.25); ding(add, dr, 556, 40, 1.25); add(schrift([89, 198], nl)); add(schrift([631, 198], nr));
  const A = [186, 534], pf = (y, r) => add(r ? pfeilweg(`M${A[0]} ${y}H${A[1]}`, "m-14 -11l14 11l-14 11") : pfeilweg(`M${A[1]} ${y}H${A[0]}`, "m14 -11l-14 11l14 11"));
  add(schrift([360, 34], hin, farbe(hin, "t-klein"))); pf(64, !nachLinks);
  add(schrift([360, 122], her, farbe(her, "t-klein"))); pf(152, nachLinks);
  if (extra) { const e = add(schrift([360, 188], extra, "t-klein")); nameFliegt(e, t, 200, [360, 122]); }
  if (unten) zeigt(add(schrift([360, 256], unten, farbe(unten, "t-klein"))), unten.includes("?") ? 1 : (t - 1300) / 250);
  svg.setAttribute("aria-label", `Links ${nl}, rechts ${nr}. Geld geht von ${nachLinks ? nr : nl} zu ${nachLinks ? nl : nr}: ${vorlesen(hin)}. Zurück: ${vorlesen(her)}. ${extra} ${vorlesen(unten)}`);
}

/* ---------- Bausteine nur für diese Lektion ---------- */
const vorab = (ziel, n) => { ziel.querySelector("input").value = zahl(n, 6); ziel.querySelector("form").requestSubmit(); };
/* Mehrere kleine Fragen nacheinander auf einer Seite, wie in zinseszins.js. Wer in Schritt 1 schon das Endergebnis (auch) tippt, liegt nicht falsch. */
function reihe(ziel, schritte, wie = "Schritt") {
  let i = 0;
  const los = () => {
    const s = schritte[i], letzte = i === schritte.length - 1; s.vor?.();
    const frage = (s.text ? `<span class="story">${s.text}</span>` : "") + (schritte.length > 1 ? `${wie} ${i + 1} von ${schritte.length}: ` : "") + s.frage;
    const geschafft = () => {
      const v = "wert" in s ? lies(ziel.querySelector("input").value) : NaN;
      if (!letzte && s.auch != null && !nahe(v, s.wert, s.tol ?? .004) && nahe(v, s.auch, .006)) { i = schritte.length - 1; los(); return vorab(ziel, v); }
      s.nach?.(ziel); if (letzte) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = s.weiter || `${wie} ${i + 2}`;
      b.onclick = () => { i++; los(); ziel.querySelector("input, .auswahl button")?.focus({ preventScroll: true }); ziel.closest(".seite").querySelector(".rahmen").scrollIntoView({ block: "nearest" }); };
      ziel.querySelector(".antwort").append(b);
    };
    if ("wert" in s) return aufgabe(ziel, { tol: .004, ...s, frage, offen: !letzte, dann: geschafft });
    ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort");
    s.antworten.forEach(([t, stimmt, r]) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = t;
      b.onclick = () => {
        if (box.classList.contains("geloest")) return;
        aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${r}</p>`;
        if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; geschafft(); if (letzte) geloest(ziel, aus); } inSicht(aus);
      };
      box.querySelector(".auswahl").append(b);
    });
  };
  los();
}
const F = (wert, text) => ({ wert, text, tol: .004 });
/* Irrwege ohne Doppelte und ohne solche, die zufällig richtig sind */
const sieb = (alle, soll) => alle.filter(([w], i) => w > 0 && Math.abs(w - soll) > .012 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) < 1e-6)).map(([wert, text]) => ({ wert, text, tol: .006 }));

/* ---------- Die Stube mit dem Sofa (letzte Seite) ----------
   Links Kalender und Tisch mit dem Geld, rechts sitzt der Professor auf dem bezahlten Sofa. fall: 0 = Blatt 5 hängt, 1 = es liegt am Boden und der Kalender zeigt Monat 6 */
const SITZT = { arm: [30, 60], arm2: [-30, 20], bein1: [84, 80, 60, 1.15], bein2: [90, 72, 66, 1.15] };
function stube(svg, sag) {
  svg.classList.add("stube"); svg.setAttribute("viewBox", "0 0 720 484"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", sag); svg.replaceChildren();
  const g = html => { const e = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); e.innerHTML = html; svg.append(e); return e; }, T = (x, y, t, g = 27, f = "#24221f") => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" style="font-size:${g}px;font-weight:700;fill:${f};stroke:none">${t}</text>`;
  g(`<rect width="720" height="372" fill="#f6ecd6"/><rect y="372" width="720" height="112" fill="#c9a877"/><path d="M0 372H720" stroke="#8a6a3e" stroke-width="4"/>`);
  g(`<rect x="396" y="16" width="306" height="104" rx="8" fill="#fff" stroke="#24221f" stroke-width="3"/>${T(549, 46, "Sofa: 945 €", 36, "#b84a00")}${T(549, 92, "bezahlt", 36, "#1d6b34")}`);
  g(`<rect x="52" y="14" width="136" height="150" rx="6" fill="#fff" stroke="#24221f" stroke-width="3"/>${T(120, 110, "6", 62)}`);
  const blatt = g(`<rect x="-66" y="0" width="132" height="110" rx="4" fill="#fff" stroke="#24221f" stroke-width="3"/>${T(0, 58, "5", 62)}`);
  g(`<path d="M52 20a6 6 0 0 1 6-6h124a6 6 0 0 1 6 6v36H52z" fill="#d6402b" stroke="#24221f" stroke-width="3"/>${T(120, 36, "Monat", 32, "#fff")}`);
  g(`<path d="M22 300H262M40 302V372M244 302V372" stroke="#7a4b2a" stroke-width="9"/><path d="M52 268h112v28H52z" fill="#a8cf9b" stroke="#2c5a33" stroke-width="3"/>${T(108, 283, "900 €", 27, "#174d26")}`);
  g([0, 1, 2, 3, 4].map(k => `<ellipse cx="214" cy="${288 - k * 11}" rx="25" ry="9" fill="#f7c600" stroke="#7a5a00" stroke-width="3"/>`).join("") + T(214, 212, "45 €", 31, "#b84a00"));
  g(`<g transform="translate(504 372)" stroke="#1d4f44" stroke-width="4"><rect x="-150" y="-126" width="300" height="96" rx="20" fill="#3f8f7d"/></g><g transform="translate(560 341) scale(.98)">${profBild(["steht", { ...SITZT, gesicht: "stolz" }])}</g><g transform="translate(504 372)" stroke="#1d4f44" stroke-width="4"><rect x="-140" y="-60" width="280" height="46" rx="8" fill="#55ab97"/><rect x="-170" y="-84" width="44" height="72" rx="15" fill="#2f7465"/><rect x="126" y="-84" width="44" height="72" rx="15" fill="#2f7465"/><path d="M-148 -10V0M148 -10V0" stroke="#5b3a1e" stroke-width="10"/></g>`);
  svg.append(blatt); const fall = u => { const v = u * u, s = Math.sin(u * 9) * (1 - u); blatt.style.transform = `translate(${120 + 190 * v + 50 * s}px,${56 + 372 * v}px) rotate(${26 * s}deg) scaleY(${1 - .62 * v})`; }; fall(0); return { fall };
}
const uhr = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 ? requestAnimationFrame(s) : g(); })(t0); });

/* ---------- 1 Film: Er hält den Kalender fest, 3D ----------
   Drehbuch: entwurf/drehbuecher/zinsen.md, Szene: entwurf/3d. Lässt er sich nicht abspielen, zeigt szeneFilm das Schlussbild. */
const FILMTEXT = "Professor Daumen kauft ein Sofa. Auf dem Schild der Verkäuferin steht: zu zahlen 900 Euro. An der Wand steht: 12 Prozent Zinsen im Jahr. Er denkt: Heute kostet es 900 Euro, später auch 900 Euro. Dann fällt das erste Blatt vom Kalender, und die Verkäuferin legt eine Münze auf die 900 Euro. Er legt auch eine Münze auf sein Geld. Da fällt das nächste Blatt, und sie legt noch eine Münze dazu. Im Monat 4 hält er den Kalender mit beiden Händen fest. Das Blatt fällt trotzdem und bleibt auf seiner Nase hängen. Jetzt sind es 5 Monate und 5 Münzen. Eine Karte zeigt: „später 900 Euro“ ist falsch und durchgestrichen, denn jeder Monat kostet extra. Am Schluss fragt er sich: 900 Euro plus wie viel Euro?";
beimZeigen["sofa-1"] = einmal(filmBuehne($("sofa-1"), szeneFilm("zinsen-1", FILMTEXT)));
{ const s = $("b1"); s.setAttribute("viewBox", "0 0 780 520"); s.setAttribute("aria-label", "Professor Daumen denkt: 900 Euro plus wie viel Euro? Der Kalender zeigt Monat 5. An der Wand steht: 12 Prozent Zinsen im Jahr. Auf dem Tisch liegen 900 Euro und 5 Münzen."); s.append(el("image", { href: "../assets/filme/zinsen-1-ende.jpg", width: 780, height: 520 })); }
let tipp = "";
{ const ziel = $("a-tipp"); ziel.innerHTML = `<div class="aufgabe"><p>Was vermutest du: Wie viel kosten die 5 Monate extra?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const aus = ziel.querySelector(".antwort");
  ["12 €", "ungefähr 50 €", "mehr als 100 €"].forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t[0].toUpperCase() + t.slice(1);
    b.onclick = () => { const neu = !tipp; tipp = t; ziel.querySelectorAll(".auswahl button").forEach(x => { x.style.borderColor = x === b ? "var(--akzent)" : ""; });
      aus.className = "antwort hinweis" + (neu ? "" : " mit-pfeil"); const p = aus.querySelector("p") || aus.appendChild(document.createElement("p")); p.innerHTML = `Du vermutest: <strong>${t}</strong>. Ob das stimmt, rechnest du am Ende selbst aus.`; if (neu) geloest(ziel, aus); inSicht(aus); };
    ziel.querySelector(".auswahl").append(b); }); }

const TA = { links: ["bank", "Bank"], rechts: ["kiosk", "Kiosk"], hin: "heute: 500 €", her: "nach 1 Jahr: 520 €" }, TB = { links: ["bank", "Bank"], rechts: ["person", "Lina"], hin: "heute: 300 €", her: "nach 1 Jahr: 306 €", nachLinks: true };
reihe($("a-leihen"), [
  { text: "Ein Kiosk leiht sich von der Bank 500 €. Nach einem Jahr muss er 520 € zurückgeben. Was er mehr zurückgibt, heißt <strong>Zinsen</strong>. Zinsen sind der Preis fürs Leihen.", frage: "Wie viel Euro Zinsen zahlt der Kiosk?", einheit: "€", wert: 20, vor: () => steht("l1", s => tausch(s, { ...TA, unten: "Zinsen: ? €" })), nach: () => laeuft("l1", 1700, (s, t) => tausch(s, { ...TA, extra: "= 500 € + 20 €", unten: "Zinsen: 20 €" }, t), 50),
    ok: "520 € − 500 € = 20 €. So viel kostet es, sich 500 € für ein Jahr zu leihen.", fehler: [F(520, "520 € gibt er insgesamt zurück. 500 € davon hatte er sich geliehen. Wie viel ist das mehr?"), F(1020, "Du hast zusammengezählt. Gefragt ist, wie viel mehr er zurückgibt, als er bekommen hat."), F(500, "500 € hat er sich geliehen. Gefragt ist, wie viel mehr er zurückgibt.")], sonst: "Wie viel Euro mehr gibt der Kiosk zurück, als er bekommen hat?", hilfen: ["Bekommen hat er 500 €. Zurück gibt er 520 €.", "Zieh ab: 520 − 500.", "520 − 500 = 20."] },
  { text: "Lina bringt 300 € zur Bank und lässt sie dort ein Jahr liegen. So leiht sie der Bank ihr Geld. Danach sind es 306 €.", frage: "Wer bekommt hier die 6 € Zinsen?", vor: () => steht("l1", s => tausch(s, TB)), nach: () => laeuft("l1", 1700, (s, t) => tausch(s, { ...TB, extra: "= 300 € + 6 €", unten: "Zinsen für Lina: 6 €" }, t), 50), antworten: [
    ["Lina", true, "Lina hat ihr Geld verliehen, also bekommt sie die Zinsen. Wer Geld leiht, zahlt Zinsen. Wer Geld verleiht, bekommt Zinsen."], ["die Bank", false, "Die Bank hat sich hier das Geld geliehen. Schau auf die Pfeile: Zu wem geht am Ende mehr Geld?"], ["niemand", false, "Aus 300 € sind 306 € geworden. Schau auf die Pfeile: Zu wem geht das Geld?"]] }], "Frage");

const JR = { unten: "Prozent", oben: "Euro", kopf: ["roller", "geliehen: 1000 €"], fuell: 6 }, NV = { unten: "Prozent", oben: "Euro", fuell: 3 };
const NM = m => ({ ...NV, marken: m ? [{ p: 3, oben: "Zinsen 150 €", unten: "Zinssatz 3 %" }, { p: 100, oben: "Kapital 5000 €", unten: "100 %" }] : [{ p: 3, oben: "150 €", unten: "3 %" }, { p: 100, oben: "5000 €", unten: "100 %" }] });
reihe($("a-jahr"), [
  { text: "Mia leiht sich 1000 € für einen Elektroroller. Sie behält das Geld genau ein Jahr. Der Zinssatz ist 6 % im Jahr.", frage: "Wie viel Euro Zinsen zahlt Mia für das Jahr?", einheit: "€", wert: 60, vor: () => doppelSteht("j1", { ...JR, marken: [{ p: 6, oben: "? €", unten: "6 %" }, { p: 100, oben: "1000 €", unten: "100 %" }] }), nach: () => doppelLaeuft("j1", { ...JR, marken: [{ p: 6, oben: "60 €", unten: "6 %", neu: true }, { p: 100, oben: "1000 €", unten: "100 %" }] }),
    ok: "1 % von 1000 € sind 10 €. 6 % sind 6 · 10 € = 60 €. Das ist die Prozentrechnung, die du schon kennst.", fehler: [F(6, "6 % sind nicht 6 €. Wie viel Euro sind 1 % von 1000 €?"), F(600, "600 € wären 60 %. Rechne zuerst 1 % aus: 1000 € : 100."), F(6000, "Hier fehlt geteilt durch 100. 1 % von 1000 € sind 1000 € : 100."), F(1060, "1060 € gibt sie insgesamt zurück. Gefragt sind nur die Zinsen."), F(10, "10 € sind 1 %. Es sind aber 6 %."), F(940, "Das sind 94 %. Gefragt sind 6 % von 1000 €.")],
    sonst: "Wie viel Euro sind 6 % von 1000 €? Rechne zuerst 1 % aus.", hilfen: ["1000 € sind 100 %.", "1 % sind 1000 € : 100 = 10 €.", "6 % sind 6 · 10 € = 60 €."] },
  { text: "Beim Geld haben die drei Zahlen aus der Prozentrechnung eigene Namen:<br>Grundwert G → <strong class=\"t1\">Kapital K</strong>, das geliehene Geld<br>Prozentwert W → <strong class=\"t1\">Zinsen Z</strong><br>Prozentsatz p % → <strong class=\"t3\">Zinssatz p %</strong><br><br>Ein Verein leiht sich 5000 € für ein Jahr. Der Zinssatz ist 3 %. Er zahlt 150 € Zinsen.", frage: "Was ist hier das Kapital?", vor: () => doppelSteht("j1", NM(false)), nach: () => laeuft("j1", 3600, (s, t) => { doppel(s, NM(true)); if (t > 3500) return; [...s.querySelectorAll("text")].forEach(e => { const i = ["Kapital 5000 €", "Zinsen 150 €", "Zinssatz 3 %"].indexOf(e.textContent); if (i >= 0) nameFliegt(e, t, 200 + i * 1000, [360, 134]); }); }, 50), antworten: [
    ["150 €", false, "150 € sind die Zinsen, also nur ein kleiner Teil. Kapital heißt das Geld, von dem die Zinsen gerechnet werden."], ["3 %", false, "3 % ist der Zinssatz. Das Kapital ist ein Betrag in Euro."], ["5000 €", true, "Kapital heißt das Geld, von dem die Zinsen gerechnet werden. Das sind die 100 %. Bei Schulden heißt es auch so. Zinsrechnung ist Prozentrechnung mit neuen Namen."]] }], "Frage");

/* ---------- 2 Monate ---------- */
const HB = (p, o, u, neu) => ({ kopf: ["roller", "geliehen: 1000 €"], teile: 12, fuell: p, marken: [{ p, oben: o, unten: u, neu }, { p: 100, oben: "60 €", unten: "1 Jahr" }] });
reihe($("a-halb"), [
  { text: "Mia leiht sich 1000 €. Behält sie das Geld ein ganzes Jahr, zahlt sie 60 € Zinsen. Sie braucht es aber nur 6 Monate.", frage: "Wie viel Euro Zinsen zahlt sie für 6 Monate?", einheit: "€", wert: 30, vor: () => doppelSteht("m1", HB(50, "? €", "6 Monate")), nach: () => doppelLaeuft("m1", HB(50, "30 €", "6 Monate", true)),
    ok: "6 Monate sind ein halbes Jahr. Halbe Zeit, halbe Zinsen: 60 € : 2 = 30 €.", fehler: [F(60, "60 € kostet das ganze Jahr. Sie hat das Geld aber kürzer."), F(10, "Du hast 60 : 6 gerechnet. Es geht um 6 von 12 Monaten. Welcher Teil vom Jahr ist das?"), F(360, "Das ist viel mehr als für das ganze Jahr. Sie hat das Geld aber kürzer."), F(1030, "So viel gibt sie zurück. Gefragt sind nur die Zinsen."), F(54, "Du hast 6 abgezogen. Überleg: Welcher Teil vom Jahr sind 6 Monate?")], sonst: "Welcher Teil von einem Jahr sind 6 Monate? Schau auf den Balken.", hilfen: ["Ein Jahr hat 12 Monate.", "6 Monate sind die Hälfte davon.", "Die Hälfte von 60 € sind 30 €."] },
  { text: "Ein ganzes Jahr kostet 60 € Zinsen.", frage: "Wie viel Euro Zinsen wären es für 3 Monate?", einheit: "€", wert: 15, vor: () => doppelSteht("m1", HB(25, "? €", "3 Monate")), nach: () => doppelLaeuft("m1", HB(25, "15 €", "3 Monate", true)),
    ok: "3 Monate sind ein Viertel vom Jahr: 60 € : 4 = 15 €. Der Zinssatz gilt immer für ein ganzes Jahr. Für kürzere Zeit nimmst du nur den Teil.", fehler: [F(20, "Du hast 60 : 3 gerechnet. Wie oft passen 3 Monate in ein Jahr?"), F(30, "30 € waren es für 6 Monate. Jetzt ist es kürzer."), F(180, "Das ist mehr als für das ganze Jahr. 3 Monate sind aber kürzer."), F(5, "5 € sind es für einen Monat. Gefragt sind 3 Monate.")], sonst: "Wie oft passen 3 Monate in ein Jahr?", hilfen: ["6 Monate kosten 30 €.", "3 Monate sind halb so lang wie 6 Monate.", "Die Hälfte von 30 € sind 15 €."] }], "Frage");

const MB = (p, o, u, neu) => ({ kopf: ["werkstatt", "geliehen: 2400 €"], teile: 12, fuell: p, marken: [{ p, oben: o, unten: u, neu }, { p: 100, oben: "120 €", unten: "12 Monate" }] });
reihe($("a-monate"), [
  { text: "Eine Werkstatt leiht sich 2400 €. Der Zinssatz ist 5 %, das sind 120 € Zinsen für ein ganzes Jahr.", frage: "Wie viel Euro Zinsen sind das für einen Monat?", einheit: "€", wert: 10, auch: 70, vor: () => doppelSteht("m2", MB(100 / 12, "? €", "1 Monat")), nach: () => doppelLaeuft("m2", MB(100 / 12, "10 €", "1 Monat", true)),
    ok: "Ein Jahr hat 12 gleiche Stücke, jedes ist ein Monat. Darum teilst du durch 12: 120 € : 12 = 10 €.", fehler: [F(120, "120 € sind es für ein ganzes Jahr. Gefragt ist ein Monat."), F(1440, "Du hast malgenommen. Ein Monat ist kürzer als ein Jahr, also kostet er weniger."), F(1.2, "Du hast durch 100 geteilt. Ein Jahr hat aber 12 Monate."), F(24, "Du hast durch 5 geteilt. Die 5 % sind in den 120 € schon drin. Wie viele Monate hat ein Jahr?")], sonst: "Wie viele Monate hat ein Jahr? In so viele gleiche Teile teilst du die 120 €.", hilfen: ["12 Monate kosten 120 €.", "Ein Monat ist einer von 12 gleichen Teilen: 120 € : 12.", "120 : 12 = 10."] },
  { text: "Ein Monat kostet die Werkstatt 10 € Zinsen. Sie behält das Geld 7 Monate.", frage: "Wie viel Euro Zinsen zahlt sie für 7 Monate?", einheit: "€", wert: 70, vor: () => doppelSteht("m2", MB(700 / 12, "? €", "7 Monate")), nach: () => doppelLaeuft("m2", MB(700 / 12, "70 €", "7 Monate", true)),
    ok: "7 Monate, jeder kostet 10 €: 7 · 10 € = 70 €. Der Weg ist immer gleich: erst das ganze Jahr, dann ein Monat, dann alle Monate.", fehler: [F(840, "Du hast 7-mal die Zinsen für ein ganzes Jahr genommen. Ein Monat kostet nur 10 €."), F(17, "Du hast zusammengezählt. Jeder der 7 Monate kostet 10 €."), F(120, "120 € sind es für ein ganzes Jahr. Es sind nur 7 Monate."), F(50, "Das sind die 5 Monate, die zum Jahr noch fehlen. Gefragt sind 7 Monate.")], sonst: "Ein Monat kostet 10 €. Wie viel kosten 7 Monate?", hilfen: ["Ein Monat kostet 10 €.", "7 Monate kosten 7-mal so viel.", "7 · 10 = 70."] }]);

ketteSteht("m3", { ding: "buch", k: "1800 €", p: "davon 4 %", j: "", z: "? €", zeit: "8 Monate" });
$("heft-1").innerHTML = heftSchritte([
  ["Schreib auf, was du weißt.", "K = 1800 €<br>p % = 4 %<br>Zeit: 8 Monate"], ["Rechne die Zinsen für 1 Jahr aus. Das sind 4 % von 1800 €. Teile durch 100, dann hast du 1 %.", "1 %: 1800 € : 100 = 18 €<br>4 %: 18 € · 4 = 72 €"], ["Ein Jahr hat 12 Monate. Teile durch 12, dann hast du die Zinsen für 1 Monat.", "1 Monat: 72 € : 12 = 6 €"], ["Es sind 8 Monate. Nimm mal 8.", "8 Monate: 6 € · 8 = 48 €"], ["Prüf kurz: 8 Monate sind weniger als ein Jahr. Also müssen es weniger als 72 € sein. Das passt.", "48 € &lt; 72 €"], ["Schreib eine Antwort.", "Ada zahlt 48 € Zinsen."]]);

const MO = m => ({ ding: "moped", k: "2000 €", p: "davon 9 %", zeit: "4 Monate", z: "? €", ...m });
reihe($("a-moped"), [
  { frage: "Welche Rechnung passt für die Zinsen für 4 Monate?", weiter: "Schritt 2: ausrechnen", vor: () => ketteSteht("m4", MO()), nach: () => ketteSteht("m4", MO({ t: "durch 12, mal 4" })), antworten: [
    ["2000 € · 9 : 100 · 4", false, "So zahlt Emre 4-mal die Zinsen für ein ganzes Jahr. Es sind aber nur 4 Monate."], ["2000 € · 9 : 12 · 4", false, "Hier fehlt geteilt durch 100. 9 % heißt 9 von 100."], ["2000 € · 9 : 100", false, "Das sind die Zinsen für ein ganzes Jahr. Emre hat das Geld nur 4 Monate."], ["2000 € · 9 : 100 : 12 · 4", true, "Mal 9 und durch 100: Das sind die Zinsen für ein Jahr. Durch 12: ein Monat. Mal 4: vier Monate."]] },
  { frage: "Wie viel Euro Zinsen zahlt Emre für die 4 Monate?", einheit: "€", wert: 60, vor: () => ketteSteht("m4", MO({ t: "durch 12, mal 4" })), nach: () => ketteLaeuft("m4", MO({ t: "durch 12, mal 4", j: "180 €", z: "60 €", lauf: ["j", "z"] })),
    ok: "Ein Jahr: 2000 € · 9 : 100 = 180 €. Ein Monat: 180 € : 12 = 15 €. 4 Monate: 15 € · 4 = 60 €.", fehler: [F(180, "180 € sind die Zinsen für ein ganzes Jahr. Es sind nur 4 Monate."), F(15, "15 € sind es für einen Monat. Es sind 4 Monate."), F(720, "Das sind 4-mal die Zinsen für ein ganzes Jahr. Teile vorher durch 12."), F(6000, "Hier fehlt geteilt durch 100."), F(45, "Du hast 180 durch 4 geteilt. 4 Monate sind aber nicht ein Viertel vom Jahr, sondern 4 von 12."), F(2060, "So viel gibt er zurück. Gefragt sind nur die Zinsen."), F(2, "Du hast durch 360 geteilt. Das gehört zu Tagen. Hier sind es Monate, also durch 12.")],
    sonst: "Rechne in drei Schritten: ein Jahr, ein Monat, vier Monate.", hilfen: ["Ein Jahr: 1 % von 2000 € sind 20 €. 9 % sind 180 €.", "Ein Monat: 180 € : 12 = 15 €.", "4 Monate: 15 € · 4 = 60 €."] }]);

/* ---------- 3 Tage ---------- */
const BJ = (p, o, u, neu) => ({ kopf: ["ofen", "geliehen: 12\u00a0000 €"], teile: 12, fuell: p, marken: [...(o ? [{ p, oben: o, unten: u, neu }] : []), { p: 100, oben: "720 €", unten: o ? "360 Tage" : "1 Jahr = ? Tage" }] });
reihe($("a-bankjahr"), [
  { frage: "Wie viele Tage hat ein Bankjahr?", einheit: "Tage", wert: 360, vor: () => doppelSteht("t1", { kopf: ["ofen", "geliehen: 12\u00a0000 €"], teile: 12, marken: [{ p: 100, unten: "1 Jahr = ? Tage" }] }), nach: () => doppelSteht("t1", { kopf: ["ofen", "geliehen: 12\u00a0000 €"], teile: 12, marken: [{ p: 100, unten: "1 Jahr = 360 Tage" }] }),
    ok: "12 Monate mit je 30 Tagen: 12 · 30 = 360.", fehler: [F(365, "365 Tage hat ein Jahr im Kalender. Im Bankjahr hat aber jeder Monat genau 30 Tage."), F(366, "So lang ist ein Schaltjahr im Kalender. Im Bankjahr hat aber jeder Monat genau 30 Tage."), F(42, "Du hast zusammengezählt. Es sind 12 Monate, und jeder hat 30 Tage.")], sonst: "12 Monate, jeder hat 30 Tage.", hilfen: ["Ein Jahr hat 12 Monate.", "Jeder Monat hat hier 30 Tage: 12 · 30.", "12 · 30 = 360."] },
  { text: "Für ein ganzes Jahr zahlt die Bäckerei 720 € Zinsen.", frage: "Wie viel Euro Zinsen sind das für einen Tag?", einheit: "€", wert: 2, auch: 100, vor: () => doppelSteht("t1", BJ(100 / 360, "? €", "1 Tag")), nach: () => doppelLaeuft("t1", BJ(100 / 360, "2 €", "1 Tag", true)),
    ok: "Es ist wie bei den Monaten. Ein Jahr hat 360 gleiche Stücke, jedes ist ein Tag: 720 € : 360 = 2 €.", fehler: [F(60, "Du hast durch 12 geteilt. Das sind die Zinsen für einen Monat. Gefragt ist ein Tag."), F(24, "Du hast durch 30 geteilt. Das passt nur, wenn 720 € für einen Monat wären. Es ist aber ein ganzes Jahr."), F(.5, "Umgekehrt: Du teilst die 720 € auf die 360 Tage auf."), F(720, "720 € sind es für ein ganzes Jahr. Gefragt ist ein Tag.")], sonst: "Teile die 720 € auf alle Tage im Bankjahr auf.", hilfen: ["360 Tage kosten 720 €.", "Ein Tag ist einer von 360 gleichen Teilen: 720 € : 360.", "720 : 360 = 2."] },
  { text: "Ein Tag kostet 2 € Zinsen. Nach 50 Tagen zahlt die Bäckerei alles zurück.", frage: "Wie viel Euro Zinsen zahlt sie für 50 Tage?", einheit: "€", wert: 100, vor: () => doppelSteht("t1", BJ(5000 / 360, "? €", "50 Tage")), nach: () => doppelLaeuft("t1", BJ(5000 / 360, "100 €", "50 Tage", true)),
    ok: "50 Tage, jeder kostet 2 €: 50 · 2 € = 100 €. Bei Monaten teilst du durch 12, bei Tagen durch 360.", fehler: [F(3000, "Das wären 50 Monate. Es sind aber 50 Tage, und ein Tag kostet 2 €."), F(25, "Du hast geteilt. Jeder der 50 Tage kostet 2 €."), F(52, "Du hast zusammengezählt. Jeder der 50 Tage kostet 2 €.")], sonst: "Ein Tag kostet 2 €. Wie viel kosten 50 Tage?", hilfen: ["Ein Tag kostet 2 €.", "50 Tage kosten 50-mal so viel.", "50 · 2 = 100."] }]);

const ZA = { namen: ["März", "April", "Mai"], von: [0, 10, "10. März"] }, ZB = { namen: ["April", "Mai", "Juni", "Juli"], von: [0, 20, "20. April"], bis: [3, 10, "10. Juli"] };
reihe($("a-zaehlen"), [
  { frage: "Wie viele Tage sind es im Bankjahr vom 10. März bis zum 10. Mai?", einheit: "Tage", wert: 60, vor: () => bandSteht("t2", { ...ZA, bis: [2, 10, "10. Mai"], unten: "zusammen: ? Tage" }), nach: () => bandLaeuft("t2", { ...ZA, bis: [2, 10, "10. Mai"], boegen: [[10, 40, "30"], [40, 70, "30"]], unten: "zusammen: 60 Tage" }),
    ok: "Vom 10. März bis zum 10. April ist es ein Monat, bis zum 10. Mai noch einer. 2 Monate sind 2 · 30 = 60 Tage.", fehler: [F(61, "Das sind die Tage im Kalender. Im Bankjahr hat auch der März nur 30 Tage."), F(90, "Du hast alle drei Monate ganz gezählt. Es geht erst am 10. März los und endet am 10. Mai."), F(62, "Hier hat jeder Monat 30 Tage, und der erste Tag zählt nicht mit."), F(30, "Das ist erst ein Monat, bis zum 10. April.")], sonst: "Geh von 10. zu 10.: Wie viele ganze Monate sind das?", hilfen: ["Vom 10. März bis zum 10. April ist es ein ganzer Monat, also 30 Tage.", "Vom 10. April bis zum 10. Mai sind es noch einmal 30 Tage.", "30 + 30 = 60."] },
  { frage: "Wie viele Tage sind es im Bankjahr vom 10. März bis zum 25. Mai?", einheit: "Tage", wert: 75, vor: () => bandSteht("t2", { ...ZA, bis: [2, 25, "25. Mai"], unten: "zusammen: ? Tage" }), nach: () => bandLaeuft("t2", { ...ZA, bis: [2, 25, "25. Mai"], boegen: [[10, 40, "30"], [40, 70, "30"], [70, 85, "15"]], unten: "zusammen: 75 Tage" }),
    ok: "Bis zum 10. Mai sind es 60 Tage. Vom 10. bis zum 25. Mai kommen 25 − 10 = 15 Tage dazu: 60 + 15 = 75.", fehler: [F(76, "Den ersten Tag zählst du nicht mit. Oder du hast den 31. März mitgezählt, den gibt es im Bankjahr nicht."), F(85, "Du hast die 25 Tage ganz dazugezählt. Vom 10. bis zum 25. Mai sind es aber weniger."), F(60, "Das ist erst der 10. Mai. Es geht weiter bis zum 25. Mai."), F(15, "Das sind nur die Tage im Mai nach dem 10. Es fehlen die ganzen Monate davor.")], sonst: "Geh erst in ganzen Monaten bis zum 10. Mai. Dann zähl die Tage bis zum 25. Mai dazu.", hilfen: ["Bis zum 10. Mai sind es 2 Monate, also 60 Tage.", "Vom 10. Mai bis zum 25. Mai sind es 25 − 10 = 15 Tage.", "60 + 15 = 75."] },
  { text: "Manchmal ist der zweite Tag im Monat kleiner als der erste. Dann geh in ganzen Monaten so weit wie möglich und zähl den Rest einzeln.", frage: "Wie viele Tage sind es im Bankjahr vom 20. April bis zum 10. Juli?", einheit: "Tage", wert: 80, vor: () => bandSteht("t2", { ...ZB, unten: "zusammen: ? Tage" }), nach: () => bandLaeuft("t2", { ...ZB, boegen: [[20, 50, "30"], [50, 80, "30"], [80, 90, "10"], [90, 100, "10"]], unten: "zusammen: 80 Tage" }),
    ok: "Bis zum 20. Juni sind es 2 Monate, also 60 Tage. Bis zum Ende vom Juni noch 10 Tage, im Juli noch 10 Tage: 60 + 10 + 10 = 80.", fehler: [F(81, "Das sind die Tage im Kalender, mit dem 31. Mai. Im Bankjahr hat jeder Monat 30 Tage."), F(100, "Bis zum 20. Juli wären es 3 Monate, also 90 Tage. Es hört aber 10 Tage früher auf."), F(90, "90 Tage sind es bis zum 20. Juli. Es hört aber schon am 10. Juli auf."), F(70, "Bis zum Ende vom Juni sind es 70 Tage. Im Juli kommen noch 10 dazu."), F(60, "Bis zum 20. Juni sind es 60 Tage. Es geht weiter bis zum 10. Juli.")], sonst: "Geh erst vom 20. April bis zum 20. Juni. Wie viele Tage fehlen dann noch bis zum 10. Juli?", hilfen: ["Vom 20. April bis zum 20. Juni sind es 2 Monate, also 60 Tage.", "Vom 20. Juni bis zum 30. Juni sind es 10 Tage. Dann noch 10 Tage im Juli.", "60 + 10 + 10 = 80."] }], "Frage");

const FO = { k: "K", p: "· p : 100", t: "· t : 360", z: "Z", j: "", namen: ["Kapital", "Zinsen für 1 Jahr", "Zinsen für t Tage"], sag: "Drei Kästen untereinander. Oben K, das Kapital. Darunter die Zinsen für 1 Jahr, dorthin kommt man mit mal p durch 100. Unten Z, die Zinsen für t Tage, dorthin kommt man mit mal t durch 360." };
ketteSteht("f1", FO);
beimZeigen.formel = einmal(() => { ketteLaeuft("f1", { ...FO, lauf: ["k", "p", "t", "z"] }); $("f1").closest(".rahmen").classList.remove("klebt"); });

bandSteht("t3", { namen: ["Juni", "Juli", "August"], von: [0, 5, "5. Juni"], bis: [2, 15, "15. August"], unten: "4500 € zu 4 %: ? € Zinsen" });
$("heft-2").innerHTML = heftSchritte([
  ["Zähl zuerst die Tage im Bankjahr, jeder Monat hat 30. Bis zum 5. August sind es 2 Monate, dann noch 10 Tage.", "t = 2 · 30 + 10 = 70"], ["Schreib auf, was du sonst weißt.", "K = 4500 €<br>p = 4"], ["Schreib die Formel hin.", "Z = K · p : 100 · t : 360"], ["Setz die Zahlen ein.", "Z = 4500 € · 4 : 100 · 70 : 360"], ["Rechne von links nach rechts. Mit dem Taschenrechner geht es in einem Zug. Nach „: 100“ stehen da 180 €, das sind die Zinsen für ein Jahr.", "Z = 180 € · 70 : 360 = 35 €"], ["Schreib eine Antwort.", "Der Verein zahlt 35 € Zinsen."]]);

const KO = m => ({ ding: "karte", k: "600 €", p: "davon 12 %", zeit: "25 Tage", z: "? €", ...m });
reihe($("a-konto"), [
  { frage: "Welche Rechnung passt für die Zinsen für 25 Tage?", weiter: "Schritt 2: ausrechnen", vor: () => ketteSteht("t4", KO()), nach: () => ketteSteht("t4", KO({ t: "mal 25, durch 360" })), antworten: [
    ["600 € · 12 : 100 · 25 : 12", false, "Durch 12 teilst du bei Monaten. Hier sind es 25 Tage."], ["600 € · 12 · 25 : 360", false, "Hier fehlt geteilt durch 100. 12 % heißt 12 von 100."], ["600 € · 12 : 100 · 25 : 360", true, "Mal 12 und durch 100: Das sind die Zinsen für ein Jahr. Mal 25 und durch 360: Das ist der Teil für 25 Tage."]] },
  { frage: "Wie viel Euro Zinsen verlangt die Bank für die 25 Tage?", einheit: "€", wert: 5, vor: () => ketteSteht("t4", KO({ t: "mal 25, durch 360" })), nach: () => ketteLaeuft("t4", KO({ t: "mal 25, durch 360", j: "72 €", z: "5 €", lauf: ["j", "z"] })),
    ok: "600 € · 12 : 100 = 72 € für ein Jahr. 72 € · 25 : 360 = 5 € für 25 Tage. Je länger das Konto überzogen ist, desto mehr wird es.", fehler: [F(72, "72 € wären es für ein ganzes Jahr. Es sind nur 25 Tage."), F(150, "Du hast durch 12 geteilt. Das gehört zu Monaten. Hier sind es Tage, also durch 360."), F(500, "Hier fehlt geteilt durch 100."), F(.2, "0,20 € sind es für einen Tag. Es sind 25 Tage."), F(6, "6 € wären es für einen ganzen Monat, also 30 Tage. Es sind 25 Tage."), F(605, "So viel fehlt dann auf dem Konto. Gefragt sind nur die Zinsen."), F(1800, "Das sind 25-mal die Zinsen für ein ganzes Jahr. Teile noch durch 360.")],
    sonst: "Rechne erst die Zinsen für ein Jahr aus, dann den Teil für 25 Tage.", hilfen: ["Ein Jahr: 600 € · 12 : 100 = 72 €.", "25 Tage: 72 € · 25 : 360.", "72 · 25 = 1800, und 1800 : 360 = 5."] }]);

/* ---------- 4 Rückwärts ---------- */
const ZE = m => ({ ding: "kaffee", k: "1600 €", p: "davon 6 %", z: "72 €", zeit: "? Monate", ...m });
reihe($("a-zeit"), [
  { frage: "Wie viel Euro Zinsen wären es für ein ganzes Jahr?", einheit: "€", wert: 96, auch: 9, vor: () => ketteSteht("r1", ZE({ j: "zuerst: ? €" })), nach: () => ketteSteht("r1", ZE({ j: "96 €" })), ok: "1 % von 1600 € sind 16 €. 6 % sind 6 · 16 € = 96 €. Bezahlt hat das Café 72 €, also war es kürzer als ein Jahr.", fehler: [F(72, "72 € hat das Café wirklich bezahlt. Gefragt sind die Zinsen für ein ganzes Jahr: 6 % von 1600 €."), F(9600, "Hier fehlt geteilt durch 100."), F(16, "16 € sind 1 %. Es sind 6 %.")], sonst: "Wie viel sind 6 % von 1600 €?", hilfen: ["1 % von 1600 € sind 1600 € : 100 = 16 €.", "6 % sind 6 · 16 €.", "6 · 16 = 96."] },
  { text: "Ein ganzes Jahr würde 96 € kosten.", frage: "Wie viel Euro Zinsen kostet ein Monat?", einheit: "€", wert: 8, auch: 9, vor: () => ketteSteht("r1", ZE({ j: "96 €", t: "1 Monat: ? €" })), nach: () => ketteSteht("r1", ZE({ j: "96 €", t: "1 Monat: 8 €" })), ok: "96 € : 12 = 8 €.", fehler: [F(6, "Du hast 72 € durch 12 geteilt. Die 72 € sind aber nicht für 12 Monate. Nimm die Zinsen für ein ganzes Jahr.")], sonst: "Ein Jahr hat 12 Monate. Teile die 96 € auf.", hilfen: ["12 Monate kosten 96 €.", "Ein Monat: 96 € : 12.", "96 : 12 = 8."] },
  { text: "Ein Monat kostet 8 €. Bezahlt hat das Café 72 €.", frage: "Wie viele Monate hatte das Café das Geld?", einheit: "Monate", wert: 9, tol: .001, vor: () => ketteSteht("r1", ZE({ j: "96 €", t: "1 Monat: 8 €", zeit: "? Monate" })), nach: () => ketteLaeuft("r1", ZE({ j: "96 €", t: "1 Monat: 8 €, also mal 9", zeit: "9 Monate", lauf: ["t", "z"] })), ok: "Die 8 € passen 9-mal in 72 €: 72 : 8 = 9. Probe: 9 · 8 € = 72 €.", fehler: [F(64, "Du hast abgezogen. Frag dich: Wie oft passen 8 € in 72 €?"), F(.75, "Drei Viertel von einem Jahr, das stimmt. Wie viele Monate sind das?"), F(12, "12 Monate würden 96 € kosten. Bezahlt hat das Café weniger.")], sonst: "Wie oft passen 8 € in 72 €?", hilfen: ["Jeder Monat kostet 8 €. Zusammen waren es 72 €.", "Teile: 72 : 8.", "72 : 8 = 9."] }]);

ketteSteht("r2", { k: "? €", p: "5 % vom Kapital", j: "", z: "20 €", zeit: "4 Monate", auf: [true, true] });
$("heft-3").innerHTML = heftSchritte([
  ["Schreib auf, was du weißt. Gesucht ist K.", "Z = 20 € für 4 Monate<br>p % = 5 %"], ["Der Zinssatz gilt für ein ganzes Jahr. Rechne darum zuerst die Zinsen für 1 Jahr aus. 1 Monat ist der vierte Teil von 4 Monaten.", "1 Monat: 20 € : 4 = 5 €<br>1 Jahr: 5 € · 12 = 60 €"], ["Die 60 € sind 5 % vom Kapital. Teile durch 5, dann hast du 1 %.", "1 %: 60 € : 5 = 12 €"], ["Das ganze Kapital ist 100 %. Nimm mal 100.", "100 %: 12 € · 100 = 1200 €<br>K = 1200 €"], ["Mach die Probe: Rechne wieder vorwärts.", "1200 € · 5 : 100 : 12 · 4 = 20 €"], ["Schreib eine Antwort.", "Ben hat sich 1200 € geliehen."]]);

const KA = m => ({ ding: "schwein", k: "? €", p: "4 % vom Kapital", z: "14 €", zeit: "6 Monate", auf: [true, true], ...m });
reihe($("a-kapital"), [
  { frage: "Wie viel Euro Zinsen wären es für ein ganzes Jahr?", einheit: "€", wert: 28, auch: 700, vor: () => ketteSteht("r3", KA({ j: "zuerst: ? €" })), nach: () => ketteLaeuft("r3", KA({ j: "28 €", lauf: ["j"] })), ok: "6 Monate sind ein halbes Jahr. Ein ganzes Jahr bringt doppelt so viel: 14 € · 2 = 28 €.", fehler: [F(7, "Du hast halbiert. Ein ganzes Jahr ist aber länger als 6 Monate, also gibt es mehr Zinsen."), F(168, "Du hast 14 € mal 12 genommen. Die 14 € sind aber schon für 6 Monate, nicht für einen."), F(14, "14 € gab es für 6 Monate. Ein ganzes Jahr ist länger."), F(350, "Das kommt heraus, wenn 14 € die Zinsen für ein ganzes Jahr wären. Sie sind aber nur für 6 Monate.")], sonst: "Für 6 Monate gibt es 14 €. Wie viel gibt es für 12 Monate?", hilfen: ["14 € gibt es für 6 Monate.", "Ein Jahr hat 12 Monate, das ist doppelt so lang.", "2 · 14 = 28."] },
  { text: "Ein ganzes Jahr bringt 28 € Zinsen. Das sind 4 % vom Kapital.", frage: "Wie viel Euro hat Lina angelegt?", einheit: "€", wert: 700, vor: () => ketteSteht("r3", KA({ j: "28 €", k: "? €" })), nach: () => ketteLaeuft("r3", KA({ j: "28 €", k: "700 €", p: "1 %: 7 €, mal 100", lauf: ["p", "k"] })), ok: "1 % sind 28 € : 4 = 7 €. 100 % sind 7 € · 100 = 700 €. Probe: 4 % von 700 € sind 28 €, die Hälfte davon ist 14 €.", fehler: [F(7, "7 € sind 1 %. Das Kapital ist 100 %."), F(1.12, "Du hast 4 % von 28 € ausgerechnet. Die 28 € sind aber selbst die 4 %."), F(112, "Du hast mal 4 genommen. 28 € sind 4 %. Teile durch 4, dann hast du 1 %."), F(350, "Das kommt mit 14 € heraus. Die 4 % gelten aber für ein ganzes Jahr, also für 28 €."), F(2800, "Du hast mal 100 genommen. 28 € sind aber 4 %, nicht 1 %."), F(672, "Zieh die Zinsen nicht ab. Das Kapital ist genau 100 %.")], sonst: "28 € sind 4 %. Wie viel ist dann 1 %, und wie viel sind 100 %?", hilfen: ["28 € sind 4 %.", "1 % sind 28 € : 4 = 7 €.", "100 % sind 7 € · 100 = 700 €."] }]);

const SA = m => ({ ding: "schirm", k: "400 €", neben: "später: 414 €", p: "davon ? %", zeit: "6 Monate", auf: [false, true], ...m });
reihe($("a-satz"), [
  { frage: "Wie viel Euro mehr als 400 € bezahlt man nach 6 Monaten?", einheit: "€", wert: 14, auch: 7, vor: () => ketteSteht("r4", SA({ z: "zuerst: ? €" })), nach: () => ketteSteht("r4", SA({ z: "14 €" })), ok: "414 € − 400 € = 14 €. Das sind die Zinsen für 6 Monate.", fehler: [F(414, "414 € bezahlt man insgesamt. Gefragt ist, wie viel das mehr ist.")], sonst: "Zieh die beiden Preise voneinander ab.", hilfen: ["Der Bildschirm kostet 400 €. Wer 6 Monate später bezahlt, zahlt 414 €.", "Zieh ab: 414 − 400.", "414 − 400 = 14."] },
  { text: "6 Monate kosten 14 € Zinsen.", frage: "Wie viel Euro Zinsen wären das für ein ganzes Jahr?", einheit: "€", wert: 28, vor: () => ketteSteht("r4", SA({ z: "14 €", j: "dann: ? €" })), nach: () => ketteLaeuft("r4", SA({ z: "14 €", j: "28 €", lauf: ["j"] })), ok: "Ein Jahr ist doppelt so lang wie 6 Monate: 2 · 14 € = 28 €.", fehler: [F(7, "Du hast halbiert. Ein ganzes Jahr ist aber doppelt so lang wie 6 Monate."), F(168, "Die 14 € sind schon für 6 Monate, nicht für einen."), F(14, "14 € sind es für 6 Monate. Ein ganzes Jahr ist länger."), F(3.5, "Das ist der Prozentsatz für 6 Monate. Gefragt sind erst die Zinsen in Euro für ein ganzes Jahr.")], sonst: "Ein ganzes Jahr ist doppelt so lang wie 6 Monate.", hilfen: ["6 Monate kosten 14 €.", "12 Monate sind doppelt so lang.", "2 · 14 = 28."] },
  { text: "Ein ganzes Jahr kostet 28 € Zinsen. Das Kapital ist 400 €.", frage: "Wie hoch ist der Zinssatz für ein Jahr?", einheit: "%", wert: 7, vor: () => ketteSteht("r4", SA({ z: "14 €", j: "28 €", p: "davon ? %" })), nach: () => ketteLaeuft("r4", SA({ z: "14 €", j: "28 €", p: "davon 7 %", lauf: ["p"] })), ok: "1 % von 400 € sind 4 €. Die 4 € passen 7-mal in 28 €: 28 : 4 = 7. Der Zinssatz ist 7 % im Jahr. In der Werbung stand er nicht.", fehler: [F(3.5, "Das ist mit den Zinsen für 6 Monate gerechnet. Der Zinssatz gilt aber für ein ganzes Jahr, also für 28 €."), F(.07, "0,07 ist richtig geteilt. Wie viel Prozent sind das?"), F(4, "4 € sind 1 %. Wie oft passen sie in 28 €?"), F(107, "Mit 107 % ist das Kapital schon mitgezählt. Gefragt ist nur der Zinssatz."), F(28, "28 € sind die Zinsen in Euro. Gefragt sind Prozent.")], sonst: "Wie viel Euro sind 1 % von 400 €? Wie oft passt das in 28 €?", hilfen: ["1 % von 400 € sind 4 €.", "Wie oft passen 4 € in 28 €?", "28 : 4 = 7, also 7 %."] }]);

/* Vorher und nachher untereinander, die Zinsen als Balken im Maßstab. Was sich geändert hat, ist umrandet. neu: { k, p, n, z, zt } */
function vergleich(svg, { k = 600, p = 4, n = 6, z, zt, kt = geld(k) }, t = 1e9) {
  const add = leeren(svg, 312), E = 19, zeile = (y, wort, kt, p, n, z, zt, war) => {
    add(schrift([20, y], wort, "", "start"));
    [[228, kt, "t-klein", war && k !== 600], [365, `${p} %`, "t-gross", war && p !== 4], [510, monate(n), "t-zeit", war && n !== 6]].forEach(([x, tx, kl, neu]) => { const b = String(tx).length * 17 + 26; if (neu) add(el("rect", { x: x - b / 2, y: y - 25, width: b, height: 48, rx: 10, fill: "none", stroke: TXT, "stroke-width": 3 })); add(schrift([x, y], tx, farbe(tx, kl))); });
    if (z) add(kasten(20, y + 36, z * E * (war ? weich(t, 200, 900) : 1), 44, .42));
    zeigt(add(schrift([z ? 20 + z * E + 16 : 20, y + 59], zt, farbe(zt, "t-klein"), "start")), war && z && !zt.includes("?") ? (t - 1100) / 250 : 1);
  };
  zeile(34, "vorher", "600 €", 4, 6, 12, "12 € Zinsen"); zeile(192, "jetzt", kt, p, n, z, zt, true);
  svg.setAttribute("aria-label", `Vorher: 600 €, 4 %, 6 Monate, 12 € Zinsen. Jetzt: ${vorlesen(kt)}, ${p} %, ${monate(n)}, ${vorlesen(zt)}. Die Zinsen sind als Balken gezeichnet.`);
}
{ const V = o => () => steht("r5", s => vergleich(s, o)), L = o => () => laeuft("r5", 1400, (s, t) => vergleich(s, o, t), 95);
reihe($("a-aendern"), [
  { text: "Mia leiht sich doppelt so viel Geld: 1200 €. Zinssatz und Zeit bleiben gleich.", frage: "Wie viel Euro Zinsen zahlt sie jetzt?", einheit: "€", wert: 24, vor: V({ k: 1200, zt: "? € Zinsen" }), nach: L({ k: 1200, z: 24, zt: "24 € Zinsen" }), ok: "Doppelt so viel Geld, doppelt so viele Zinsen: 2 · 12 € = 24 €.", fehler: [F(12, "12 € waren es bei 600 €. Jetzt leiht sie sich mehr."), F(48, "48 € wären es für ein ganzes Jahr. Es sind aber 6 Monate."), F(6, "Das ist die Hälfte. Mehr Geld kostet mehr Zinsen.")], sonst: "1200 € sind zweimal 600 €. Wie viele Zinsen kosten 600 €?", hilfen: ["600 € kosten 12 € Zinsen.", "1200 € sind 600 € und noch einmal 600 €.", "12 € + 12 € = 24 €."] },
  { text: "Wieder 600 € zu 4 %. Aber Mia zahlt schon nach 3 Monaten zurück.", frage: "Wie viel Euro Zinsen zahlt sie jetzt?", einheit: "€", wert: 6, vor: V({ n: 3, zt: "? € Zinsen" }), nach: L({ n: 3, z: 6, zt: "6 € Zinsen" }), ok: "Die Hälfte der Zeit, die Hälfte der Zinsen: 12 € : 2 = 6 €.", fehler: [F(24, "24 € wären es für 12 Monate. Die Zeit ist jetzt aber kürzer."), F(4, "Teile durch 2: 3 Monate sind die Hälfte von 6 Monaten."), F(9, "3 Monate weniger heißt nicht 3 € weniger. 3 Monate sind die Hälfte von 6 Monaten."), F(12, "12 € waren es für 6 Monate. Jetzt ist die Zeit kürzer.")], sonst: "Welcher Teil von 6 Monaten sind 3 Monate?", hilfen: ["6 Monate kosten 12 € Zinsen.", "3 Monate sind die Hälfte von 6 Monaten.", "12 € : 2 = 6 €."] },
  { text: "Jetzt ändert sich zweierlei: Mia leiht sich 1200 €, aber nur für 3 Monate.", frage: "Zahlt sie mehr oder weniger als 12 € Zinsen?", vor: V({ k: 1200, n: 3, zt: "? € Zinsen" }), nach: L({ k: 1200, n: 3, z: 12, zt: "12 € Zinsen" }), antworten: [["mehr als 12 €", false, "Nur mit mehr Geld wären es mehr. Die Zeit ist aber auch kürzer."], ["weniger als 12 €", false, "Nur mit weniger Zeit wären es weniger. Sie leiht sich aber auch mehr Geld."], ["genau 12 €", true, "Doppelt so viel Geld, aber nur die Hälfte der Zeit. Das gleicht sich aus."]] },
  { text: "Der Zinssatz steigt auf 8 %. Mia will für 6 Monate trotzdem nur 12 € Zinsen zahlen.", frage: "Wie viel Euro kann sie sich leihen?", einheit: "€", wert: 300, vor: V({ k: 0, kt: "? €", p: 8, z: 12, zt: "12 € Zinsen" }), nach: V({ k: 300, p: 8, z: 12, zt: "12 € Zinsen" }), ok: "Der Zinssatz ist doppelt so hoch. Bei gleichen Zinsen und gleicher Zeit reicht es nur für halb so viel Geld: 600 € : 2 = 300 €.", fehler: [F(1200, "1200 € zu 8 % kosten viel mehr Zinsen: 48 €. Die Zinsen sollen bei 12 € bleiben."), F(600, "600 € zu 8 % kosten 24 € Zinsen. Das ist zu viel."), F(150, "150 € zu 8 % kosten für 6 Monate nur 6 € Zinsen. Sie darf mehr leihen.")], sonst: "600 € zu 8 % kosten 24 € Zinsen. Mia will nur halb so viel zahlen.", hilfen: ["600 € zu 8 % kosten für 6 Monate 24 € Zinsen.", "12 € sind die Hälfte von 24 €.", "Also nur halb so viel Geld: 600 € : 2 = 300 €."] },
  { frage: "Welcher Satz stimmt?", antworten: [["Je höher der Zinssatz, desto mehr Geld bekommt Mia für 12 € Zinsen.", false, "Schau auf das Bild: Bei 8 % waren es nur noch 300 €."], ["Je kürzer die Zeit, desto mehr Zinsen zahlt Mia.", false, "Umgekehrt: Für 3 Monate waren es nur 6 € statt 12 €."], ["Je höher der Zinssatz, desto weniger Geld bekommt Mia für 12 € Zinsen.", true, "Bei 4 % waren es 600 €, bei 8 % nur 300 €. Und wenn sonst alles gleich bleibt, gilt: je mehr Geld, je höher der Zinssatz oder je länger die Zeit, desto mehr Zinsen."]] }
]); }

/* ---------- 5 Alltag ---------- */
/* Zwei Balken im Maßstab: sofort und in Raten. da: so viele Raten liegen schon, geb: Gebühr dabei */
function raten(svg, { geb = false, gesamt = "", mehr = "", da = 12, einzeln = true }, t = 1e9) {
  const add = leeren(svg, 400), S = 670 / 438, X = 20; ding(add, "waesche", 584, 4, .95);
  add(schrift([X, 88], "sofort bezahlen", "", "start"));
  const Y1 = 116, Y2 = 236, h = 56; add(kasten(X, Y1, 420 * S, h, .3)); add(schrift([X + 16, Y1 + h / 2 + 1], "420 €", "t-klein", "start"));
  add(schrift([X, Y2 - 26], "in Raten bezahlen", "", "start"));
  for (let i = 0; i < da; i++) { const u = weich(t, 200 + i * 130, 200); if (u) zeigt(add(kasten(X + i * 36 * S, Y2, 36 * S, h, i % 2 ? .5 : .3, EUR, { "stroke-width": 2 })), u); }
  if (geb) { const u = weich(t, 1900, 300), x = X + 432 * S + 6; zeigt(add(kasten(x, Y2, 6 * S, h, .9, "var(--gross)", { "stroke-width": 1 })), u); zeigt(add(schrift([708, 330], "Gebühr 6 €", "t-gross", "end")), u); }
  if (mehr) { const u = (t - 300) / 300; zeigt(add(linie([X + 420 * S, Y1 - 6], [X + 420 * S, Y2 + h + 8], { stroke: "var(--z)", "stroke-width": 4, "stroke-dasharray": "9 7" })), u); add(schrift([708, 374], mehr, farbe(mehr, "t-klein"), "end")); }
  add(schrift([X, 330], gesamt, farbe(gesamt, "t-klein"), "start"));
  svg.setAttribute("aria-label", `Zwei Balken. Sofort bezahlen: 420 €. In Raten: 12 Stücke zu 36 €${geb ? " und eine Gebühr von 6 €" : ""}. ${vorlesen(gesamt)}. ${vorlesen(mehr)}`);
}
reihe($("a-raten"), [
  { frage: "Wie viel Euro sind die 12 Raten zusammen, noch ohne die Gebühr?", einheit: "€", wert: 432, auch: 18, vor: () => steht("k1", s => raten(s, { gesamt: "12 Raten zu 36 €: ? €", da: 12 })), nach: () => laeuft("k1", 2000, (s, t) => raten(s, { gesamt: "12 Raten zu 36 €: 432 €" }, t), 50), ok: "12 · 36 € = 432 €.", fehler: [F(438, "Da ist die Gebühr schon dabei. Gefragt sind erst nur die Raten."), F(48, "Du hast zusammengezählt. Es sind 12 Raten, und jede ist 36 €.")], sonst: "12 Monate lang jeden Monat 36 €. Wie viel ist das zusammen?", hilfen: ["Jeden Monat 36 €, und das 12-mal.", "10 · 36 = 360, und 2 · 36 = 72.", "360 + 72 = 432."] },
  { text: "Die Raten sind zusammen 432 €. Dazu kommt einmal die Gebühr von 6 €.", frage: "Wie viel Euro kostet die Waschmaschine in Raten insgesamt?", einheit: "€", wert: 438, auch: 18, vor: () => steht("k1", s => raten(s, { geb: true, gesamt: "432 € + 6 € = ? €" })), nach: () => laeuft("k1", 2400, (s, t) => raten(s, { geb: true, gesamt: "432 € + 6 € = 438 €" }, t), 50), ok: "432 € + 6 € = 438 €. Die Gebühr steht in der Werbung oft klein. Sie gehört zum Preis dazu.", fehler: [F(426, "Du hast abgezogen. Die Gebühr kommt aber dazu."), F(504, "Die Gebühr zahlt man nur einmal, nicht jeden Monat.")], sonst: "Zähl die Gebühr zu den Raten dazu.", hilfen: ["Raten: 432 €. Gebühr: 6 €.", "Zähl zusammen: 432 + 6.", "432 + 6 = 438."] },
  { text: "In Raten kostet sie 438 €. Wer sofort bezahlt, zahlt 420 €.", frage: "Wie viel Euro kostet es mehr, in Raten zu bezahlen?", einheit: "€", wert: 18, vor: () => steht("k1", s => raten(s, { geb: true, gesamt: "insgesamt 438 €", mehr: "mehr: ? €" })), nach: () => laeuft("k1", 800, (s, t) => raten(s, { geb: true, gesamt: "insgesamt 438 €", mehr: "mehr: 18 €" }, t + 2200), 50), ok: "438 € − 420 € = 18 €. So viel kostet hier das spätere Bezahlen. Im Vertrag steht dazu der <strong>effektive Jahreszins</strong>. Das ist ein Zinssatz, in dem auch Pflichtgebühren stecken. Damit kann man Angebote vergleichen.", fehler: [F(12, "Du hast die Gebühr vergessen. In Raten sind es insgesamt 438 €."), F(6, "Das ist nur die Gebühr. Die Raten sind zusammen auch schon mehr als 420 €.")], sonst: "Zieh ab: Preis in Raten minus Preis bei sofort.", hilfen: ["In Raten: 438 €. Sofort: 420 €.", "Zieh ab: 438 − 420.", "438 − 420 = 18."] }]);

/* Rechnung, ein Monat zu spät: Zinsen und Mahngebühr nebeneinander, im Maßstab */
function mahnbild(svg, { zins, geb = "", nurText = "", unten = "" }, t = 1e9) {
  const add = leeren(svg, 290), E = 92; ding(add, "brief", 580, 6, 1.05); add(schrift([20, 34], "Rechnung: 200 €", "t-klein", "start")); add(schrift([20, 78], "1 Monat zu spät", "t-zeit", "start"));
  add(schrift([20, 138], "Zinsen", "", "start")); if (!zins.includes("?")) add(kasten(210, 118, E * weich(t, 200, 500), 42, .5)); add(schrift([zins.includes("?") ? 210 : 210 + E + 14, 140], zins, farbe(zins, "t-klein"), "start"));
  if (nurText) { add(schrift([20, 208], "Gebühr", "", "start")); add(schrift([210, 210], nurText, "t-klein", "start")); }
  if (geb) { add(schrift([20, 208], "Gebühr", "", "start")); for (let i = 0; i < 5; i++) { const u = weich(t, 500 + i * 250, 220); if (u) zeigt(add(kasten(210 + i * E, 188, E, 42, i % 2 ? .75 : .5, EUR, { "stroke-width": 2 })), u); } add(schrift([210 + 2.5 * E, 210], geb, "t-klein")); }
  if (unten) add(schrift([20, 264], unten, farbe(unten, "t-klein"), "start"));
  svg.setAttribute("aria-label", `Ein Brief. Rechnung 200 €, 1 Monat zu spät bezahlt. Zinsen: ${vorlesen(zins)}. ${geb || nurText ? `Mahngebühr: ${geb || nurText}.` : ""} ${vorlesen(unten)}`);
}
reihe($("a-mahnung"), [
  { text: "Eine Rechnung über 200 € wird einen Monat zu spät bezahlt. Dafür verlangt die Firma Verzugszinsen. Der Zinssatz in diesem Beispiel ist 6 % im Jahr.", frage: "Wie viel Euro Verzugszinsen sind das für einen Monat?", einheit: "€", wert: 1, vor: () => steht("k2", s => mahnbild(s, { zins: "? €" })), nach: () => laeuft("k2", 900, (s, t) => mahnbild(s, { zins: "1 €" }, t), 90), ok: "6 % von 200 € sind 12 € für ein Jahr. Für einen Monat: 12 € : 12 = 1 €.", fehler: [F(12, "12 € sind die Zinsen für ein ganzes Jahr. Es ist aber nur ein Monat."), F(100, "Hier fehlt geteilt durch 100."), F(6, "6 % sind nicht 6 €. Wie viel sind 6 % von 200 €?"), F(2, "2 € sind 1 %. Rechne erst 6 % aus, dann einen Monat.")], sonst: "Rechne erst die Zinsen für ein Jahr aus, dann für einen Monat.", hilfen: ["1 % von 200 € sind 2 €. 6 % sind 12 €.", "Das ist für ein ganzes Jahr. Teile durch 12.", "12 : 12 = 1."] },
  { text: "Die Verzugszinsen für einen Monat sind 1 €. Eine Mahnung ist ein Brief, der ans Bezahlen erinnert. Dafür kann eine Gebühr dazukommen, oft ab der zweiten Mahnung. Hier sind es 5 € Mahngebühr.", frage: "Wievielmal so viel wie die Zinsen kostet die Mahngebühr?", einheit: "-mal", wert: 5, vor: () => steht("k2", s => mahnbild(s, { zins: "1 €", nurText: "5 €" })), nach: () => laeuft("k2", 2000, (s, t) => mahnbild(s, { zins: "1 €", geb: "5 €", unten: "5-mal so viel" }, t), 90), ok: "5 € : 1 € = 5. Eine Gebühr ist ein fester Betrag. Sie hängt nicht davon ab, wie viele Tage es zu spät war.", fehler: [F(4, "4 € mehr, das stimmt. Gefragt ist aber: Wievielmal so viel?"), F(6, "Du hast zusammengezählt. Wie oft passt 1 € in 5 €?")], sonst: "Wie oft passt 1 € in 5 €?", hilfen: ["Zinsen: 1 €. Mahngebühr: 5 €.", "Wie oft passt 1 € in 5 €?", "5 : 1 = 5."] }], "Frage");

/* ---------- 6 Üben ---------- */
const LEIHT = [["Ein Imbiss", "ofen"], ["Eine Werkstatt", "werkstatt"], ["Ein Sportverein", "ball"], ["Ein Café", "kaffee"], ["Jonas", "moped"], ["Eine Buchhandlung", "buch"]], SPART = ["Lina", "Jonas", "Mia", "Emre", "Ada", "Ben"];
const MN = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"], glatt = (n, st = 2) => Math.abs(n - rund(n, st)) < 1e-7;
/* Diese Paare aus Kapital und Zinssatz stehen auf Heft- und Aufgabenseiten schon ausgerechnet da */
const BEKANNT = ["1000/6", "2400/5", "1800/4", "2000/9", "3000/4", "4500/4", "600/12", "1600/6", "1200/5", "700/4", "400/7", "200/6", "900/12"];
/* Die ersten Aufgaben gehen Schritt für Schritt. Danach kommt jede Sorte einmal allein (sortenZiel in wiederholen.js). */
const PLAN = ["monate", "zeit"], UEBEN = sortenZiel({ tage: "Zinsen für Tage", monate: "Zinsen für Monate", zeit: "Monate gesucht", kapital: "Kapital gesucht" }); let nr = 0, fig = null;
function ueben() {
  const alt = fig, art = PLAN[nr] || UEBEN.naechste() || wuerfel(["monate", "tage", "tage", "kapital", "satz", "zeit"]), gefuehrt = nr < 2 || (["kapital", "satz"].includes(art) && !ueben[art]), schuld = Math.random() < .6; nr++; ueben[art] = true;
  let K, p, n, J, Z, d1, m1, d2, m2; const rueck = !["monate", "tage"].includes(art), inTagen = art === "tage", datum = inTagen && nr > 3 && Math.random() < .6;
  for (;;) {
    K = wuerfel([300, 450, 500, 600, 720, 750, 800, 900, 1200, 1500, 1800, 2400, 3600]); p = schuld ? wuerfel([5, 6, 7, 8, 9, 10, 12]) : wuerfel([2, 3, 4]); J = K * p / 100;
    n = inTagen ? wuerfel([20, 35, 40, 50, 65, 70, 80, 95, 100, 110, 140, 160, 200, 250]) : rueck && art !== "zeit" ? wuerfel([2, 3, 4, 6]) : wuerfel([2, 3, 4, 5, 7, 8, 9, 10, 11]); Z = J * n / (inTagen ? 360 : 12);
    if (BEKANNT.includes(`${K}/${p}`) || !Number.isInteger(J) || (alt && (alt.K === K || alt.p === p)) || !glatt(Z) || !glatt(J / (inTagen ? 360 : 12), inTagen ? 3 : 2) || Z < 1.5) continue;
    if ((gefuehrt || rueck) && (J % 12 || !Number.isInteger(Z))) continue;
    if (n === p || Math.abs(Z - J) < .01) continue;
    if (art === "zeit" && [J, J / 12, Z / 12].includes(n) || art === "satz" && K / 100 === p) continue; // sonst ergibt ein Denkfehler zufällig die richtige Zahl
    if (datum) { d1 = wuerfel([5, 10, 12, 15, 20, 25]); m1 = wuerfel([0, 2, 3, 4, 5, 6, 7]); const e = m1 * 30 + d1 + n; m2 = Math.floor((e - 1) / 30); d2 = e - m2 * 30; if (m2 > 11 || d2 > 28 || m2 === m1) continue; }
    break;
  }
  const [wer, dg] = schuld ? wuerfel(LEIHT) : [wuerfel(SPART), "schwein"], zeitT = inTagen ? tage(n) : monate(n), P = zahl(p), teiler = inTagen ? 360 : 12, einh = inTagen ? "Tag" : "Monat", von = datum ? `vom ${d1}. ${MN[m1]} bis zum ${d2}. ${MN[m2]}` : `für ${zeitT}`;
  const l = art === "kapital" ? K : art === "satz" ? p : art === "zeit" ? n : Z, erst = rueck && art !== "zeit" ? "zurueck" : "vor", hat = schuld ? "leiht sich" : "legt", an = schuld ? "" : " an"; fig = { K, p, J, l, erst: gefuehrt };
  const satzP = `Der Zinssatz ist ${P} % im Jahr.`, zahlt = schuld ? "zahlt" : "bekommt";
  const text = !rueck ? `${wer} ${hat} ${geld(K)} ${von}${an}. ${satzP}` : art === "zeit" ? `${wer} ${hat} ${geld(K)}${an}. ${satzP} Am Ende sind es ${geld(Z)} Zinsen.` : art === "kapital" ? `${wer} ${schuld ? "hat sich Geld geliehen" : "hat Geld angelegt"}. Für ${zeitT} ${zahlt} ${schuld && /^Ein[e ]/.test(wer) ? "das Geschäft" : wer} ${geld(Z)} Zinsen. ${satzP}`.replace("das Geschäft", wer === "Ein Sportverein" ? "der Verein" : wer === "Eine Werkstatt" ? "die Werkstatt" : wer === "Eine Buchhandlung" ? "die Buchhandlung" : wer === "Ein Imbiss" ? "der Imbiss" : "das Café") : `${wer} ${hat} ${geld(K)} ${von}${an} und ${zahlt} dafür ${geld(Z)} Zinsen.`;
  const frage = !rueck ? `Wie viel Euro Zinsen sind das für ${datum ? "diese Zeit" : zeitT}?${inTagen ? " Rechne mit dem Bankjahr." : ""}` : art === "zeit" ? `Wie viele Monate war das Geld ${schuld ? "geliehen" : "angelegt"}?` : art === "kapital" ? `Wie viel Euro ${schuld ? "sind geliehen" : "sind angelegt"}?` : "Wie hoch ist der Zinssatz für ein Jahr?";
  const gesucht = !gefuehrt ? "" : " " + (art === "zeit" ? "Gesucht ist die Zahl der Monate." : art === "kapital" ? "Gesucht ist das Kapital." : art === "satz" ? "Gesucht ist der Zinssatz." : `Gesucht sind die Zinsen für ${zeitT}.`);
  $("ueb-gegeben").textContent = text + gesucht; $("ueb-neu").classList.remove("haupt");
  const auf = [art === "kapital", erst === "zurueck"], basis = { ding: dg, auf, k: art === "kapital" ? "? €" : geld(K), p: art === "satz" ? "davon ? %" : auf[0] ? `${P} % vom Kapital` : `davon ${P} %`, zeit: art === "zeit" ? "? Monate" : datum ? "die Tage" : zeitT, z: rueck ? geld(Z) : "? €" };
  const bild = s => {
    if (s === "erst") return ketteSteht("u1", { ...basis, j: "zuerst: ? €" });
    const o = { ...basis, j: gefuehrt ? geld(J) : "" };
    if (s === "ziel") return ketteSteht("u1", o);
    ketteLaeuft("u1", { ...o, j: geld(J), k: geld(K), p: auf[0] ? `${P} % vom Kapital` : `davon ${P} %`, z: geld(Z), zeit: zeitT, t: erst === "zurueck" ? `durch ${n}, mal 12` : inTagen ? `mal ${n}, durch 360` : `durch 12, mal ${n}`, lauf: art === "kapital" ? ["t", "j", "k"] : art === "satz" ? ["t", "j", "p"] : art === "zeit" ? ["j", "t"] : ["j", "t", "z"] });
  };
  const je = J / teiler, jahrVor = `Ein Jahr: ${geld(K)} · ${P} : 100 = ${geld(J)}.`, jahrRueck = `Ein Monat: ${geld(Z)} : ${n} = ${geld(Z / n)}. Ein Jahr: ${geld(Z / n)} · 12 = ${geld(J)}.`, jeT = glatt(je) ? geld(je) : `${zahl(je, 3)} €`;
  const zaehl = datum ? (() => { const g = Math.floor(n / 30), r = n % 30; return `Zähl die Tage: ${g ? `${g} ${g === 1 ? "ganzer Monat" : "ganze Monate"} zu 30 Tagen` : "kein ganzer Monat"}${r ? `${g ? " und " : ", "}${tage(r)}` : ""}, zusammen ${n}.`; })() : "";
  const schluss = !rueck ? [`Ein ${einh}: ${geld(J)} : ${teiler} = ${jeT}.`, `${zeitT}: ${jeT} · ${n} = ${geld(Z)}.`] : art === "zeit" ? [`Ein Monat: ${geld(J)} : 12 = ${geld(je)}.`, `Wie oft passt das in ${geld(Z)}? ${zahl(Z)} : ${zahl(je)} = ${n}.`] : art === "kapital" ? [`${geld(J)} sind ${P} %. 1 % sind ${geld(J)} : ${P} = ${geld(J / p)}.`, `100 % sind ${geld(J / p)} · 100 = ${geld(K)}.`] : [`1 % von ${geld(K)} sind ${geld(K / 100)}.`, `Wie oft passt das in ${geld(J)}? ${zahl(J)} : ${zahl(K / 100)} = ${P}.`];
  const hilfen = [...(zaehl ? [zaehl] : []), ...(gefuehrt ? [] : [erst === "zurueck" ? jahrRueck : jahrVor]), ...schluss];
  const fehlerJ = sieb(erst === "vor" ? [[K * p, "Hier fehlt geteilt durch 100."], [K / 100, "Das ist 1 %. Rechne weiter."], [K + J, "Das ist das Kapital mit den Zinsen zusammen. Gefragt sind nur die Zinsen."], [je, `Das sind schon die Zinsen für einen ${einh}. Schreib hier noch das ganze Jahr hin.`], [p, `${P} % sind nicht ${P} €. Wie viel sind ${P} % von ${geld(K)}?`], [Z, `${geld(Z)} sind die Zinsen für die wirkliche Zeit. Gefragt ist ein ganzes Jahr.`]] : [[Z * 12, `Die ${geld(Z)} sind schon für ${zeitT}, nicht für einen Monat. Teile zuerst durch ${n}.`], [Z / n, "Das ist ein Monat. Ein Jahr hat 12 Monate."], [Z, `${geld(Z)} sind es für ${zeitT}. Ein ganzes Jahr ist länger.`], [Z * n, `Teile erst durch ${n}, dann hast du einen Monat. Dann nimm mal 12.`], [Z / 12, `Die ${geld(Z)} sind nicht für 12 Monate, sondern für ${zeitT}. Rechne auf ein ganzes Jahr hoch.`]], J);
  const fehler = !rueck ? sieb([[J, `Das sind die Zinsen für ein ganzes Jahr. Es sind aber nur ${zeitT}.`], [je, `Das sind die Zinsen für einen ${einh}. Es sind ${zeitT}.`], [K * p / teiler * n, "Hier fehlt geteilt durch 100."], [J / (inTagen ? 12 : 360) * n, inTagen ? "Du hast durch 12 geteilt. Das gehört zu Monaten. Hier sind es Tage, also durch 360." : "Du hast durch 360 geteilt. Das gehört zu Tagen. Hier sind es Monate, also durch 12."], [K + Z, "Das ist das Kapital mit den Zinsen zusammen. Gefragt sind nur die Zinsen."], [J * n, `So nimmst du die Zinsen für ein ganzes Jahr ${n}-mal. Teile vorher durch ${teiler}.`], [J / n, `Du hast durch ${n} geteilt. Teile durch ${teiler}, dann hast du einen ${einh}. Dann nimm mal ${n}.`], ...(inTagen ? [[rund(J * n / 365), "Du hast mit 365 Tagen gerechnet. Hier gilt das Bankjahr mit 360 Tagen."]] : []), ...(datum ? [[rund(J * (n + 1) / 360), "Das ist ein Tag zu viel. Jeder Monat hat hier 30 Tage, und der erste Tag zählt nicht mit."], [rund(J * (n - 1) / 360), "Das ist ein Tag zu wenig. Der letzte Tag zählt mit."]] : [])], l)
    : art === "zeit" ? sieb([[Z / J, "Das ist der Teil vom Jahr. Wie viele Monate sind das?"], [je, "Das sind die Zinsen für einen Monat in Euro. Gefragt ist, wie viele Monate es waren."], [Z / J * 360, "Das sind die Tage. Gefragt sind Monate."], [J / Z, "Umgekehrt: Wie oft passen die Zinsen für einen Monat in die ganzen Zinsen?"], [Z / 12, `${geld(Z)} sind nicht für 12 Monate. Rechne erst aus, was ein Monat kostet.`], [J, "Das sind die Zinsen für ein ganzes Jahr. Gefragt sind Monate."]], l)
    : art === "kapital" ? sieb([[Z / p * 100, `Das kommt heraus, wenn ${geld(Z)} die Zinsen für ein ganzes Jahr wären. Sie sind aber nur für ${zeitT}.`], [J, "Das sind die Zinsen für ein Jahr. Gesucht ist das Kapital, also 100 %."], [J / p, "Das ist 1 %. Das Kapital ist 100 %."], [J * p / 100, `Du hast ${P} % von den Zinsen gerechnet. Die Zinsen sind aber selbst die ${P} %.`], [J * 100, `Das stimmt, wenn es 1 % wäre. Es sind ${P} %. Teile zuerst durch ${P}.`], [K - J, "Zieh die Zinsen nicht ab. Das Kapital ist genau 100 %."]], l)
    : sieb([[Z / K * 100, `Das ist mit den Zinsen für ${zeitT} gerechnet. Der Zinssatz gilt aber für ein ganzes Jahr.`], [J / K, "Richtig geteilt. Wie viel Prozent sind das?"], [K / 100, "So viel Euro sind 1 %. Wie oft passt das in die Zinsen für ein Jahr?"], [100 + p, "Da ist das Kapital schon dabei. Gefragt ist nur der Zinssatz."], [J, "Das sind die Zinsen in Euro. Gefragt sind Prozent."], [Z * 12 / K * 100, `Die ${geld(Z)} sind schon für ${zeitT}, nicht für einen Monat.`]], l);
  const lang = () => aufgabe($("a-ueben"), { frage: (gefuehrt ? "Schritt 2 von 2: " : "") + frage, einheit: art === "satz" ? "%" : art === "zeit" ? "Monate" : "€", offen: true, wert: l, tol: .004, hilfen, fehler, ok: [...(zaehl ? [`Es sind ${n} Tage.`] : []), ...(gefuehrt ? [] : [erst === "zurueck" ? jahrRueck : jahrVor]), ...schluss].join(" "),
    sonst: z => !rueck ? (z > J ? `Für ein ganzes Jahr wären es ${geld(J)}. Es ist kürzer, also muss es weniger sein.` : `Rechne erst die Zinsen für ein Jahr aus, dann für einen ${einh}, dann für ${zeitT}.`) : art === "zeit" ? "Wie viel Zinsen sind es in einem Monat? Wie oft passt das in die ganzen Zinsen?" : art === "kapital" ? `Wie viel Zinsen sind es in einem ganzen Jahr? Das sind ${P} % vom Kapital.` : "Wie viel Zinsen sind es in einem ganzen Jahr? Wie viel Prozent vom Kapital sind das?",
    dann: (versuch, stufe) => {
      bild("alles");
      UEBEN.erledigt(art, { gefuehrt, stufe });
    } });
  if (!gefuehrt) { bild("ziel"); return lang(); }
  bild("erst");
  aufgabe($("a-ueben"), { offen: true, auch: l, tolAuch: .006, frage: "Schritt 1 von 2: Wie viel Euro Zinsen sind es für ein ganzes Jahr?", einheit: "€", wert: J, tol: .004, ok: "", fehler: fehlerJ.filter(f => Math.abs(f.wert - l) > .012), sonst: erst === "vor" ? `Wie viel sind ${P} % von ${geld(K)}?` : `Für ${zeitT} sind es ${geld(Z)}. Wie viel ist das für einen Monat, wie viel für 12?`,
    hilfen: erst === "vor" ? [`1 % von ${geld(K)} sind ${geld(K / 100)}.`, `${P} % sind ${P} · ${geld(K / 100)} = ${geld(J)}.`] : [`Ein Monat: ${geld(Z)} : ${n} = ${geld(Z / n)}.`, `Ein Jahr hat 12 Monate: ${geld(Z / n)} · 12 = ${geld(J)}.`],
    dann: () => { const w = lies($("a-ueben").querySelector("input").value), schon = !nahe(w, J, .004); fig.erst = false; bild("ziel"); $("ueb-gegeben").innerHTML = `${text}${gesucht} <strong class="gut">Für ein ganzes Jahr sind es ${geld(J)} Zinsen.</strong>`; lang(); if (schon) return vorab($("a-ueben"), w); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.erst ? fig.J : fig.l; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
const EK = m => ({ ding: "sofa", k: "900 €", p: "davon 12 %", zeit: "5 Monate", ...m });
ketteSteht("e1", EK({ z: "? €" }));
erwisch([["Das Kapital ist 900 €, der Zinssatz ist 12 % im Jahr.", "Diese Zeile stimmt. So steht es auf dem Schild."], ["12 % von 900 €: 9 € · 12 = 108 €", "Diese Zeile stimmt: 1 % von 900 € sind 9 €, mal 12 sind es 108 €."], ["Also kosten 5 Monate 108 € Zinsen.", null], ["Zusammen bezahle ich 900 € + 108 € = 1008 €.", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "108 € sind die Zinsen für 12 Monate. Für 5 Monate rechne ich 108 € : 12 · 5.", 4: "" }, tipp: "Für wie lange gilt der Zinssatz? Wie lange hatte er das Sofa?", ok: "108 € wären die Zinsen für ein ganzes Jahr. Der Professor bezahlt aber schon nach 5 Monaten." });

ketteSteht("e2", EK({ z: "? €" }));
aufgabe($("a-sofa"), { frage: "Wie viel Euro Zinsen fehlen für die 5 Monate?", einheit: "€", wert: 45, tol: .004, ok: "Ein Jahr: 900 € · 12 : 100 = 108 €. Ein Monat: 108 € : 12 = 9 €. 5 Monate: 9 € · 5 = 45 €.", fehler: [F(108, "108 € sind die Zinsen für ein ganzes Jahr. Es sind aber nur 5 Monate."), F(9, "9 € sind es für einen Monat. Es sind 5 Monate."), F(945, "945 € muss er insgesamt bezahlen. 900 € liegen schon auf dem Tisch. Wie viel fehlt?"), F(540, "Das sind 5-mal die Zinsen für ein ganzes Jahr. Teile vorher durch 12."), F(4500, "Hier fehlt geteilt durch 100."), F(1.5, "Du hast durch 360 geteilt. Das gehört zu Tagen. Hier sind es Monate, also durch 12."), F(21.6, "Du hast 108 durch 5 geteilt. Teile durch 12, dann hast du einen Monat.")],
  sonst: "Rechne in drei Schritten: ein Jahr, ein Monat, fünf Monate.", hilfen: ["Ein Jahr: 1 % von 900 € sind 9 €. 12 % sind 108 €.", "Ein Monat: 108 € : 12 = 9 €.", "5 Monate: 9 € · 5 = 45 €."],
  dann: () => { if (tipp) $("a-sofa").querySelector(".antwort p").insertAdjacentHTML("beforeend", tipp.includes("50") ? " So ungefähr hast du es am Anfang vermutet." : ` Vermutet hattest du ${tipp}.`); ketteLaeuft("e2", EK({ j: "108 €", t: "durch 12, mal 5", z: "45 €", lauf: ["j", "t", "z"] })); } });

/* Schluss: Das Sofa rollt zurück, der Tisch „kommt wieder“ */
{ const s = $("szene-ende").appendChild(el("svg")), z = stube(s, "Professor Daumen sitzt zufrieden auf dem Sofa. Auf dem Schild steht: Sofa 945 Euro, bezahlt. Auf dem Tisch liegen 900 Euro und daneben 45 Euro in Münzen. Das Blatt mit der 5 ist vom Kalender gefallen, jetzt ist Monat 6.");
  const bl = $("blase-ende"); bl.textContent = "„Fall ruhig, ich habe bezahlt!“"; bl.hidden = false; z.fall(1);
  beimZeigen.ende = einmal(async () => { if (ruhig) return; bl.hidden = true; z.fall(0); await warte(900); await uhr(1900, z.fall); await warte(300); bl.hidden = false; }); }

/* Rechnungen, „12 %“ und „60 €“ brechen nicht mitten in der Zeile um */
const fest = wo => { wo.querySelectorAll?.('input[aria-label="Deine Antwort in "],input[aria-label="Deine Antwort in -mal"]').forEach(e => e.setAttribute("aria-label", "Deine Antwort")); const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/(\d|€|%) ([+−·:=]) (?=[\d?])/g, "$1\u00a0$2\u00a0").replace(/([\d?…]) (?=€|%|Jahr|Monat|Tag)/g, "$1\u00a0").replace(/-mal/g, "\u2011mal").replace(/(\d\.) (?=(Jan|Feb|März|Apr|Mai|Jun|Jul|Aug|Sep|Okt|Nov|Dez))/g, "$1\u00a0").replace(/\b([KZpt]) = (?=\d)/g, "$1\u00a0=\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-moped", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen", satz: "„Für das ganze Jahr bezahlt. So lange war das Sofa gar nicht da.“" });
starten();
