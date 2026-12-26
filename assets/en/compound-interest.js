/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const EUR = "var(--klein)", BLAU = "var(--gross)", LILA = "var(--z)", TXT = "var(--text)";
const tsd = s => s.replace(/^(\d{2,3})(\d{3})(?=,|$)/, "$1\u00a0$2");
const geld = n => "€" + (Number.isInteger(rund(n, 6)) ? zahl(n) : n.toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ","));
const farbe = (t, kl) => String(t).includes("?") ? "t-z" : kl;
const hoch = n => String(n).replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
const jahre = n => n === 1 ? "1 year" : `${zahl(n)} years`, nachJ = n => n === 1 ? "after 1 year" : `after ${zahl(n)} years`;
const leeren = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const zeigt = (e, u) => (e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)), e);
function stellung(e) {
  const t = e.textContent; if (!/[_^]/.test(t)) return e; e.replaceChildren();
  t.split(/([_^][\w■])/).forEach(s => { const d = s[0] === "_" ? 9 : s[0] === "^" ? -13 : 0; if (!d) return s && e.append(el("tspan", {}, s)); e.append(el("tspan", { dy: d, "font-size": "68%" }, s[1])); e.append(el("tspan", { dy: -d }, "\u200b")); });
  return e;
}
const wort = (p, t, kl, anker) => stellung(schrift(p, t, kl, anker));
function steht(svg, zeichne) { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt", "mitte"); r.querySelector(".ecke")?.remove(); zeichne(1e9); }
function laeuft(svg, ms, zeichne, links = null) { svg.closest(".rahmen").classList.toggle("mitte", svg.dataset.art === "paar"); bewegung(svg, ms, zeichne, links); }
const kasten = (x, y, b, h, op, f = EUR, mehr = {}) => el("rect", { x, y, width: Math.max(b, 0), height: Math.max(h, 0), fill: f, "fill-opacity": op, stroke: f, "stroke-width": 3, ...mehr });
const pfeilweg = (d, spitze, mehr = {}) => el("path", { d: d + spitze, fill: "none", stroke: TXT, "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round", ...mehr });
function saeulen(svg, { w, oben = [], unten = [], seite = [], mal = [], lang = "", langNeu = false, ziel = null, gleich = 0, ab = 1e9, dauer = 1300, max = Math.max(...w.filter(v => v !== null), ziel ? ziel[0] * 1.04 : 0), sag = "", ecke = 100, frei = 0, achse = "Year", titel = "", innen = "" }, t = 1e9) {
  svg.dataset.art = "saeulen"; const kopf = mal.length ? 142 : titel ? 96 : 52, H = 225, Y0 = kopf + H, n = w.length, S = H / max, D = (712 - ecke - frei) / n, B = Math.min(D * (n > 20 ? 1 : .64), 120), X = i => ecke + D * (i + .5);
  const add = leeren(svg, Y0 + (lang ? 126 : 52));
  add(linie([ecke - 4, Y0], [714, Y0], { stroke: TXT, "stroke-width": 3 }));
  if (ziel) { const y = Y0 - ziel[0] * S; add(linie([ecke - 4, y], [714, y], { stroke: BLAU, "stroke-width": 3, "stroke-dasharray": "10 8" })); add(schrift([ecke + 4, y - 22], ziel[1], "t-gross", "start")); }
  if (unten[0] === "0") add(schrift([ecke - 56, Y0 + 28], achse));
  if (titel) add(schrift([ecke + (712 - ecke) / 2, 24], titel));
  w.forEach((v, i) => {
    const x = X(i) - B / 2, los = t - 200 - (i - ab) * dauer, neu = i >= ab, g = n > 20 ? { "stroke-width": 0 } : n > 8 ? { "stroke-width": 2 } : {};
    if (v !== null && !(neu && los < 0)) {
      const vor = i && w[i - 1] !== null ? w[i - 1] : null, d = vor === null ? 0 : v - vor, da = neu ? weich(los, 0, dauer * .25) : 1, rest = neu ? weich(los, dauer * .3, dauer * .5) : 1;
      if (gleich) {
        const u = neu ? weich(los, 0, dauer * .6) : 1, a = w[0] + gleich * i; add(kasten(x, Y0 - a * S * u, B, a * S * u, .3, EUR, g));
        if (v > a) zeigt(add(kasten(x, Y0 - v * S, B, (v - a) * S, .9, EUR, g)), neu ? weich(los, dauer * .5, dauer * .5) : 1);
      } else if (vor === null || d < 0) add(kasten(x, Y0 - v * S * da, B, v * S * da, .3, EUR, g));
      else {
        zeigt(add(kasten(x, Y0 - vor * S, B, vor * S, .3, EUR, g)), da);
        const p = misch([X(i - 1) - B / 2, Y0 - vor * S], [x, Y0 - v * S], rest); zeigt(add(kasten(p[0], p[1], B, d * S, .8, EUR, g)), neu ? los / (dauer * .2) : 1);
      }
      if (seite[i]) zeigt(add(schrift([x + B + 10, Y0 - (gleich ? (v + w[0] + gleich * i) / 2 : v - d / 2) * S], seite[i], farbe(seite[i], "t-klein"), "start")), neu ? (los - dauer * .8) / 200 : 1);
    }
    if (oben[i]) { const b = oben[i].length * 18, m = Math.min(Math.max(X(i), b / 2 + 4), 716 - b / 2); if (ziel && v !== null && !neu) add(el("rect", { x: m - b / 2, y: Y0 - v * S - 40, width: b, height: 32, fill: "var(--papier)" })); const e = add(wort([Math.min(Math.max(X(i), b / 2 + 4), 716 - b / 2), Y0 - (v ?? 0) * S - 24], oben[i], farbe(oben[i], "t-klein"))); if (neu) zeigt(e, (los - dauer * .8) / 200); }
    if (unten[i]) add(wort([X(i), Y0 + 28], unten[i], ""));
  });
  if (innen) { const h = w[0] * S, quer = h > innen.length * 18 + 8, y = quer ? Y0 - h / 2 : Y0 - h - 26, e = schrift([X(0), y], innen, "t-klein"); if (quer) e.setAttribute("transform", `rotate(-90 ${X(0)} ${y})`); add(e); }
  const kurz = [];
  mal.forEach((m, i) => { if (!m) return; const a = X(i) + 16, b = X(i + 1) - 16, z = 66; add(pfeilweg(`M${a} ${z}Q${(a + b) / 2} ${z - 26} ${b} ${z}`, `m-15 -13l15 13l-17 6`)); kurz.push(add(wort([(a + b) / 2, 26], m, farbe(m, "t-gross")))); });
  if (lang) {
    const a = X(0), b = X(n - 1), y = Y0 + 56, m = (a + b) / 2, u = langNeu ? weich(t, 2300, 500) : 1;
    add(pfeilweg(`M${a} ${y - 10}V${y + 10}H${b}V${y - 6}`, `m-10 10l10 -10l10 10`));
    if (langNeu && t < 2800) kurz.forEach((e, i) => { const k = add(e.cloneNode(true)), v = weich(t, 300 + i * 450, 900), x = +e.getAttribute("x"); if (t < 300) return k.remove(); k.setAttribute("transform", `translate(${(m + (i - (kurz.length - 1) / 2) * 100 - x) * v} ${(y + 42 - 26) * v})`); zeigt(k, 1 - weich(t, 2100, 300)); });
    zeigt(add(wort([m, y + 42], lang, farbe(lang, "t-gross"))), u).dataset.lang = 1;
  }
  svg.setAttribute("aria-label", sag || (titel ? titel + ". " : "") + "Bars side by side, one for each year. " + (innen ? `At the start ${innen}. ` : "") + w.map((v, i) => unten[i] || oben[i] ? `${unten[i] || ""}: ${(oben[i] || "no number").replace("?", "unknown")}${seite[i] ? `, new part ${seite[i].replace("?", "unknown")}` : ""}.` : "").join(" ") + (ziel ? ` Dashed line at ${ziel[1]}.` : ""));
}
const paarZeit = (n, art) => 700 + n * Math.min(700, 3600 / n) + (art === "rueck" ? 1300 : 300);
function paar(svg, { K, E, n = 0, a = "", b = "", ta = "at the start", tb = "", hin = "", rueck = "", art = "", zaehl = i => nachJ(i) }, t = 1e9) {
  svg.dataset.art = "paar"; const add = leeren(svg, 306), X0 = 20, S = 680 / Math.max(K ?? 0, E ?? 0), h = 54, Y1 = 42, Y2 = 206, q = n && K && E ? (E / K) ** (1 / n) : 1, je = n ? Math.min(700, 3600 / n) : 1, W = i => K * q ** i;
  const inhalt = (v, y, txt, u = 1) => { if (!txt) return; const br = txt.length * 18, innen = v !== null && v * S > br + 24; zeigt(add(schrift([v === null || innen ? X0 + 14 : X0 + v * S + 12, y + h / 2 + 1], txt, farbe(txt, "t-klein"), "start")), u); };
  add(schrift([X0, 22], ta, "", "start"));
  let unten = tb;
  if (K !== null && art !== "rueck") add(kasten(X0, Y1, K * S, h, .3)); if (art !== "rueck") inhalt(K, Y1, a);
  if (E !== null) {
    if (!n || !K) add(kasten(X0, Y2, E * S, h, .3));
    else {
      add(kasten(X0, Y2, K * S, h, .3));
      for (let i = 1; i <= n; i++) { const von = X0 + W(i - 1) * S, br = (W(i) - W(i - 1)) * S, op = i % 2 ? .85 : .6;
        if (art === "vor") { const u = weich(t, 500 + (i - 1) * je, je * .8); if (u) add(kasten(von, Y2, br * u, h, op, EUR, { "stroke-width": 1.5 })); }
        else if (art === "rueck") { const u = 1 - weich(t, 500 + (n - i) * je, je * .8); if (u) zeigt(add(kasten(von, Y2 + (1 - u) * 26, br, h, op, EUR, { "stroke-width": 1.5 })), u); }
        else add(kasten(von, Y2, br, h, op, EUR, { "stroke-width": 1.5 })); }
      const jetzt = Math.min(Math.max(Math.ceil((t - 500) / je), 0), n); if (t < 500 + n * je + (art === "rueck" ? 1100 : 0)) unten = art === "vor" ? (jetzt ? zaehl(jetzt) : "") : art === "rueck" ? (jetzt ? "going back: " + zaehl(n - jetzt).replace("after 0 years", "at the start") : tb) : tb;
      if (art === "rueck") { const ab = 700 + n * je, u = weich(t, ab, 900); if (t < 500) inhalt(E, Y2, b);
        if (t > ab) { add(kasten(X0, Y2 + (Y1 - Y2) * u, K * S, h, .55)); }
        inhalt(K, Y1, a, (t - ab - 900) / 200); for (let i = 1; i <= n && t > ab + 900; i++) zeigt(add(kasten(X0 + W(i - 1) * S, Y2, (W(i) - W(i - 1)) * S, h, i % 2 ? .85 : .6, EUR, { "stroke-width": 1.5 })), weich(t, ab + 900, 300)); if (t > ab + 900) inhalt(E, Y2, b, (t - ab - 900) / 200); }
    }
  }
  if (art !== "rueck") inhalt(E, Y2, b, art === "vor" ? (t - 500 - n * je) / 250 : 1);
  const o = Y1 + h + 10, u = Y2 - 10, m = (o + u) / 2;
  if (hin) { add(pfeilweg(`M${X0 + 20} ${o}V${u}`, "m-10 -11l10 11l10 -11")); add(wort([X0 + 40, m], hin, farbe(hin, "t-gross"), "start")); }
  if (rueck) { const x = Math.max(330, X0 + 40 + hin.length * 18 + 34); add(pfeilweg(`M${x} ${u}V${o}`, "m-10 11l10 -11l10 11")); add(wort([x + 20, m], rueck, farbe(rueck, "t-gross"), "start")); }
  add(schrift([X0, Y2 + h + 26], unten, "", "start"));
  svg.setAttribute("aria-label", `Two bars. Top, ${ta}: ${(a || "no number").replace("?", "unknown")}. Bottom, ${tb}: ${(b || "no number").replace("?", "unknown")}.${hin ? ` From top to bottom: ${hin}.` : ""}${rueck ? ` Going back: ${rueck}.` : ""}`);
}
const paarSteht = (id, o) => steht($(id), t => paar($(id), o, t));
const paarLaeuft = (id, o, art = "vor") => { $(id).dataset.art = "paar"; laeuft($(id), paarZeit(o.n, art), t => paar($(id), { ...o, art }, t), 91); };
const saeulenSteht = (id, o) => steht($(id), t => saeulen($(id), o, t));
const saeulenLaeuft = (id, o, ms) => { $(id).dataset.art = "saeulen"; laeuft($(id), ms ?? 500 + (o.w.length - o.ab) * (o.dauer ?? 1300), t => saeulen($(id), o, t)); };
function zinszeilen(svg, zeilen, ab = 1e9, t = 1e9) {
  svg.dataset.art = "zeilen"; const add = leeren(svg, zeilen.length * 100 + 12), S = 470 / 121;
  zeilen.forEach(([name, summe, teile = []], i) => {
    const y = 46 + i * 100, los = i >= ab ? t - 300 : 1e9; let x = 20;
    add(schrift([20, y - 22], name, "", "start"));
    teile.forEach(([e, txt], k) => { const u = weich(los, k * 1100, 800), b = e * S; if (!u) return;
      const oben = i ? (k ? (1 - u) * -100 : 0) : 0; zeigt(add(kasten(x, y + oben, k ? b : b * u, 50, k % 2 ? .85 : .3)), los / 150 - k * 7);
      if (txt) zeigt(add(schrift([x + (k ? b : 0) + 14, y + 26], txt, "t-klein", "start")), (los - k * 1100 - 700) / 200); x += b; });
    if (summe) { const u = (los - (teile.length - 1) * 1100 - 800) / 200; if (teile.length) zeigt(add(schrift([x + 14, y + 26], summe, farbe(summe, "t-klein"), "start")), u); else add(schrift([20, y + 26], summe, farbe(summe, "t-klein"), "start")); }
  });
  svg.setAttribute("aria-label", "Only the interest, one bar for each year. " + zeilen.map(([n, s, te]) => `${n}: ${(s || te?.map(x => x[1]).join(" ") || "").replace("?", "unknown")}.`).join(" "));
}
const vorab = (ziel, n) => { ziel.querySelector("input").value = zahl(n, 6); ziel.querySelector("form").requestSubmit(); };
function reihe(ziel, schritte, wie = "Step") {
  let i = 0;
  const los = () => {
    const s = schritte[i], letzte = i === schritte.length - 1; s.vor?.();
    const frage = (s.text ? `<span class="story">${s.text}</span>` : "") + (schritte.length > 1 ? `${wie} ${i + 1} of ${schritte.length}: ` : "") + s.frage;
    const geschafft = () => {
      const v = "wert" in s ? liesEn(ziel.querySelector("input").value) : NaN;
      if (!letzte && s.auch != null && !nahe(v, s.wert, s.tol ?? .05) && nahe(v, s.auch, s.auchTol ?? .006)) { while (i < schritte.length - 1) i++; los(); return vorab(ziel, v); }
      s.nach?.(ziel); if (letzte) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = s.weiter || `${wie} ${i + 2}`;
      b.onclick = () => { i++; los(); ziel.querySelector("input, .auswahl button")?.focus({ preventScroll: true }); ziel.closest(".seite").querySelector(".rahmen").scrollIntoView({ block: "nearest" }); };
      ziel.querySelector(".antwort").append(b);
    };
    if ("wert" in s) return aufgabe(ziel, { ...s, frage, offen: !letzte, dann: geschafft });
    ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort");
    s.antworten.forEach(([t, stimmt, r]) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = t;
      b.onclick = () => {
        if (box.classList.contains("geloest")) return;
        aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${r}</p>`;
        if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; geschafft(); if (letzte) geloest(ziel, aus); } inSicht(aus);
      };
      box.querySelector(".auswahl").append(b);
    });
  };
  los();
}
const spiel = (E, n) => Math.max((n + 1) * .01, E * 1.1e-4);
const cent = (ziel, soll) => { const v = liesEn(ziel.querySelector("input").value), p = ziel.querySelector(".antwort p"); if (Math.abs(v - soll) > .0055 && !ziel.querySelector(".genauer")) p.insertAdjacentHTML("beforeend", ` You have ${geld(v)}. You rounded along the way, and that counts too.`); };
const sieb = (alle, soll, tol) => alle.filter(([w], i) => w > 0 && Math.abs(w - soll) > tol + .01 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) < 1e-6)).map(([wert, text]) => ({ wert, text, tol }));
function irrwege({ K, p, n, rueck = false }) {
  const q = 1 + p / 100, E = K * q ** n, tol = spiel(rueck ? K : E, n), qn = `${zahl(q, 4)}${hoch(n)}`;
  return sieb(rueck ? [
    [E * (1 - p / 100) ** n, `You subtracted ${zahl(p)}% every year. But the ${zahl(p)}% was added to the smaller amount before. To go back, divide by ${zahl(q, 4)}.`],
    [E / (1 + n * p / 100), `You calculated ${zahl(n * p)}% all at once. But there was also interest on the interest. Divide by ${qn}.`], [E * (1 - n * p / 100), `You subtracted ${zahl(n * p)}% from the final amount. But the percents were taken from the earlier amounts.`],
    [E * q ** n, `You worked forward. ${geld(rund(E))} is already the end. We want the start.`], [E / q, `That is only one year back. There are ${n} years.`], [E / (q * n), `${qn} does not mean ${zahl(q, 4)} × ${n}. You multiply ${zahl(q, 4)} by itself until it appears ${n} times.`], [E - K, "That is how much was added. We want the amount at the start."], [E, `${geld(rund(E))} is the amount at the end. We want the start.`]
  ] : [
    [K * (1 + n * p / 100), `You added the same amount every year. But from the second year on there is also interest on the interest.`], [E - K, "That is how much was added. We want the whole amount."], [K * n * p / 100, "That is only the interest, without the interest on the interest. We want the whole amount at the end."],
    [K * q * n, `${qn} does not mean ${zahl(q, 4)} × ${n}. You multiply ${zahl(q, 4)} by itself until it appears ${n} times.`], [K * q, `That is only the result after one year. There are ${n} years.`], [K * q ** (n - 1), `That is only ${jahre(n - 1)}. One more is missing.`], [K * q ** (n + 1), `That is one year too many. There are ${n} years.`],
    [K * (1 + p / 10) ** n, `Check the decimal point: ${zahl(100 + p)} ÷ 100 = ${zahl(q, 4)}.`], [K / q ** n, "You divided. But it grows every year."], [K, `${geld(K)} was the amount at the start.`]], rueck ? K : E, tol);
}
const faktorFrage = "What is the growth factor b? Write b as a decimal.", faktorHilfe = p => ["The amount at the start of the year is 100%.", `${zahl(p)}% is added: 100 + ${zahl(p)} = ${zahl(100 + p)}%.`, `${zahl(100 + p)}% = ${zahl(100 + p)} ÷ 100 = ${zahl(1 + p / 100, 4)}.`];
const faktorFehler = p => sieb([[1 + p / 10, `${zahl(1 + p / 10)} would be ${zahl(100 + p * 10)}%. Check the decimal point: ${zahl(100 + p)} ÷ 100 = ?`], [p / 100, `Multiplying by ${zahl(p / 100, 4)} gives only the interest. You also need to include the amount that is already there.`], [100 + p, `${zahl(100 + p)}% is right. Now only the decimal is missing: ${zahl(100 + p)} ÷ 100 = ?`], [p, `${zahl(p)} is the interest rate in percent. Add it to 100% and write that as a decimal.`], [1 - p / 100, "A number less than 1 makes the amount smaller. But it grows."], [1 + p / 1000, `Check the decimal point: ${zahl(100 + p)} ÷ 100 = ?`]], 1 + p / 100, -.009).map(f => ({ ...f, tol: .0004 }));
function versuche(id, { K, p, ziel, text, breit, was = "Debt", ohne = false }) {
  const q = 1 + p / 100, da = new Set([0]), n = Math.ceil(Math.log(ziel / K) / Math.log(q) - 1e-9), max = K * q ** Math.max(n, breit) * 1.0, u = Array.from({ length: breit + 1 }, (_, i) => String(i)), W = i => K * q ** i;
  const bild = letzter => saeulenSteht(id, { w: u.map((_, i) => da.has(i) ? W(i) : null), innen: geld(K), oben: u.map((_, i) => i && i === letzter ? geld(rund(W(i))) : ""), unten: u, ziel: [ziel, text], max });
  bild(ohne ? -1 : 0);
  return { n, sonst: k => {
    if (!Number.isInteger(k) || k < 0) return "We want whole years, for example 3.";
    if (k > 200) return "It does not take that long. Start with a small number, for example 3.";
    if (k <= breit) da.add(k); bild(k);
    return `After ${jahre(k).replace("Jahre", "Jahren")} it is ${geld(rund(W(k)))}. ` + (k < n ? "That is still not more than " + geld(ziel) + ". Try a bigger number." : `That is more than ${geld(ziel)}. Was it already more one year earlier? Try a smaller number.`);
  }, fertig: () => saeulenLaeuft(id, { w: u.map((_, i) => i <= n ? W(i) : null), innen: geld(K), oben: u.map((_, i) => i === n ? geld(rund(W(i))) : ""), unten: u, ziel: [ziel, text], max, ab: 1, dauer: 550 }, 600 + n * 550),
    hilfen: [`The growth factor is b = ${zahl(q, 4)}. Calculate ${geld(K)} × ${zahl(q, 4)}, then ${geld(K)} × ${zahl(q, 4)}² and so on, until it is more than ${geld(ziel)}.`, `After ${jahre(n - 1).replace("Jahre", "Jahren")}: ${geld(K)} × ${zahl(q, 4)}${hoch(n - 1)} ≈ ${geld(rund(W(n - 1)))}. That is still not more than ${geld(ziel)}.`, `After ${n} years: ${geld(K)} × ${zahl(q, 4)}${hoch(n)} ≈ ${geld(rund(W(n)))}. That is more than ${geld(ziel)} for the first time. So ${n} years.`] };
}
const ST = { x: 440, boden: 372, m: .09, k: .75 }, KN10 = 1000 * 1.1 ** 10;
function stube(svg, { sag = "", lampe = true } = {}) {
  svg.classList.add("stube"); svg.setAttribute("viewBox", "0 -60 720 460"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", sag); svg.replaceChildren();
  const g = (html, a = {}) => { const e = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", ...a }); e.innerHTML = html; svg.append(e); return e; };
  g(`<rect y="-60" width="720" height="432" fill="#f6ecd6"/><rect y="372" width="720" height="28" fill="#c9a877"/><path d="M0 372H720" stroke="#8a6a3e" stroke-width="4"/>`);
  g(`<rect x="45" y="62" width="150" height="112" rx="6" fill="#fff" stroke="#24221f" stroke-width="3"/><path d="M45 68a6 6 0 0 1 6-6h138a6 6 0 0 1 6 6v36h-150z" fill="#d6402b"/><text x="120" y="85" text-anchor="middle" dominant-baseline="middle" style="fill:#fff;stroke:none;font-size:27px;font-weight:700">Year</text><text class="jahr" x="120" y="142" text-anchor="middle" dominant-baseline="middle" style="font-size:48px;font-weight:800">0</text>`);
  const stapel = g(`<rect class="s" x="${ST.x - 85}" width="170" fill="#f3b27a" stroke="#b84a00" stroke-width="4"/><text class="w" x="${ST.x}" text-anchor="middle" dominant-baseline="middle" style="font-size:31px;font-weight:700">Debt</text><text class="z" x="${ST.x}" text-anchor="middle" dominant-baseline="middle" style="font-size:36px;font-weight:800;fill:#b84a00"></text>`);
  const p = g(`<g transform="scale(${ST.k})">${profBild("steht")}</g>`), l = ST.x - 6;
  const lam = lampe ? g(`<path d="M0-140V-54" stroke="#3a3a3a" stroke-width="5"/><path d="M-26-58H26L58 6H-58Z" fill="#2f7f6d" stroke="#1d4f44" stroke-width="4"/>`) : null; if (lam) lam.style.transform = ort(l, 56);
  const q = s => svg.querySelector(s);
  const stand = (euro, text = "", hops = 0) => { const h = euro * ST.m, y = ST.boden - h; q(".s").setAttribute("y", y); q(".s").setAttribute("height", h); q(".w").setAttribute("y", y + 27); q(".z").setAttribute("y", y + 63); q(".z").textContent = text; q(".z").style.fill = text.includes("?") ? "#8a1660" : "#b84a00"; p.style.transform = ort(ST.x, y - 2 - hops); };
  return { p, lam, stapel, stand, q, jahr: n => { q(".jahr").textContent = n; }, wackel: w => { lam.style.transform = ort(l, 56, w); } };
}
const FILMTEXT = "Professor Thumb reads to 9 mice. They sit on cushions in 3 rows. A poster says: 3 mice, plus 1 mouse. He wonders: how many mice are added each day? On day 2, every row brings 1 new mouse. The 3 new ones wear red hats and form their own row. He thinks: 3 are added every day, and he puts out 3 cushions. On day 3, the old rows bring 3 new mice, and the red row brings one too. There is no cushion for it. A card shows: “plus 3 every day” is wrong, on day 3 it was plus 4, because the new ones bring mice too. What does that have to do with debt?";
beimZeigen["stapel-1"] = einmal(filmBuehne($("stapel-1"), szeneFilm("zinseszins-1", FILMTEXT)));
{ const z = stube($("b1"), { sag: "Year 10. Professor Thumb stands on the pile of debt. His head is stuck in the lamp. The size of the debt is not shown." }); z.jahr(10); profHaltung(z.p, "erschrickt"); z.stand(KN10, "€?"); }
let tipp = "";
{ const ziel = $("a-tipp"); ziel.innerHTML = `<div class="aufgabe"><p>What is your guess: how big is the debt after 10 years?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const aus = ziel.querySelector(".antwort");
  ["exactly €2,000", "about €2,600", "about €5,000"].forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t[0].toUpperCase() + t.slice(1);
    b.onclick = () => { const neu = !tipp; tipp = t; ziel.querySelectorAll(".auswahl button").forEach(x => { x.style.borderColor = x === b ? "var(--akzent)" : ""; });
      aus.className = "antwort hinweis" + (neu ? "" : " mit-pfeil"); const p = aus.querySelector("p") || aus.appendChild(document.createElement("p")); p.innerHTML = `Your guess: <strong>${t}</strong>. You will calculate at the end whether that is right.`; if (neu) geloest(ziel, aus); inSicht(aus); };
    ziel.querySelector(".auswahl").append(b); }); }
const J = ["Start", "1 year", "2 years", "3 years"], G = [1000, 1100, 1210, 1331];
const E1 = m => ({ w: [1000, 1100], unten: J.slice(0, 2), frei: 90, oben: ["€1,000", ""], seite: ["", "+ €100"], ...m });
reihe($("a-eins"), [
  { text: "Professor Thumb owes €1,000. The interest rate is 10% per year.", frage: "How many euros of interest are added in the first year?", einheit: "€", wert: 100, tol: .004, vor: () => saeulenSteht("b2", E1({ w: [1000, null], oben: ["€1,000", "+ ?"], seite: [], max: 1100, mal: [] })), nach: () => saeulenLaeuft("b2", E1({ ab: 1 })),
    ok: "10% of €1,000 is €1,000 ÷ 10 = €100.", fehler: [{ wert: 1100, text: "€1,100 is already the whole debt after one year. We only want the interest, the part that is added." }, { wert: 10, text: "10% is not €10. The whole is €1,000." }, { wert: 900, text: "€900 is 90%. We want 10% of €1,000." }], sonst: "How many euros is 10% of €1,000?", hilfen: ["The whole is €1,000. That is 100%.", "10% is one tenth: €1,000 ÷ 10.", "1,000 ÷ 10 = 100."] },
  { text: "€100 of interest is added. The professor pays nothing back.", frage: "How big is the debt after one year?", einheit: "€", wert: 1100, tol: .004, vor: () => saeulenSteht("b2", E1({ oben: ["€1,000", "?"] })), nach: () => saeulenSteht("b2", E1({ oben: ["€1,000", "€1,100"] })),
    ok: "€1,000 + €100 = €1,100.", fehler: [{ wert: 900, text: "The interest is added to the debt. It is not subtracted." }, { wert: 100, text: "€100 is only the interest. He still owes the €1,000 too." }], sonst: "Add the interest to the debt.", hilfen: ["At the start it was €1,000.", "€100 is added.", "1,000 + 100 = 1,100."] }]);
const Z1 = ["Interest in year 1", "", [[100, "€100"]]], Z2 = ["Interest in year 2", "", [[100, "€100"], [10, "+ €10"]]], Z2s = ["Interest in year 2", "", [[110, "€110"]]], Z3 = ["Interest in year 3", "", [[110, "€110"], [11, "+ €11"]]];
zinszeilen($("b3"), [Z1]);
const zeilenLauf = (id, z) => { $(id).dataset.art = "zeilen"; laeuft($(id), 2500, t => zinszeilen($(id), z, z.length - 1, t), 91); };
reihe($("a-zwei"), [
  { text: "After one year the professor owes €1,100. He pays nothing back. The interest rate stays 10%.", frage: "How many euros of interest are added in the second year?", einheit: "€", wert: 110, tol: .004, vor: () => steht($("b3"), () => zinszeilen($("b3"), [Z1, ["Interest in year 2", "?"]])), nach: () => zeilenLauf("b3", [Z1, Z2]),
    ok: "10% of €1,100 is €110. The first €1,000 adds €100 again. On top of that, €10 is added for the €100 of interest from the first year. Interest on interest is called <strong>compound interest</strong>.",
    fehler: [{ wert: 1210, text: "€1,210 is already the whole debt after two years. We only want the interest added in the second year." }, { wert: 100, text: "€100 is 10% of €1,000. But the debt is already €1,100." }, { wert: 10, text: "€10 more than in the first year, that is right. We want all the interest in the second year." }, { wert: 200, text: "We only want the second year. What is 10% of €1,100?" }, { wert: 210, text: "That is the interest from both years together. We only want the second year." }], sonst: "How many euros is 10% of €1,100?", hilfen: ["At the start of the second year the debt is €1,100. That is now the whole.", "10% is one tenth: €1,100 ÷ 10.", "1,100 ÷ 10 = 110."] },
  { text: "After one year it was €1,100. In the second year €110 is added.", frage: "How big is the debt after 2 years?", einheit: "€", wert: 1210, tol: .004, vor: () => saeulenSteht("b3", { w: [...G.slice(0, 2), null], unten: J.slice(0, 3), oben: ["€1,000", "€1,100", "?"], max: 1210 }), nach: () => saeulenLaeuft("b3", { w: G.slice(0, 3), unten: J.slice(0, 3), oben: ["€1,000", "€1,100", "€1,210"], ab: 2 }),
    ok: "€1,100 + €110 = €1,210.", fehler: [{ wert: 1200, text: "In the second year it is not another €100 that is added, but €110." }, { wert: 1110, text: "Start at €1,100, not at €1,000." }], sonst: "Add the €110 to the €1,100.", hilfen: ["After one year it was €1,100.", "€110 is added.", "1,100 + 110 = 1,210."] }]);
reihe($("a-drei"), [
  { text: "After 2 years the professor owes €1,210. Again he pays nothing back. The interest rate stays 10%.", frage: "How many euros of interest are added in the third year?", einheit: "€", wert: 121, tol: .004, vor: () => steht($("b4"), () => zinszeilen($("b4"), [Z1, Z2s, ["Interest in year 3", "?"]])), nach: () => zeilenLauf("b4", [Z1, Z2s, Z3]),
    ok: "10% of €1,210 is €121. That is €11 more than in the second year. The debt is now €1,210 + €121 = €1,331.", fehler: [{ wert: 120, text: "It is not €10 more every year. Calculate exactly: what is 10% of €1,210?" }, { wert: 110, text: "€110 was the interest in the second year. Since then the debt has grown again." }, { wert: 100, text: "€100 is 10% of €1,000. But now the debt is €1,210." }, { wert: 1331, text: "That is the whole debt after 3 years. We only want the interest in the third year." }],
    sonst: "How many euros is 10% of €1,210?", hilfen: ["At the start of the third year the debt is €1,210.", "10% is one tenth: €1,210 ÷ 10.", "1,210 ÷ 10 = 121."] },
  { text: "First €100 was added, then €110, then €121.", frage: "Why does the interest get bigger every year?", vor: () => steht($("b4"), () => zinszeilen($("b4"), [Z1, Z2s, ["Interest in year 3", "", [[121, "€121"]]]])), nach: () => saeulenLaeuft("b4", { w: G, unten: J, oben: ["€1,000", "€1,100", "€1,210", "€1,331"], ab: 1 }), antworten: [
    ["The interest rate goes up.", false, "The interest rate is 10% every year. Percent of what?"], ["The 10% is taken from a bigger and bigger debt.", true, "10% stays 10%. But the whole grows: first €1,000, then €1,100, then €1,210. So each year more is added than the year before."], ["The professor borrows even more money every year.", false, "He borrows nothing new. Only interest is added."]] }]);
const VG = m => ({ w: [1000, 1100, 1210, 1331].concat(Array(7).fill(null)), unten: [..."0123456789", "10"], gleich: 100, max: KN10, ...m }), alleW = Array.from({ length: 11 }, (_, i) => 1000 * 1.1 ** i);
const DP = m => ({ w: [1000, 1100, 1200, null], unten: J, gleich: 100, max: 1331, frei: 40, titel: "What the professor thought", oben: ["€1,000", "€1,100", "€1,200", "?"], ...m });
reihe($("a-gleich"), [
  { frage: "The professor thought that exactly €100 is added every year. If that were true, how many euros would the debt be after 3 years?", einheit: "€", wert: 1300, auch: 31, tol: .004, vor: () => saeulenSteht("b5", DP()), nach: () => saeulenSteht("b5", DP({ w: [1000, 1100, 1200, 1300], oben: ["€1,000", "€1,100", "€1,200", "€1,300"] })),
    ok: "€1,000 + 3 × €100 = €1,300.", fehler: [{ wert: 300, text: "€300 would be added. The €1,000 from the start is part of the debt too." }, { wert: 1331, text: "That is what the debt really is. Here we are looking at the professor’s calculation: exactly €100 more every year." }, { wert: 1200, text: "That is only 2 years." }, { wert: 1400, text: "That is already 4 years." }], sonst: "Start at €1,000 and add €100 three times.", hilfen: ["At the start it is €1,000.", "3 years at €100 each make €300.", "1,000 + 300 = 1,300."] },
  { text: "By the professor’s calculation, the debt is €1,300 after 3 years. It really is €1,331.", frage: "How many euros did he miss?", einheit: "€", wert: 31, tol: .004, vor: () => saeulenSteht("b5", DP({ w: G, titel: "top: what the professor missed", oben: ["€1,000", "€1,100", "€1,210", "€1,331"], seite: ["", "", "", "?"] })), nach: () => saeulenLaeuft("b5", VG({ w: alleW, ab: 1, dauer: 420, titel: "top: interest on the interest" }), 5000),
    ok: "€1,331 − €1,300 = €31. That is the interest on the interest, the top part in the picture. After 3 years it is still small. The picture runs to year 10: the top part grows faster every year.", fehler: [{ wert: 331, text: "€331 is all the interest. He already counted €300 of it." }], sonst: "Subtract one amount from the other.", hilfen: ["Really: €1,331. Calculated: €1,300.", "Subtract: 1,331 − 1,300.", "1,331 − 1,300 = 31."] }]);
const KE = m => ({ w: G, unten: J, oben: ["€1,000", "€1,100", "€1,210", "€1,331"], mal: Array(3).fill("× 1.1"), ...m });
reihe($("a-faktor"), [
  { text: "The professor owes €1,000. Every year 10% is added. Each time, the same number takes you to the next year.", frage: "What number do you multiply by every year?", einheit: "", wert: 1.1, tol: .001, vor: () => saeulenSteht("s1", KE({ mal: Array(3).fill("× ?") })), nach: () => saeulenSteht("s1", KE()),
    ok: "100% + 10% = 110%, and 110% = 110 ÷ 100 = 1.1. Check: €1,000 × 1.1 = €1,100, €1,100 × 1.1 = €1,210, €1,210 × 1.1 = €1,331.", fehler: faktorFehler(10), sonst: "What percent of last year’s amount is there after one year? Write that as a decimal.", hilfen: faktorHilfe(10) },
  { text: "For short, 5 × 5 is written 5² and read “5 to the power of 2” or “5 squared”. The small number counts how many times the 5 appears. This also works when a number appears more often, and with decimals.", frage: "How do you write 1.1 × 1.1 × 1.1 for short?", vor: () => saeulenSteht("s1", KE({ lang: "× ?" })), nach: () => saeulenLaeuft("s1", KE({ lang: "× 1.1³", langNeu: true }), 3000), antworten: [
    ["3 × 1.1", false, "3 × 1.1 means 1.1 + 1.1 + 1.1. But here we multiply."], ["3.3", false, "You added: 1.1 + 1.1 + 1.1 = 3.3. But here we multiply."], ["1.1³", true, "1.1 appears 3 times, so 1.1³. You read it “1.1 to the power of 3”. This takes you from the start to the third year in one step: €1,000 × 1.1³ = €1,331.<br>If we call the number you multiply by b, you get:<br><strong>b × b × b = b³</strong>, read “b to the power of 3”."]] }]);
const FO = { w: G, achse: "t =", unten: ["0", "1", "2", "3"], oben: ["P", "", "", "A"], mal: Array(3).fill("× b"), lang: "× b^t", sag: "Four bars for the start and years 1, 2 and 3. The first is called P, the last A. From each bar to the next, multiply by b. From the first to the last, multiply by b to the power of t. Here t is 3." };
steht($("n1"), t => saeulen($("n1"), FO, t));
beimZeigen.formel = einmal(() => { laeuft($("n1"), 5200, t => { saeulen($("n1"), FO); if (t > 5100) return; const tx = [...$("n1").querySelectorAll("text")], b = [...$("n1").querySelectorAll("rect")], f = s => tx.filter(x => x.textContent.replace(/\u200b/g, "") === s);
  nameFliegt(f("P")[0], t, 200, [400, 120], [b[0]]); f("× b").forEach(e => nameFliegt(e, t, 1400, [400, 160])); nameFliegt(f("× bt")[0], t, 2700, [400, 180]); nameFliegt(f("A")[0], t, 3900, [400, 160], b.slice(-2)); }); $("n1").closest(".rahmen").classList.remove("klebt"); });
function faktorbild(svg, p, qText, t = 1e9) {
  const add = leeren(svg, 190), S = 5.4, u = weich(t, 300, 900); add(schrift([20, 24], "one year later", "", "start"));
  add(kasten(20, 48, 100 * S, 56, .3, BLAU)); add(schrift([20 + 50 * S, 77], "100%", "t-gross")); add(kasten(20 + 100 * S, 48 + (1 - u) * 70, p * S, 56, .8, BLAU)); add(schrift([20 + 100 * S + p * S + 12, 77], `+ ${zahl(p)}%`, "t-gross", "start"));
  add(schrift([20, 146], qText, farbe(qText, "t-gross"), "start")); svg.setAttribute("aria-label", `A bar with 100%, next to it a narrow piece with ${zahl(p)}%. ${qText.replace("?", "unknown")}.`);
}
const FQ = (p, frage, m = {}) => ({ frage, einheit: "", wert: 1 + p / 100, tol: .0004, vor: () => steht($("n2"), t => faktorbild($("n2"), p, "b = ?", t)), nach: () => { $("n2").dataset.art = "f"; laeuft($("n2"), 1300, t => faktorbild($("n2"), p, `b = ${zahl(1 + p / 100, 4)}`, t), 91); }, ok: `100% + ${zahl(p)}% = ${zahl(100 + p)}%. And ${zahl(100 + p)}% = ${zahl(100 + p)} ÷ 100 = ${zahl(1 + p / 100, 4)}.`, fehler: faktorFehler(p), sonst: "What percent is there after one year? Write that as a decimal.", hilfen: faktorHilfe(p), ...m });
reihe($("a-q"), [FQ(2, "The interest rate is 2%. What is b?"), FQ(2.5, "The interest rate is 2.5%. What is b?")], "Question");
function tasten(svg, [a, b], erg) {
  const add = leeren(svg, 300), taste = (x, y, br, t, f = "var(--papier)") => { add(el("rect", { x, y, width: br, height: 66, rx: 12, fill: f, stroke: TXT, "stroke-width": 3 })); add(wort([x + br / 2, y + 35], t, "")); };
  add(schrift([20, 26], "The key may look like this:", "", "start")); [["x^y", 20], ["y^x", 130], ["x^■", 240], ["^", 350]].forEach(([t, x]) => { if (t === "^" ) { taste(x, 50, 92, ""); add(schrift([x + 46, 90], "^")); } else taste(x, 50, 92, t); });
  if (!b) { add(schrift([20, 160], "Calculate in your head:", "", "start")); add(schrift([20, 221], `${a} = ${erg}`, farbe(erg, "t-gross"), "start")); }
  else { add(schrift([20, 160], "This is what you type:", "", "start")); const br = a.length * 20 + 40; let x = 20; taste(x, 186, br, a); x += br + 18; taste(x, 186, 92, "x^y", "var(--tipp)"); x += 110; taste(x, 186, 66, b); x += 84; taste(x, 186, 66, "="); x += 88; add(schrift([x, 221], erg, farbe(erg, "t-gross"), "start")); }
  svg.setAttribute("aria-label", `The power key is called x to the y, y to the x, or just a caret. ${b ? `You type: ${a}, then the key, then ${b}, then equals. Result:` : `In your head: ${a} equals`} ${erg.replace("?", "unknown")}.`);
}
reihe($("a-taste"), [
  { text: "First do a test that you can check in your head: 2³. That means 2 × 2 × 2, not 2 × 3.", frage: "What is 2³? Calculate in your head.", einheit: "", wert: 8, tol: .001, vor: () => steht($("s2"), () => tasten($("s2"), ["2 × 2 × 2"], "?")), nach: () => steht($("s2"), () => tasten($("s2"), ["2 × 2 × 2"], "8")),
    ok: "2³ = 2 × 2 × 2 = 8. Now you will try out whether your calculator says so too.", fehler: [{ wert: 6, text: "6 is 2 × 3. But here it says 2 × 2 × 2.", tol: .001 }, { wert: 9, text: "9 is 3², so 3 × 3. But here it says 2 × 2 × 2.", tol: .001 }, { wert: 5, text: "You added 2 + 3. But here it says 2 × 2 × 2.", tol: .001 }], sonst: "The 2 appears 3 times: 2 × 2 × 2.", hilfen: ["The small 3 means: the 2 appears 3 times.", "2 × 2 × 2: first 2 × 2 = 4.", "4 × 2 = 8."] },
  { text: "First type in the test: 2, then the key, then 3, then =. Does it show 8? Then it is the right key. If it shows 9, you swapped 2 and 3.", frage: "What is 1.05³? Use the key and round to 4 decimal places.", einheit: "", wert: 1.1576, auch: 1.157625, tol: .00006, vor: () => steht($("s2"), () => tasten($("s2"), ["1.05", "3"], "?")), nach: () => steht($("s2"), () => tasten($("s2"), ["1.05", "3"], "1.157625")),
    ok: "1.05³ = 1.157625 ≈ 1.1576. The sign ≈ means “approximately equal to”. You need it when you have rounded. So at 5% interest, after 3 years everything is about 1.16 times as much.", fehler: [{ wert: 3.15, text: "3.15 is 1.05 × 3. Here you need 1.05 × 1.05 × 1.05.", tol: .001 }, { wert: 1.16, text: "Almost. That is 2 decimal places. We want 4.", tol: .0011 }, { wert: 1.15, text: "With 15% the interest on the interest is missing. Calculate 1.05 × 1.05 × 1.05.", tol: .001 }, { wert: 3.38635, text: "You typed 3 to the power of 1.05. First 1.05, then the key, then 3.", tol: .001 }, { wert: 1.1025, text: "That is 1.05². You still need to multiply by 1.05 one more time.", tol: .0005 }, { wert: 1.1577, text: "The fifth decimal place is a 2, so round down.", tol: .00003 }], sonst: "Type 1.05, then the power key, then 3, then =.", hilfen: ["Type: 1.05, power key, 3, =.", "The calculator shows 1.157625.", "Rounded to 4 places: 1.1576."] }]);
const HK = "A = P × b<sup>t</sup>";
paarSteht("s3", { K: 500, E: null, a: "€500", b: "?", tb: "after 4 years", hin: "every year × 1.03" });
$("heft-1").innerHTML = heftSchritte([
  ["Write down what you know. r is the interest rate as a decimal, t is the number of years.", "P = €500<br>r = 0.03, t = 4"], ["100% and 3% make 103%. Write that as a decimal. That is the growth factor.", "103% = 103 ÷ 100 = 1.03<br>b = 1.03"],
  ["Write down the formula: multiply the starting amount by b, t times in a row.", HK], ["Plug in the numbers. It is 4 years, so t = 4.", "A = €500 × 1.03⁴"], ["Type it all in at once: 500 times 1.03 to the power of 4. The calculator shows 562.7544… Now round to the nearest cent.", "A ≈ €562.75"], ["Write an answer sentence. A little more than 4 times €15 of interest was added. That makes sense.", "Then Mia has €562.75."]]);
const EM = m => ({ K: 600, E: null, n: 5, a: "€600", b: "?", tb: "after 5 years", hin: "every year + 2% of the new amount", ...m }), EE = 600 * 1.02 ** 5;
reihe($("a-sparen"), [
  { frage: "Which calculation fits?", weiter: "Step 2: calculate", vor: () => paarSteht("s4", EM()), nach: () => paarSteht("s4", EM({ hin: "× 1.02⁵" })), antworten: [
    ["€600 × 1.02 × 5", false, "That is 5 times as much as after one year. But you have to multiply by the growth factor once for every year: 1.02 × 1.02 × …"], ["€600 × 1.2⁵", false, "Multiplying by 1.2 means 20% more. But the interest rate is 2%."], ["€600 × 1.02⁵", true, "Multiply by 1.02 every year, for 5 years."], ["€600 + 5 × €12", false, "€12 is 2% of €600. That much is added only in the first year. After that there is also interest on the interest."]] },
  { frage: "How much money does Emre have after 5 years? Round to the nearest cent.", einheit: "€", wert: rund(EE), tol: spiel(EE, 5), nach: z => { cent(z, rund(EE)); paarLaeuft("s4", EM({ E: EE, b: "€662.45", hin: "× 1.02⁵" })); }, ok: "€600 × 1.02⁵ ≈ €662.45. In the picture you see the 5 years one by one.", fehler: irrwege({ K: 600, p: 2, n: 5 }), sonst: "Type 600 times 1.02 to the power of 5 into your calculator.", hilfen: ["The growth factor is 1.02. It is 5 years.", "Calculate 600 × 1.02⁵.", "The calculator shows 662.448… Rounded: 662.45."] }]);
const KI = m => ({ K: null, E: 605, n: 2, a: "?", b: "€605", tb: "after 2 years", ...m });
reihe($("a-anfang"), [
  { text: "10% interest means multiplying by 1.1 every year. For 2 years you multiply by 1.1².", frage: "What is 1.1²?", einheit: "", wert: 1.21, auch: 500, tol: .001, vor: () => paarSteht("r1", KI({ hin: "× 1.1²" })), nach: () => paarSteht("r1", KI({ hin: "× 1.21" })), ok: "1.1 × 1.1 = 1.21. So from the start to the end, you multiply by 1.21.",
    fehler: [{ wert: 2.2, text: "2.2 is 1.1 × 2. But 1.1² means 1.1 × 1.1.", tol: .001 }, { wert: 1.2, text: "Almost. Calculate exactly: 11 × 11 = 121.", tol: .001 }, { wert: 1.1, text: "That is only one year.", tol: .001 }, { wert: 121, text: "11 × 11 = 121. Now only the decimal point is missing.", tol: .001 }], sonst: "Calculate 1.1 × 1.1.", hilfen: ["1.1² means 1.1 × 1.1.", "Calculate without the decimal point: 11 × 11 = 121.", "The two factors have 2 decimal places in all: 1.21."] },
  { text: "From the start to the end, the debt was multiplied by 1.21. At the end it is €605.", frage: "How much money did the snack stand borrow at the start?", einheit: "€", wert: 500, tol: .06, vor: () => paarSteht("r1", KI({ hin: "× 1.21", rueck: "?" })), nach: () => paarLaeuft("r1", KI({ K: 500, a: "€500", hin: "× 1.21", rueck: "÷ 1.21" }), "rueck"), ok: "The opposite of multiplying is dividing: €605 ÷ 1.21 = €500. Check: €500 × 1.1 = €550, and €550 × 1.1 = €605.",
    fehler: irrwege({ K: 500, p: 10, n: 2, rueck: true }), sonst: "You are going back. What is the opposite of multiplying by 1.21?", hilfen: ["From the start to the end, the debt was multiplied by 1.21.", "To go back, divide by 1.21.", "605 ÷ 1.21 = 500."] }]);
paarSteht("r2", { K: null, E: 2000, a: "?", b: "€2,000", ta: "today", tb: "after 5 years", hin: "every year × 1.02" });
$("heft-2").innerHTML = heftSchritte([
  ["Write down what you know. This time you know the end.", "A = €2,000<br>r = 0.02, t = 5"], ["100% and 2% make 102%. Write that as a decimal. That is the growth factor.", "102% = 102 ÷ 100 = 1.02<br>b = 1.02"], ["Write down the formula and plug in the numbers. We want P.", `${HK}<br>€2,000 = P × 1.02⁵`],
  ["Get P by itself. Divide both sides of the equation by 1.02⁵.", "P = €2,000 ÷ 1.02⁵"], ["Type it all in at once and round to the nearest cent at the end.", "P ≈ €1,811.46"], ["Check: calculate forward again.", "€1,811.46 × 1.02⁵ ≈ €2,000"], ["Write down an answer.", "Ada has to deposit €1,811.46 today."]]);
const KV = m => ({ K: 500, E: 720, n: 0, a: "500 members", b: "720 members", ta: "at the start", tb: "after 2 years", ...m });
function dreiZeilen(svg, mal, mitte, lauf, t = 1e9) {
  svg.dataset.art = "paar"; const add = leeren(svg, 330), S = 680 / 720, w = [500, 600, 720], Y = i => 12 + i * 126, tx = ["at the start: 500 members", "after 1 year" + (mitte ? `: ${mitte}` : ""), "after 2 years: 720 members"];
  w.forEach((v, i) => {
    const los = lauf && i ? t - 300 - (i - 1) * 1400 : 1e9, da = weich(los, 0, 400), u = weich(los, 400, 700);
    if (!i) add(kasten(20, Y(0), v * S, 54, .3));
    else { zeigt(add(kasten(20, Y(i), w[i - 1] * S, 54, .3)), da); if (u) add(kasten(20 + w[i - 1] * S, Y(i), (v - w[i - 1]) * S * u, 54, .8)); }
    zeigt(add(schrift([34, Y(i) + 28], tx[i], "t-klein", "start")), (los - 1000) / 200);
    if (i) { add(pfeilweg(`M40 ${Y(i) - 64}V${Y(i) - 8}`, "m-10 -11l10 11l10 -11")); add(schrift([60, Y(i) - 36], mal, farbe(mal, "t-gross"), "start")); }
  });
  svg.setAttribute("aria-label", `Three bars: ${tx.join(", ")}. From bar to bar: ${mal.replace("?", "unknown")}.`);
}
const dreiSteht = (m, k) => steht($("r3"), () => dreiZeilen($("r3"), m, k)), dreiLaeuft = (m, k) => { $("r3").dataset.art = "paar"; laeuft($("r3"), 3200, t => dreiZeilen($("r3"), m, k, true, t), 91); };
reihe($("a-satz"), [
  { frage: "After 2 years, the number of members is … times what it was at the start. What number is missing?", einheit: "times", wert: 1.44, auch: 20, tol: .001, vor: () => paarSteht("r3", KV({ hin: "both years together × ?" })), nach: () => paarSteht("r3", KV({ hin: "both years together × 1.44" })), ok: "720 ÷ 500 = 1.44. That is both years together.", fehler: [{ wert: 220, text: "220 members were added. The question is: how many times as many?", tol: .001 }, { wert: 500 / 720, text: "You worked out 500 ÷ 720. But we go from the start to the end: 720 ÷ 500.", tol: .006 }, { wert: 44, text: "44% more, that is right. How many times the start is that?", tol: .001 }, { wert: .44, text: "Multiplying by 0.44 gives only what was added. Divide 720 by 500.", tol: .001 }, { wert: 144, text: "144% is right. Now only the decimal is missing.", tol: .001 }], sonst: "500 times what number is 720? Divide.", hilfen: ["500 × ? = 720.", "Divide: 720 ÷ 500.", "720 ÷ 500 = 1.44."] },
  { text: "In 2 years, the number was multiplied by the same b twice: b × b = 1.44.", frage: "What is q?", einheit: "", wert: 1.2, auch: 20, tol: .001, vor: () => dreiSteht("× b (b = ?)"), nach: () => dreiSteht("× 1.2", "600"), ok: "Which number times itself is 1.44? That is the square root: √1.44 = 1.2. Check: 1.2 × 1.2 = 1.44.", fehler: [{ wert: .72, text: "You took half. We want the number that times itself is 1.44.", tol: .001 }, { wert: 1.22, text: "Check: 1.22 × 1.22 = 1.4884. That is too much. You are looking for the number that times itself is 1.44.", tol: .001 }], sonst: n => n > 0 && n < 10 ? `Check it: ${zahl(n, 3)} × ${zahl(n, 3)} = ${zahl(n * n, 4)}. It should be 1.44.` : "Which number times itself is 1.44?", hilfen: ["We want the number that times itself is 1.44. That is the square root of 1.44.", "Think of 12 × 12 = 144.", 'b = √1.44 = 1.2. More on this: <a href="../square-roots/">square roots</a>.'] },
  { text: "Every year the number was multiplied by 1.2.", frage: "By what percent did the club grow each year?", einheit: "%", wert: 20, tol: .004, vor: () => dreiSteht("+ ?%", "600"), nach: () => dreiLaeuft("+ 20%", "600"), ok: "1.2 is 120%, so 20% more. Check: 500 × 1.2 = 600, and 600 × 1.2 = 720. Over both years together it is 44% more, not 40%.", fehler: [{ wert: 22, text: "You took half of 44%. But in the second year, the percent is taken from more members than in the first. Look at the 1.2." }, { wert: 44, text: "44% is for both years together. The question is about one year." }, { wert: 120, text: "120% of the year before, that is right. By what percent did it grow?" }, { wert: 1.2, text: "1.2 is the growth factor. What percent more is that?" }, { wert: .2, text: "0.2 is added to the 1. What percent is that?" }], sonst: "What percent is 1.2? Before it was 100%.", hilfen: ["1.2 is 120%.", "Before it was 100%.", "120 − 100 = 20."] }]);
{ const v = versuche("r4", { K: 2000, p: 5, ziel: 2500, text: "€2,500", breit: 7 });
  aufgabe($("a-jahre"), { frage: "After how many whole years is the debt more than €2,500 for the first time?", einheit: "years", wert: v.n, tol: .001, dann: v.fertig, sonst: v.sonst, hilfen: v.hilfen, ok: "After 4 years: €2,000 × 1.05⁴ ≈ €2,431.01, that is still not more than €2,500. After 5 years: €2,000 × 1.05⁵ ≈ €2,552.56. So 5 years." }); }
{ let v; const D2 = { ziel: [2000, "double: €2,000"] };
  reihe($("a-doppelt"), [
    { text: "The professor owes €1,000. Every year 10% interest is added, and he pays nothing back.", frage: "After how many whole years does he owe more than twice the starting debt for the first time? Try it out.", einheit: "years", wert: 8, tol: .001, vor: () => { v = versuche("r5", { K: 1000, p: 10, ziel: 2000, text: "double: €2,000", breit: 9 }); }, nach: () => v.fertig(), sonst: n => v.sonst(n), hilfen: ["Double is €2,000. The growth factor is 1.1.", "After 7 years: €1,000 × 1.1⁷ ≈ €1,948.72. That is still not more than €2,000.", "After 8 years: €1,000 × 1.1⁸ ≈ €2,143.59. So 8 years."], ok: "After 7 years it is about €1,949, after 8 years about €2,144. So at 10% it doubles in a little over 7 years. Someone who adds only €100 every year needs 10 years." },
    { text: "Someone else owes only €500, also at 10% interest per year.", frage: "When is this debt more than double for the first time, so more than €1,000?", vor: () => saeulenSteht("r5", { w: [500].concat(Array(9).fill(null)), unten: [..."0123456789"], oben: ["€500"], ziel: [1000, "double: €1,000"], max: 500 * 1.1 ** 9 }), nach: () => saeulenLaeuft("r5", { w: Array.from({ length: 10 }, (_, i) => i < 9 ? 500 * 1.1 ** i : null), unten: [..."0123456789"], oben: Array(8).fill("").concat("€1,071.79"), ziel: [1000, "double: €1,000"], max: 500 * 1.1 ** 9, ab: 1, dauer: 450 }), antworten: [
      ["also after 8 years", true, "For doubling, only b matters: 1.1⁸ ≈ 2.14 is more than 2 for the first time. Whether it is €500 or €1,000 makes no difference."], ["already after 4 years", false, "Check: €500 × 1.1⁴ ≈ €732.05. That is not double yet."], ["only after 16 years", false, "Check: €500 × 1.1¹⁶ ≈ €2,297.49. That is already more than 4 times as much."]] },
    { text: "When you save, the interest rates are usually much lower. Lina deposits €1,000 at 2% interest per year.", frage: "After how many years does she have about twice as much? Test the three numbers with your calculator.", vor: () => saeulenSteht("r5", { w: [1000].concat(Array(36).fill(null)), unten: Array.from({ length: 37 }, (_, i) => i % 10 ? "" : String(i)), ...D2, max: 2100, sag: "On the left a bar with €1,000. Above it a dashed line at double, €2,000. Below are the years from 0 to over 30." }), nach: () => saeulenLaeuft("r5", { w: Array.from({ length: 37 }, (_, i) => i < 36 ? 1000 * 1.02 ** i : null), unten: Array.from({ length: 37 }, (_, i) => i % 10 ? "" : String(i)), ...D2, max: 2100, ab: 1, dauer: 100, sag: "Many narrow bars, one for each year. Only after 35 years do they reach the line at €2,000." }, 4200), antworten: [
      ["after 5 years", false, "1.02⁵ ≈ 1.10. It is only 1.1 times as much."], ["after 20 years", false, "1.02²⁰ ≈ 1.49. It is only about one and a half times as much."], ["after 35 years", true, "1.02³⁵ ≈ 2.00. At 2% it takes about 35 years, at 10% only a little over 7. High interest doubles things much faster."]] }], "Question"); }
const KO = m => ({ K: 800, E: null, n: 3, a: "€800", b: "?", tb: "after 3 years", hin: "every year + 12% of the new amount", ...m }), KOE = 800 * 1.12 ** 3;
reihe($("a-konto"), [
  { text: "An account is overdrawn by €800. The interest rate is 12% per year. At the end of each year the interest is added to the debt. For 3 years there are no deposits and no withdrawals.", frage: "How many euros is the debt after 3 years? Round to the nearest cent.", einheit: "€", wert: rund(KOE), tol: spiel(KOE, 3), vor: () => paarSteht("k1", KO()), nach: z => { cent(z, rund(KOE)); paarLaeuft("k1", KO({ E: KOE, b: "€1,123.94", hin: "× 1.12³" })); }, ok: "b = 1.12, so €800 × 1.12³ ≈ €1,123.94.", fehler: irrwege({ K: 800, p: 12, n: 3 }), sonst: "What growth factor goes with 12%? How many years are there?", hilfen: ["100% + 12% = 112%, so b = 1.12.", "It is 3 years: €800 × 1.12³.", "The calculator shows 1,123.942… Rounded: 1,123.94."] },
  { text: "€800 has turned into €1,123.94.", frage: "How many euros of interest is that over all 3 years?", einheit: "€", wert: 323.94, tol: .06, vor: () => paarSteht("k1", KO({ E: KOE, b: "€1,123.94", hin: "Interest: ?" })), nach: () => paarSteht("k1", KO({ E: KOE, b: "€1,123.94", hin: "Interest: €323.94" })), ok: "€1,123.94 − €800 = €323.94. If you pay something back earlier, you pay less interest: then the 12% is taken from a smaller amount. In real life, banks often add the interest on an overdrawn account every 3 months. Then it is a bit more.", fehler: [{ wert: 288, text: "That is 3 times €96. The interest on the interest is missing. Take the debt at the end and subtract what it was at the start." }, { wert: 96, text: "That is only the interest in the first year." }], sonst: "What was there at the start, what is there at the end? Subtract.", hilfen: ["At the end it is €1,123.94.", "€800 of that was there from the start.", "1,123.94 − 800 = 323.94."] }]);
function teich(svg, von, bis, unten, t = 1e9) {
  const add = leeren(svg, 356), a = 42, X0 = 24, Y0 = 26, n = von + (bis - von) * weich(t, 300, 3000);
  let da = bis; if (t < 3300 && bis > von) { const k = Math.log2(bis / von), s = Math.floor(Math.min(Math.max((t - 300) / 900, 0), k)); da = von * 2 ** s; }
  add(el("rect", { x: X0 - 10, y: Y0 - 10, width: 16 * a + 20, height: 6 * a + 20, rx: 24, fill: "#4a9ad0", stroke: "#8a6a3e", "stroke-width": 6 }));
  for (let i = 0; i < da; i++) { const x = X0 + (Math.floor(i / 6) + .5) * a, y = Y0 + (i % 6 + .5) * a; add(el("path", { d: `M${x} ${y}L${x + 17} ${y - 8}A18 18 0 1 0 ${x + 18} ${y + 3}Z`, fill: "#3f9a45", stroke: "#1f5c28", "stroke-width": 2 })); if (i % 7 === 3) add(el("circle", { cx: x - 4, cy: y - 3, r: 5, fill: "#ffd9ec", stroke: "#b9547f", "stroke-width": 1.5 })); }
  if (da !== bis) unten = `after ${Math.log2(da / von)} weeks: ${da} m²`.replace("after 0 weeks", "heute").replace("1 weeks", "1 week");
  add(schrift([X0, 326], unten, farbe(unten, ""), "start")); svg.setAttribute("aria-label", `A pond. ${da} of 96 square meters is covered with leaves. ${unten.replace("?", "unknown")}`);
}
const tb = (von, bis, unten) => steht($("k2"), t => teich($("k2"), von, bis, unten, t)), tl = (von, bis, unten) => { $("k2").dataset.art = "teich"; laeuft($("k2"), 3600, t => teich($("k2"), von, bis, unten, t), 88); };
reihe($("a-teich"), [
  { frage: "How many square meters are covered after 3 weeks?", einheit: "m²", wert: 24, tol: .004, vor: () => tb(3, 3, "today: 3 m², in 3 weeks: ?"), nach: () => tl(3, 24, "after 3 weeks: 24 m²"), ok: "Doubling means multiplying by 2. For 3 weeks: 3 m² × 2³ = 3 m² × 8 = 24 m². It is the same formula as for interest, just with weeks instead of years and b = 2.", fehler: [{ wert: 18, text: "18 is 3 × 2 × 3. But it doubles again every week: 3 × 2 × 2 × 2." }, { wert: 12, text: "That is only 2 weeks." }, { wert: 6, text: "That is only one week." }, { wert: 48, text: "That is already 4 weeks." }, { wert: 9, text: "It doubles every week: 3, 6, …" }, { wert: 8, text: "2³ = 8, that is right. But at the start 3 m² was already covered." }, { wert: 27, text: "You multiplied by 3. Doubling means multiplying by 2." }], sonst: "Double three times, once for each week.", hilfen: ["After one week: 3 × 2 = 6 m².", "After 2 weeks: 6 × 2 = 12 m².", "After 3 weeks: 12 × 2 = 24 m²."] },
  { text: "After 5 weeks the whole pond is covered, all 96 m².", frage: "After how many weeks was exactly half of the pond covered?", einheit: "weeks", wert: 4, tol: .001, vor: () => tb(3, 96, "after 5 weeks: 96 m²"), nach: () => tl(3, 48, "after 4 weeks: 48 m²"), ok: "One week before the end, so after 4 weeks: 48 m². Then it doubles one more time, and the pond is full. After that the growth stops, because there is no room left. The formula only fits as long as the same percent is added every week.", fehler: [{ wert: 2.5, text: "Half the time is not half the area. In the last week it doubles once more." }, { wert: 3, text: "After 3 weeks it is 24 m². Half of 96 m² is more." }, { wert: 48, text: "48 m² is half. The question is after how many weeks." }, { wert: 1, text: "One week before the end, that is right. How many weeks after the start is that?" }], sonst: "Go one week back from the end. What is the opposite of doubling?", hilfen: ["Half of 96 m² is 48 m².", "It doubles every week. So one week before the end it was half as much.", "5 − 1 = 4."] }], "Question");
const LEIHT = ["A café", "A repair shop", "A club", "A store", "A garden center"], SPART = ["Lina", "Jonas", "Mia", "Emre", "Ada", "Ben"];
const PLAN = ["vor", "rueck"], UEBEN = sortenZiel({ satz: "Find the interest rate", vor: "Find the final amount", jahre: "Find the number of years", rueck: "Find the principal" }); let nr = 0, fig = null;
function ueben() {
  const alt = fig, art = PLAN[nr] || UEBEN.naechste() || wuerfel(["vor", "vor", "rueck", "satz", "jahre"]), gefuehrt = nr < 2, schuld = art === "jahre" || Math.random() < .5; nr++;
  let K, p, n, E, ziel, q;
  do {
    K = wuerfel([300, 400, 700, 800, 900, 1200, 1500, 1600, 2400, 3000]); p = schuld ? wuerfel([5, 6, 8, 9, 11, 12, 13]) : wuerfel([1, 1.5, 2, 2.5, 3, 4]); n = art === "satz" ? 2 : gefuehrt ? wuerfel([2, 3]) : wuerfel([3, 4, 5, 6, 8]);
    q = rund(1 + p / 100, 4); E = K * q ** n; ziel = K * wuerfel([1.25, 1.5, 2]); if (art === "jahre") n = Math.ceil(Math.log(ziel / K) / Math.log(q) - 1e-9);
  } while ((alt && (alt.K === K || alt.p === p)) || (art === "jahre" && (n < 3 || n > 9 || ziel / (K * q ** (n - 1)) < 1.005)) || (art === "satz" && Math.abs(rund(E, 6) - rund(E)) > 1e-6));
  const wer = wuerfel(schuld ? LEIHT : SPART), Ec = rund(E), rueck = art === "rueck", P = zahl(p), qT = zahl(q, 4), qn = qT + hoch(n), Nj = jahre(n).replace("years", "years");
  const l = art === "vor" ? Ec : rueck ? K : art === "satz" ? p : n; fig = { art, K, p, n, l, q, erst: gefuehrt };
  const er = ["Jonas", "Emre", "Ben"].includes(wer) ? "He" : /^An? /.test(wer) ? "It" : "She";
  const ZS = "At the end of each year the interest is added to the debt.", ZG = "The interest stays in the account and earns interest too.", regel = schuld ? `The interest rate is ${P}% per year. ${ZS} ${art === "vor" ? `For ${n} years ${er.toLowerCase()} pays nothing back.` : `${er} pays nothing back.`}` : `The interest rate is ${P}% per year. ${ZG} ${er} leaves the money in for ${n} years.`;
  const text = art === "vor" ? (schuld ? `${wer} borrows ${geld(K)}. ${regel}` : `${wer} deposits ${geld(K)}. ${regel}`)
    : rueck ? (schuld ? `${wer} borrowed money and has paid nothing back. The interest rate is ${P}% per year. ${ZS} After ${n} years the debt is ${geld(Ec)}.` : `${wer} deposited money and left it there. The interest rate is ${P}% per year. ${ZG} After ${n} years it is ${geld(Ec)}.`)
    : art === "satz" ? (schuld ? `${wer} borrows ${geld(K)} and pays nothing back. ${ZS} After 2 years the debt is ${geld(Ec)}. The interest rate was the same in both years.` : `${wer} deposits ${geld(K)} and leaves the money there. ${ZG} After 2 years it is ${geld(Ec)}. The interest rate was the same in both years.`) : `${wer} borrows ${geld(K)}. ${regel}`;
  const frage = art === "vor" ? (schuld ? `How many euros is the debt after ${Nj}? Round to the nearest cent.` : `How many euros is it after ${Nj}? Round to the nearest cent.`) : rueck ? "How many euros was it at the start?" : art === "satz" ? "What was the interest rate per year, in percent?" : `After how many whole years is the debt more than ${geld(ziel)} for the first time?`;
  $("ueb-gegeben").textContent = text; $("ueb-neu").classList.remove("haupt");
  let v = null; if (art === "jahre") v = versuche("u1", { K, p, ziel, text: geld(ziel), breit: n + 1 });
  const tb = `after ${Nj}`, bild = s => { if (v) return s === "alles" && v.fertig(); const o = { K: rueck && s !== "alles" ? null : K, E: art === "vor" && s !== "alles" ? null : E, n: art === "satz" && s !== "alles" ? 0 : n, a: rueck && s !== "alles" ? "?" : geld(K), b: art === "vor" && s !== "alles" ? "?" : geld(Ec), tb, hin: s === "alles" || s === "zwei" ? `× ${qn}` : art === "satz" ? "every year + ?%" : `every year + ${P}% of the new amount`, rueck: rueck && s === "alles" ? `: ${qn}` : "" }; if (art === "satz" && s === "alles") o.hin = `every year + ${P}%`;
    if (s === "eins") o.hin = "every year × b"; s === "alles" ? paarLaeuft("u1", o, rueck ? "rueck" : "vor") : paarSteht("u1", o); };
  const G2 = rund(q * q, 6), ung = Math.abs(E - Ec) < 1e-7 ? "=" : "≈";
  const loesung = art === "vor" ? `${geld(K)} × ${qn} ${ung} ${geld(Ec)}.` : rueck ? `${geld(Ec)} ÷ ${qn} ${Math.abs(Ec / q ** n - K) < 1e-7 ? "=" : "≈"} ${geld(K)}.` : art === "satz" ? `b = √${zahl(G2, 6)} = ${qT}. That is ${zahl(100 + p)}%, so ${P}% interest per year.` : `After ${jahre(n - 1).replace("Jahre", "Jahren")} it is ${geld(rund(K * q ** (n - 1)))}, which is still not more than ${geld(ziel)}. After ${n} years it is ${geld(rund(K * q ** n))}.`;
  const hilfen = art === "satz" ? [`How many times the starting amount is it after 2 years? ${geld(Ec)} ÷ ${geld(K)} = ${zahl(G2, 6)}.`, `That is b × b. Take the square root: √${zahl(G2, 6)} = ${qT}.`, `${qT} is ${zahl(100 + p)}%. That is ${P}% more than 100%.`] : v ? v.hilfen : [...(gefuehrt ? [] : [`100% + ${P}% = ${zahl(100 + p)}%, so b = ${qT}.`]), rueck ? `From the start to the end, the amount was multiplied by ${qn}. To go back, divide by ${qn}.` : `It is ${n} years. Calculate ${geld(K)} × ${qn}.`, loesung];
  const tol = art === "vor" ? spiel(E, n) : rueck ? spiel(K, n) : art === "satz" ? .004 : .001;
  const fehler = art === "satz" ? sieb([[(G2 - 1) * 50, `You took half of ${zahl((G2 - 1) * 100, 4)}%. But in the second year there was also interest on the interest. Take the square root.`], [(G2 - 1) * 100, "That is the percent for both years together. The question is about one year."], [100 + p, `${zahl(100 + p)}% of the year before, that is right. How much was added?`], [E - K, "That is how many euros were added. We want percent."], [(E - K) / 2, "We want percent, not euros."], [G2, "That is how many times the starting amount it is after 2 years. Take the square root, then you have b."], [q, `b = ${qT} is right. What percent interest is that?`]], p, -.009).filter(f => Math.abs(f.wert - p) > .0045).map(f => ({ ...f, tol: .004 })) : v ? [] : irrwege({ K, p, n, rueck });
  const lang = () => aufgabe($("a-ueben"), { frage: (gefuehrt ? "Step 2 of 2: " : "") + frage, einheit: art === "satz" ? "%" : v ? "years" : "€", offen: true, wert: l, tol, hilfen, fehler, ok: (gefuehrt || art === "satz" || v ? "" : `${zahl(100 + p)}% means multiplying by ${qT}. `) + loesung,
    sonst: v ? v.sonst : z => art === "satz" ? "How many times the starting amount is it after 2 years? Then take the square root." : rueck ? (z >= Ec ? "It has grown every year. At the start it was less." : `Check: calculate ${n} years forward from ${geld(rund(z))}. Do you get ${geld(Ec)}?`) : z < K ? "It grows every year. At the end it must be more than at the start." : `Calculate ${geld(K)} times b, once for each of the ${n} years.`,
    dann: (versuch, stufe) => {
      if (art === "vor" || rueck) cent($("a-ueben"), l); bild("alles");
      UEBEN.erledigt(art, { gefuehrt, stufe });
    } });
  if (!gefuehrt) { bild("ziel"); return lang(); }
  bild("eins");
  aufgabe($("a-ueben"), { offen: true, auch: l, tolAuch: .006, frage: "Step 1 of 2: " + faktorFrage, einheit: "", wert: q, tol: .0004, ok: "", hilfen: faktorHilfe(p), fehler: faktorFehler(p), sonst: n => nahe(n, l, tol) ? "That is already the final result. Write b here first." : "What percent is there after one year? Write that as a decimal.",
    dann: () => { const w = liesEn($("a-ueben").querySelector("input").value), schon = !nahe(w, q, .0004); fig.erst = false; bild("zwei"); $("ueb-gegeben").innerHTML = `${text} <strong class="gut">The growth factor is b = ${qT}.</strong>`; lang(); if (schon) return vorab($("a-ueben"), w); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.erst ? fig.q : fig.l;
paarSteht("e1", { K: 1000, E: 11000, a: "€1,000", b: "€11,000?", tb: "after 10 years" });
erwisch([["Every year 10% is added to 100%. So b = 1.1.", "This line is correct: 110 ÷ 100 = 1.1."], ["It is 10 years. I calculate €1,000 × 1.1¹⁰.", "This line is correct. For 10 years, you multiply by 1.1 every year."], ["1.1¹⁰ = 1.1 × 10 = 11", null], ["€1,000 × 11 = €11,000", "The answer is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "1.1¹⁰ means ten factors of 1.1, all multiplied: 1.1 × 1.1 × … × 1.1", 4: "" }, tipp: "What does the small number at the top mean? Think of 2³ = 2 × 2 × 2.", ok: "1.1¹⁰ does not mean 1.1 × 10. The 1.1 appears 10 times: 1.1 × 1.1 × … × 1.1." });
const TU = { w: alleW, unten: [..."0123456789", "10"], max: KN10 };
aufgabe($("a-stapel"), { frage: "How big is the debt after 10 years? Round to the nearest cent.", einheit: "€", wert: rund(KN10), tol: spiel(KN10, 10), ok: "€1,000 × 1.1¹⁰ ≈ €2,593.74. That is almost €600 more than the professor thought at the start. That is why he got stuck in the lamp.", fehler: [{ wert: 11000, text: "That is his result. But 1.1¹⁰ does not mean 1.1 × 10.", tol: .3 }, ...irrwege({ K: 1000, p: 10, n: 10 }).filter(f => Math.abs(f.wert - 11000) > 1)], sonst: "Multiply by 1.1 every year, 10 times. Use the power key.", hilfen: ["100% + 10% = 110%, so b = 1.1.", "It is 10 years: €1,000 × 1.1¹⁰.", "The calculator shows 2,593.742… Rounded: 2,593.74."],
  dann: () => { cent($("a-stapel"), rund(KN10)); if (tipp) $("a-stapel").querySelector(".antwort p").insertAdjacentHTML("beforeend", tipp.includes("600") ? " That was your guess at the start." : ` Your guess was ${tipp}.`); saeulenLaeuft("e2", { ...TU, oben: ["€1,000", ...Array(9).fill(""), "€2,593.74"], ab: 1, dauer: 420 }, 4700); } });
saeulenSteht("e2", { ...TU, w: [1000].concat(Array(10).fill(null)), oben: ["€1,000", ...Array(9).fill(""), "?"] });
{ const s = $("szene-ende").appendChild(el("svg")), z = stube(s, { sag: "The pile of debt is gone. Professor Thumb stands on the floor. The lamp hangs high above him. He holds a new light bulb in his hand and cannot reach it." });
  z.stapel.remove(); profHaltung(z.p, ["steht", { arm: [107, 107], hand: "faust" }]); z.p.style.transform = ort(ST.x, 372); z.q(".jahr").textContent = "12";
  const b = el("g", {}); b.innerHTML = '<circle cx="401" cy="270" r="12" fill="#fff3b0" stroke="#8a6a3e" stroke-width="3"/><path d="M396 283h10v8h-10z" fill="#8b8fa0" stroke="#24221f" stroke-width="2"/>'; s.append(b);
  $("blase-ende").textContent = "“The debt is gone. Now I can’t reach the lamp anymore.”"; $("blase-ende").hidden = false; }
const fest = wo => { wo.querySelectorAll?.('input[aria-label="Your answer in "],input[aria-label="Your answer in times"]').forEach(e => e.setAttribute("aria-label", "Your answer")); const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/(\d|%|b|m²|[⁰-⁹²³]) ([+−×÷=≈]) (?=[\db€?√])/g, "$1\u00a0$2\u00a0").replace(/([\d?…]) (?=%|m²|year|week)/g, "$1\u00a0").replace(/\b([btrPA]) = (?=[\d(√€])/g, "$1\u00a0=\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
nachHilfe("a-jahre", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen", satz: "“€11,000. Then I wouldn’t be stuck in the lamp. I’d be stuck in the roof.”" });
starten();
