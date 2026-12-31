/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const X0 = 40, BREIT = 640, px = p => X0 + p / 100 * BREIT;
const menge = (n, e = "€") => { const t = Number.isInteger(rund(n, 6)) ? zahl(n) : n.toFixed(e === "€" ? 2 : 1); return e === "€" ? "€" + t : t + (e ? " " + e : ""); };
const proz = p => zahl(p) + "%";
function balken(svg, { marken, fuell = 0, teile = 0, name = "euros", weg = 0, wegText = "", sag }) {
  const O = 92, H = 50, M = O + H, U = M + H; svg.setAttribute("viewBox", "0 0 720 288"); svg.replaceChildren(); const add = e => svg.append(e);
  for (const [y, f] of [[O, "var(--klein)"], [M, "var(--gross)"]]) {
    add(el("rect", { x: X0, y, width: BREIT, height: H, fill: f, "fill-opacity": .08 }));
    if (fuell) add(el("rect", { x: X0, y, width: fuell / 100 * BREIT, height: H, fill: f, "fill-opacity": .42 }));
    if (teile) for (let i = 1; i < teile; i++) add(linie([px(i * 100 / teile), y], [px(i * 100 / teile), y + H], { stroke: f, "stroke-width": teile > 20 ? 1 : 1.5, opacity: teile > 20 ? .5 : .7 }));
  }
  if (weg) for (let x = px(100 - weg); x < px(100) - 4; x += 16) add(linie([x, U], [Math.min(px(100), x + 34), U - Math.min(px(100) - x, 34) / 34 * 2 * H], { stroke: "var(--leise)", "stroke-width": 2, opacity: .7 }));
  for (const [y, f] of [[O, "var(--klein)"], [M, "var(--gross)"]]) add(el("rect", { x: X0, y, width: BREIT, height: H, fill: "none", stroke: f, "stroke-width": 3 }));
  const mitte = weg ? px((100 - weg) / 2) : fuell > 50 ? px(fuell / 2) : px((100 + fuell) / 2);
  add(schrift([mitte, O + H / 2 + 1], name, "sp")); add(schrift([mitte, M + H / 2 + 1], "percent", "sp"));
  if (weg && wegText) add(schrift([px(100 - weg / 2), M + H / 2 + 1], wegText, "sp"));
  const m = [...marken].sort((a, b) => a.p - b.p), w = m.map(a => Math.max(String(a.oben || "").length, String(a.unten || "").length, 2) * 19), lx = m.map((a, i) => Math.min(Math.max(px(a.p), w[i] / 2), 712 - w[i] / 2));
  for (let i = 1; i < m.length; i++) lx[i] = Math.max(lx[i], lx[i - 1] + (w[i] + w[i - 1]) / 2 + 24);
  for (let i = m.length - 1, r = 718; i >= 0; i--) { lx[i] = Math.min(lx[i], r - 6 - w[i] / 2); r = lx[i] - w[i] / 2 - 10; }
  m.forEach((a, i) => {
    const x = px(a.p), t = (txt, y, kl) => add(schrift([lx[i], y], txt, txt === "?" ? "fr" : String(txt).endsWith("?") ? "t-z" : kl));
    add(el("path", { d: `M${lx[i]} ${a.oben ? 52 : O}L${x} ${a.oben ? O - 12 : O}V${a.unten ? U + 12 : U}${a.unten ? `L${lx[i]} ${U + 40}` : ""}`.replace(/^M\S+ 92L/, "M"), fill: "none", stroke: "var(--text)", "stroke-width": 3, "stroke-linejoin": "round" }));
    if (a.oben) t(a.oben, 30, "t-klein"); if (a.unten) t(a.unten, U + 62, "t-gross");
  });
  const les = s => s === "?" ? "unknown" : s || "not labeled";
  svg.setAttribute("aria-label", sag || `Bar with ${name} on top and percents below. ` + m.map(a => `${les(a.oben)} on top, ${les(a.unten)} below.`).join(" ") + (weg ? ` On the right, ${weg} percent come off.` : ""));
}
const WORTE = (svg, name, p = 40, sag = "Empty bar. The words part and whole are on top, percent and 100% are below.") => balken(svg, { name, fuell: p, marken: [{ p, oben: "Part", unten: "Percent" }, { p: 100, oben: "Whole", unten: "100%" }], sag });
function hundert(svg, bunt, rest) {
  svg.setAttribute("viewBox", "0 0 720 210"); svg.replaceChildren(); const add = e => svg.append(e), y = 80, h = 74;
  add(el("rect", { x: X0, y, width: BREIT, height: h, fill: "var(--gross)", "fill-opacity": .06 })); add(el("rect", { x: X0, y, width: bunt / 100 * BREIT, height: h, fill: "var(--gross)", "fill-opacity": .5 }));
  for (let i = 1; i < 100; i++) add(linie([px(i), y], [px(i), y + h], { stroke: "var(--gross)", "stroke-width": i % 10 ? 1 : 3 }));
  add(el("rect", { x: X0, y, width: BREIT, height: h, fill: "none", stroke: "var(--gross)", "stroke-width": 3 }));
  for (const [a, b, t] of [[0, bunt, proz(bunt)], [bunt, 100, rest]]) {
    add(el("path", { d: `M${px(a) + 3} 70V58H${px(b) - 3}V70`, fill: "none", stroke: "var(--text)", "stroke-width": 3 })); add(schrift([px((a + b) / 2), 30], t, t === "?" ? "fr" : "t-gross"));
  }
  add(schrift([360, 184], "100%", "t-gross"));
  svg.setAttribute("aria-label", `Bar made of 100 equal pieces. ${bunt} pieces are colored, that is ${bunt}%. ${rest === "?" ? "We want the empty part." : `The empty part is ${rest}.`}`);
}
const vorab = (ziel, n) => { ziel.querySelector("input").value = zahl(n); ziel.querySelector("form").requestSubmit(); };
function reihe(ziel, schritte, zaehlen = true) {
  let i = 0;
  const los = () => {
    const s = schritte[i], letzte = i === schritte.length - 1; s.vor?.();
    const frage = (zaehlen ? `<span class="neben">Question ${i + 1} of ${schritte.length}</span><br>` : "") + (s.text ? `<span class="story">${s.text}</span>` : "") + s.frage;
    const geschafft = () => {
      if (!letzte && s.auch != null && nahe(liesEn(ziel.querySelector("input").value), s.auch, .006)) { i++; los(); return vorab(ziel, s.auch); }
      s.nach?.(); if (letzte) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = s.weiter || "Next question";
      b.onclick = () => { i++; los(); const f = ziel.querySelector("input, .auswahl button"); f?.focus({ preventScroll: true }); ziel.closest(".seite").querySelector(".rahmen").scrollIntoView({ block: "nearest" }); };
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
function irrwege(art, { G, W, p, e = "€" }) {
  const wo = e === "€" ? "euros" : e, soll = { teil: W, prozent: p, ganz: G, rabatt: G - W }[art], alle = {
    teil: [[p, `${p} is the percent. That is not the number of ${wo} yet. Work out how much 1% is.`], [G / p, `You divided by ${p}. To get 1%, you calculate ${zahl(G)} ÷ 100.`], [G - p, `You subtracted ${p}. But ${p}% is not the same as ${p} ${wo}.`],
      [G / 100, "That is only 1%."], [G - W, "That is the rest. The question asks for the part."], [G / 10, "That is 10%."], [G * p, "You multiplied, but you still have to divide by 100."]],
    prozent: [[W, `${W} is the part, counted in ${wo}. We want a percent.`], [G / W, "You switched the part and the whole. Ask: how many times does 1% fit into the part?"], [G / W * 100, "You switched the part and the whole. The part is smaller than the whole, so it is less than 100%."], [100 - p, "That is the percent still missing to make the whole."],
      [G - W, `That is the rest in ${wo}. We want a percent.`], [G / 100, `That many ${wo} make up 1%. How many times does that fit into the part?`], [W / 100, `You calculated ${zahl(W)} ÷ 100. But 100% is ${zahl(G)}. Calculate ${zahl(G)} ÷ 100.`], [W / G, "That is the part divided by the whole. Multiply by 100 to get the percent."], [W * G / 100, "You multiplied. Ask: how many times does 1% fit into the part?"]],
    ganz: [[W * p / 100, `You used the part as the whole. But ${W} is only ${p}%. We want 100%.`], [W / p, "That is 1%. We want 100%."], [W * p, `You multiplied by ${p}. To get 1%, you have to divide by ${p}.`], [W + p, "You can’t add a percent and an amount."], [G - W, "That is the rest that is still missing. The part belongs to the whole, too."],
      [W, `${W} is only ${p}%. We want 100%.`], [W * 100, `You multiplied by 100. But ${W} is ${p}%, not 1%.`], [W / 100, `You divided by 100. But ${W} is ${p}%, not 100%.`], [100, "100% is the whole as a percent. How much is that in " + wo + "?"], [p, `${p} is the percent.`]],
    rabatt: [[W, "That is the discount. This much comes off. The question asks what you still pay."], [G - p, `You subtracted €${p}. But it is ${p}%, not €${p}.`], [G / p, `You divided by ${p}. To get 1%, you calculate ${zahl(G)} ÷ 100.`], [100 - p, `That is the percent you still pay. How many euros is that?`], [p, `${p} is the percent. We want euros.`], [G + W, "You added the discount. But it comes off."], [G / 100, "That is 1%."]]
  }[art];
  return alle.filter(([w], i) => Math.abs(w - soll) > .03 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) < 1e-6)).map(([wert, text]) => ({ wert, text, tol: .011 }));
}
const FILMTEXT = "Professor Thumb wants to take a bath. He wants his tub to be 40 percent full. In the rubber duck’s little tub, 4 jugs of water make 40 percent. He thinks: for me, 4 jugs are 40 percent too, and pours 4 jugs into his big tub. He sits down in it with his suit, diving mask and snorkel. The water is paper-thin, and the duck tips over. On the card, “4 jugs = 40%” is crossed out for the big tub, where it is less than 40%. In the end he asks himself: 40 percent. Of what?";
function schlussbild(ziel, blase, fertig = () => {}) { filmLauf++; blase.hidden = true; ziel.innerHTML = `<img class="film3d" src="../../assets/filme/prozent-1-ende.jpg" width="780" height="520" alt="${FILMTEXT}">`; fertig(); }
const LILA40 = "#8a1660", MESSING = "#c9a24a";
function wanne(add, x, y, b, voll, seite = 1) {
  const h = b * .257, w = b / 440, r = seite > 0 ? x + b : x, k = seite * w, rohr = `M${r} ${y - h}v${-44 * w}q0 ${-26 * w} ${-26 * k} ${-26 * w}t${-26 * k} ${26 * w}`;
  for (const [f, d] of [["#7a5c1a", 15], [MESSING, 9]]) add(el("path", { d: rohr, fill: "none", stroke: f, "stroke-width": d * w }));
  for (const q of [.1, .9]) add(el("path", { d: `M${x + b * q - 13 * w} ${y}h${26 * w}l${-6 * w} ${24 * w}h${-14 * w}Z`, fill: MESSING, stroke: "#7a5c1a", "stroke-width": 2 }));
  if (voll) { add(el("rect", { x, y: y - h * voll, width: b, height: h * voll, fill: "#3f9fe0", opacity: .8 })); add(linie([x, y - h * voll], [x + b, y - h * voll], { stroke: "#1259a8", "stroke-width": 2 })); }
  add(el("path", { d: `M${x - 2.5} ${y - h}V${y + 2.5}H${x + b + 2.5}V${y - h}`, fill: "none", stroke: "#5f7480", "stroke-width": 5 }));
  add(linie([x - 9 * w, y - h], [x + b + 9 * w, y - h], { stroke: "#5f7480", "stroke-width": 20 * w, "stroke-linecap": "round" })); add(linie([x - 9 * w, y - h], [x + b + 9 * w, y - h], { stroke: "#fff", "stroke-width": 20 * w - 5, "stroke-linecap": "round" }));
}
const wannenlinie = (add, x, y, b, wo) => { const Y = y - b * .257 * .4; add(linie([x - 10, Y], [x + b + 10, Y], { stroke: LILA40, "stroke-width": 4, "stroke-dasharray": "11 7" })); const t = add(schrift([wo, Y], "40%", "t-klein")); t.style.setProperty("fill", LILA40, "important"); };
const badeente = (x, y, m, dreh = 0) => `<g transform="translate(${x} ${y}) scale(${m}) rotate(${dreh})" stroke="#6b4a08" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M-24-14Q-28 5-8 6H12Q30 4 30-24Q20-14 8-18Q-8-24-24-14Z" fill="#f7c600"/><path d="M-2-10Q10-16 19-10Q14 0 4-1Q-2-3-2-10Z" fill="#e8ae00"/><circle cx="-13" cy="-29" r="15.5" fill="#f7c600"/><path d="M-26-27Q-40-30-42-24Q-36-22-28-22Q-36-20-37-17Q-28-15-23-21Z" fill="#e8730c"/><circle cx="-16" cy="-33" r="3" fill="#1d1a19" stroke="none"/></g>`;
const TAUCHER = `<g transform="translate(0 37) rotate(6)" fill="none"><path transform="translate(0 -13)" d="M-20-123H12Q17-123 16-114Q15-105 7-106L-2-110L-11-106Q-20-105-21-114Q-22-123-20-123Z" fill="#a8ecf0" fill-opacity=".45" stroke="#1b7a5f" stroke-width="3.4" stroke-linejoin="round"/><path d="M-4-96Q8-88 18-98Q24-106 23-160" stroke="#f08a1c" stroke-width="4.6" stroke-linecap="round"/><path d="M23-160v-9" stroke="#2b2b2e" stroke-width="5.6"/></g>`;
function bad(svg, { klein = false, voll = .02, unten = null, sag }) {
  svg.classList.add("zimmer"); const Y = 330, B = klein ? 392 : 440, x = klein ? 304 : 124; svg.setAttribute("viewBox", `0 0 720 ${unten ? 486 : 384}`); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", sag); svg.replaceChildren();
  const add = e => (svg.append(e), e), html = t => { add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" })).innerHTML = t; };
  add(el("rect", { width: 720, height: 300, fill: "#dfeeee" })); for (let i = 1; i < 12; i++) add(linie([i * 60, 0], [i * 60, 298], { stroke: "#fff", "stroke-width": 2 })); for (let i = 1; i < 5; i++) add(linie([0, i * 60], [720, i * 60], { stroke: "#fff", "stroke-width": 2 }));
  add(el("rect", { y: 298, width: 720, height: 86, fill: "#dcc3a0" })); if (unten) add(el("rect", { y: 384, width: 720, height: 102, fill: "#fff" }));
  add(el("rect", { x, y: Y - B * .257, width: B, height: B * .257, fill: "#fff" }));
  if (profAn) html(`<g transform="translate(${x + B * .66} ${Y - 9}) scale(${B / 205})">${profBild(["sitzt", { gesicht: "stolz" }])}${TAUCHER}</g>`);
  if (voll < .3) html(badeente(x + 70, Y - 48, 1.1, 172)); else html(badeente(x + 66, Y - B * .257 * voll - 2, 1.15));
  wanne(add, x, Y, B, voll); wannenlinie(add, x, Y, B, klein ? 259 : 62);
  if (klein) { add(el("rect", { x: 84, y: Y + 16 - B / 2.714 * .257, width: B / 2.714, height: B / 2.714 * .257, fill: "#fff" })); wanne(add, 84, Y + 16, B / 2.714, .4, -1); wannenlinie(add, 84, Y + 16, B / 2.714, 38); for (const [u, v, t] of [[156, Y - 62, "4 jugs"], [386, Y - 142, "also 4 jugs"]]) add(schrift([u, v], t, "")).style.cssText = "font-size:26px;font-weight:700;fill:#24221f"; }
  unten?.forEach(([u, o, z]) => { add(schrift([u, 406], o, "t-klein")); add(schrift([u, 452], z, z.startsWith("?") ? "fr" : "t-gross")); });
}
beimZeigen["wanne-1"] = einmal(filmBuehne($("wanne-1"), szeneFilm("prozent-1", FILMTEXT, schlussbild)));
const bildAnfang = () => bad($("b1"), { klein: true, sag: "On the left, the little tub: the water from 4 jugs reaches right up to the 40% line. On the right, the big tub: the water from 4 jugs barely covers the bottom, and the 40% line is far above it. Professor Thumb sits in it with a diving mask and snorkel, and the duck has tipped over." }); bildAnfang();
auswahl($("a-wovon"), { frage: "The 4 jugs were 40% of what?", antworten: [
  ["of the little tub", true, "There, the whole was the little tub. His tub is a different whole. At the end you will work out what percent of it is full."],
  ["of the big tub", false, "Look at the purple line in the big tub: the water is far below it. There, 4 jugs are much less than 40%."],
  ["of both tubs", false, "The professor thought so, too. But the tubs are different sizes: the little one holds 10 L, his holds 200 L. So 4 jugs in his tub are much less than 40%."]] });
hundert($("b2"), 30, "?");
aufgabe($("a-hundert"), { frage: "30% is colored. What percent is empty?", einheit: "%", wert: 70, dann: () => hundert($("b2"), 30, "70%"),
  ok: "100 − 30 = 70. Colored and empty together always make 100%.",
  fehler: [{ wert: 30, text: "30% is colored. The question asks for the empty part." }, { wert: 7, text: "7 big sections are empty. But each one has 10 small pieces." }, { wert: 100, text: "100% is the whole bar. But part of it is colored." }],
  sonst: "Both parts together make 100%.", hilfen: ["The whole bar is 100%.", "30% of it is colored. The rest is empty.", "100 − 30 = 70."] });
const stuecke = (svg, t, n, p, text, ms) => anlegen(t, n, 400, ms, (i, wo) => { const x = px(wo * p); svg.append(el("rect", { x, y: 92, width: p / 100 * BREIT, height: 100, fill: "var(--klein)", "fill-opacity": .12, stroke: "var(--text)", "stroke-width": 4 }), schrift([x + p / 200 * BREIT, 118], Number.isInteger(wo) ? text : "", "sp t-klein")); });
const V = (x, y) => ({ fuell: 25, teile: 4, marken: [{ p: 25, oben: x, unten: "25%" }, { p: 50, oben: "€40", unten: "50%" }, { p: 100, oben: "€80", unten: "100%" }] });
balken($("b3"), V("?"));
aufgabe($("a-viertel"), { frage: "A pair of headphones costs €80. Half of the price is 50%, which is €40. How many euros is 25%?", einheit: "€", wert: 20, dann: () => bewegung($("b3"), 3200, t => {
    balken($("b3"), { ...V("€20"), name: "", sag: "Bar with euros on top and percents below. The 25% piece fits in 4 times, and each time it is €20. 50% is €40, 100% is €80." }); stuecke($("b3"), t, 4, 25, "€20", 900);
  }, 70),
  ok: "25% is half of 50%. So it is also half of €40: €20. 25% is always a quarter of the whole: 80 ÷ 4 = 20.",
  fehler: [{ wert: 40, text: "€40 is 50%. The question asks for 25%." }, { wert: 10, text: "You took half one time too many. 25% is half of 50%." }, ...irrwege("teil", { G: 80, W: 20, p: 25 })],
  sonst: "Compare 25% with 50%.", hilfen: ["50% is €40.", "25% is half of 50%. So take half of the euros, too.", "40 ÷ 2 = 20."] });
const Z = (x, m = []) => ({ fuell: 30, teile: 10, marken: [...m, { p: 30, oben: x, unten: "30%" }, { p: 100, oben: "€70", unten: "100%" }] });
balken($("b4"), Z("?"));
aufgabe($("a-zehn"), { frage: "A sweater costs €70. The bar has 10 equal pieces, and each one is 10%. How many euros is 30%?", einheit: "€", wert: 21, dann: () => bewegung($("b4"), 2600, t => { balken($("b4"), Z(t < 2150 ? "?" : "€21", [{ p: 10, oben: "€7", unten: "10%" }])); stuecke($("b4"), t, 3, 10, "€7", 1000); }, 57),
  ok: "10% is €70 ÷ 10 = €7. 30% is 3 of these pieces: 3 × €7 = €21.",
  fehler: irrwege("teil", { G: 70, W: 21, p: 30 }).map(f => f.wert === 7 ? { ...f, text: "€7 is only 10%. You need 3 of these pieces." } : f),
  sonst: "How many euros is one piece? How many pieces do you need?", hilfen: ["All 10 pieces together are €70.", "One piece is €70 ÷ 10 = €7. That is 10%.", "30% is 3 pieces: 3 × 7 = 21."] });
const E1 = x => ({ marken: [{ p: 1, oben: x, unten: "1%" }, { p: 100, oben: "€400", unten: "100%" }], fuell: 1, teile: 100 });
balken($("b5"), E1("?"));
aufgabe($("a-eins"), { frage: "A tablet costs €400. How many euros is 1% of the price?", einheit: "€", wert: 4, dann: () => balken($("b5"), E1("€4")),
  ok: "100 equal pieces together are €400. One of them is €400 ÷ 100 = €4. So to find 1%, you always divide the whole by 100.",
  fehler: [{ wert: 40, text: "€40 is 10%. For 1% you need one of 100 pieces." }, { wert: 1, text: "1% is not €1. It is one hundredth of the price." }, { wert: 400, text: "€400 is the full price, so it is 100%." }, { wert: 100, text: "€100 is a quarter of the price, so it is 25%." }],
  sonst: "Split €400 into 100 equal pieces.", hilfen: ["The whole is €400. It has 100 equal pieces.", "1% is one of them. So you split €400 into 100 pieces.", "400 ÷ 100 = 4."] });
balken($("g1"), { fuell: 25, marken: [{ p: 25, oben: "Part: €15", unten: "25%" }, { p: 100, oben: "Whole: €60", unten: "100%" }], sag: "Bar: the whole is 60 euros, so 100%. The part is 15 euros, so 25%." });
const GESUCHT = { teil: "the part", prozent: "the percent", ganz: "the whole" };
const FALSCH = {
  teil: { prozent: "The percent is already in the problem. Look for the % sign.", ganz: "The whole is already in the problem. Ask: percent of what?" },
  prozent: { teil: "The part is already in the problem.", ganz: "The whole is already in the problem. Ask: what is it a part of?" },
  ganz: { teil: "The part is already in the problem. It goes with the percent.", prozent: "The percent is already in the problem. Look for the % sign." }
};
const wasFehlt = (art, text, ok, bild) => ({ text, frage: "What are we looking for?", vor: () => WORTE($("g2"), bild.name || "euros", bild.fuell), nach: () => balken($("g2"), bild), antworten: ["teil", "prozent", "ganz"].map(a => [`We want ${GESUCHT[a]}.`, a === art, a === art ? ok : FALSCH[art][a]]) });
reihe($("a-gesucht"), [
  wasFehlt("teil", "A jacket costs €90. You pay 10% of that right away. How many euros do you pay right away?", "You know the whole: €90. You know the percent too: 10%. The part is missing.", { fuell: 10, marken: [{ p: 10, oben: "?", unten: "10%" }, { p: 100, oben: "€90", unten: "100%" }] }),
  wasFehlt("prozent", "A box holds 50 raffle tickets. 5 of them win. What percent of the tickets win?", "The whole is all 50 tickets, and the part is 5. The percent is missing.", { name: "tickets", fuell: 10, marken: [{ p: 10, oben: "5", unten: "?" }, { p: 100, oben: "50", unten: "100%" }] }),
  wasFehlt("ganz", "20% of a class come by bike. That is 6 children. How many children are in the class?", "6 children are the part, and that is 20%. The whole class is missing.", { name: "children", fuell: 20, marken: [{ p: 20, oben: "6", unten: "20%" }, { p: 100, oben: "?", unten: "100%" }] }),
  wasFehlt("teil", "75% of a movie is over. The whole movie is 120 minutes long. How many minutes have passed?", "The whole is 120 minutes, and you also know 75%. The part is missing.", { name: "minutes", fuell: 75, marken: [{ p: 75, oben: "?", unten: "75%" }, { p: 100, oben: "120", unten: "100%" }] })]);
const GANZ = (oben, name, sag) => () => balken($("g3"), { name, marken: [{ p: 100, oben: "Whole: " + oben, unten: "100%" }], sag });
const wovon = (text, antworten, danach, name) => ({ text, frage: "What is the whole here, the 100%?", vor: GANZ("?", "", "Empty bar. It says 100% at the bottom right, with a question mark above it."), nach: GANZ(danach, name, `Bar. 100% is: ${danach}.`), antworten });
reihe($("a-ganzes"), [
  wovon("300 people came to the school fair. There were 40 raffle tickets. 10 of them won. What percent of the tickets won?", [
    ["300 people", false, "300 is the biggest number. But the question asks for a percent of the tickets, not of the people."], ["40 tickets", true, "It is about a percent of the tickets. All the tickets together are the whole."], ["10 tickets", false, "10 tickets won. That is only part of all the tickets."]], "40 tickets", "tickets"),
  wovon("15 children can already swim. The whole class has 25 children. What percent of the class can swim?", [
    ["15 children", false, "15 comes first in the problem. But it is only the part of the class that can swim."], ["25 children", true, "It is about a percent of the class. The whole class is 25 children."], ["40 children", false, "You added. But the 15 children are already among the 25."]], "25 children", "children"),
  wovon("Mia has saved €20. That is 50% of Tom’s money. How much money does Tom have?", [
    ["Mia’s money", false, "Mia’s €20 is only 50%. Percent of what? It says so right after “50% of.”"], ["Tom’s money", true, "It says: 50% of Tom’s money. So Tom’s money is the whole, even though you don’t know the number yet."], ["The money of both together", false, "Nothing is said about both together. Read what comes right after “50% of.”"]], "Tom’s money", "euros")]);
const drei = (svg, k, [p, a, b], g, mehr = {}) => balken(svg, { fuell: p, marken: [...(k === null ? [] : [{ p: 1, oben: k, unten: "1%" }]), { p, oben: a, unten: b }, { p: 100, oben: g, unten: "100%" }], ...mehr });
drei($("r1"), "€4", [7, "?", "7%"], "€400");
aufgabe($("a-teil"), { frage: "A tablet costs €400. 1% of the price is €4. How many euros is 7% of the price?", einheit: "€", wert: 28, dann: () => drei($("r1"), "€4", [7, "€28", "7%"], "€400"),
  ok: "7% is 7 times as much as 1%: 7 × 4 = 28.", fehler: [{ wert: 11, text: "You calculated 4 + 7. But 7% is 7 pieces of €4 each." }, ...irrwege("teil", { G: 400, W: 28, p: 7 })],
  sonst: "7% is 7 small pieces. Each one is €4.", hilfen: ["1% is €4.", "7% is 7 of these pieces. So multiply.", "7 × 4 = 28."] });
drei($("r2"), null, [6, "?", "6%"], "€300");
$("heft-1").innerHTML = heftSchritte([
  ["Percent of what? Of the price. So the full price is 100%.", "100% is €300"],
  ["The full price has 100 equal pieces. One of them is 1%. Calculate €300 ÷ 100.", "1% is €300 ÷ 100 = €3"],
  ["You need 6 of these pieces. Multiply by 6.", "6% is €3 × 6 = €18"],
  ["Write an answer. €18 is much less than €300. That fits with 6%.", "I already have €18."]]);
drei($("r3"), "€6", [12, "€72", "?"], "€600");
aufgabe($("a-prozent"), { frage: "A bike costs €600. 1% of the price is €6. Ben is saving up for it and already has €72. What percent of the price is that?", einheit: "%", wert: 12, dann: () => drei($("r3"), "€6", [12, "€72", "12%"], "€600"),
  ok: "Each piece of €6 is 1%. €72 holds 72 ÷ 6 = 12 pieces. So it is 12%.", fehler: [{ wert: 432, text: "You calculated 72 × 6. Ask: how many times does €6 fit into €72?" }, { wert: 66, text: "You calculated 72 − 6. Ask: how many times does €6 fit into €72?" }, ...irrwege("prozent", { G: 600, W: 72, p: 12 })],
  sonst: "How many times does €6 fit into €72?", hilfen: ["€6 is 1%.", "How many times does €6 fit into €72? That is the percent.", "72 ÷ 6 = 12."] });
drei($("r4"), null, [15, "€30", "?"], "€200");
$("heft-2").innerHTML = heftSchritte([
  ["Percent of what? Of the price. So the full price is 100%.", "100% is €200"],
  ["First you look for 1%. Calculate €200 ÷ 100.", "1% is €200 ÷ 100 = €2"],
  ["How many times does €2 fit into €30? Calculate €30 ÷ €2.", "€30 ÷ €2 = 15"],
  ["€2 fits in 15 times. Each time it is 1%.", "I already have 15% of the price."]]);
const ES = (a, b) => drei($("r5"), a, [8, "€40", "8%"], "Price: " + b);
reihe($("a-ganz"), [
  { text: "Emma is saving up for an e-scooter. She already has €40. That is 8% of the price. How much does the e-scooter cost?", frage: "Step 1 of 2: How many euros is 1%?", einheit: "€", wert: 5, auch: 500, weiter: "Step 2", vor: () => ES("?", "?"), nach: () => ES("€5", "?"),
    ok: "8 pieces together are €40. One piece is €40 ÷ 8 = €5. Here you divide by 8, because €40 is 8% and not 100%.",
    fehler: [{ wert: .4, text: "You divided by 100. But €40 is not 100%, it is 8%." }, { wert: 320, text: "You multiplied. But 1% is less than 8%." }, { wert: 32, text: "You calculated 40 − 8. The €40 is split into 8 equal pieces." }],
    sonst: "The €40 is split into 8 equal pieces.", hilfen: ["8% is 8 small pieces. Together they are €40.", "Split €40 into 8 pieces.", "40 ÷ 8 = 5."] },
  { text: "Emma has €40. That is 8% of the price. 1% is €5.", frage: "Step 2 of 2: How much does the e-scooter cost?", einheit: "€", wert: 500, vor: () => ES("€5", "?"), nach: () => ES("€5", "€500"),
    ok: "The full price is 100%, so 100 pieces of €5 each: 100 × 5 = 500.", fehler: irrwege("ganz", { G: 500, W: 40, p: 8 }), sonst: "The full price is 100%. How many €5 pieces is that?", hilfen: ["1% is €5.", "The full price is 100%. That is 100 of these pieces.", "100 × 5 = 500."] }], false);
drei($("r6"), null, [4, "€28", "4%"], "Price: ?");
$("heft-3").innerHTML = heftSchritte([
  ["Percent of what? Of the price. You don’t know it. Start with what you do know.", "4% is €28"],
  ["€28 is 4 pieces. You want one of them, so 1%. Calculate €28 ÷ 4.", "1% is €28 ÷ 4 = €7"],
  ["The whole is 100%. Multiply by 100.", "100% is €7 × 100 = €700"],
  ["Check it: 4% is much less than 100%. So the price has to be much more than €28. €700 fits.", "The price is €700."]]);
const NAMENBILD = () => balken($("n1"), { name: "children", fuell: 25, marken: [{ p: 25, oben: "part", unten: "percent" }, { p: 100, oben: "whole", unten: "100%" }] });
NAMENBILD();
const ZAHLEN = [["20", 12.5, 118, "t-klein", 25, 92], ["80", 92, 118, "t-klein", 100, 92], ["25%", 12.5, 168, "t-gross", 25, 142]];
const zahlFliegt = n => () => bewegung($("n1"), 2000, t => {
  NAMENBILD(); ZAHLEN.slice(0, n + 1).forEach(([z, p, y, kl, bis, oben], i) => {
    const e = schrift([px(p), y], z, kl); if (i === n) { const r = el("rect", { x: X0, y: oben, width: bis / 100 * BREIT, height: 50, fill: "none", stroke: kl === "t-klein" ? "var(--klein)" : "var(--gross)", "stroke-width": 3 }); $("n1").append(r, e); nameFliegt(e, t, 300, [360, 270], [r]); } else $("n1").append(e);
  });
}, 57);
const NAMEN = ["whole", "part", "percent"], heisst = (z, i, ok, f) => ({ text: "20 of 80 children come to practice. That is 25%.", frage: `What do we call ${z} here?`, nach: zahlFliegt(["the number 20", "the number 80", "the 25%"].indexOf(z)), antworten: NAMEN.map((n, j) => [n, j === i, j === i ? ok : f[j]]) });
reihe($("a-namen"), [
  heisst("the number 20", 1, "20 children come. They are only some of all the children, so this is the part.", ["The whole means everything, so all the children.", "", "The percent has the % sign. But 20 is a number of children."]),
  heisst("the number 80", 0, "80 children are all of them, so this is the whole.", ["", "The part is only some of them. But 80 is all the children.", "The percent has the % sign. But 80 is a number of children."]),
  heisst("the 25%", 2, "25% is the percent. In a formula it is often called p, so p = 25. A common way to write it: <span style='white-space:nowrap'>part = whole ÷ 100 × p.</span> That is our method: whole ÷ 100 is 1%, and then times p.", ["The whole means everything, so 80 children.", "The part is not given in percent. Here it is 20 children.", ""])]);
const SP = (svg, x) => drei(svg, null, [75, "150 GB", x], "200 GB", { name: "storage" });
SP($("w1"), "?");
reihe($("a-speicher"), [
  { frage: "What percent of the storage is used? First tap the calculation that works.", weiter: "Work it out", antworten: [
    ["200 ÷ 100 = 2, then 150 ÷ 2", true, "The whole is all of the storage, 200 GB. So 2 GB is exactly 1%. Then you ask how many times 2 GB fits into 150 GB."],
    ["150 ÷ 100 = 1.5, then 1.5 × 200", false, "Here the part and the whole are switched. 100% is all of the storage, not the used space."],
    ["200 − 150", false, "That is the free space in GB. The question asks for a percent."]] },
  { frage: "1% is 2 GB. 150 GB are used. What percent of the storage is used?", einheit: "%", wert: 75, nach: () => SP($("w1"), "75%"),
    ok: "150 ÷ 2 = 75. Quick check: 150 GB is more than half, so it has to be more than 50%.",
    fehler: [{ wert: 300, text: "You multiplied by 2. Ask: how many times does 2 GB fit into 150 GB?" }, ...irrwege("prozent", { G: 200, W: 150, p: 75, e: "GB" })], sonst: "How many times does 2 GB fit into 150 GB?", hilfen: ["1% is 200 ÷ 100 = 2 GB.", "How many times does 2 GB fit into 150 GB?", "150 ÷ 2 = 75."] }], false);
function schorle(da) {
  const svg = $("w3"), add = e => svg.append(e), b = 108, X = i => 40 + i * 133, klammer = (a, z, y, r, f) => add(el("path", { d: `M${X(a)} ${y + r}V${y}H${X(z) + b}V${y + r}`, fill: "none", stroke: f, "stroke-width": 4, "stroke-linejoin": "round" })), prozentIm = (x, y) => { const e = schrift([x, y], "20%"); e.style.cssText = "font-size:32px;fill:#24221f;stroke:none"; add(e); };
  svg.setAttribute("viewBox", "0 0 720 366"); svg.replaceChildren(); svg.setAttribute("aria-label", `Five equally full glasses: 3 with juice, 2 with water. All of them together are the whole drink, 100%. The juice is ${da ? "60%, each glass is 20%" : "unknown"}.`);
  add(schrift([(X(0) + X(2) + b) / 2, 28], da ? "Juice: 60%" : "Juice: ?%", da ? "t-klein" : "t-z")); klammer(0, 2, 56, 14, da ? "var(--klein)" : "var(--z)");
  for (let i = 0; i < 5; i++) { const x = X(i), m = x + b / 2; add(el("path", { d: `M${x + 5} 112H${x + b - 5}L${x + b - 14} 230H${x + 14}Z`, fill: i < 3 ? "#f2b544" : "#cfe8f7" })); add(el("path", { d: `M${x} 84L${x + 14} 230H${x + b - 14}L${x + b} 84`, fill: "none", stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round" })); add(schrift([m, 258], i < 3 ? "Juice" : "Water")); if (da) prozentIm(m, 172); }
  klammer(0, 4, 302, -14, "var(--gross)"); add(schrift([360, 336], "whole drink: 100%", "t-gross"));
}
schorle();
aufgabe($("a-mischung"), { frage: "What percent of the whole drink is juice?", einheit: "%", wert: 60, dann: () => schorle(true), ok: "The whole drink is 3 + 2 = 5 glasses. 1 glass is 100% ÷ 5 = 20%. The juice is 3 glasses: 3 × 20% = 60%.",
  fehler: [{ wert: 40, text: "40% of the drink is water. We are looking for the juice." }, { wert: 66.7, tol: .8, text: "You divided 2 by 3, so water by juice. But the whole is the drink: First count all the glasses." }, { wert: 150, text: "You divided 3 by 2, so juice by water. But the whole is the drink: First count all the glasses." }, { wert: 1.5, text: "You divided 3 by 2, so juice by water. But the whole is the drink: First count all the glasses." }, { wert: 20, text: "20% is only 1 glass. How many glasses are juice?" }, { wert: 3, text: "3 is the number of glasses of juice. Work out what percent 1 glass is. Then multiply by 3." }, { wert: 30, text: "1 glass is not 10%. Divide 100% by the number of all the glasses." }, { wert: 50, text: "Then there would be equal amounts of juice and water. Count the glasses." }],
  sonst: "The whole is the drink. How many glasses is that altogether? Divide 100% by that number.", hilfen: ["Count all the glasses: 3 + 2 = 5. That is the whole drink, so 100%.", "1 glass: 100% ÷ 5 = 20%.", "3 glasses of juice: 3 × 20% = 60%."] });
const RAB = (svg, G, p, x, y) => balken(svg, { fuell: 100 - p, weg: p, wegText: `− ${p}%`, marken: [{ p: 100 - p, oben: x, unten: y }, { p: 100, oben: menge(G), unten: "100%" }] });
reihe($("a-rabatt"), [
  { frage: "Step 1 of 2: What percent of the old price do you still pay?", einheit: "%", wert: 80, weiter: "Step 2", vor: () => RAB($("w2"), 60, 20, "", "?"), nach: () => RAB($("w2"), 60, 20, "", "80%"),
    ok: "The old price is 100%. 20% comes off: 100 − 20 = 80.",
    fehler: [{ wert: 20, text: "20% comes off. The question asks what you still pay." }, { wert: 48, text: "€48 is already the new price. Here the question asks for the percent first." }, { wert: 12, text: "€12 is the discount in euros. The question asks for a percent." }, { wert: 40, text: "You calculated 60 − 20. But 60 is in euros and 20 is a percent. The old price is 100%." }, { wert: 100, text: "100% is the old price. Something still comes off." }],
    sonst: "The old price is 100%. How much is left if 20% comes off?", hilfen: ["The old price is 100%.", "20% of it comes off.", "100 − 20 = 80."] },
  { frage: "Step 2 of 2: You pay 80% of €60. How many euros is that?", einheit: "€", wert: 48, vor: () => RAB($("w2"), 60, 20, "?", "80%"), nach: () => RAB($("w2"), 60, 20, "€48", "80%"),
  ok: "10% is €60 ÷ 10 = €6. 80% is 8 of these pieces: 8 × €6 = €48. Or like this: 20% is €12, and €60 − €12 = €48.",
  fehler: irrwege("rabatt", { G: 60, W: 12, p: 20 }), sonst: "How many euros is 10%? How many times do you need that?", hilfen: ["10% of €60 is €60 ÷ 10 = €6.", "80% is 8 of these pieces.", "8 × 6 = 48."] }], false);
const GESCHICHTEN = [
  { e: "€", name: "euros", g: G => `A bike costs €${G}.`, tp: p => `Lena is saving up for it. She already has ${p}% of the price.`, tw: W => `Lena is saving up for it. She already has €${W}.`, ft: "How many euros does she already have?", fp: "What percent of the price is that?", r: (W, p) => `Lena is saving up for a bike. She already has €${W}. That is ${p}% of the price.`, fg: "How many euros does the bike cost?" },
  { e: "children", name: "children", g: G => `A school has ${G} children.`, tp: p => `${p}% of them take the bus.`, tw: W => `${W} children take the bus.`, ft: "How many children take the bus?", fp: "What percent of the whole school is that?", r: (W, p) => `${W} children at a school take the bus. That is ${p}% of the whole school.`, fg: "How many children does the school have?" },
  { e: "seats", name: "seats", g: G => `A movie theater has ${G} seats.`, tp: p => `${p}% of them are taken.`, tw: W => `${W} seats are taken.`, ft: "How many seats are taken?", fp: "What percent of all the seats is that?", r: (W, p) => `At a movie theater, ${W} seats are taken. That is ${p}% of all the seats.`, fg: "How many seats does the theater have?" }];
const PLAN = ["teil", "ganz"], UEBEN = sortenZiel({ prozent: "Find the percent", teil: "Find the part", ganz: "Find the whole", rabatt: "Sale price" });
let nr = 0, fig = null;
const ganzzahl = n => Math.abs(n - Math.round(n)) < 1e-9;
function ueben() {
  const alt = fig, art = PLAN[nr] || UEBEN.naechste() || wuerfel(["teil", "ganz", "prozent", "rabatt"]), gefuehrt = nr < 2, glatt = nr < 4 || Math.random() < .6; nr++;
  let G, p, W, s;
  do {
    s = glatt && art !== "rabatt" ? wuerfel(GESCHICHTEN) : GESCHICHTEN[0];
    G = glatt ? wuerfel(art === "rabatt" ? [100, 200, 300, 400, 500] : [200, 300, 400, 500, 600, 700, 800, 900]) : wuerfel([150, 250, 350, 450, 120, 180, 240]);
    p = art === "rabatt" ? wuerfel([20, 25, 30, 40]) : gefuehrt ? wuerfel([3, 4, 6, 7, 8, 9, 11, 12]) : wuerfel([4, 6, 8, 12, 14, 15, 16, 18, 20, 24, 30, 35, 40, 45, 60, 65, 70, 80, 85]);
    W = rund(G * p / 100, 6);
  } while (!ganzzahl(W) || W === p || G / 100 === p || (alt && alt.art === art && (alt.G === G || alt.p === p)));
  const k = G / 100, e = s.e === "€" ? "€" : "", M = n => menge(n, e), wort = n => menge(n, s.e), l = { teil: W, prozent: p, ganz: G, rabatt: G - W }[art], bleibt = 100 - p; fig = { art, G, W, p, erst: gefuehrt, k };
  const bild = (stand) => {
    const z = $("s7"), eins = gefuehrt ? [{ p: 1, oben: stand === "eins" ? "?" : M(k), unten: "1%" }] : [], f = v => stand === "alles" ? v : stand === "eins" ? "" : "?";
    if (art === "rabatt") return RAB(z, G, p, stand === "alles" ? M(l) : "?", stand === "alles" ? proz(bleibt) : "");
    balken(z, { name: s.name, fuell: p, marken: [...eins, { p, oben: art === "teil" ? f(M(W)) : M(W), unten: art === "prozent" ? f(proz(p)) : proz(p) }, { p: 100, oben: art === "ganz" ? f(M(G)) : M(G), unten: "100%" }] });
  };
  const text = art === "rabatt" ? `A jacket costs €${G}. Today it is ${p}% off.` : art === "teil" ? `${s.g(G)} ${s.tp(p)}` : art === "prozent" ? (Math.random() < .5 ? `${s.g(G)} ${s.tw(W)}` : e ? `Lena is saving up for a bike. She already has €${W}. The bike costs €${G}.` : `${s.tw(W)} ${s.name === "children" ? "The whole school has" : "The whole theater has"} ${G} ${s.name}.`) : s.r(W, p);
  const frage = art === "rabatt" ? "How many euros do you pay?" : { teil: s.ft, prozent: s.fp, ganz: s.fg }[art], einheit = art === "prozent" ? "%" : s.e;
  $("ueb-gegeben").textContent = text + (gefuehrt ? " " + frage : ""); $("ueb-neu").classList.remove("haupt");
  const H1 = art === "ganz" ? [`${wort(W)} is ${p} small pieces, which is ${p}%.`, `Split it into ${p} pieces.`, `${W} ÷ ${p} = ${zahl(k)}.`] : [`The whole is ${wort(G)}. That is 100%.`, "1% is one of 100 equal pieces.", `${G} ÷ 100 = ${zahl(k)}.`];
  const einPz = `1% is ${art === "ganz" ? `${wort(W)} ÷ ${p}` : `${wort(G)} ÷ 100`} = ${wort(k)}.`;
  const ende = { teil: `${p}% is ${p} × ${wort(k)} = ${wort(W)}.`, prozent: `${W} ÷ ${menge(k, "")} = ${p}. That is how many times 1% fits into the part.`, ganz: `100% is 100 × ${wort(k)} = ${wort(G)}.`, rabatt: `${bleibt}% is ${bleibt} × ${wort(k)} = ${wort(l)}.` }[art];
  const anfang = { teil: `We want the part. The whole is ${wort(G)}, so that is 100%.`, prozent: `We want the percent. The whole is ${wort(G)}, so that is 100%.`, ganz: `We want the whole. The part is ${wort(W)}, and that is ${p}%.`, rabatt: `The old price is 100%. If ${p}% comes off, 100 − ${p} = ${bleibt}% is left.` }[art];
  const hilfen = gefuehrt ? [art === "ganz" ? "The whole is 100%. That is 100 pieces." : `${p}% is ${p} pieces.`, ende] : [anfang, einPz, ende];
  const lang = () => { aufgabe($("a-ueben"), { frage: (gefuehrt ? "Step 2 of 2: " : "") + frage, einheit, offen: true, wert: l, tol: .004, ok: `${gefuehrt || art === "rabatt" ? "" : einPz + " "}${art === "rabatt" ? anfang.split(". ")[1] + " " : ""}${ende}`, hilfen, fehler: irrwege(art, { G, W, p, e: s.e }),
    sonst: n => art === "teil" && n >= G ? "Here the part has to be smaller than the whole." : art === "ganz" && n <= W ? "Here the whole has to be bigger than the part." : art === "prozent" && n >= 100 ? "The part is smaller than the whole. So it is less than 100%." : art === "rabatt" && n >= G ? "With a discount it has to be cheaper than before." : "First work out how much 1% is.",
    dann: (versuche, stufe) => {
      bild("alles"); $("ueb-wahl").hidden = true;
      UEBEN.erledigt(art, { gefuehrt, stufe });
    } });
    if (!gefuehrt) $("a-ueben").querySelector(".hilfe").addEventListener("click", () => zeigGesucht()); };
  const chips = $("ueb-wahl").querySelector(".chips"), m = $("ueb-wahl-text"); let klar = gefuehrt || art === "rabatt";
  const zeigGesucht = () => { if (klar) return; klar = true; bild("ziel"); chips.querySelector(`[data-art=${art}]`).classList.add("ja"); m.innerHTML = `<span class="gut">We want ${GESUCHT[art]}.</span> The question mark in the bar is now in that spot.`; };
  $("ueb-wahl").hidden = klar; m.textContent = "";
  chips.replaceChildren(...[["teil", "Part"], ["prozent", "Percent"], ["ganz", "Whole"]].map(([a, t]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.dataset.art = a; b.onclick = () => { if (!klar) a === art ? zeigGesucht() : m.textContent = FALSCH[art][a]; }; return b; }));
  if (!gefuehrt) { klar ? bild("ziel") : WORTE($("s7"), s.name, p); return lang(); }
  bild("eins");
  aufgabe($("a-ueben"), { offen: true, auch: l, tolAuch: .006, frage: `Step 1 of 2: How many ${s.e === "€" ? "euros" : s.name} make up 1%?`, einheit: s.e, wert: k, tol: .004, ok: "", hilfen: H1,
    fehler: [{ wert: G / 10, text: "That is 10%. The question asks for 1%." }, ...(art === "ganz" ? [{ wert: W / 100, text: `You divided by 100. But ${W} is not 100%, it is ${p}%.` }, { wert: W * p, text: "You multiplied. But 1% is less than the part." }] : [{ wert: G / p, text: `You divided by ${p}. But ${G} is 100%. Calculate ${G} ÷ 100.` }])].filter(f => Math.abs(f.wert - k) > .01),
    sonst: art === "ganz" ? `The ${W} are split into ${p} equal pieces.` : `The ${G} are split into 100 equal pieces.`,
    dann: () => { const schon = nahe(liesEn($("a-ueben").querySelector("input").value), l, .006); fig.erst = false; bild("ziel"); $("ueb-gegeben").innerHTML = `${text} <strong class="gut">Correct, 1% is ${wort(k)}.</strong>`; lang(); if (schon) return vorab($("a-ueben"), l); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.erst ? fig.k : { teil: fig.W, prozent: fig.p, ganz: fig.G, rabatt: fig.G - fig.W }[fig.art];
drei($("e1"), null, [12, "saved: €60", "12%"], "his price: €60"); drei($("e2"), null, [12, "saved: €60", "12%"], "Price: ?");
erwisch([["The full price is 100%.", "This line is right. It is about a percent of the price."], ["12% is €60.", "This line is right. That is what the problem says."], ["1% is €60 ÷ 100 = €0.60.", null], ["100% is €0.60 × 100 = €60.", "Wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "12% is €60. So 1% is this much: €60 ÷ 12.", 4: "" }, tipp: "What percent is the €60?", ok: "€60 is only 12%, not 100%. He treated the part like the whole. That is why his bike costs only as much as he already has." });
aufgabe($("a-erwisch"), { frage: "How much does the bike really cost?", einheit: "€", wert: 500, dann: () => drei($("e2"), "€5", [12, "saved: €60", "12%"], "€500"),
  ok: "1% is €60 ÷ 12 = €5. 100% is 100 × €5 = €500.", fehler: [{ wert: 60, text: "That is his answer. But €60 is only 12% of the price." }, ...irrwege("ganz", { G: 500, W: 60, p: 12 })],
  sonst: "How many euros is 1%?", hilfen: ["€60 is 12%. That is 12 small pieces.", "1% is €60 ÷ 12 = €5.", "100% is 100 × €5 = €500."] });
const FRAGEBILD = { unten: [[110, "Water", "4 L"], [348, "in percent", "?%"], [592, "whole tub", "200 L"]], sag: "Professor Thumb sits in his tub. It has 4 liters of water in it, and the whole tub holds 200 liters. We want to know what percent that is." };
const einlaufen = t => { const u = weich(t, 1500, 2500), l = Math.round(4 + 76 * u);
  bad($("k1"), { voll: l / 200, unten: [[110, "Water", l + " L"], [348, "in percent", Math.round(l / 2) + "%"], [592, "whole tub", "200 L"]], sag: "4 liters is 2 percent of 200 liters. Then the water rises to 80 liters, which is 40 percent. The rubber duck is floating." }); };
bad($("k1"), FRAGEBILD);
aufgabe($("a-wanne"), { frage: "What percent of his tub is full?", einheit: "%", wert: 2,
  dann: () => bewegung($("k1"), 4200, einlaufen),
  ok: "The whole is his tub, 200 L. 1% of that is 2 L. 2 L fits into 4 L two times, so it is 2%. For 40% he needs 40 × 2 L = 80 L. That much is running in now.",
  fehler: [{ wert: 40, text: "40% was in the little tub. Now the whole is his tub with 200 L." }, ...irrwege("prozent", { G: 200, W: 4, p: 2, e: "L" })],
  sonst: "The whole is his tub: 200 L is 100%.", hilfen: ["The whole is his tub: 200 L is 100%.", "1% is 200 L ÷ 100 = 2 L.", "How many times does 2 L fit into 4 L? 4 ÷ 2 = 2. So it is 2%."] });
const bildSchluss = $("szene-ende").appendChild(el("svg")), bildEnde = () => { bad(bildSchluss, { voll: .4, sag: "The water is right at the 40 percent line. Professor Thumb sits in the tub with a diving mask and snorkel, and the rubber duck is floating." }); $("blase-ende").hidden = !profAn; };
$("blase-ende").textContent = "“I carried 80 jugs. Now I really need a bath.”"; bildEnde();
$("prof-aus").addEventListener("click", () => setTimeout(() => { bildAnfang(); bildEnde(); if ($("a-wanne").querySelector(".geloest")) einlaufen(9e9); else bad($("k1"), FRAGEBILD); }));
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/(\d|children|seats) ([+−×÷=]) (?=[\d?])/g, "$1\u00a0$2\u00a0").replace(/([\dp]) (?=€|%|GB|m²|L\b)/g, "$1\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
nachAntwort("a-prozent", { satz: "“12% of the bike. That only gets me the seat.”" });
nachHilfe("a-rabatt", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“I almost ordered two bikes for €60.”" });
starten();
