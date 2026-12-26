"use strict";
/* Körper räumlich rechnen und mit dem Finger drehen. Braucht kurs.js, figuren.js, professor.js, bewegung.js. Alles liegt in K3, damit sich keine Namen mit den Lektionen beißen.
   K3.blick(…)      rechnet Punkte im Raum in Punkte im Bild um. Gilt auch für eckige Körper, Netze und Schrägbilder.
   K3.flaechen, K3.kanten, K3.blatt   malen Drehkörper im Stil der Lektionen.
   K3.drehen(…)     macht aus einer Zeichnung eine drehbare: wischen, Regler, Pfeiltasten, „von oben“.
   Winkel in Grad. drehung 0 = rechts, 90 = vorne beim Betrachter, 180 = links. neigung 0 = genau von der Seite, 20 = wie in allen Lektionen, 90 = genau von oben. */
const K3 = (() => {
  const G = Math.PI / 180, dicht = v => Math.abs(v) < 1e-9 ? 0 : v;
  /* (x, y) = Bildpunkt vom Nullpunkt, m = Bildpunkte je Einheit. P(a, z, q): Abstand von der Achse, Höhe, Drehung. raum([X, Y, Z]): rechts, hoch, nach hinten */
  function blick({ x, y, m = 1, neigung = 20, drehung = 0 }) {
    const s = dicht(Math.sin(neigung * G)), c = dicht(Math.cos(neigung * G)), sd = Math.sin(drehung * G), cd = Math.cos(drehung * G);
    return { x, y, m, s, c, drehung, P: (a, z, q) => [x + a * m * Math.cos((q + drehung) * G), y - z * m * c + a * m * Math.sin((q + drehung) * G) * s], raum: ([X, Y, Z]) => [x + (X * cd + Z * sd) * m, y - (Y * c + (Z * cd - X * sd) * s) * m] };
  }
  /* form = Rand der Fläche von unten nach oben: [[a, z], …]. Ein Bogen ist { mitte: z, R, von, bis } in Grad (−90 unten, 0 außen, 90 oben). Teile: [{ rand | bogen, farbe }] */
  const zyl = (r, z, h, farbe, { boden = true, deckel = true } = {}) => ({ farbe, rand: [...(boden ? [[0, z]] : []), [r, z], [r, z + h], ...(deckel ? [[0, z + h]] : [])] });
  const kegel = (r, z, h, farbe, { boden = true } = {}) => ({ farbe, rand: [...(boden ? [[0, z]] : []), [r, z], [0, z + h]] });
  const kugel = (R, mitte, farbe, von = -90, bis = 90) => ({ farbe, bogen: { R, mitte, von, bis }, rand: Array.from({ length: 13 }, (_, i) => { const q = (von + (bis - von) * i / 12) * G; return [R * Math.max(0, dicht(Math.cos(q))), mitte + R * Math.sin(q)]; }) });
  const stuecke = t => t.stuecke ??= t.rand.slice(1).map((q, i) => { const p = t.rand[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { p, q, r: (q[1] - p[1]) / l, h: (p[0] - q[0]) / l }; });
  const vorn = (B, t, q) => t.r * Math.sin((q + B.drehung) * G) * B.c + t.h * B.s > 1e-6;
  const pfad = ps => "M" + ps.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z";
  /* Außenflächen von Drehung q0 bis q1. seite: true = dem Betrachter zugewandt, false = abgewandt */
  function flaechen(add, B, teile, q0, q1, seite, deck) {
    if (q1 - q0 < .5) return; const n = Math.max(1, Math.ceil((q1 - q0) / 7.5)), d = (q1 - q0) / n;
    for (const t of teile) { let f = "";
      for (const s of stuecke(t)) for (let i = 0; i < n; i++) { const a = q0 + i * d, b = a + d; if (vorn(B, s, a + d / 2) === seite) f += pfad([B.P(...s.p, a), B.P(...s.p, b), B.P(...s.q, b), B.P(...s.q, a)]); }
      if (f) add(el("path", { d: f, fill: t.farbe, stroke: t.farbe, "stroke-width": 1, opacity: deck })); }
  }
  /* Alles, was der Körper im Bild bedeckt, als ein Pfad. Als Untergrund für undurchsichtige Körper */
  function umriss(B, teile, q0, q1) { let f = ""; for (const t of teile) for (const s of stuecke(t)) for (let q = q0; q < q1 - .1; q += 7.5) if (vorn(B, s, q + 3.75)) f += pfad([B.P(...s.p, q), B.P(...s.p, q + 7.5), B.P(...s.q, q + 7.5), B.P(...s.q, q)]); return f; }
  /* Kreise an den Ecken vom Rand und die Umrisslinien. Vorne durchgezogen, hinten gestrichelt */
  function kanten(add, B, teile, q0, q1, seite, dick = 4) {
    const stil = { fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round", ...(seite ? { stroke: "var(--text)", "stroke-width": dick } : { stroke: "var(--leise)", "stroke-width": 2.5, "stroke-dasharray": "9 8" }) };
    const zug = ps => { if (ps.length > 1) add(el("polyline", { points: punkte(ps), ...stil })); }, ringe = new Map(), voll = q1 - q0 > 359.9, drin = q => voll || ((q - B.drehung - q0) % 360 + 360) % 360 <= q1 - q0;
    for (const t of teile) { const st = stuecke(t); t.rand.forEach((p, i) => { if (p[0] < 1e-6 || (t.bogen && i && i < t.rand.length - 1)) return; const k = p.map(v => v.toFixed(3)).join(); ringe.set(k, [...(ringe.get(k) || []), ...[st[i - 1], st[i]].filter(Boolean)]); }); }
    for (const [k, st] of ringe) { const [a, z] = k.split(",").map(Number), n = Math.ceil((q1 - q0) / 4); let ps = []; for (let i = 0; i <= n; i++) { const q = q0 + i * (q1 - q0) / n, v = st.some(t => vorn(B, t, q) || (seite && (vorn(B, t, q - 4) || vorn(B, t, q + 4)))); if (v === seite) ps.push(B.P(a, z, q)); else { zug(ps); ps = []; } } zug(ps); }
    if (!seite) return;
    for (const t of teile) if (t.bogen) { const { R, mitte, von, bis } = t.bogen, M = B.P(0, mitte, 0); let ps = []; // Umriss einer Kugel ist immer ein Kreis
      for (let w = Math.round(von); w <= 180 - von; w += 3) { const hoehe = Math.asin(Math.max(-1, Math.min(1, Math.sin(w * G) * B.c))) / G, q = Math.atan2(-Math.sin(w * G) * B.s, Math.cos(w * G)) / G; if (hoehe >= von - 1e-6 && hoehe <= bis + 1e-6 && drin(q)) ps.push([M[0] + R * B.m * Math.cos(w * G), M[1] - R * B.m * Math.sin(w * G)]); else { zug(ps); ps = []; } } zug(ps); }
      else for (const s of stuecke(t)) { const k = -s.h * B.s / (s.r * B.c || 1e-12); if (Math.abs(s.r) < 1e-9 || Math.abs(k) > 1) continue; const q = Math.asin(k) / G; for (const w of [q, 180 - q]) if (drin(w)) zug([B.P(...s.p, w - B.drehung), B.P(...s.q, w - B.drehung)]); }
  }
  /* Die Fläche selbst, bei Drehung q */
  const blatt = (add, B, form, q, attr) => add(el("path", { d: pfad(form.map(p => B.P(...p, q))), "stroke-linejoin": "round", ...attr }));

  /* ---------- Drehen mit Finger, Maus, Regler, Tasten ----------
     zeichne(drehung, neigung) malt das ganze Bild. zeichne(0, 20) ist das ruhige Bild, in dem alle Maße lesbar sind.
     rast: Dorthin läuft das Bild zurück, auf Vielfache davon (180 oder 360). oben: Gibt es den Knopf „von oben“? was: Wort für Vorleseprogramme.
     Aufruf am Ende einer Bewegung: bild(t) ruft K3.bis(svg, t < ms, o) auf. Solange die Bewegung läuft, ist die Leiste da, aber ruht. */
  const EN = document.documentElement.lang === "en", W = EN ? ["turn", "Solid", "degrees", "from above", "from the side"] : ["drehen", "Körper", "Grad", "von oben", "von der Seite"];   // auch für die englischen Seiten
  const alle = new WeakMap(), PFEIL = '<svg viewBox="0 0 44 26" class="symbol" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9c0 7 7 11 17 11s17-4 17-11M12 4c6-2.700 14-2.700 20 0" /><path d="M0.500 14L5 8l6 4.500M43.500 14L39 8l-6 4.500"/></svg>';
  function weg(svg) { const z = alle.get(svg); if (!z) return; z.stopp(); z.leiste.remove(); svg.classList.remove("drehbar"); alle.delete(svg); }
  function bis(svg, laeuft, o) { const z = alle.get(svg) || anlegen(svg, o); z.o = o; z.ruht(laeuft); }
  function anlegen(svg, o) {
    const rahmen = svg.closest(".rahmen"), leiste = document.createElement("div"); leiste.className = "drehleiste";
    leiste.innerHTML = `<label>${PFEIL}<span>${W[0]}</span><input type="range" min="-180" max="180" step="${ruhig ? 36 : 15}" value="0" aria-label="${EN ? `Turn: ${o.was || W[1]}` : `${o.was || W[1]} drehen`}"></label>${o.oben ? `<button type="button" aria-pressed="false">${W[3]}</button>` : ""}`; rahmen.append(leiste); svg.classList.add("drehbar");
    const regler = leiste.querySelector("input"), knopf = leiste.querySelector("button"); let d = 0, n = 20, bild = 0, uhr = 0, zieh = null, ruht = true;
    const male = () => { z.o.zeichne(d, n); const v = ((d + 180) % 360 + 360) % 360 - 180; if (document.activeElement !== regler || zieh || !regler.matches(":active")) regler.value = v; regler.setAttribute("aria-valuetext", `${Math.round(v)} ${W[2]}`); };
    const stopp = () => { cancelAnimationFrame(bild); clearTimeout(uhr); };
    const laufe = (nd, nn, ms) => { stopp(); if (ruhig) { d = nd; n = nn; return male(); } const a = d, b = n; let t0 = null; bild = requestAnimationFrame(function s(t) { t0 ??= t; const u = weich(t - t0, 0, ms); d = a + (nd - a) * u; n = b + (nn - b) * u; male(); if (u < 1) bild = requestAnimationFrame(s); }); };
    const heim = ms => { clearTimeout(uhr); if (ruhig) { d = Math.round(d / 36) * 36; male(); } else uhr = setTimeout(() => { const r = z.o.rast || 180, nd = Math.round(d / r) * r; laufe(nd, n > 50 ? 90 : 20, Math.min(900, 200 + 6 * Math.abs(nd - d))); }, ms); }; // Bei „Bewegung reduzieren“ bleibt es stehen, in Schritten von 36 Grad: Nie genau vorne, sonst verdeckt eine Strecke die andere
    regler.oninput = () => { stopp(); const v = +regler.value; d = v + 360 * Math.round((d - v) / 360); z.o.zeichne(d, n); regler.setAttribute("aria-valuetext", `${v} ${W[2]}`); heim(1400); };
    const kippe = oben => { if (!knopf) return; knopf.setAttribute("aria-pressed", oben); knopf.textContent = oben ? W[4] : W[3]; const r = z.o.rast || 180; laufe(Math.round(d / r) * r, oben ? 90 : 20, 700); };
    if (knopf) knopf.onclick = () => kippe(knopf.getAttribute("aria-pressed") !== "true");
    regler.onkeydown = e => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); kippe(e.key === "ArrowUp"); } else if ((e.key === "ArrowRight" && +regler.value >= 180) || (e.key === "ArrowLeft" && +regler.value <= -180)) regler.value = -regler.value; }; // einmal herum geht es weiter
    /* Senkrecht wischen rollt die Seite (touch-action: pan-y), waagrecht wischen dreht. Vorne geht der Körper mit dem Finger mit. */
    svg.onpointerdown = e => { if (ruht || e.button) return; stopp(); zieh = { x: e.clientX, d, los: false, id: e.pointerId }; };
    svg.onpointermove = e => { if (!zieh || e.pointerId !== zieh.id) return; const w = e.clientX - zieh.x; if (!zieh.los) { if (Math.abs(w) < 5) return; zieh.los = true; svg.setPointerCapture(e.pointerId); } d = zieh.d - w * 200 / svg.getBoundingClientRect().width; cancelAnimationFrame(bild); bild = requestAnimationFrame(male); };
    svg.onpointerup = svg.onpointercancel = () => { if (!zieh) return; zieh = null; heim(700); };
    const z = { o, leiste, stopp, ruht: v => { if (v) { stopp(); zieh = null; d = 0; n = 20; regler.value = 0; if (knopf) { knopf.setAttribute("aria-pressed", "false"); knopf.textContent = W[3]; } } if (v !== ruht) { regler.disabled = v; if (knopf) knopf.disabled = v; svg.classList.toggle("dreht", !v); ruht = v; } } };
    regler.disabled = true; if (knopf) knopf.disabled = true; alle.set(svg, z); return z;
  }
  return { blick, zyl, kegel, kugel, flaechen, umriss, kanten, blatt, bis, weg };
})();
