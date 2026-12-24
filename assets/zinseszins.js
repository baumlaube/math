"use strict";
/* Lektion Zinseszins. Zwei Bilder ziehen sich durch: Säulen (ein Balken je Jahr) und Paar (Anfang und Ende untereinander), beide maßstäblich ab 0.
   Farben wie in prozent-mehr.js: Euro orange, Prozent und Zinsfaktor blau, das Gesuchte lila. Jede Bewegung zeichnet das ganze Bild zur Zeit t, siehe bewegung.js. */
const EUR = "var(--klein)", BLAU = "var(--gross)", LILA = "var(--z)", TXT = "var(--text)";
const tsd = s => s.replace(/^(\d{2,3})(\d{3})(?=,|$)/, "$1\u00a0$2");
const geld = n => tsd(Number.isInteger(rund(n, 6)) ? zahl(n) : n.toFixed(2).replace(".", ",")) + " €";
const farbe = (t, kl) => String(t).includes("?") ? "t-z" : kl;
const hoch = n => String(n).replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
const jahre = n => n === 1 ? "1 Jahr" : `${zahl(n)} Jahre`, nachJ = n => n === 1 ? "nach 1 Jahr" : `nach ${zahl(n)} Jahren`;
const leeren = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const zeigt = (e, u) => (e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)), e);
/* „K_0“, „K_n“, „q^n“ in der Zeichnung tief und hoch stellen */
function stellung(e) {
  const t = e.textContent; if (!/[_^]/.test(t)) return e; e.replaceChildren();
  t.split(/([_^][\w■])/).forEach(s => { const d = s[0] === "_" ? 9 : s[0] === "^" ? -13 : 0; if (!d) return s && e.append(el("tspan", {}, s)); e.append(el("tspan", { dy: d, "font-size": "68%" }, s[1])); e.append(el("tspan", { dy: -d }, "\u200b")); });
  return e;
}
const wort = (p, t, kl, anker) => stellung(schrift(p, t, kl, anker));
/* Bild ohne Bewegung nimmt Wiederholknopf und Festhalten wieder weg. Mit Bewegung läuft es einmal ab. */
function steht(svg, zeichne) { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt", "mitte"); r.querySelector(".ecke")?.remove(); zeichne(1e9); }
function laeuft(svg, ms, zeichne, links = null) { svg.closest(".rahmen").classList.toggle("mitte", svg.dataset.art === "paar"); bewegung(svg, ms, zeichne, links); }
const kasten = (x, y, b, h, op, f = EUR, mehr = {}) => el("rect", { x, y, width: Math.max(b, 0), height: Math.max(h, 0), fill: f, "fill-opacity": op, stroke: f, "stroke-width": 3, ...mehr });
const pfeilweg = (d, spitze, mehr = {}) => el("path", { d: d + spitze, fill: "none", stroke: TXT, "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round", ...mehr });

/* ---------- Säulen: ein Balken je Jahr ----------
   w: Werte, null = noch unbekannt (kein Balken, sonst verrät die Höhe die Antwort). oben, unten: Beschriftung. seite: Text rechts neben dem Zuwachs.
   mal: Zahlen an den kurzen Pfeilen. lang: Zahl am langen Pfeil. ziel: [Wert, Text] Linie. gleich: Zuwachs bei gleich viel Euro, der Rest wird dunkel.
   ab: Ab diesem Balken bewegt es sich, je Balken dauer ms. */
function saeulen(svg, { w, oben = [], unten = [], seite = [], mal = [], lang = "", langNeu = false, ziel = null, gleich = 0, ab = 1e9, dauer = 1300, max = Math.max(...w.filter(v => v !== null), ziel ? ziel[0] * 1.04 : 0), sag = "", ecke = 100, frei = 0, achse = "Jahr", titel = "", innen = "" }, t = 1e9) {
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
      else { // Unten so viel wie im Vorjahr, dann rutscht der Zuwachs vom vorigen Balken herüber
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
  svg.setAttribute("aria-label", sag || (titel ? titel + ". " : "") + "Balken nebeneinander, einer für jedes Jahr. " + (innen ? `Am Anfang ${innen}. ` : "") + w.map((v, i) => unten[i] || oben[i] ? `${unten[i] || ""}: ${(oben[i] || "ohne Zahl").replace("?", "gesucht")}${seite[i] ? `, davon neu ${seite[i].replace("?", "gesucht")}` : ""}.` : "").join(" ") + (ziel ? ` Gestrichelte Linie bei ${ziel[1]}.` : ""));
}

/* ---------- Paar: oben der Anfang, unten das Ende ----------
   K, E: Werte, null = unbekannt. a, b: Text im Balken. ta, tb: Text über und unter den Balken. hin, rueck: an den Pfeilen.
   art "vor": Der untere Balken wächst Jahr für Jahr. art "rueck": Unten fällt Jahr für Jahr das Dazugekommene weg, der Rest wandert nach oben. */
const paarZeit = (n, art) => 700 + n * Math.min(700, 3600 / n) + (art === "rueck" ? 1300 : 300);
function paar(svg, { K, E, n = 0, a = "", b = "", ta = "am Anfang", tb = "", hin = "", rueck = "", art = "", zaehl = i => nachJ(i) }, t = 1e9) {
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
      const jetzt = Math.min(Math.max(Math.ceil((t - 500) / je), 0), n); if (t < 500 + n * je + (art === "rueck" ? 1100 : 0)) unten = art === "vor" ? (jetzt ? zaehl(jetzt) : "") : art === "rueck" ? (jetzt ? "zurück: " + zaehl(n - jetzt).replace("nach 0 Jahren", "am Anfang") : tb) : tb;
      if (art === "rueck") { const ab = 700 + n * je, u = weich(t, ab, 900); if (t < 500) inhalt(E, Y2, b);
        if (t > ab) { add(kasten(X0, Y2 + (Y1 - Y2) * u, K * S, h, .55)); }
        inhalt(K, Y1, a, (t - ab - 900) / 200); for (let i = 1; i <= n && t > ab + 900; i++) zeigt(add(kasten(X0 + W(i - 1) * S, Y2, (W(i) - W(i - 1)) * S, h, i % 2 ? .85 : .6, EUR, { "stroke-width": 1.5 })), weich(t, ab + 900, 300)); if (t > ab + 900) inhalt(E, Y2, b, (t - ab - 900) / 200); }
    }
  }
  if (art !== "rueck") inhalt(E, Y2, b, art === "vor" ? (t - 500 - n * je) / 250 : 1);
  const o = Y1 + h + 10, u = Y2 - 10, m = (o + u) / 2; // Pfeile zwischen den Balken
  if (hin) { add(pfeilweg(`M${X0 + 20} ${o}V${u}`, "m-10 -11l10 11l10 -11")); add(wort([X0 + 40, m], hin, farbe(hin, "t-gross"), "start")); }
  if (rueck) { const x = Math.max(330, X0 + 40 + hin.length * 18 + 34); add(pfeilweg(`M${x} ${u}V${o}`, "m-10 11l10 -11l10 11")); add(wort([x + 20, m], rueck, farbe(rueck, "t-gross"), "start")); }
  add(schrift([X0, Y2 + h + 26], unten, "", "start"));
  svg.setAttribute("aria-label", `Zwei Balken. Oben ${ta}: ${(a || "ohne Zahl").replace("?", "gesucht")}. Unten ${tb}: ${(b || "ohne Zahl").replace("?", "gesucht")}.${hin ? ` Von oben nach unten: ${hin}.` : ""}${rueck ? ` Zurück: ${rueck}.` : ""}`);
}
const paarSteht = (id, o) => steht($(id), t => paar($(id), o, t));
const paarLaeuft = (id, o, art = "vor") => { $(id).dataset.art = "paar"; laeuft($(id), paarZeit(o.n, art), t => paar($(id), { ...o, art }, t), 91); };
const saeulenSteht = (id, o) => steht($(id), t => saeulen($(id), o, t));
const saeulenLaeuft = (id, o, ms) => { $(id).dataset.art = "saeulen"; laeuft($(id), ms ?? 500 + (o.w.length - o.ab) * (o.dauer ?? 1300), t => saeulen($(id), o, t)); };

/* ---------- Nur die Zinsen, Jahr unter Jahr ----------
   zeilen: [Name, Summe, [[Euro, Text], …]] oder [Name, "?"]. ab: Diese Zeile kommt neu dazu. */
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
  svg.setAttribute("aria-label", "Nur die Zinsen, für jedes Jahr ein Balken. " + zeilen.map(([n, s, te]) => `${n}: ${(s || te?.map(x => x[1]).join(" ") || "").replace("?", "gesucht")}.`).join(" "));
}

/* ---------- Bausteine nur für diese Lektion ---------- */
const vorab = (ziel, n) => { ziel.querySelector("input").value = zahl(n, 6); ziel.querySelector("form").requestSubmit(); };
/* Mehrere kleine Fragen nacheinander auf einer Seite, wie in prozent-mehr.js. Wer in Schritt 1 schon das Endergebnis (auch) tippt, liegt nicht falsch. */
function reihe(ziel, schritte, wie = "Schritt") {
  let i = 0;
  const los = () => {
    const s = schritte[i], letzte = i === schritte.length - 1; s.vor?.();
    const frage = (s.text ? `<span class="story">${s.text}</span>` : "") + (schritte.length > 1 ? `${wie} ${i + 1} von ${schritte.length}: ` : "") + s.frage;
    const geschafft = () => {
      const v = "wert" in s ? lies(ziel.querySelector("input").value) : NaN;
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
        aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${r}</p>`;
        if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; geschafft(); if (letzte) geloest(ziel, aus); } inSicht(aus);
      };
      box.querySelector(".auswahl").append(b);
    });
  };
  los();
}
/* Gerundete Zwischenwerte gelten: 1 Cent je Jahr oder ein Zehntausendstel vom Ergebnis. Wer abweicht, erfährt den genauen Wert. */
const spiel = (E, n) => Math.max((n + 1) * .01, E * 1.1e-4);
const cent = (ziel, soll) => { const v = lies(ziel.querySelector("input").value), p = ziel.querySelector(".antwort p"); if (Math.abs(v - soll) > .0055 && !ziel.querySelector(".genauer")) p.insertAdjacentHTML("beforeend", ` Bei dir sind es ${geld(v)}. Du hast unterwegs gerundet, das gilt auch.`); };
const sieb = (alle, soll, tol) => alle.filter(([w], i) => w > 0 && Math.abs(w - soll) > tol + .01 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) <= tol + .01)).map(([wert, text]) => ({ wert, text, tol }));
/* Typische Irrwege. rueck: Das Kapital am Anfang ist gesucht. */
function irrwege({ K, p, n, rueck = false }) {
  const q = 1 + p / 100, E = K * q ** n, tol = spiel(rueck ? K : E, n), qn = `${zahl(q, 4)}${hoch(n)}`;
  return sieb(rueck ? [
    [E * (1 - p / 100) ** n, `Du hast jedes Jahr ${zahl(p)} % abgezogen. Die ${zahl(p)} % kamen aber zum kleineren Betrag davor dazu. Zurück geht es mit geteilt durch ${zahl(q, 4)}.`],
    [E / (1 + n * p / 100), `Du hast ${zahl(n * p)} % auf einmal gerechnet. Es kamen aber auch Zinsen auf die Zinsen dazu. Teile durch ${qn}.`], [E * (1 - n * p / 100), `Du hast ${zahl(n * p)} % vom Endbetrag abgezogen. Die Prozent galten aber für die Beträge davor.`],
    [E * q ** n, `Du hast vorwärts gerechnet. ${geld(rund(E))} ist schon das Ende. Gesucht ist der Anfang.`], [E / q, `Das ist nur ein Jahr zurück. Es sind ${n} Jahre.`], [E / (q * n), `${qn} heißt nicht ${zahl(q, 4)} · ${n}. Du nimmst ${zahl(q, 4)} so oft mal sich selbst, bis es ${n}-mal dasteht.`], [E - K, "So viel ist dazugekommen. Gesucht ist der Anfang."], [E, `${geld(rund(E))} ist der Betrag am Ende. Gesucht ist der Anfang.`]
  ] : [
    [K * (1 + n * p / 100), `Du hast jedes Jahr gleich viel dazugezählt. Ab dem zweiten Jahr gibt es aber auch Zinsen auf die Zinsen.`], [E - K, "So viel ist dazugekommen. Gesucht ist der ganze Betrag."], [K * n * p / 100, "Das sind nur Zinsen, und ohne die Zinsen auf die Zinsen. Gesucht ist der ganze Betrag am Ende."],
    [K * q * n, `${qn} heißt nicht ${zahl(q, 4)} · ${n}. Du nimmst ${zahl(q, 4)} so oft mal sich selbst, bis es ${n}-mal dasteht.`], [K * q, `Das ist erst das Ergebnis nach einem Jahr. Es sind ${n} Jahre.`], [K * q ** (n - 1), `Das sind erst ${jahre(n - 1)}. Es fehlt noch eins.`], [K * q ** (n + 1), `Das ist ein Jahr zu viel. Es sind ${n} Jahre.`],
    [K * (1 + p / 10) ** n, `Schau auf das Komma: ${zahl(100 + p)} : 100 = ${zahl(q, 4)}.`], [K / q ** n, "Du hast geteilt. Es wird aber jedes Jahr mehr."], [K, `${geld(K)} war es am Anfang.`]], rueck ? K : E, tol);
}
const faktorFrage = "Wie groß ist der Zinsfaktor q? Schreib q als Kommazahl.", faktorHilfe = p => ["Der Betrag am Anfang vom Jahr ist 100 %.", `${zahl(p)} % kommen dazu: 100 + ${zahl(p)} = ${zahl(100 + p)} %.`, `${zahl(100 + p)} % = ${zahl(100 + p)} : 100 = ${zahl(1 + p / 100, 4)}.`];
const faktorFehler = p => sieb([[1 + p / 10, `${zahl(1 + p / 10)} wären ${zahl(100 + p * 10)} %. Schau auf das Komma: ${zahl(100 + p)} : 100 = ?`], [p / 100, `Mal ${zahl(p / 100, 4)} gibt nur die Zinsen. Der Betrag, der schon da ist, gehört auch dazu.`], [100 + p, `${zahl(100 + p)} % ist richtig. Jetzt fehlt nur noch die Kommazahl: ${zahl(100 + p)} : 100 = ?`], [p, `${zahl(p)} ist der Zinssatz in Prozent. Zähl ihn zu 100 % dazu und schreib das als Kommazahl.`], [1 - p / 100, "Eine Zahl kleiner als 1 macht den Betrag kleiner. Er wächst aber."], [1 + p / 1000, `Schau auf das Komma: ${zahl(100 + p)} : 100 = ?`]], 1 + p / 100, -.009).map(f => ({ ...f, tol: .0004 }));
/* Zahl der Jahre durch Probieren: Jeder Versuch bekommt seinen Balken. */
function versuche(id, { K, p, ziel, text, breit, was = "Schulden", ohne = false }) {
  const q = 1 + p / 100, da = new Set([0]), n = Math.ceil(Math.log(ziel / K) / Math.log(q) - 1e-9), max = K * q ** Math.max(n, breit) * 1.0, u = Array.from({ length: breit + 1 }, (_, i) => String(i)), W = i => K * q ** i;
  const bild = letzter => saeulenSteht(id, { w: u.map((_, i) => da.has(i) ? W(i) : null), innen: geld(K), oben: u.map((_, i) => i && i === letzter ? geld(rund(W(i))) : ""), unten: u, ziel: [ziel, text], max });
  bild(ohne ? -1 : 0);
  return { n, sonst: k => {
    if (!Number.isInteger(k) || k < 0) return "Gefragt sind ganze Jahre, zum Beispiel 3.";
    if (k > 200) return "So lange dauert es nicht. Fang mit einer kleinen Zahl an, zum Beispiel 3.";
    if (k <= breit) da.add(k); bild(k);
    return `Nach ${jahre(k).replace("Jahre", "Jahren")} sind es ${geld(rund(W(k)))}. ` + (k < n ? "Das ist noch nicht mehr als " + geld(ziel) + ". Probier eine größere Zahl." : `Das ist mehr als ${geld(ziel)}. War es ein Jahr früher auch schon so? Probier eine kleinere Zahl.`);
  }, fertig: () => saeulenLaeuft(id, { w: u.map((_, i) => i <= n ? W(i) : null), innen: geld(K), oben: u.map((_, i) => i === n ? geld(rund(W(i))) : ""), unten: u, ziel: [ziel, text], max, ab: 1, dauer: 550 }, 600 + n * 550),
    hilfen: [`Der Zinsfaktor ist q = ${zahl(q, 4)}. Rechne nacheinander ${geld(K)} · ${zahl(q, 4)}, dann ${geld(K)} · ${zahl(q, 4)}² und so weiter, bis es mehr als ${geld(ziel)} sind.`, `Nach ${jahre(n - 1).replace("Jahre", "Jahren")}: ${geld(K)} · ${zahl(q, 4)}${hoch(n - 1)} ≈ ${geld(rund(W(n - 1)))}. Das ist noch nicht mehr als ${geld(ziel)}.`, `Nach ${n} Jahren: ${geld(K)} · ${zahl(q, 4)}${hoch(n)} ≈ ${geld(rund(W(n)))}. Das ist zum ersten Mal mehr als ${geld(ziel)}. Also ${n} Jahre.`] };
}

/* ---------- Die Stube mit dem Stapel ---------- */
const ST = { x: 440, boden: 372, m: .09, k: .75 }, KN10 = 1000 * 1.1 ** 10;
function stube(svg, { sag = "", lampe = true } = {}) {
  svg.classList.add("stube"); svg.setAttribute("viewBox", "0 -60 720 460"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", sag); svg.replaceChildren();
  const g = (html, a = {}) => { const e = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", ...a }); e.innerHTML = html; svg.append(e); return e; };
  g(`<rect y="-60" width="720" height="432" fill="#f6ecd6"/><rect y="372" width="720" height="28" fill="#c9a877"/><path d="M0 372H720" stroke="#8a6a3e" stroke-width="4"/>`);
  g(`<rect x="45" y="62" width="150" height="112" rx="6" fill="#fff" stroke="#24221f" stroke-width="3"/><path d="M45 68a6 6 0 0 1 6-6h138a6 6 0 0 1 6 6v36h-150z" fill="#d6402b"/><text x="120" y="85" text-anchor="middle" dominant-baseline="middle" style="fill:#fff;stroke:none;font-size:27px;font-weight:700">Jahr</text><text class="jahr" x="120" y="142" text-anchor="middle" dominant-baseline="middle" style="font-size:48px;font-weight:800">0</text>`);
  const stapel = g(`<rect class="s" x="${ST.x - 85}" width="170" fill="#f3b27a" stroke="#b84a00" stroke-width="4"/><text class="w" x="${ST.x}" text-anchor="middle" dominant-baseline="middle" style="font-size:31px;font-weight:700">Schulden</text><text class="z" x="${ST.x}" text-anchor="middle" dominant-baseline="middle" style="font-size:36px;font-weight:800;fill:#b84a00"></text>`);
  const p = g(`<g transform="scale(${ST.k})">${profBild("steht")}</g>`), l = ST.x - 6;
  const lam = lampe ? g(`<path d="M0-140V-54" stroke="#3a3a3a" stroke-width="5"/><path d="M-26-58H26L58 6H-58Z" fill="#2f7f6d" stroke="#1d4f44" stroke-width="4"/>`) : null; if (lam) lam.style.transform = ort(l, 56);
  const q = s => svg.querySelector(s);
  const stand = (euro, text = "", hops = 0) => { const h = euro * ST.m, y = ST.boden - h; q(".s").setAttribute("y", y); q(".s").setAttribute("height", h); q(".w").setAttribute("y", y + 27); q(".z").setAttribute("y", y + 63); q(".z").textContent = text; q(".z").style.fill = text.includes("?") ? "#8a1660" : "#b84a00"; p.style.transform = ort(ST.x, y - 2 - hops); };
  return { p, lam, stapel, stand, q, jahr: n => { q(".jahr").textContent = n; }, wackel: w => { lam.style.transform = ort(l, 56, w); } };
}
const STECKT = "„Wer hat die Lampe tiefer gehängt?“";
/* Denkblase: 1000 € heute, wie viel nach 10 Jahren? Am Schluss: Die Stufen wachsen, wie hoch ist die letzte? */
const denkKalender = (g, x, y, wort, n) => { g.append(el("rect", { x: x - 52, y: y - 62, width: 104, height: 124, rx: 6, fill: "#fff", stroke: "#24221f", "stroke-width": 4 }), el("path", { d: `M${x - 50} ${y - 56}a4 4 0 0 1 4 -4h92a4 4 0 0 1 4 4v36h-100z`, fill: "#d6402b" })); denkText(g, x, y - 39, wort, 32, "#fff"); denkText(g, x, y + 24, n, 62); };
const denkStufen = (g, hoehe, f, rand) => { for (let i = 0; i <= 10; i++) g.append(el("rect", { x: 104 + i * 27, y: -58 - hoehe(i), width: 27, height: hoehe(i), fill: f, stroke: rand, "stroke-width": 3 })); };
const nachZehn = g => { denkText(g, 176, -130, "1000 €", 66); denkPfeil(g, [288, -130], [330, -130]); denkKalender(g, 396, -130, "Jahr", "10"); denkPfeil(g, [462, -130], [504, -130]); denkText(g, 580, -130, "? €", 78, DENKFRAGE); };
const gleicheStufen = g => { denkStufen(g, i => 62 + i * 6.2, "#f3b27a", "#b84a00"); denkText(g, 528, -124, "2000 €", 66, "#b84a00"); }; // sein Denkfehler: jedes Jahr 100 €
const wachsendeStufen = g => { denkStufen(g, i => 54 * 1.1 ** i, "#ecd9e6", DENKFRAGE); denkText(g, 510, -136, "? €", 100, DENKFRAGE); };
async function szeneStapel(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true; ziel.innerHTML = "<svg></svg>";
  const svg = ziel.firstChild, z = stube(svg, { sag: "Professor Daumen steht auf einem Stapel Schulden, 1000 €. Über ihm hängt eine Lampe. In seiner Denkblase steht: 1000 €, dann das Jahr 10, dann Fragezeichen Euro. Dann denkt er an lauter gleich hohe Stufen bis 2000 €. Der Kalender zählt 10 Jahre. Der Stapel wächst jedes Jahr schneller, bis der Kopf vom Professor in der Lampe steckt. In der Denkblase sind jetzt Stufen, die immer höher werden, daneben Fragezeichen Euro." }), KASTEN = { x: 30, y: -238, b: 660, h: 222 }, letzt = "„Wer hat die Lampe tiefer gehängt?“";
  denkRaum(svg, 246, "#f6ecd6"); z.lam.prepend(el("path", { d: "M0-302V-138", stroke: "#3a3a3a", "stroke-width": 5 })); const frage = () => denkBlase(svg, { ...KASTEN, kopf: [524, 60] }, wachsendeStufen);
  if (ruhig) { z.jahr(10); profHaltung(z.p, "erschrickt"); z.stand(KN10, "? €"); frage(); sag(letzt); return fertig(); }
  const zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, u * ms); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  z.stand(1000, "1000 €"); profHaltung(z.p, ["steht", { arm: [40, 150] }]); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, { ...KASTEN, kopf: [532, 186] }, nachZehn, gleicheStufen); if (alt()) return;
  profHaltung(z.p, "steht"); sag("„Bei 2000 € passt mein Kopf genau unter die Lampe.“");
  for (let j = 1; j <= 10; j++) { z.jahr(j); if (j === 9) { blase.hidden = true; profHaltung(z.p, "erschrickt"); } const a = 1000 * 1.1 ** (j - 1), b = 1000 * 1.1 ** j; await zeit(380, u => { const v = Math.min(u * 1.5, 1); z.stand(a + (b - a) * v * v * (3 - 2 * v), "? €", Math.sin(v * Math.PI) * 5); if (j > 8) z.wackel(Math.sin(u * 8) * 4 * (1 - u)); }); if (alt()) return; }
  sag(letzt); await zeit(800, u => z.wackel(Math.sin(u * 18) * 7 * (1 - u))); if (alt()) return;
  await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}

/* ---------- 1 Der Stapel ---------- */
beimZeigen["stapel-1"] = einmal(filmBuehne($("stapel-1"), szeneStapel));
{ const z = stube($("b1"), { sag: "Jahr 10. Professor Daumen steht auf dem Stapel Schulden. Sein Kopf steckt in der Lampe. Wie hoch die Schulden sind, steht nicht da." }); z.jahr(10); profHaltung(z.p, "erschrickt"); z.stand(KN10, "? €"); }
let tipp = "";
{ const ziel = $("a-tipp"); ziel.innerHTML = `<div class="aufgabe"><p>Was vermutest du: Wie hoch sind die Schulden nach 10 Jahren?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const aus = ziel.querySelector(".antwort");
  ["genau 2000 €", "ungefähr 2600 €", "ungefähr 5000 €"].forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t[0].toUpperCase() + t.slice(1);
    b.onclick = () => { const neu = !tipp; tipp = t; ziel.querySelectorAll(".auswahl button").forEach(x => { x.style.borderColor = x === b ? "var(--akzent)" : ""; });
      aus.className = "antwort hinweis" + (neu ? "" : " mit-pfeil"); const p = aus.querySelector("p") || aus.appendChild(document.createElement("p")); p.innerHTML = `Du vermutest: <strong>${t}</strong>. Ob das stimmt, rechnest du am Ende selbst aus.`; if (neu) geloest(ziel, aus); inSicht(aus); };
    ziel.querySelector(".auswahl").append(b); }); }

const J = ["Anfang", "1 Jahr", "2 Jahre", "3 Jahre"], G = [1000, 1100, 1210, 1331];
const E1 = m => ({ w: [1000, 1100], unten: J.slice(0, 2), frei: 90, oben: ["1000 €", ""], seite: ["", "+ 100 €"], ...m });
reihe($("a-eins"), [
  { text: "Professor Daumen hat 1000 € Schulden. Der Zinssatz ist 10 % im Jahr.", frage: "Wie viel Euro Zinsen kommen im ersten Jahr dazu?", einheit: "€", wert: 100, tol: .004, vor: () => saeulenSteht("b2", E1({ w: [1000, null], oben: ["1000 €", "+ ?"], seite: [], max: 1100, mal: [] })), nach: () => saeulenLaeuft("b2", E1({ ab: 1 })),
    ok: "10 % von 1000 € sind 1000 € : 10 = 100 €.", fehler: [{ wert: 1100, text: "1100 € sind schon die ganzen Schulden nach einem Jahr. Gefragt sind nur die Zinsen, also das, was dazukommt." }, { wert: 10, text: "10 % sind nicht 10 €. Das Ganze sind 1000 €." }, { wert: 900, text: "900 € sind 90 %. Gesucht sind 10 % von 1000 €." }], sonst: "Wie viel Euro sind 10 % von 1000 €?", hilfen: ["Das Ganze sind 1000 €. Das sind 100 %.", "10 % sind der zehnte Teil: 1000 € : 10.", "1000 : 10 = 100."] },
  { text: "Es kommen 100 € Zinsen dazu. Der Professor zahlt nichts zurück.", frage: "Wie hoch sind die Schulden nach einem Jahr?", einheit: "€", wert: 1100, tol: .004, vor: () => saeulenSteht("b2", E1({ oben: ["1000 €", "?"] })), nach: () => saeulenSteht("b2", E1({ oben: ["1000 €", "1100 €"] })),
    ok: "1000 € + 100 € = 1100 €.", fehler: [{ wert: 900, text: "Die Zinsen kommen zu den Schulden dazu. Sie werden nicht abgezogen." }, { wert: 100, text: "100 € sind nur die Zinsen. Die 1000 € schuldet er auch noch." }], sonst: "Zähl die Zinsen zu den Schulden dazu.", hilfen: ["Am Anfang waren es 1000 €.", "100 € kommen dazu.", "1000 + 100 = 1100."] }]);

const Z1 = ["Zinsen im 1. Jahr", "", [[100, "100 €"]]], Z2 = ["Zinsen im 2. Jahr", "", [[100, "100 €"], [10, "+ 10 €"]]], Z2s = ["Zinsen im 2. Jahr", "", [[110, "110 €"]]], Z3 = ["Zinsen im 3. Jahr", "", [[110, "110 €"], [11, "+ 11 €"]]];
zinszeilen($("b3"), [Z1]);
const zeilenLauf = (id, z) => { $(id).dataset.art = "zeilen"; laeuft($(id), 2500, t => zinszeilen($(id), z, z.length - 1, t), 91); };
reihe($("a-zwei"), [
  { text: "Nach einem Jahr hat der Professor 1100 € Schulden. Er zahlt nichts zurück. Der Zinssatz bleibt 10 %.", frage: "Wie viel Euro Zinsen kommen im zweiten Jahr dazu?", einheit: "€", wert: 110, tol: .004, vor: () => steht($("b3"), () => zinszeilen($("b3"), [Z1, ["Zinsen im 2. Jahr", "?"]])), nach: () => zeilenLauf("b3", [Z1, Z2]),
    ok: "10 % von 1100 € sind 110 €. Von den ersten 1000 € kommen wieder 100 €. Dazu kommen 10 € für die 100 € Zinsen vom ersten Jahr. Zinsen auf Zinsen heißen <strong>Zinseszins</strong>.",
    fehler: [{ wert: 1210, text: "1210 € sind schon die ganzen Schulden nach zwei Jahren. Gefragt sind nur die Zinsen, die im zweiten Jahr dazukommen." }, { wert: 100, text: "100 € sind 10 % von 1000 €. Jetzt sind es aber schon 1100 € Schulden." }, { wert: 10, text: "10 € mehr als im ersten Jahr, das stimmt. Gefragt sind alle Zinsen im zweiten Jahr." }, { wert: 200, text: "Gefragt ist nur das zweite Jahr. Wie viel sind 10 % von 1100 €?" }, { wert: 210, text: "Das sind die Zinsen aus beiden Jahren zusammen. Gefragt ist nur das zweite Jahr." }], sonst: "Wie viel Euro sind 10 % von 1100 €?", hilfen: ["Zu Beginn vom zweiten Jahr sind es 1100 € Schulden. Das ist jetzt das Ganze.", "10 % sind der zehnte Teil: 1100 € : 10.", "1100 : 10 = 110."] },
  { text: "Nach einem Jahr waren es 1100 €. Im zweiten Jahr kommen 110 € dazu.", frage: "Wie hoch sind die Schulden nach 2 Jahren?", einheit: "€", wert: 1210, tol: .004, vor: () => saeulenSteht("b3", { w: [...G.slice(0, 2), null], unten: J.slice(0, 3), oben: ["1000 €", "1100 €", "?"], max: 1210 }), nach: () => saeulenLaeuft("b3", { w: G.slice(0, 3), unten: J.slice(0, 3), oben: ["1000 €", "1100 €", "1210 €"], ab: 2 }),
    ok: "1100 € + 110 € = 1210 €.", fehler: [{ wert: 1200, text: "Im zweiten Jahr kommen nicht noch einmal 100 € dazu, sondern 110 €." }, { wert: 1110, text: "Fang bei 1100 € an, nicht bei 1000 €." }], sonst: "Zähl die 110 € zu den 1100 € dazu.", hilfen: ["Nach einem Jahr waren es 1100 €.", "110 € kommen dazu.", "1100 + 110 = 1210."] }]);

reihe($("a-drei"), [
  { text: "Nach 2 Jahren hat der Professor 1210 € Schulden. Er zahlt wieder nichts zurück. Der Zinssatz bleibt 10 %.", frage: "Wie viel Euro Zinsen kommen im dritten Jahr dazu?", einheit: "€", wert: 121, tol: .004, vor: () => steht($("b4"), () => zinszeilen($("b4"), [Z1, Z2s, ["Zinsen im 3. Jahr", "?"]])), nach: () => zeilenLauf("b4", [Z1, Z2s, Z3]),
    ok: "10 % von 1210 € sind 121 €. Das sind 11 € mehr als im zweiten Jahr. Die Schulden sind jetzt 1210 € + 121 € = 1331 €.", fehler: [{ wert: 120, text: "Es sind nicht jedes Jahr 10 € mehr. Rechne genau: Wie viel sind 10 % von 1210 €?" }, { wert: 110, text: "110 € waren es im zweiten Jahr. Seitdem sind die Schulden wieder gewachsen." }, { wert: 100, text: "100 € sind 10 % von 1000 €. Jetzt sind es aber 1210 € Schulden." }, { wert: 1331, text: "So hoch sind die Schulden nach 3 Jahren. Gefragt sind nur die Zinsen im dritten Jahr." }],
    sonst: "Wie viel Euro sind 10 % von 1210 €?", hilfen: ["Zu Beginn vom dritten Jahr sind es 1210 € Schulden.", "10 % sind der zehnte Teil: 1210 € : 10.", "1210 : 10 = 121."] },
  { text: "Erst kamen 100 € dazu, dann 110 €, dann 121 €.", frage: "Warum werden die Zinsen jedes Jahr mehr?", vor: () => steht($("b4"), () => zinszeilen($("b4"), [Z1, Z2s, ["Zinsen im 3. Jahr", "", [[121, "121 €"]]]])), nach: () => saeulenLaeuft("b4", { w: G, unten: J, oben: ["1000 €", "1100 €", "1210 €", "1331 €"], ab: 1 }), antworten: [
    ["Der Zinssatz steigt.", false, "Der Zinssatz ist jedes Jahr 10 %. Prozent wovon?"], ["Die 10 % werden von immer höheren Schulden gerechnet.", true, "10 % bleiben 10 %. Aber das Ganze wächst: erst 1000 €, dann 1100 €, dann 1210 €. Darum kommt jedes Jahr mehr dazu als im Jahr davor."], ["Der Professor leiht sich jedes Jahr noch mehr Geld.", false, "Er leiht sich nichts Neues. Es kommen nur Zinsen dazu."]] }]);

const VG = m => ({ w: [1000, 1100, 1210, 1331].concat(Array(7).fill(null)), unten: [..."0123456789", "10"], gleich: 100, max: KN10, ...m }), alleW = Array.from({ length: 11 }, (_, i) => 1000 * 1.1 ** i);
const DP = m => ({ w: [1000, 1100, 1200, null], unten: J, gleich: 100, max: 1331, frei: 40, titel: "So dachte der Professor", oben: ["1000 €", "1100 €", "1200 €", "?"], ...m });
reihe($("a-gleich"), [
  { frage: "Der Professor dachte, dass jedes Jahr genau 100 € dazukommen. Wie viel Euro Schulden wären es dann nach 3 Jahren?", einheit: "€", wert: 1300, auch: 31, tol: .004, vor: () => saeulenSteht("b5", DP()), nach: () => saeulenSteht("b5", DP({ w: [1000, 1100, 1200, 1300], oben: ["1000 €", "1100 €", "1200 €", "1300 €"] })),
    ok: "1000 € + 3 · 100 € = 1300 €.", fehler: [{ wert: 300, text: "300 € kämen dazu. Die 1000 € vom Anfang gehören auch zu den Schulden." }, { wert: 1331, text: "So hoch sind sie wirklich. Hier geht es um die Rechnung vom Professor: jedes Jahr genau 100 € dazu." }, { wert: 1200, text: "Das sind erst 2 Jahre." }, { wert: 1400, text: "Das sind schon 4 Jahre." }], sonst: "Fang bei 1000 € an und zähl 3-mal 100 € dazu.", hilfen: ["Am Anfang sind es 1000 €.", "3 Jahre mit je 100 € sind 300 €.", "1000 + 300 = 1300."] },
  { text: "Nach der Rechnung vom Professor sind es nach 3 Jahren 1300 €. Wirklich sind es 1331 €.", frage: "Wie viel Euro hat er übersehen?", einheit: "€", wert: 31, tol: .004, vor: () => saeulenSteht("b5", DP({ w: G, titel: "oben: vom Professor übersehen", oben: ["1000 €", "1100 €", "1210 €", "1331 €"], seite: ["", "", "", "?"] })), nach: () => saeulenLaeuft("b5", VG({ w: alleW, ab: 1, dauer: 420, titel: "oben: Zinsen auf die Zinsen" }), 5000),
    ok: "1331 € − 1300 € = 31 €. Das sind die Zinsen auf die Zinsen, im Bild das obere Stück. Nach 3 Jahren sind sie noch klein. Das Bild läuft bis Jahr 10: Das obere Stück wächst jedes Jahr schneller.", fehler: [{ wert: 331, text: "331 € sind alle Zinsen. 300 € davon hat er mitgerechnet." }], sonst: "Zieh die beiden Beträge voneinander ab.", hilfen: ["Wirklich: 1331 €. Gerechnet: 1300 €.", "Zieh ab: 1331 − 1300.", "1331 − 1300 = 31."] }]);

/* ---------- 2 In einem Schritt ---------- */
const KE = m => ({ w: G, unten: J, oben: ["1000 €", "1100 €", "1210 €", "1331 €"], mal: Array(3).fill("· 1,1"), ...m });
reihe($("a-faktor"), [
  { text: "Der Professor hat 1000 € Schulden. Jedes Jahr kommen 10 % dazu. Du kommst jedes Mal mit derselben Zahl zum nächsten Jahr.", frage: "Mit welcher Zahl nimmst du jedes Jahr mal?", einheit: "", wert: 1.1, tol: .001, vor: () => saeulenSteht("s1", KE({ mal: Array(3).fill("· ?") })), nach: () => saeulenSteht("s1", KE()),
    ok: "100 % + 10 % = 110 %, und 110 % = 110 : 100 = 1,1. Probe: 1000 € · 1,1 = 1100 €, 1100 € · 1,1 = 1210 €, 1210 € · 1,1 = 1331 €.", fehler: faktorFehler(10), sonst: "Wie viel Prozent vom Vorjahr sind es nach einem Jahr? Schreib das als Kommazahl.", hilfen: faktorHilfe(10) },
  { text: "5 · 5 schreibt man kurz 5² und liest „5 hoch 2“. Die kleine Zahl zählt, wie oft die 5 dasteht. Das geht auch, wenn eine Zahl öfter dasteht, und mit Kommazahlen.", frage: "Wie schreibt man 1,1 · 1,1 · 1,1 kurz?", vor: () => saeulenSteht("s1", KE({ lang: "· ?" })), nach: () => saeulenLaeuft("s1", KE({ lang: "· 1,1³", langNeu: true }), 3000), antworten: [
    ["3 · 1,1", false, "3 · 1,1 heißt 1,1 + 1,1 + 1,1. Hier wird aber malgenommen."], ["3,3", false, "Du hast zusammengezählt: 1,1 + 1,1 + 1,1 = 3,3. Hier wird aber malgenommen."], ["1,1³", true, "1,1 steht 3-mal da, also 1,1³. Man liest „1,1 hoch 3“. So kommst du in einem Schritt vom Anfang zum dritten Jahr: 1000 € · 1,1³ = 1331 €.<br>Nennt man die Zahl zum Malnehmen kurz q, dann steht da:<br><strong>q · q · q = q³</strong>, gelesen „q hoch 3“."]] }]);

const FO = { w: G, achse: "n =", unten: ["0", "1", "2", "3"], oben: ["K_0", "", "", "K_n"], mal: Array(3).fill("· q"), lang: "· q^n", sag: "Vier Balken für Anfang, 1, 2 und 3 Jahre. Der erste heißt K null, der letzte K n. Von Balken zu Balken geht es mal q, vom ersten zum letzten mal q hoch n. n ist hier 3." };
steht($("n1"), t => saeulen($("n1"), FO, t));
beimZeigen.formel = einmal(() => { laeuft($("n1"), 5200, t => { saeulen($("n1"), FO); if (t > 5100) return; const tx = [...$("n1").querySelectorAll("text")], b = [...$("n1").querySelectorAll("rect")], f = s => tx.filter(x => x.textContent.replace(/\u200b/g, "") === s);
  nameFliegt(f("K0")[0], t, 200, [400, 120], [b[0]]); f("· q").forEach(e => nameFliegt(e, t, 1400, [400, 160])); nameFliegt(f("· qn")[0], t, 2700, [400, 180]); nameFliegt(f("Kn")[0], t, 3900, [400, 160], b.slice(-2)); }); $("n1").closest(".rahmen").classList.remove("klebt"); });

/* 100 % und das Stück dazu */
function faktorbild(svg, p, qText, t = 1e9) {
  const add = leeren(svg, 190), S = 5.4, u = weich(t, 300, 900); add(schrift([20, 24], "ein Jahr später", "", "start"));
  add(kasten(20, 48, 100 * S, 56, .3, BLAU)); add(schrift([20 + 50 * S, 77], "100 %", "t-gross")); add(kasten(20 + 100 * S, 48 + (1 - u) * 70, p * S, 56, .8, BLAU)); add(schrift([20 + 100 * S + p * S + 12, 77], `+ ${zahl(p)} %`, "t-gross", "start"));
  add(schrift([20, 146], qText, farbe(qText, "t-gross"), "start")); svg.setAttribute("aria-label", `Ein Balken mit 100 %, daneben ein schmales Stück mit ${zahl(p)} %. ${qText.replace("?", "gesucht")}.`);
}
const FQ = (p, frage, m = {}) => ({ frage, einheit: "", wert: 1 + p / 100, tol: .0004, vor: () => steht($("n2"), t => faktorbild($("n2"), p, "q = ?", t)), nach: () => { $("n2").dataset.art = "f"; laeuft($("n2"), 1300, t => faktorbild($("n2"), p, `q = ${zahl(1 + p / 100, 4)}`, t), 91); }, ok: `100 % + ${zahl(p)} % = ${zahl(100 + p)} %. Und ${zahl(100 + p)} % = ${zahl(100 + p)} : 100 = ${zahl(1 + p / 100, 4)}.`, fehler: faktorFehler(p), sonst: "Wie viel Prozent sind es nach einem Jahr? Schreib das als Kommazahl.", hilfen: faktorHilfe(p), ...m });
reihe($("a-q"), [FQ(2, "Der Zinssatz ist 2 %. Wie groß ist q?"), FQ(2.5, "Der Zinssatz ist 2,5 %. Wie groß ist q?")], "Frage");

/* Taschenrechner */
function tasten(svg, [a, b], erg) {
  const add = leeren(svg, 300), taste = (x, y, br, t, f = "var(--papier)") => { add(el("rect", { x, y, width: br, height: 66, rx: 12, fill: f, stroke: TXT, "stroke-width": 3 })); add(wort([x + br / 2, y + 35], t, "")); };
  add(schrift([20, 26], "So kann die Taste aussehen:", "", "start")); [["x^y", 20], ["y^x", 130], ["x^■", 240], ["^", 350]].forEach(([t, x]) => { if (t === "^" ) { taste(x, 50, 92, ""); add(schrift([x + 46, 90], "^")); } else taste(x, 50, 92, t); });
  if (!b) { add(schrift([20, 160], "Rechne im Kopf:", "", "start")); add(schrift([20, 221], `${a} = ${erg}`, farbe(erg, "t-gross"), "start")); }
  else { add(schrift([20, 160], "So tippst du:", "", "start")); const br = a.length * 20 + 40; let x = 20; taste(x, 186, br, a); x += br + 18; taste(x, 186, 92, "x^y", "var(--tipp)"); x += 110; taste(x, 186, 66, b); x += 84; taste(x, 186, 66, "="); x += 88; add(schrift([x, 221], erg, farbe(erg, "t-gross"), "start")); }
  svg.setAttribute("aria-label", `Die Taste für hoch heißt x hoch y, y hoch x oder nur Dach. ${b ? `Du tippst: ${a}, dann die Taste, dann ${b}, dann gleich. Ergebnis:` : `Im Kopf: ${a} gleich`} ${erg.replace("?", "gesucht")}.`);
}
reihe($("a-taste"), [
  { text: "Mach zuerst eine Probe, die du im Kopf prüfen kannst: 2³. Das heißt 2 · 2 · 2, nicht 2 · 3.", frage: "Wie viel ist 2³? Rechne im Kopf.", einheit: "", wert: 8, tol: .001, vor: () => steht($("s2"), () => tasten($("s2"), ["2 · 2 · 2"], "?")), nach: () => steht($("s2"), () => tasten($("s2"), ["2 · 2 · 2"], "8")),
    ok: "2³ = 2 · 2 · 2 = 8. Ob dein Taschenrechner das auch sagt, probierst du jetzt aus.", fehler: [{ wert: 6, text: "6 ist 2 · 3. Hier steht aber 2 · 2 · 2.", tol: .001 }, { wert: 9, text: "9 ist 3², also 3 · 3. Hier steht aber 2 · 2 · 2.", tol: .001 }, { wert: 5, text: "Du hast 2 + 3 gerechnet. Hier steht 2 · 2 · 2.", tol: .001 }], sonst: "Die 2 steht 3-mal da: 2 · 2 · 2.", hilfen: ["Die kleine 3 heißt: Die 2 steht 3-mal da.", "2 · 2 · 2: Zuerst 2 · 2 = 4.", "4 · 2 = 8."] },
  { text: "Tipp zuerst die Probe ein: 2, dann die Taste, dann 3, dann =. Zeigt er 8? Dann ist es die richtige Taste. Zeigt er 9, hast du 2 und 3 vertauscht.", frage: "Wie viel ist 1,05³? Nimm die Taste und runde auf 4 Stellen nach dem Komma.", einheit: "", wert: 1.1576, auch: 1.157625, tol: .00006, vor: () => steht($("s2"), () => tasten($("s2"), ["1,05", "3"], "?")), nach: () => steht($("s2"), () => tasten($("s2"), ["1,05", "3"], "1,157625")),
    ok: "1,05³ = 1,157625 ≈ 1,1576. Das Zeichen ≈ heißt „ungefähr gleich“. Du brauchst es, wenn du gerundet hast. Bei 5 % Zinsen ist nach 3 Jahren also alles ungefähr 1,16-mal so viel.", fehler: [{ wert: 3.15, text: "3,15 ist 1,05 · 3. Hier brauchst du 1,05 · 1,05 · 1,05.", tol: .001 }, { wert: 1.16, text: "Fast. Das sind 2 Stellen nach dem Komma. Gefragt sind 4.", tol: .0011 }, { wert: 1.15, text: "Mit 15 % fehlen die Zinsen auf die Zinsen. Rechne 1,05 · 1,05 · 1,05.", tol: .001 }, { wert: 3.38635, text: "Du hast 3 hoch 1,05 getippt. Erst 1,05, dann die Taste, dann 3.", tol: .001 }, { wert: 1.1025, text: "Das ist 1,05². Es fehlt noch einmal mal 1,05.", tol: .0005 }, { wert: 1.1577, text: "Die fünfte Stelle nach dem Komma ist eine 2. Dann wird abgerundet.", tol: .00003 }], sonst: "Tipp 1,05, dann die Taste für „hoch“, dann 3, dann =.", hilfen: ["Tipp: 1,05, Taste für „hoch“, 3, =.", "Der Taschenrechner zeigt 1,157625.", "Auf 4 Stellen gerundet: 1,1576."] }]);

const HK = "K<sub>n</sub> = K<sub>0</sub> · q<sup>n</sup>";
paarSteht("s3", { K: 500, E: null, a: "500 €", b: "?", tb: "nach 4 Jahren", hin: "jedes Jahr · 1,03" });
$("heft-1").innerHTML = heftSchritte([
  ["Schreib auf, was du weißt. p ist der Zinssatz ohne %-Zeichen, n die Zahl der Jahre.", "K<sub>0</sub> = 500 €<br>p = 3, n = 4"], ["100 % und 3 % sind 103 %. Schreib das als Kommazahl. Das ist der Zinsfaktor.", "103 % = 103 : 100 = 1,03<br>q = 1,03"],
  ["Schreib die Formel hin: Anfang mal q, das Ergebnis wieder mal q, n-mal nacheinander.", HK], ["Setz die Zahlen ein. Es sind 4 Jahre, also K<sub>4</sub>.", "K<sub>4</sub> = 500 € · 1,03⁴"], ["Tipp alles auf einmal ein: 500 mal 1,03 hoch 4. Der Taschenrechner zeigt 562,7544… Runde jetzt auf Cent.", "K<sub>4</sub> ≈ 562,75 €"], ["Schreib eine Antwort. Es ist etwas mehr als 4-mal 15 € Zinsen dazugekommen. Das passt.", "Mia hat dann 562,75 €."]]);

const EM = m => ({ K: 600, E: null, n: 5, a: "600 €", b: "?", tb: "nach 5 Jahren", hin: "jedes Jahr + 2 % vom neuen Betrag", ...m }), EE = 600 * 1.02 ** 5;
reihe($("a-sparen"), [
  { frage: "Welche Rechnung passt?", weiter: "Schritt 2: ausrechnen", vor: () => paarSteht("s4", EM()), nach: () => paarSteht("s4", EM({ hin: "· 1,02⁵" })), antworten: [
    ["600 € · 1,02 · 5", false, "Das ist 5-mal so viel wie nach einem Jahr. Der Zinsfaktor muss aber für jedes Jahr einmal malgenommen werden: 1,02 · 1,02 · …"], ["600 € · 1,2⁵", false, "Mal 1,2 heißt 20 % mehr. Der Zinssatz ist aber 2 %."], ["600 € · 1,02⁵", true, "Jedes Jahr mal 1,02, und das 5 Jahre lang."], ["600 € + 5 · 12 €", false, "12 € sind 2 % von 600 €. So viel kommt nur im ersten Jahr dazu. Danach gibt es auch Zinsen auf die Zinsen."]] },
  { frage: "Wie viel Geld hat Emre nach 5 Jahren? Runde auf Cent.", einheit: "€", wert: rund(EE), tol: spiel(EE, 5), nach: z => { cent(z, rund(EE)); paarLaeuft("s4", EM({ E: EE, b: "662,45 €", hin: "· 1,02⁵" })); }, ok: "600 € · 1,02⁵ ≈ 662,45 €. Im Bild siehst du die 5 Jahre einzeln.", fehler: irrwege({ K: 600, p: 2, n: 5 }), sonst: "Tipp 600 mal 1,02 hoch 5 in den Taschenrechner.", hilfen: ["Der Zinsfaktor ist 1,02. Es sind 5 Jahre.", "Rechne 600 · 1,02⁵.", "Der Taschenrechner zeigt 662,448… Gerundet: 662,45."] }]);

/* ---------- 3 Rückwärts ---------- */
const KI = m => ({ K: null, E: 605, n: 2, a: "?", b: "605 €", tb: "nach 2 Jahren", ...m });
reihe($("a-anfang"), [
  { text: "10 % Zinsen heißt jedes Jahr mal 1,1. Für 2 Jahre nimmst du mal 1,1².", frage: "Wie viel ist 1,1²?", einheit: "", wert: 1.21, auch: 500, tol: .001, vor: () => paarSteht("r1", KI({ hin: "· 1,1²" })), nach: () => paarSteht("r1", KI({ hin: "· 1,21" })), ok: "1,1 · 1,1 = 1,21. Vom Anfang zum Ende geht es also mal 1,21.",
    fehler: [{ wert: 2.2, text: "2,2 ist 1,1 · 2. 1,1² heißt aber 1,1 · 1,1.", tol: .001 }, { wert: 1.2, text: "Fast. Rechne genau: 11 · 11 = 121.", tol: .001 }, { wert: 1.1, text: "Das ist nur ein Jahr.", tol: .001 }, { wert: 121, text: "11 · 11 = 121. Jetzt fehlt noch das Komma.", tol: .001 }], sonst: "Rechne 1,1 · 1,1.", hilfen: ["1,1² heißt 1,1 · 1,1.", "Rechne ohne Komma: 11 · 11 = 121.", "Zusammen sind es 2 Stellen nach dem Komma: 1,21."] },
  { text: "Vom Anfang zum Ende ging es mal 1,21. Am Ende sind es 605 €.", frage: "Wie viel Geld hat sich der Kiosk am Anfang geliehen?", einheit: "€", wert: 500, tol: .06, vor: () => paarSteht("r1", KI({ hin: "· 1,21", rueck: "?" })), nach: () => paarLaeuft("r1", KI({ K: 500, a: "500 €", hin: "· 1,21", rueck: ": 1,21" }), "rueck"), ok: "Das Gegenteil von mal ist geteilt: 605 € : 1,21 = 500 €. Probe: 500 € · 1,1 = 550 €, und 550 € · 1,1 = 605 €.",
    fehler: irrwege({ K: 500, p: 10, n: 2, rueck: true }), sonst: "Du gehst zurück. Was ist das Gegenteil von mal 1,21?", hilfen: ["Vom Anfang zum Ende ging es mal 1,21.", "Zurück geht es mit geteilt durch 1,21.", "605 : 1,21 = 500."] }]);

paarSteht("r2", { K: null, E: 2000, a: "?", b: "2000 €", ta: "heute", tb: "nach 5 Jahren", hin: "jedes Jahr · 1,02" });
$("heft-2").innerHTML = heftSchritte([
  ["Schreib auf, was du weißt. Diesmal kennst du das Ende.", "K<sub>5</sub> = 2000 €<br>p = 2, n = 5"], ["100 % und 2 % sind 102 %. Schreib das als Kommazahl. Das ist der Zinsfaktor.", "102 % = 102 : 100 = 1,02<br>q = 1,02"], ["Schreib die Formel hin und setz ein. Gesucht ist K<sub>0</sub>.", `${HK}<br>2000 € = K<sub>0</sub> · 1,02⁵`],
  ["K<sub>0</sub> soll allein stehen. Teile beide Seiten der Gleichung durch 1,02⁵.", "K<sub>0</sub> = 2000 € : 1,02⁵"], ["Tipp alles auf einmal ein und runde am Ende auf Cent.", "K<sub>0</sub> ≈ 1811,46 €"], ["Mach die Probe: Rechne wieder vorwärts.", "1811,46 € · 1,02⁵ ≈ 2000 €"], ["Schreib eine Antwort.", "Ada muss heute 1811,46 € anlegen."]]);

const KV = m => ({ K: 500, E: 720, n: 0, a: "500 Mitglieder", b: "720 Mitglieder", ta: "am Anfang", tb: "nach 2 Jahren", ...m });
/* Drei Zeilen: Anfang, nach 1 Jahr, nach 2 Jahren. mal: Text an beiden Pfeilen, mitte: Wert nach 1 Jahr */
function dreiZeilen(svg, mal, mitte, lauf, t = 1e9) {
  svg.dataset.art = "paar"; const add = leeren(svg, 330), S = 680 / 720, w = [500, 600, 720], Y = i => 12 + i * 126, tx = ["am Anfang: 500 Mitglieder", "nach 1 Jahr" + (mitte ? `: ${mitte}` : ""), "nach 2 Jahren: 720 Mitglieder"];
  w.forEach((v, i) => {
    const los = lauf && i ? t - 300 - (i - 1) * 1400 : 1e9, da = weich(los, 0, 400), u = weich(los, 400, 700);
    if (!i) add(kasten(20, Y(0), v * S, 54, .3));
    else { zeigt(add(kasten(20, Y(i), w[i - 1] * S, 54, .3)), da); if (u) add(kasten(20 + w[i - 1] * S, Y(i), (v - w[i - 1]) * S * u, 54, .8)); }
    zeigt(add(schrift([34, Y(i) + 28], tx[i], "t-klein", "start")), (los - 1000) / 200);
    if (i) { add(pfeilweg(`M40 ${Y(i) - 64}V${Y(i) - 8}`, "m-10 -11l10 11l10 -11")); add(schrift([60, Y(i) - 36], mal, farbe(mal, "t-gross"), "start")); }
  });
  svg.setAttribute("aria-label", `Drei Balken: ${tx.join(", ")}. Von Balken zu Balken: ${mal.replace("?", "gesucht")}.`);
}
const dreiSteht = (m, k) => steht($("r3"), () => dreiZeilen($("r3"), m, k)), dreiLaeuft = (m, k) => { $("r3").dataset.art = "paar"; laeuft($("r3"), 3200, t => dreiZeilen($("r3"), m, k, true, t), 91); };
reihe($("a-satz"), [
  { frage: "Die Zahl der Mitglieder ist nach 2 Jahren …-mal so hoch wie am Anfang. Welche Zahl fehlt?", einheit: "-mal", wert: 1.44, auch: 20, tol: .001, vor: () => paarSteht("r3", KV({ hin: "in 2 Jahren zusammen · ?" })), nach: () => paarSteht("r3", KV({ hin: "in 2 Jahren zusammen · 1,44" })), ok: "720 : 500 = 1,44. Das sind beide Jahre zusammen.", fehler: [{ wert: 220, text: "220 Mitglieder sind dazugekommen. Gefragt ist: Wie viel-mal so hoch?", tol: .001 }, { wert: 500 / 720, text: "Du hast 500 : 720 gerechnet. Es geht vom Anfang zum Ende: 720 : 500.", tol: .006 }, { wert: 44, text: "44 % mehr, das stimmt. Wie viel-mal so hoch ist das?", tol: .001 }, { wert: .44, text: "Mal 0,44 gibt nur, was dazugekommen ist. Teile 720 durch 500.", tol: .001 }, { wert: 144, text: "144 % ist richtig. Jetzt fehlt nur noch die Kommazahl.", tol: .001 }], sonst: "500 mal welche Zahl ergibt 720? Teile.", hilfen: ["500 · ? = 720.", "Teile: 720 : 500.", "720 : 500 = 1,44."] },
  { text: "In 2 Jahren wurde zweimal mit derselben Zahl q malgenommen: q · q = 1,44.", frage: "Wie groß ist q?", einheit: "", wert: 1.2, auch: 20, tol: .001, vor: () => dreiSteht("· q (q = ?)"), nach: () => dreiSteht("· 1,2", "600"), ok: "Welche Zahl gibt mal sich selbst 1,44? Das ist die Wurzel: √1,44 = 1,2. Probe: 1,2 · 1,2 = 1,44.", fehler: [{ wert: .72, text: "Du hast halbiert. Gesucht ist die Zahl, die mal sich selbst 1,44 ergibt.", tol: .001 }, { wert: 1.22, text: "Probe: 1,22 · 1,22 = 1,4884. Das ist zu viel. Du suchst die Zahl, die mal sich selbst 1,44 ergibt.", tol: .001 }], sonst: n => n > 0 && n < 10 ? `Mach die Probe: ${zahl(n, 3)} · ${zahl(n, 3)} = ${zahl(n * n, 4)}. Es sollen 1,44 sein.` : "Welche Zahl gibt mal sich selbst 1,44?", hilfen: ["Gesucht ist die Zahl, die mal sich selbst 1,44 ergibt. Das ist die Wurzel aus 1,44.", "Denk an 12 · 12 = 144.", 'q = √1,44 = 1,2. Mehr dazu: <a href="../wurzeln/">Wurzeln</a>.'] },
  { text: "Jedes Jahr ging es mal 1,2.", frage: "Um wie viel Prozent ist der Verein jedes Jahr gewachsen?", einheit: "%", wert: 20, tol: .004, vor: () => dreiSteht("+ ? %", "600"), nach: () => dreiLaeuft("+ 20 %", "600"), ok: "1,2 sind 120 %, also 20 % mehr. Probe: 500 · 1,2 = 600, und 600 · 1,2 = 720. In beiden Jahren zusammen sind es 44 % mehr, nicht 40 %.", fehler: [{ wert: 22, text: "Du hast 44 % halbiert. Die zweiten Prozent gelten aber für mehr Mitglieder als die ersten. Schau auf die 1,2." }, { wert: 44, text: "44 % sind es in beiden Jahren zusammen. Gefragt ist ein Jahr." }, { wert: 120, text: "120 % vom Vorjahr, das stimmt. Um wie viel Prozent ist er gewachsen?" }, { wert: 1.2, text: "1,2 ist der Faktor. Wie viel Prozent mehr sind das?" }, { wert: .2, text: "0,2 kommen zur 1 dazu. Wie viel Prozent sind das?" }], sonst: "Wie viel Prozent sind 1,2? Vorher waren es 100 %.", hilfen: ["1,2 sind 120 %.", "Vorher waren es 100 %.", "120 − 100 = 20."] }]);

{ const v = versuche("r4", { K: 2000, p: 5, ziel: 2500, text: "2500 €", breit: 7 });
  aufgabe($("a-jahre"), { frage: "Nach wie vielen ganzen Jahren sind es zum ersten Mal mehr als 2500 €?", einheit: "Jahre", wert: v.n, tol: .001, dann: v.fertig, sonst: v.sonst, hilfen: v.hilfen, ok: "Nach 4 Jahren: 2000 € · 1,05⁴ ≈ 2431,01 €, das ist noch nicht mehr als 2500 €. Nach 5 Jahren: 2000 € · 1,05⁵ ≈ 2552,56 €. Also 5 Jahre." }); }

{ let v; const D2 = { ziel: [2000, "doppelt: 2000 €"] };
  reihe($("a-doppelt"), [
    { text: "Der Professor hat 1000 € Schulden. Jedes Jahr kommen 10 % Zinsen dazu, er zahlt nichts zurück.", frage: "Nach wie vielen ganzen Jahren hat er zum ersten Mal mehr als doppelt so viel Schulden wie am Anfang? Probier es aus.", einheit: "Jahre", wert: 8, tol: .001, vor: () => { v = versuche("r5", { K: 1000, p: 10, ziel: 2000, text: "doppelt: 2000 €", breit: 9 }); }, nach: () => v.fertig(), sonst: n => v.sonst(n), hilfen: ["Doppelt so viel sind 2000 €. Der Zinsfaktor ist 1,1.", "Nach 7 Jahren: 1000 € · 1,1⁷ ≈ 1948,72 €. Das ist noch nicht mehr als 2000 €.", "Nach 8 Jahren: 1000 € · 1,1⁸ ≈ 2143,59 €. Also 8 Jahre."], ok: "Nach 7 Jahren sind es ungefähr 1949 €, nach 8 Jahren ungefähr 2144 €. Bei 10 % verdoppelt es sich also in gut 7 Jahren. Wer jedes Jahr nur 100 € dazuzählt, braucht 10 Jahre." },
    { text: "Jemand anderes hat nur 500 € Schulden, auch bei 10 % Zinsen im Jahr.", frage: "Wann sind es hier zum ersten Mal mehr als doppelt so viel, also mehr als 1000 €?", vor: () => saeulenSteht("r5", { w: [500].concat(Array(9).fill(null)), unten: [..."0123456789"], oben: ["500 €"], ziel: [1000, "doppelt: 1000 €"], max: 500 * 1.1 ** 9 }), nach: () => saeulenLaeuft("r5", { w: Array.from({ length: 10 }, (_, i) => i < 9 ? 500 * 1.1 ** i : null), unten: [..."0123456789"], oben: Array(8).fill("").concat("1071,79 €"), ziel: [1000, "doppelt: 1000 €"], max: 500 * 1.1 ** 9, ab: 1, dauer: 450 }), antworten: [
      ["auch nach 8 Jahren", true, "Zum Verdoppeln kommt es nur auf q an: 1,1⁸ ≈ 2,14 ist zum ersten Mal mehr als 2. Ob 500 € oder 1000 €, ist egal."], ["schon nach 4 Jahren", false, "Rechne nach: 500 € · 1,1⁴ ≈ 732,05 €. Das ist noch nicht doppelt."], ["erst nach 16 Jahren", false, "Rechne nach: 500 € · 1,1¹⁶ ≈ 2297,49 €. Das ist schon mehr als 4-mal so viel."]] },
    { text: "Beim Sparen sind die Zinsen meist viel niedriger. Lina legt 1000 € für 2 % Zinsen im Jahr an.", frage: "Nach wie vielen Jahren hat sie ungefähr doppelt so viel? Prüf die drei Zahlen mit dem Taschenrechner.", vor: () => saeulenSteht("r5", { w: [1000].concat(Array(36).fill(null)), unten: Array.from({ length: 37 }, (_, i) => i % 10 ? "" : String(i)), ...D2, max: 2100, sag: "Links ein Balken mit 1000 €. Darüber eine gestrichelte Linie bei doppelt so viel, 2000 €. Unten stehen Jahre von 0 bis über 30." }), nach: () => saeulenLaeuft("r5", { w: Array.from({ length: 37 }, (_, i) => i < 36 ? 1000 * 1.02 ** i : null), unten: Array.from({ length: 37 }, (_, i) => i % 10 ? "" : String(i)), ...D2, max: 2100, ab: 1, dauer: 100, sag: "Viele schmale Balken, einer für jedes Jahr. Erst nach 35 Jahren erreichen sie die Linie bei 2000 €." }, 4200), antworten: [
      ["nach 5 Jahren", false, "1,02⁵ ≈ 1,10. Es ist erst 1,1-mal so viel."], ["nach 20 Jahren", false, "1,02²⁰ ≈ 1,49. Es ist erst ungefähr anderthalb-mal so viel."], ["nach 35 Jahren", true, "1,02³⁵ ≈ 2,00. Bei 2 % dauert es ungefähr 35 Jahre, bei 10 % nur gut 7. Hohe Zinsen verdoppeln viel schneller."]] }], "Frage"); }

/* ---------- 4 Alltag ---------- */
const KO = m => ({ K: 800, E: null, n: 3, a: "800 €", b: "?", tb: "nach 3 Jahren", hin: "jedes Jahr + 12 % vom neuen Betrag", ...m }), KOE = 800 * 1.12 ** 3;
reihe($("a-konto"), [
  { text: "Ein Konto ist mit 800 € überzogen. Der Zinssatz ist 12 % im Jahr. Am Jahresende kommen die Zinsen zu den Schulden dazu. 3 Jahre lang wird nichts eingezahlt und nichts abgehoben.", frage: "Wie viel Euro Schulden sind es nach 3 Jahren? Runde auf Cent.", einheit: "€", wert: rund(KOE), tol: spiel(KOE, 3), vor: () => paarSteht("k1", KO()), nach: z => { cent(z, rund(KOE)); paarLaeuft("k1", KO({ E: KOE, b: "1123,94 €", hin: "· 1,12³" })); }, ok: "q = 1,12, also 800 € · 1,12³ ≈ 1123,94 €.", fehler: irrwege({ K: 800, p: 12, n: 3 }), sonst: "Welcher Zinsfaktor gehört zu 12 %? Wie viele Jahre sind es?", hilfen: ["100 % + 12 % = 112 %, also q = 1,12.", "Es sind 3 Jahre: 800 € · 1,12³.", "Der Taschenrechner zeigt 1123,942… Gerundet: 1123,94."] },
  { text: "Aus 800 € sind 1123,94 € geworden.", frage: "Wie viel Euro Zinsen sind das in den 3 Jahren zusammen?", einheit: "€", wert: 323.94, tol: .06, vor: () => paarSteht("k1", KO({ E: KOE, b: "1123,94 €", hin: "Zinsen: ?" })), nach: () => paarSteht("k1", KO({ E: KOE, b: "1123,94 €", hin: "Zinsen: 323,94 €" })), ok: "1123,94 € − 800 € = 323,94 €. Wer früher etwas zurückzahlt, zahlt weniger Zinsen: Dann wird das Ganze kleiner, von dem die 12 % gerechnet werden. In Wirklichkeit rechnen Banken beim überzogenen Konto oft alle 3 Monate ab. Dann wird es noch etwas mehr.", fehler: [{ wert: 288, text: "Das ist 3-mal 96 €. Die Zinsen auf die Zinsen fehlen. Nimm die Schulden am Ende und zieh ab, was es am Anfang war." }, { wert: 96, text: "Das sind nur die Zinsen im ersten Jahr." }], sonst: "Was war am Anfang, was ist am Ende? Zieh ab.", hilfen: ["Am Ende sind es 1123,94 €.", "800 € davon waren schon am Anfang da.", "1123,94 − 800 = 323,94."] }]);

/* Teich: 16 × 6 Felder, jedes Blatt 1 m² */
function teich(svg, von, bis, unten, t = 1e9) {
  const add = leeren(svg, 356), a = 42, X0 = 24, Y0 = 26, n = von + (bis - von) * weich(t, 300, 3000);
  let da = bis; if (t < 3300 && bis > von) { const k = Math.log2(bis / von), s = Math.floor(Math.min(Math.max((t - 300) / 900, 0), k)); da = von * 2 ** s; }
  add(el("rect", { x: X0 - 10, y: Y0 - 10, width: 16 * a + 20, height: 6 * a + 20, rx: 24, fill: "#4a9ad0", stroke: "#8a6a3e", "stroke-width": 6 }));
  for (let i = 0; i < da; i++) { const x = X0 + (Math.floor(i / 6) + .5) * a, y = Y0 + (i % 6 + .5) * a; add(el("path", { d: `M${x} ${y}L${x + 17} ${y - 8}A18 18 0 1 0 ${x + 18} ${y + 3}Z`, fill: "#3f9a45", stroke: "#1f5c28", "stroke-width": 2 })); if (i % 7 === 3) add(el("circle", { cx: x - 4, cy: y - 3, r: 5, fill: "#ffd9ec", stroke: "#b9547f", "stroke-width": 1.5 })); }
  if (da !== bis) unten = `nach ${Math.log2(da / von)} Wochen: ${da} m²`.replace("nach 0 Wochen", "heute").replace("1 Wochen", "1 Woche");
  add(schrift([X0, 326], unten, farbe(unten, ""), "start")); svg.setAttribute("aria-label", `Ein Teich. ${da} von 96 Quadratmetern sind mit Blättern bedeckt. ${unten.replace("?", "gesucht")}`);
}
const tb = (von, bis, unten) => steht($("k2"), t => teich($("k2"), von, bis, unten, t)), tl = (von, bis, unten) => { $("k2").dataset.art = "teich"; laeuft($("k2"), 3600, t => teich($("k2"), von, bis, unten, t), 88); };
reihe($("a-teich"), [
  { frage: "Wie viele Quadratmeter sind nach 3 Wochen bedeckt?", einheit: "m²", wert: 24, tol: .004, vor: () => tb(3, 3, "heute: 3 m², in 3 Wochen: ?"), nach: () => tl(3, 24, "nach 3 Wochen: 24 m²"), ok: "Verdoppeln heißt mal 2. 3 Wochen lang: 3 m² · 2³ = 3 m² · 8 = 24 m². Es ist dieselbe Formel wie bei den Zinsen, nur mit Wochen statt Jahren und q = 2.", fehler: [{ wert: 18, text: "18 ist 3 · 2 · 3. Es wird aber jede Woche neu verdoppelt: 3 · 2 · 2 · 2." }, { wert: 12, text: "Das sind erst 2 Wochen." }, { wert: 6, text: "Das ist erst eine Woche." }, { wert: 48, text: "Das sind schon 4 Wochen." }, { wert: 9, text: "Es wird verdoppelt, jede Woche: 3, 6, …" }, { wert: 8, text: "2³ = 8, das stimmt. Am Anfang waren es aber schon 3 m²." }, { wert: 27, text: "Du hast mal 3 gerechnet. Verdoppeln heißt mal 2." }], sonst: "Verdopple dreimal, für jede Woche einmal.", hilfen: ["Nach einer Woche: 3 · 2 = 6 m².", "Nach 2 Wochen: 6 · 2 = 12 m².", "Nach 3 Wochen: 12 · 2 = 24 m²."] },
  { text: "Nach 5 Wochen ist der ganze Teich bedeckt, alle 96 m².", frage: "Nach wie vielen Wochen war genau die Hälfte bedeckt?", einheit: "Wochen", wert: 4, tol: .001, vor: () => tb(3, 96, "nach 5 Wochen: 96 m²"), nach: () => tl(3, 48, "nach 4 Wochen: 48 m²"), ok: "Eine Woche vor dem Ende, also nach 4 Wochen: 48 m². Danach verdoppelt es sich noch einmal, und der Teich ist voll. Dann hört das Wachsen auf, denn es ist kein Platz mehr. Die Formel passt nur, solange jede Woche gleich viel Prozent dazukommen.", fehler: [{ wert: 2.5, text: "Die halbe Zeit ist nicht die halbe Fläche. In der letzten Woche verdoppelt es sich noch einmal." }, { wert: 3, text: "Nach 3 Wochen sind es 24 m². Die Hälfte von 96 m² ist mehr." }, { wert: 48, text: "48 m² sind die Hälfte. Gefragt ist, nach wie vielen Wochen." }, { wert: 1, text: "Eine Woche vor dem Ende, das stimmt. Wie viele Wochen nach dem Anfang ist das?" }], sonst: "Geh vom Ende eine Woche zurück. Was heißt „verdoppelt“ rückwärts?", hilfen: ["Die Hälfte von 96 m² sind 48 m².", "Jede Woche verdoppelt es sich. Eine Woche vor dem Ende war es also halb so viel.", "5 − 1 = 4."] }], "Frage");

/* ---------- 5 Üben ---------- */
const LEIHT = ["Ein Café", "Eine Werkstatt", "Ein Verein", "Ein Laden", "Eine Gärtnerei"], SPART = ["Lina", "Jonas", "Mia", "Emre", "Ada", "Ben"];
/* Die ersten Aufgaben gehen Schritt für Schritt. Danach kommt jede Sorte einmal allein (sortenZiel in wiederholen.js). */
const PLAN = ["vor", "rueck"], UEBEN = sortenZiel({ satz: "Zinssatz gesucht", vor: "Endkapital gesucht", jahre: "Jahre gesucht", rueck: "Anfangskapital gesucht" }); let nr = 0, fig = null;
function ueben() {
  const alt = fig, art = PLAN[nr] || UEBEN.naechste() || wuerfel(["vor", "vor", "rueck", "satz", "jahre"]), gefuehrt = nr < 2, schuld = art === "jahre" || Math.random() < .5; nr++;
  let K, p, n, E, ziel, q;
  do {
    K = wuerfel([300, 400, 700, 800, 900, 1200, 1500, 1600, 2400, 3000]); p = schuld ? wuerfel([5, 6, 8, 9, 11, 12, 13]) : wuerfel([1, 1.5, 2, 2.5, 3, 4]); n = art === "satz" ? 2 : gefuehrt ? wuerfel([2, 3]) : wuerfel([3, 4, 5, 6, 8]);
    q = rund(1 + p / 100, 4); E = K * q ** n; ziel = K * wuerfel([1.25, 1.5, 2]); if (art === "jahre") n = Math.ceil(Math.log(ziel / K) / Math.log(q) - 1e-9);
  } while ((alt && (alt.K === K || alt.p === p)) || (art === "jahre" && (n < 3 || n > 9 || ziel / (K * q ** (n - 1)) < 1.005)) || (art === "satz" && Math.abs(rund(E, 6) - rund(E)) > 1e-6));
  const wer = wuerfel(schuld ? LEIHT : SPART), Ec = rund(E), rueck = art === "rueck", P = zahl(p), qT = zahl(q, 4), qn = qT + hoch(n), Nj = jahre(n).replace("Jahre", "Jahren");
  const l = art === "vor" ? Ec : rueck ? K : art === "satz" ? p : n; fig = { art, K, p, n, l, q, erst: gefuehrt };
  const er = wer.startsWith("Eine") ? "Sie" : /^(Ein )?(Verein|Laden)/.test(wer) || ["Jonas", "Emre", "Ben"].includes(wer) ? "Er" : schuld ? "Es" : "Sie";
  const ZS = "Am Jahresende kommen die Zinsen zu den Schulden dazu.", ZG = "Die Zinsen bleiben auf dem Konto und werden mitverzinst.", regel = schuld ? `Der Zinssatz ist ${P} % im Jahr. ${ZS} ${art === "vor" ? `${n} Jahre lang zahlt ${er.toLowerCase()} nichts zurück.` : `${er} zahlt nichts zurück.`}` : `Der Zinssatz ist ${P} % im Jahr. ${ZG} ${er} lässt das Geld ${n} Jahre lang liegen.`;
  const text = art === "vor" ? (schuld ? `${wer} leiht sich ${geld(K)}. ${regel}` : `${wer} legt ${geld(K)} an. ${regel}`)
    : rueck ? (schuld ? `${wer} hat sich Geld geliehen und nichts zurückgezahlt. Der Zinssatz ist ${P} % im Jahr. ${ZS} Nach ${n} Jahren sind es ${geld(Ec)} Schulden.` : `${wer} hat Geld angelegt und liegen lassen. Der Zinssatz ist ${P} % im Jahr. ${ZG} Nach ${n} Jahren sind es ${geld(Ec)}.`)
    : art === "satz" ? (schuld ? `${wer} leiht sich ${geld(K)} und zahlt nichts zurück. ${ZS} Nach 2 Jahren sind es ${geld(Ec)} Schulden. Der Zinssatz war in beiden Jahren gleich.` : `${wer} legt ${geld(K)} an und lässt das Geld liegen. ${ZG} Nach 2 Jahren sind es ${geld(Ec)}. Der Zinssatz war in beiden Jahren gleich.`) : `${wer} leiht sich ${geld(K)}. ${regel}`;
  const frage = art === "vor" ? (schuld ? `Wie viel Euro Schulden sind es nach ${Nj}? Runde auf Cent.` : `Wie viel Euro sind es nach ${Nj}? Runde auf Cent.`) : rueck ? "Wie viel Euro waren es am Anfang?" : art === "satz" ? "Wie viel Prozent Zinsen waren es in einem Jahr?" : `Nach wie vielen ganzen Jahren sind es zum ersten Mal mehr als ${geld(ziel)} Schulden?`;
  $("ueb-gegeben").textContent = text; $("ueb-neu").classList.remove("haupt");
  let v = null; if (art === "jahre") v = versuche("u1", { K, p, ziel, text: geld(ziel), breit: n + 1 });
  const tb = `nach ${Nj}`, bild = s => { if (v) return s === "alles" && v.fertig(); const o = { K: rueck && s !== "alles" ? null : K, E: art === "vor" && s !== "alles" ? null : E, n: art === "satz" && s !== "alles" ? 0 : n, a: rueck && s !== "alles" ? "?" : geld(K), b: art === "vor" && s !== "alles" ? "?" : geld(Ec), tb, hin: s === "alles" || s === "zwei" ? `· ${qn}` : art === "satz" ? "jedes Jahr + ? %" : `jedes Jahr + ${P} % vom neuen Betrag`, rueck: rueck && s === "alles" ? `: ${qn}` : "" }; if (art === "satz" && s === "alles") o.hin = `jedes Jahr + ${P} %`;
    if (s === "eins") o.hin = "jedes Jahr · q"; s === "alles" ? paarLaeuft("u1", o, rueck ? "rueck" : "vor") : paarSteht("u1", o); };
  const G2 = rund(q * q, 6), ung = Math.abs(E - Ec) < 1e-7 ? "=" : "≈";
  const loesung = art === "vor" ? `${geld(K)} · ${qn} ${ung} ${geld(Ec)}.` : rueck ? `${geld(Ec)} : ${qn} ${Math.abs(Ec / q ** n - K) < 1e-7 ? "=" : "≈"} ${geld(K)}.` : art === "satz" ? `q = √${zahl(G2, 6)} = ${qT}. Das sind ${zahl(100 + p)} %, also ${P} % Zinsen im Jahr.` : `Nach ${jahre(n - 1).replace("Jahre", "Jahren")} sind es ${geld(rund(K * q ** (n - 1)))}, das ist noch nicht mehr als ${geld(ziel)}. Nach ${n} Jahren sind es ${geld(rund(K * q ** n))}.`;
  const hilfen = art === "satz" ? [`Wie viel-mal so hoch ist es nach 2 Jahren? ${geld(Ec)} : ${geld(K)} = ${zahl(G2, 6)}.`, `Das ist q · q. Zieh die Wurzel: √${zahl(G2, 6)} = ${qT}.`, `${qT} sind ${zahl(100 + p)} %. Das sind ${P} % mehr als 100 %.`] : v ? v.hilfen : [...(gefuehrt ? [] : [`100 % + ${P} % = ${zahl(100 + p)} %, also q = ${qT}.`]), rueck ? `Vom Anfang zum Ende ging es mal ${qn}. Zurück teilst du durch ${qn}.` : `Es sind ${n} Jahre. Rechne ${geld(K)} · ${qn}.`, loesung];
  const tol = art === "vor" ? spiel(E, n) : rueck ? spiel(K, n) : art === "satz" ? .051 : .001;
  const fehler = art === "satz" ? sieb([[(G2 - 1) * 50, `Du hast ${zahl((G2 - 1) * 100, 4)} % halbiert. Im zweiten Jahr gab es aber auch Zinsen auf die Zinsen. Zieh die Wurzel.`], [(G2 - 1) * 100, "So viel Prozent sind es in beiden Jahren zusammen. Gefragt ist ein Jahr."], [100 + p, `${zahl(100 + p)} % vom Vorjahr, das stimmt. Wie viel kam dazu?`], [E - K, "So viel Euro sind dazugekommen. Gefragt sind Prozent."], [(E - K) / 2, "Gefragt sind Prozent, nicht Euro."], [G2, "So viel-mal so hoch ist es nach 2 Jahren. Zieh die Wurzel, dann hast du q."], [q, `q = ${qT} ist richtig. Wie viel Prozent Zinsen sind das?`]], p, -.009).filter(f => Math.abs(f.wert - p) > .055).map(f => ({ ...f, tol: .004 })) : v ? [] : irrwege({ K, p, n, rueck });
  const lang = () => aufgabe($("a-ueben"), { frage: (gefuehrt ? "Schritt 2 von 2: " : "") + frage, einheit: art === "satz" ? "%" : v ? "Jahre" : "€", offen: true, wert: l, tol, hilfen, fehler, ok: (gefuehrt || art === "satz" || v ? "" : `${zahl(100 + p)} % heißt mal ${qT}. `) + loesung,
    sonst: v ? v.sonst : z => art === "satz" ? "Wie viel-mal so hoch ist es nach 2 Jahren? Dann zieh die Wurzel." : rueck ? (z >= Ec ? "Es ist jedes Jahr mehr geworden. Am Anfang war es weniger." : `Mach die Probe: Rechne von ${geld(rund(z))} aus ${n} Jahre vorwärts. Kommen ${geld(Ec)} heraus?`) : z < K ? "Es wird jedes Jahr mehr. Am Ende muss es mehr sein als am Anfang." : `Rechne ${geld(K)} mal q, und das für jedes der ${n} Jahre einmal.`,
    dann: (versuch, stufe) => {
      if (art === "vor" || rueck) cent($("a-ueben"), l); bild("alles");
      UEBEN.erledigt(art, { gefuehrt, stufe });
    } });
  if (!gefuehrt) { bild("ziel"); return lang(); }
  bild("eins");
  aufgabe($("a-ueben"), { offen: true, auch: l, tolAuch: .006, frage: "Schritt 1 von 2: " + faktorFrage, einheit: "", wert: q, tol: .0004, ok: "", hilfen: faktorHilfe(p), fehler: faktorFehler(p), sonst: n => nahe(n, l, tol) ? "Das ist schon das Endergebnis. Schreib hier noch q hin." : "Wie viel Prozent sind es nach einem Jahr? Schreib das als Kommazahl.",
    dann: () => { const w = lies($("a-ueben").querySelector("input").value), schon = !nahe(w, q, .0004); fig.erst = false; bild("zwei"); $("ueb-gegeben").innerHTML = `${text} <strong class="gut">Der Zinsfaktor ist q = ${qT}.</strong>`; lang(); if (schon) return vorab($("a-ueben"), w); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.erst ? fig.q : fig.l; // für tools/pruefen.mjs

/* ---------- 6 Erwisch ihn ---------- */
paarSteht("e1", { K: 1000, E: 11000, a: "1000 €", b: "11\u00a0000 €?", tb: "nach 10 Jahren" });
erwisch([["Zu 100 % kommen jedes Jahr 10 % dazu. Also ist q = 1,1.", "Diese Zeile stimmt: 110 : 100 = 1,1."], ["Es sind 10 Jahre. Ich rechne 1000 € · 1,1¹⁰.", "Diese Zeile stimmt. 10 Jahre lang geht es jedes Jahr mal 1,1."], ["1,1¹⁰ = 1,1 · 10 = 11", null], ["1000 € · 11 = 11\u00a0000 €", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "1,1¹⁰ heißt 10-mal die 1,1, immer mit mal: 1,1 · 1,1 · … · 1,1", 4: "" }, tipp: "Was heißt die kleine Zahl oben? Denk an 2³ = 2 · 2 · 2.", ok: "1,1¹⁰ heißt nicht 1,1 · 10. Die 1,1 steht 10-mal da: 1,1 · 1,1 · … · 1,1." });

const TU = { w: alleW, unten: [..."0123456789", "10"], max: KN10 };
aufgabe($("a-stapel"), { frage: "Wie hoch sind die Schulden nach 10 Jahren? Runde auf Cent.", einheit: "€", wert: rund(KN10), tol: spiel(KN10, 10), ok: "1000 € · 1,1¹⁰ ≈ 2593,74 €. Das sind fast 600 € mehr, als der Professor am Anfang gedacht hat. Darum steckte er in der Lampe.", fehler: [{ wert: 11000, text: "Das ist sein Ergebnis. 1,1¹⁰ heißt aber nicht 1,1 · 10.", tol: .3 }, ...irrwege({ K: 1000, p: 10, n: 10 }).filter(f => Math.abs(f.wert - 11000) > 1)], sonst: "Jedes Jahr mal 1,1, und das 10-mal. Nimm die Taste für „hoch“.", hilfen: ["100 % + 10 % = 110 %, also q = 1,1.", "Es sind 10 Jahre: 1000 € · 1,1¹⁰.", "Der Taschenrechner zeigt 2593,742… Gerundet: 2593,74."],
  dann: () => { cent($("a-stapel"), rund(KN10)); if (tipp) $("a-stapel").querySelector(".antwort p").insertAdjacentHTML("beforeend", tipp.includes("2600") ? " So hast du es am Anfang vermutet." : ` Vermutet hattest du ${tipp}.`); saeulenLaeuft("e2", { ...TU, oben: ["1000 €", ...Array(9).fill(""), "2593,74 €"], ab: 1, dauer: 420 }, 4700); } });
saeulenSteht("e2", { ...TU, w: [1000].concat(Array(10).fill(null)), oben: ["1000 €", ...Array(9).fill(""), "?"] });

/* Schluss: Der Stapel ist weg, jetzt ist die Lampe zu hoch */
{ const s = $("szene-ende").appendChild(el("svg")), z = stube(s, { sag: "Der Stapel Schulden ist weg. Professor Daumen steht auf dem Boden. Die Lampe hängt hoch über ihm. Er hält eine neue Glühbirne in der Hand und kommt nicht hin." });
  z.stapel.remove(); profHaltung(z.p, ["steht", { arm: [107, 107], hand: "faust" }]); z.p.style.transform = ort(ST.x, 372); z.q(".jahr").textContent = "12";
  const b = el("g", {}); b.innerHTML = '<circle cx="401" cy="270" r="12" fill="#fff3b0" stroke="#8a6a3e" stroke-width="3"/><path d="M396 283h10v8h-10z" fill="#8b8fa0" stroke="#24221f" stroke-width="2"/>'; s.append(b);
  $("blase-ende").textContent = "„Schulden weg. Jetzt komme ich nicht mehr an die Lampe.“"; $("blase-ende").hidden = false; }

/* Rechnungen, „12 %“ und „60 €“ brechen nicht mitten in der Zeile um */
const fest = wo => { wo.querySelectorAll?.('input[aria-label="Deine Antwort in "],input[aria-label="Deine Antwort in -mal"]').forEach(e => e.setAttribute("aria-label", "Deine Antwort")); const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/(\d|€|%|q|m²|[⁰-⁹²³]) ([+−·:=≈]) (?=[\dq?√])/g, "$1\u00a0$2\u00a0").replace(/([\d?…]) (?=€|%|m²|Jahr|Woche)/g, "$1\u00a0").replace(/-mal/g, "\u2011mal").replace(/\b([qnp]) = (?=[\d(√])/g, "$1\u00a0=\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-jahre", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen", satz: "„11 000 €. Dann stecke ich nicht in der Lampe, sondern im Dach.“" });
starten();
