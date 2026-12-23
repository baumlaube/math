"use strict";
/* Gerüst für alle Lektionen: kleine Seiten mit Pfeil, Register, Brotkrumen, Aufgaben, Wörter zum Antippen.
   HTML: main > section[data-titel] = Register, darin .seite = ein Bildschirm.
   .seite[data-aufgabe] gilt erst als fertig, wenn die Aufgabe gelöst ist, alle anderen beim Ansehen. */
const $ = id => document.getElementById(id);
const register = [...document.querySelectorAll("main > section")];
const seiten = [...document.querySelectorAll(".seite")];
const fertig = new Set(), beimZeigen = {};
let jetzt = -1;

const SYMBOLE = document.currentScript.src.replace(/[^/]*$/, "") + "symbole.svg?v=a6fb6584e6#"; // Nummer setzt tools/symbole.py
const symbol = n => `<svg class="symbol" aria-hidden="true"><use href="${SYMBOLE}${n}"/></svg>`;
/* data-symbol="x" setzt das Symbol vor den Text; ohne Text trägt aria-label die Bedeutung. */
const symboleSetzen = (wo = document) => wo.querySelectorAll("[data-symbol]").forEach(e => { e.querySelector(".symbol")?.remove(); e.insertAdjacentHTML("afterbegin", symbol(e.dataset.symbol)); });
function pfeil(bereit) {
  const b = document.createElement("button"); b.type = "button"; b.className = "pfeil"; 
  b.onclick = () => zeige(jetzt + 1); stellen(b, bereit); return b;
}
function stellen(b, bereit) { b.classList.toggle("bereit", bereit); b.innerHTML = symbol(bereit ? "arrow-right" : "skip-forward"); b.title = bereit ? "Weiter" : "Überspringen"; b.setAttribute("aria-label", b.title);
  if (!bereit && b.classList.contains("nur-film")) b.insertAdjacentHTML("afterbegin", "<span>Überspringen</span>"); } // im Film steht das Wort dabei
/* Rückmeldung in den Blick holen, falls sie unter dem Bildschirmrand steht */
const inSicht = e => requestAnimationFrame(() => e.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }));

const regVon = s => register.indexOf(s.closest("section"));
const seitenIn = r => seiten.filter(s => regVon(s) === r);
function leiste() {
  const s = seiten[jetzt], r = regVon(s), hier = seitenIn(r);
  $("nav").replaceChildren(...register.map((x, i) => {
    const li = document.createElement("li"), b = document.createElement("button"), f = seitenIn(i).every(y => fertig.has(y));
    b.type = "button"; b.innerHTML = `<b>${f ? "✓" : i + 1}</b><span class="name"> ${x.dataset.titel}</span>`;
    b.setAttribute("aria-label", `${i + 1}: ${x.dataset.titel}${f ? ", fertig" : ""}`);
    b.classList.toggle("fertig", f); if (i === r) b.setAttribute("aria-current", "step");
    b.onclick = () => zeige(seiten.indexOf(seitenIn(i)[0]));
    li.append(b); return li;
  }));
  $("pfad-hier").textContent = register[r].dataset.titel;
  $("punkte").innerHTML = hier.length < 2 ? "" : hier.map(x => `<i class="${x === s ? "hier" : fertig.has(x) ? "war" : ""}"></i>`).join("");
  $("punkte").setAttribute("aria-label", `Seite ${hier.indexOf(s) + 1} von ${hier.length}`);
  $("zurueck").hidden = jetzt === 0;
}
function zeige(n, merken = true) {
  if (n < 0 || n >= seiten.length) return;
  jetzt = n; const s = seiten[n], r = regVon(s);
  register.forEach((x, i) => { x.hidden = i !== r; }); seiten.forEach(x => { x.hidden = x !== s; });
  document.body.classList.toggle("anfang", n === 0);
  if (!("aufgabe" in s.dataset)) fertig.add(s);
  s.querySelectorAll(".pfeil").forEach(b => stellen(b, fertig.has(s)));
  leiste();
  const f = beimZeigen[s.id]; if (f) { if (f.einmal) delete beimZeigen[s.id]; f(); }
  const stand = () => ({ fertig: seiten.flatMap((x, i) => fertig.has(x) ? [i] : []) });
  if (!merken) history.replaceState(stand(), "");
  else {
    history.pushState(stand(), "", `#${s.id}`);
    const h = s.querySelector("h2, h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  scrollTo(0, 0);
}
/* Aufgabe geschafft: Der Pfeil im Bild wird schwarz. Gibt es eine Antwort, wandert er dorthin (geloest). */
function fertigMit(s) { fertig.add(s); s.querySelectorAll(".pfeil").forEach(b => stellen(b, true)); if (seiten[jetzt] === s) leiste();
  history.replaceState({ fertig: seiten.flatMap((x, i) => fertig.has(x) ? [i] : []) }, ""); }
function geloest(ziel, antwort) {
  const s = ziel.closest(".seite"); fertigMit(s);
  if (antwort && s !== seiten[seiten.length - 1]) { antwort.classList.add("mit-pfeil"); antwort.append(pfeil(true));
    s.querySelector(".rahmen > .pfeil:not(.nur-film)")?.classList.add("weg"); } // immer nur ein Pfeil: Er wandert vom Bild zur Antwort
}
function starten() {
  // Auftrag ohne Eingabefeld (antippen, schieben, legen): sieht aus wie eine Aufgabe, damit niemand auf den Pfeil wartet
  seiten.filter(s => "aufgabe" in s.dataset && !s.classList.contains("film") && !s.querySelector('[id^="a-"]')).forEach(s => [...s.querySelectorAll(":scope > .kern:not(.gleichung,.zwei)")].pop()?.classList.add("dein-auftrag"));
  seiten.slice(0, -1).forEach(s => s.querySelector(".rahmen").append(pfeil(false)));
  // Stand überlebt nur das Neuladen in diesem Tab (history.state), gespeichert wird nichts
  (history.state?.fertig || []).forEach(i => seiten[i] && fertig.add(seiten[i]));
  $("pfad-lektion").onclick = e => { e.preventDefault(); zeige(0); };
  symboleSetzen();
  $("zurueck").onclick = () => zeige(jetzt - 1);
  addEventListener("popstate", () => zeige(Math.max(0, seiten.findIndex(s => "#" + s.id === location.hash)), false));
  zeige(Math.max(0, seiten.findIndex(s => "#" + s.id === location.hash)), false);
}

/* ---------- Aufgaben ---------- */
const lies = t => { const s = t.trim().replace(/^[a-z]\s*=\s*/i, "").replace(/\s*[a-zäöüß°²³%€]+\.?$/i, "").replace(/^[−–-]\s*/, "-").replace(/^\+\s*/, "").replace(",", "."); const b = s.match(/^(-?\d+)\s*\/\s*([1-9]\d*)$/); return b ? b[1] / b[2] : /^-?\d+(\.\d+)?$/.test(s) ? +s : NaN; };
const nahe = (a, b, tol) => Math.abs(a - b) <= tol + 1e-9;

/* Zahl eintippen. fehler: [{ wert, text }] erkennt typische Irrwege, hilfen: Schritt für Schritt bis zur Lösung. */
function aufgabe(ziel, { frage, einheit = "m", wert, auch = wert, tol = .05, ok, fehler = [], sonst, hilfen = [], dann, offen = false }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Deine Antwort${einheit ? " in " + einheit : ""}"><span>${einheit}</span>
    <button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, feld = box.querySelector("input"), aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe");
  let versuche = 0, stufe = 0, zu = false;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); };
  const hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  h.onclick = () => { stufe = Math.min(stufe + 1, hilfen.length); zeig(hilfeText(), "hinweis"); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    const n = lies(feld.value);
    if (isNaN(n)) return zeig("<p>Tipp bitte eine Zahl ein, zum Beispiel 7,5.</p>", "hinweis");
    if (nahe(n, wert, tol) || nahe(n, auch, .006)) {
      zu = true; feld.readOnly = true; box.classList.add("geloest");
      box.querySelector(".haupt").hidden = true; h.hidden = true;
      zeig(`<p><strong>Richtig.</strong> ${ok}</p>`, "ok"); if (!offen) geloest(ziel, aus); dann && dann(versuche, stufe); return;
    }
    versuche++;
    const f = fehler.find(x => nahe(n, x.wert, x.tol ?? tol));
    let t = `<p>${f ? f.text : typeof sonst === "function" ? sonst(n) : sonst}</p>`;
    if (versuche >= 2 && hilfen.length) {
      stufe = Math.min(stufe + 1, hilfen.length);
      t += `<p><strong>Wir gehen es zusammen durch:</strong></p>` + hilfeText();
      if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt";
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
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; geloest(ziel, aus); dann && dann(); }
      inSicht(aus);
    };
    box.querySelector(".auswahl").append(b);
  });
}

/* ---------- Wörter zum Antippen ---------- */
const bildchen = innen => `<svg viewBox="0 0 120 70" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">${innen}</svg>`;
function woerterAntippen(woerter) {
document.querySelectorAll("button.wort").forEach(b => {
  b.setAttribute("aria-expanded", "false");
  b.onclick = () => {
    const block = b.closest("p"), da = block.nextElementSibling;
    if (da && da.classList.contains("erklaerung")) { da.remove(); b.setAttribute("aria-expanded", "false"); return; }
    const d = document.createElement("div"), [t, bild] = woerter[b.dataset.wort];
    d.className = "erklaerung"; d.setAttribute("role", "status"); d.innerHTML = bild + `<span>${t}</span>`; block.after(d); b.setAttribute("aria-expanded", "true");
  };
});
}

const einmal = f => Object.assign(f, { einmal: true });
const wuerfel = a => a[Math.floor(Math.random() * a.length)];
const rund = (n, st = 2) => Math.round(n * 10 ** st + 1e-7) / 10 ** st;
/* Schreibweise fürs Heft: |AB| mit Strich, Brüche, Zeile mit kleiner Randnotiz */
const L = s => `|<span class="ol">${s}</span>|`;
const bruch = (o, u) => `<span class="bruch"><i>${o}</i><i>${u}</i></span>`;
/* Heft in Schritten: erst ein Satz, was man tut, dann die Zeile fürs Heft. schritte: [[Satz, Zeile], …] */
const heftSchritte = schritte => `<ol class="heft">${schritte.map(([s, z]) => [s.replace(/(\d) ([·:=+−]) (?=\d)/g, "$1\u00a0$2\u00a0"), z]).map(([s, z]) => `<li><span>${s}</span><b>${z}</b></li>`).join("")}</ol>`;
const zeileHeft = (a, b = "") => `<p>${a}${b && ` <span class="neben">${b}</span>`}</p>`;

/* ---------- Erwisch ihn: Zeilen [Text, Rückmeldung], bei der falschen Zeile steht null ---------- */
function erwisch(zeilen, { tipp, ok }) {
  let daneben = 0;
  zeilen.forEach(([t, r], i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.textContent = `${i + 1}. ${t}`;
    b.onclick = () => {
      const m = $("zeilen-text");
      if (m.classList.contains("ok")) return;
      if (r) { daneben++; m.className = "antwort hinweis"; m.textContent = r + (daneben >= 2 ? " Tipp: " + tipp : ""); inSicht(m); return; }
      b.className = "falsch"; b.textContent = "✗ " + b.textContent; m.className = "antwort ok";
      m.innerHTML = `<p><strong>Erwischt!</strong> ${ok}</p>`;
      geloest($("zeilen"), m); inSicht(m);
    };
    li.append(b); $("zeilen").append(li);
  });
}

/* Ziehen mit dem Finger: Greift eine Zeichnung nach dem Finger, darf das Handy dabei nicht die Seite rollen.
   touch-action allein reicht in SVG-Teilen nicht. Zeichnungen mit touch-action: pan-y lassen sich weiter hochwischen. Test: tools/finger.mjs */
{ let teil = null, bild = null, fest = false;
  const halt = e => { if (teil && e.cancelable) e.preventDefault(); teil = null; };
  addEventListener("pointerdown", e => { teil = null; bild = e.pointerType === "touch" && !e.target.closest?.("button, a") && e.target.closest?.("svg"); if (!bild) return;
    fest = false; for (let n = e.target; n && n !== bild.parentNode; n = n.parentNode) if (getComputedStyle(n).touchAction === "none") fest = true;
    const z = e.target, weg = e.composedPath().slice(0, e.composedPath().indexOf(bild) + 1), b = bild;
    z.addEventListener("touchstart", halt, { passive: false, once: true }); // wird das Teil neu gezeichnet, kommt das Ereignis nur noch hier an
    pruef = () => { const greift = weg.some(n => n !== z && n.isConnected && n.hasPointerCapture?.(e.pointerId)); teil = e.defaultPrevented || (greift && fest) ? b : null; }; }, true);
  let pruef = () => {}; addEventListener("pointerdown", () => { pruef(); pruef = () => {}; });
  addEventListener("touchstart", halt, { passive: false });
}
