"use strict";
/* Prüfung üben ohne Taschenrechner: Zweig wählen, acht gemischte Aufgaben, am Ende die wackligen mit Link zur Lektion.
   Aufgaben stehen in pruefung-ohne-rechner-typen.js. aufgabe() und lies() kommen aus kurs.js, starten() wird hier nicht gebraucht.
   Gespeichert wird nichts. Nur das Ergebnis liegt in history.state, damit „Zurück“ aus einer Lektion wieder hierher führt.
   Jede Aufgabe ist ein eigener Schritt im Verlauf ({ r: Runde, i: Stelle, t: Aufgabentypen, s: Ergebnisse bis dahin }).
   Dasselbe Skript läuft auf „Gemischt üben in der 10. Klasse“ (gemischt-klasse-10). Dort hat jede Aufgabe ein Feld zuerst: Erst den Weg wählen, dann rechnen.
   „Zurück“ zeigt so die vorige Aufgabe mit denselben Zahlen, nach dem Neuladen mit neuen. Beim zweiten Mal zählt weiter der erste Versuch. */
aufgabe.durchgang = "Schritt für Schritt:"; // in der Prüfungsübung sachlicher als in den Lektionen
const ANZAHL = TEILA.anzahl || 8, ZWEIGE = { quali: ["QA", "Quali"], mittelschule: ["MS", "Mittelschule"], "realschule-2": ["R2", "Realschule, Gruppe II und III"], "realschule-1": ["R1", "Realschule, Gruppe I"] };
let zweig = "", reihe = [], stelle = 0, ergebnis = [], vorige = [], nr = 0, runden = {}; // runden: Zahlen der Aufgaben, nur im Speicher

const teil = id => { ["wahl", "runde", "ergebnis"].forEach(x => { $(x).hidden = x !== id; }); scrollTo(0, 0); const h = $(id).querySelector("h1,h2"); h.tabIndex = -1; h.focus({ preventScroll: true }); };
const pfad = () => { $("pfad-hier").hidden = !zweig; $("pfad-hier").textContent = zweig ? ZWEIGE[zweig][1] : ""; };

/* Antworten zum Antippen, mit denselben Hilfen wie bei den Zahlen */
function waehlen(ziel, { frage, antworten, hilfen, ok, fest, dann }) {
  const mix = fest ? antworten : antworten.map(a => [Math.random(), a]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl${antworten.every(a => a[0].startsWith('<span class="bruch')) ? " zwei" : ""}"></div><p class="knoepfe"><button type="button" class="hilfe" data-symbol="lightbulb"><span>Hilf mir</span></button></p><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"); let versuche = 0, stufe = 0; symboleSetzen(box);
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, schritt = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; return hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join(""); };
  h.onclick = () => zeig(schritt(), "hinweis");
  mix.forEach(([t, stimmt, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return;
      if (stimmt) { box.classList.add("geloest"); b.classList.add("richtig"); h.hidden = true; box.querySelectorAll(".auswahl button").forEach(x => { x.disabled = x !== b; }); zeig(`<p><strong>Richtig.</strong> ${ok}</p>`, "ok"); return dann(versuche, stufe); }
      b.classList.add("war"); versuche++; zeig(`<p>${rueck}</p>` + (versuche >= 2 || stufe ? `<p><strong>Schritt für Schritt:</strong></p>${schritt()}` : ""), "hinweis"); }; });
}

/* Erst denken: Welcher Weg passt? Falsches wird durchgestrichen, das Richtige steht sofort daneben. Danach kommt das Rechnen. */
function ersterSchritt(z, frage, liste, dann) {
  const richtig = liste.find(x => x[1]);
  z.innerHTML = `<div class="aufgabe"><p>${frage}</p><p class="erst">Was hilft hier als Erstes?</p><div class="auswahl"></div></div>`;
  liste.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).forEach(([, [t, stimmt, grund]]) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = t; z.querySelector(".auswahl").append(b);
    b.onclick = () => { z.innerHTML = `<div class="antwort ${stimmt ? "ok" : "hinweis"}" role="status">${stimmt ? "" : `<p><b class="urteil">✗ falsch:</b> <s>${t}</s><br>${grund}</p>`}<p><b class="urteil gut-so">✓ Richtig:</b> ${richtig[0]}.<br>${richtig[2]}</p><p><strong>Jetzt rechne.</strong></p></div>`; dann(stimmt); inSicht(z); }; });
}

/* nie zweimal hintereinander dieselben Zahlen */
const zuletzt = {};
function frisch(t) { let a, s, i = 0; do { a = t.f(ZWEIGE[zweig][0]); s = a.text + a.gross + a.bild + a.antworten?.map(x => x[0]).sort(); } while (s === zuletzt[t.k] && ++i < 40); zuletzt[t.k] = s; return a; }
/* Satz für unbekannte falsche Zahlen. Er verweist nur auf „Hilf mir“, solange es den Knopf noch gibt. */
const SCHRITTE = "Das passt noch nicht. Rechne die Schritte auf deinem Blatt mit:";
function stelleAufgabe() {
  const t = reihe[stelle], a = runden[nr].aufgaben[stelle] ??= frisch(t), ziel = $("a-runde"), dann = (versuche, stufe) => { ergebnis[stelle] ??= versuche || stufe ? 0 : 1; $("weg").hidden = true; const w = $("weiter"); w.hidden = false; w.lastChild.textContent = stelle < reihe.length - 1 ? "Nächste Aufgabe" : "Zum Ergebnis"; leisteZeigen(); inSicht(w); };
  $("nr").textContent = `Aufgabe ${stelle + 1} von ${reihe.length}`; $("text").innerHTML = a.text || ""; $("text").hidden = !a.text; $("gross").innerHTML = a.gross || ""; $("gross").hidden = !a.gross; $("bild").innerHTML = a.bild || ""; $("bild").hidden = !a.bild; $("weiter").hidden = true; $("weg").hidden = false; $("weg").lastChild.textContent = ergebnis[stelle] === undefined ? "Überspringen" : "Weiter";
  const frage = a.frage + (a.hinweis ? ` <small>${a.hinweis}</small>` : "");
  let falsch = 0;
  if (a.antworten) waehlen(ziel, { ...a, frage, dann });
  else { aufgabe(ziel, { einheit: "", tol: .001, sonst: () => falsch >= 2 ? "Das passt noch nicht. Vergleich deine Rechnung mit den Schritten." : ziel.querySelector(".hilfe").hidden ? `${SCHRITTE}</p>${a.hilfen.map(x => `<p>${x}</p>`).join("")}<p>` : "Das passt noch nicht. Rechne noch einmal nach oder hol dir mit „Hilf mir“ einen Tipp.", ...a, auch: a.wert, fehler: a.fehler.map(([wert, text, tol]) => ({ wert, text, tol })), frage, offen: true, dann });
    ziel.firstChild.addEventListener("submit", () => { if (!isNaN(lies(ziel.querySelector("input").value)) && !ziel.querySelector(".antwort.runden")) falsch++; }, true); // zählt vor der Rückmeldung mit. Fehlte nur das Runden, war der Versuch davor keiner
    ziel.querySelector("input").inputMode = "text"; } // Minus und Bruchstrich fehlen auf mancher Zifferntastatur
  if (a.zuerst) { ziel.hidden = true; ersterSchritt($("zuerst"), frage, a.zuerst, stimmt => { if (!stimmt) ergebnis[stelle] ??= 0; ziel.hidden = false; }); } // aufgabe() blendet das Ziel ein
  leisteZeigen(); teil("runde");
}
function leisteZeigen() { $("balken").innerHTML = reihe.map((_, i) => `<i class="${i === stelle ? "hier" : i < stelle ? "war" : ""}"></i>`).join(""); }
const platz = () => ({ r: nr, i: stelle, t: reihe.map(t => TEILA.TYPEN.indexOf(t)), s: [...ergebnis] });
function weiter() { if (++stelle < reihe.length) { history.pushState(platz(), ""); return stelleAufgabe(); } vorige = reihe; history.pushState({ e: reihe.map((t, i) => [TEILA.TYPEN.indexOf(t), ergebnis[i]]) }, ""); zeigErgebnis(); }

function zeigErgebnis() {
  const zeile = (t, link) => `<li><span data-symbol="${link ? "arrow-right" : "check"}"></span><span>${t.k}${link ? `<br><a href="../${t.l}/${t.st && "#" + t.st}">Zur Lektion „${t.n}“</a>` : ""}</span></li>`, da = reihe.map((t, i) => [t, ergebnis[i]]), sass = da.filter(x => x[1]).map(x => x[0]), wack = da.filter(x => !x[1]).map(x => x[0]);
  $("e-titel").textContent = wack.length ? "Dein Ergebnis" : "Alles saß auf Anhieb";
  $("sass").hidden = !sass.length; $("sass-liste").innerHTML = sass.map(t => zeile(t)).join(""); $("wacklig").hidden = !wack.length; $("wacklig-liste").innerHTML = wack.map(t => zeile(t, true)).join("");
  $("nochmal").hidden = !wack.length; $("neu").classList.toggle("haupt", !wack.length); symboleSetzen($("ergebnis")); teil("ergebnis");
}
function beginne(r) { reihe = r; stelle = 0; ergebnis = []; runden[nr = Date.now()] = { reihe, ergebnis, aufgaben: [] }; history.replaceState(platz(), ""); stelleAufgabe(); }
const neueRunde = () => beginne(TEILA.runde(ZWEIGE[zweig][0], ANZAHL, vorige.map(t => t.k)));

/* Adresse: ohne # die Auswahl, #mittelschule usw. eine Runde */
function lesen() {
  const z = location.hash.slice(1), e = history.state?.e;
  zweig = ZWEIGE[z] && (z !== "quali" || TEILA.TYPEN.some(t => t.g.QA)) ? z : ""; pfad(); if (!zweig) return teil("wahl");
  if (!e) { const { r, i, t, s } = history.state || {}; if (!t) { vorige = []; return neueRunde(); }
    const runde = runden[r] ??= { reihe: t.map(x => TEILA.TYPEN[x]), ergebnis: s, aufgaben: [] }; nr = r; stelle = i; ({ reihe, ergebnis } = runde); return stelleAufgabe(); }
  reihe = e.map(x => TEILA.TYPEN[x[0]]); ergebnis = e.map(x => x[1]); vorige = reihe; zeigErgebnis();
}
document.querySelectorAll("#wahl [data-zweig]").forEach(b => { b.onclick = () => { history.pushState(null, "", "#" + b.dataset.zweig); lesen(); }; });
$("weiter").onclick = weiter; $("weg").onclick = () => { ergebnis[stelle] ??= 0; weiter(); };
$("neu").onclick = () => { history.pushState(null, "", "#" + zweig); neueRunde(); };
$("nochmal").onclick = () => { const w = reihe.filter((_, i) => !ergebnis[i]); history.pushState(null, "", "#" + zweig); beginne(w); };
document.querySelectorAll(".zur-wahl").forEach(b => { b.onclick = () => { history.pushState(null, "", location.pathname); lesen(); }; });
addEventListener("popstate", lesen); addEventListener("hashchange", () => { if ((location.hash.slice(1) || "") !== zweig) lesen(); });
symboleSetzen(); lesen();
