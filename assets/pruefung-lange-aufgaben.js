"use strict";
/* Prüfung üben, lange Aufgaben (Teil B): Aufgabe lesen, den Anfang finden, Schritt für Schritt rechnen, am Ende die Lösung fürs Heft.
   Aufgaben stehen in pruefung-lange-aufgaben-liste.js. aufgabe(), lies() und heftSchritte() kommen aus kurs.js, starten() wird hier nicht gebraucht.
   Gespeichert wird nichts. Zahlen und Stelle liegen in history.state, damit „Zurück“ (auch aus einer Lektion) wieder an dieselbe Stelle führt. */
aufgabe.durchgang = "Schritt für Schritt:"; // in der Prüfungsübung sachlicher als in den Lektionen
const ZWEIGE = { QA: ["Quali", "9. Klasse, Mittelschule", "quali"], MS: ["Mittelschule", "10. Klasse, M‑Zug", "mittelschule"], R2: ["Realschule, Gruppe II und III", "Alle Zweige außer dem Mathe‑Zweig", "realschule-2"], R1: ["Realschule, Gruppe I", "Der Mathe‑Zweig", "realschule-1"] };
let auf = null, a = null, stand = null; // Aufgabe, gebaute Aufgabe mit Zahlen, { w: Zahlen, s: Seite, folge: Reihenfolge der Schritte, hilfe: Schritte mit Hilfe }
const zeigeTeil = id => { ["wahl", "runde"].forEach(x => { $(x).hidden = x !== id; }); scrollTo(0, 0); const h = $(id).querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); };
const gehe = (neu, ersetzen) => { stand = { ...stand, ...neu }; history[ersetzen ? "replaceState" : "pushState"](stand, "", "#" + auf.id); zeichne(); };
const schrittId = () => stand.folge[stand.s - 2], erledigt = () => stand.folge.slice(0, Math.max(0, stand.s - 2)), letzteSeite = () => stand.folge.length + 2;

$("liste").innerHTML = Object.entries(ZWEIGE).map(([z, [name, wer, anker]]) => { const da = TEILB.LISTE.filter(t => t.zweig === z); return da.length ? `<h2 id="${anker}">${name}</h2><p class="neben">${wer}</p><div class="zweige">${da.map(t => `<button type="button" data-id="${t.id}"><b>${t.k}</b>${t.thema}</button>`).join("")}</div>` : ""; }).join("");

const aufgabenText = () => a.text + `<ol class="fragen">${a.fragen.map(([b, f]) => `<li><b>${b})</b><span>${f}</span></li>`).join("")}</ol>` + (a.rundung ? `<p>${a.rundung}</p>` : "");
const weiterBereit = t => { const w = $("weiter"); w.hidden = false; w.lastChild.textContent = t; };
const geschafft = () => { weiterBereit(stand.s === letzteSeite() - 1 ? "Ganze Lösung ansehen" : "Nächster Schritt"); inSicht($("weiter")); };

/* Rückmeldung und Hilfen wie bei den Zahlen, für Fragen zum Antippen */
function huelle(ziel, frage, innen, hilfen) {
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p>${innen}<p class="knoepfe"><button type="button" class="hilfe" data-symbol="lightbulb"><span>Hilf mir</span></button></p><div class="antwort" role="status"></div></div>`; symboleSetzen(ziel);
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"); let stufe = 0, daneben = 0;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, schritt = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; return hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join(""); };
  h.onclick = () => zeig(schritt(), "hinweis");
  return { box, geholfen: () => daneben || stufe, nein: t => { daneben++; zeig(`<p>${t}</p>` + (daneben >= 2 || stufe ? `<p><strong>Schritt für Schritt:</strong></p>${schritt()}` : ""), "hinweis"); }, ja: t => { box.classList.add("geloest"); h.hidden = true; zeig(`<p><strong>Richtig.</strong> ${t}</p>`, "ok"); }, still: () => { aus.className = "antwort"; aus.innerHTML = ""; } };
}
const gemischt = l => l.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

/* Eine Frage zum Antippen: der Anfang oder ein Schritt ohne Zahl. dann(geholfen) meldet, ob Hilfe nötig war */
function anfangWaehlen(ziel, { frage, antworten, hilfen, ok }, dann = () => {}) {
  const { box, nein, ja, geholfen } = huelle(ziel, frage, '<div class="auswahl"></div>', hilfen);
  gemischt(antworten).forEach(([t, stimmt, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; if (!stimmt) { b.classList.add("war"); return nein(rueck); }
      b.classList.add("richtig"); box.querySelectorAll(".auswahl button").forEach(x => { x.disabled = x !== b; }); ja(ok); dann(geholfen()); geschafft(); }; });
}
/* Plan ordnen: Bausteine der Reihe nach antippen. Jede Reihenfolge zählt, in der alles Nötige vorher da ist. */
function planen(ziel, { frage, auftrag, bausteine, hilfen, ok }) {
  const { box, nein, ja, still } = huelle(ziel, frage, `<p class="auftrag">${auftrag}</p><div class="auswahl plan"></div>`, hilfen), folge = [], n = bausteine.filter(b => b.id).length;
  gemischt(bausteine).forEach(s => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = `<i aria-hidden="true"></i><span>${s.t}</span>`; box.querySelector(".plan").append(b);
    b.onclick = () => { if (box.classList.contains("geloest") || folge.includes(s.id)) return; if (s.nie) { b.classList.add("war"); return nein(s.nie); } if (s.vor.some(v => !folge.includes(v))) return nein(s.warum);
      folge.push(s.id); b.classList.remove("war"); b.classList.add("richtig"); b.firstChild.textContent = folge.length; b.setAttribute("aria-label", `Schritt ${folge.length}: ${s.t}`);
      if (folge.length < n) return still();
      box.querySelectorAll(".plan button:not(.richtig)").forEach(x => { x.disabled = true; }); ja(ok); stand.folge = folge; history.replaceState(stand, ""); geschafft(); }; });
}

function zeichne() {
  const s = stand.s, id = schrittId(), schritt = a.schritte.find(x => x.id === id), ende = s === letzteSeite(), ziel = $("a-runde"), n = letzteSeite();
  $("balken").innerHTML = Array.from({ length: n + 1 }, (_, i) => `<i class="${i === s ? "hier" : i < s ? "war" : ""}"></i>`).join("");
  $("titel").textContent = !s ? auf.k : s === 1 ? "Erst überlegen, dann rechnen" : ende ? "So steht die ganze Lösung im Heft" : `Schritt ${s - 1} von ${n - 2}, für Frage ${schritt.teil})`; $("titel").className = s ? "klein" : ""; $("nr").textContent = ZWEIGE[auf.zweig][0]; $("nr").hidden = !!s;
  $("text").innerHTML = s ? "" : aufgabenText(); $("text-2").innerHTML = s ? aufgabenText() : ""; $("nochmal-lesen").hidden = !s; $("nochmal-lesen").open = false;
  $("bild").innerHTML = a.bild(schritt ? id : "", ende ? a.schritte.map(x => x.id) : erledigt()); $("weiter").hidden = true; $("heft").innerHTML = ""; $("schluss").hidden = !ende; $("lektion").innerHTML = ""; ziel.innerHTML = "";
  const wissen = erledigt().map(f => a.schritte.find(x => x.id === f).hier).filter(Boolean); $("hier").hidden = !schritt || !wissen.length; $("hier").innerHTML = "Das hast du schon: " + wissen.map(t => `<span class="nw">${t}</span>`).join(", ");
  if (!s) { ziel.innerHTML = "<p>Schreib zuerst auf dein Blatt: Was ist gegeben? Was ist gesucht?</p>"; weiterBereit("Weiter"); }
  else if (s === 1) a.plan ? planen(ziel, a.plan) : anfangWaehlen(ziel, a.anfang);
  else if (ende) loesung();
  else {
    const gemerkt = mitHilfe => { if (mitHilfe) stand.hilfe = [...new Set([...stand.hilfe, id])]; history.replaceState(stand, ""); };
    $("lektion").innerHTML = lektionLink(schritt.lektion);
    if (schritt.antworten) anfangWaehlen(ziel, schritt, gemerkt); else rechnen(ziel, schritt, gemerkt);
  }
  $("pfad-hier").hidden = false; $("pfad-hier").textContent = auf.k; zeigeTeil("runde");
}
function rechnen(ziel, schritt, gemerkt) {
  let falsch = 0;
  aufgabe(ziel, { sonst: () => falsch >= 2 ? "Das passt noch nicht. Vergleich deine Rechnung mit den Schritten." : ziel.querySelector(".hilfe").hidden ? `Das passt noch nicht. Rechne die Schritte auf deinem Blatt mit:</p>${schritt.hilfen.map(x => `<p>${x}</p>`).join("")}<p>` : "Das passt noch nicht. Rechne noch einmal nach oder hol dir mit „Hilf mir“ einen Tipp.",
    ...schritt, auch: schritt.auch ?? schritt.wert, offen: true, dann: (versuche, stufe) => { gemerkt(versuche || stufe); geschafft(); } });
  ziel.firstChild.addEventListener("submit", () => { if (!isNaN(lies(ziel.querySelector("input").value)) && !ziel.querySelector(".antwort.runden")) falsch++; }, true); // zählt vor der Rückmeldung mit. Fehlte nur das Runden, war der Versuch davor keiner
}
const lektionLink = ([ordner, seite, name]) => `Lektion dazu: <a href="../${ordner}/#${seite}">${name}</a>`;
function loesung() {
  const wo = [...new Map(a.schritte.filter(x => stand.hilfe.includes(x.id)).map(x => [x.lektion.slice(0, 2).join("#"), x.lektion])).values()];
  $("heft").innerHTML = `<p>Vergleich sie mit deinem Blatt. In Teil B zählt auch der Weg: Ansatz, Einsetzen, Ergebnis mit Einheit.</p>${a.hinweis ? `<p>${a.hinweis}</p>` : ""}${a.heft.map(([b, schritte]) => `<h2>${b}) ${a.fragen.find(f => f[0] === b)[1].replace(/ Runde .*/, "")}</h2>${heftSchritte(schritte)}`).join("")}`
    + (wo.length ? `<h2>Das kannst du noch üben</h2><p>Hier hast du Hilfe geholt oder mehrmals probiert:</p><ul>${wo.map(l => `<li>${lektionLink(l).replace("Lektion dazu: ", "")}</li>`).join("")}</ul>` : "");
}

/* Adresse: ohne # die Auswahl, #schleimpilz usw. eine Aufgabe, #quali usw. die Auswahl an dieser Überschrift */
let zuletzt = "";
function beginne(ersetzen) { let w; do w = auf.zahlen(); while (JSON.stringify(w) === zuletzt); zuletzt = JSON.stringify(w); a = auf.bau(w); stand = { w, s: 0, folge: a.schritte.map(x => x.id), hilfe: [] }; gehe({}, ersetzen); }
function lesen() {
  auf = TEILB.LISTE.find(t => t.id === location.hash.slice(1)); if (!auf) { $("pfad-hier").hidden = true; zeigeTeil("wahl"); const h = location.hash && document.getElementById(location.hash.slice(1)); if (h?.tagName === "H2") h.scrollIntoView(); return; }
  if (!history.state?.w) return beginne(true);
  stand = history.state; a = auf.bau(stand.w); zeichne();
}
document.querySelectorAll("#liste [data-id]").forEach(b => { b.onclick = () => { auf = TEILB.LISTE.find(t => t.id === b.dataset.id); beginne(); }; });
$("weiter").onclick = () => gehe({ s: stand.s + 1 }); $("rueck").onclick = () => history.back(); $("neu").onclick = () => beginne();
document.querySelectorAll(".zur-wahl").forEach(b => { b.onclick = () => { history.pushState(null, "", location.pathname); lesen(); }; });
addEventListener("popstate", lesen);
symboleSetzen(); lesen();
