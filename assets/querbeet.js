"use strict";
/* Gemischt üben (Adresse /querbeet/, Probelauf): vier gemischte Aufgaben aus brueche-plus, prozent und gleichungen. Erst „Was hilft hier als Erstes?“, dann rechnen.
   Mit #ORDNER, zum Beispiel #prozent: drei Aufgaben nur aus dieser Lektion, für „In zwei Tagen“.
   Die Aufgaben kommen aus den Lektionen selbst (frueher() in wiederholen.js). Gespeichert wird nichts, nur das Ergebnis steht in history.state. */
/* Drei Sorten je Lektion für „In zwei Tagen“. Schreibt tools/wiederholen.py, nicht von Hand ändern. */
const PLAN = {
/* plan */
  "brueche": { name: "Was ein Bruch ist", sorten: { L: "Bruch ablesen", M: "Teil von einer Menge", R: "Das Ganze gesucht" } },
  "brueche-vergleichen": { name: "Erweitern, Kürzen, Vergleichen", sorten: { K: "Kürzen", E: "Erweitern", V: "Vergleichen" } },
  "kommazahlen": { name: "Kommazahlen", sorten: { groesser: "Vergleichen", plus: "Plus", mal: "Mal" } },
  "brueche-plus": { name: "Brüche plus und minus", sorten: { P: "Plus", M: "Minus", F: "Ein Bruch fehlt" } },
  "brueche-mal": { name: "Brüche mal und geteilt", sorten: { M: "Bruch mal Bruch", D: "Wie oft passt es hinein?", N: "Bruch geteilt durch ganze Zahl" } },
  "massstab": { name: "Verhältnisse und Maßstab", sorten: { V: "Gleiche Mischung", T: "Im Verhältnis aufteilen", K: "Von der Karte in echt" } },
  "prozent-sehen": { name: "Prozent sehen", sorten: { bruch: "Anteil in Prozent", geld: "Prozent von Geld", komma: "Kommazahl und Prozent" } },
  "prozent": { name: "Die drei Prozentaufgaben", sorten: { ganz: "Ganzes gesucht", teil: "Teil gesucht", prozent: "Prozent gesucht" } },
  "preise": { name: "Promille und Preise kalkulieren", sorten: { vor: "Endpreis gesucht", rabatt: "Rabatt und Skonto", promille: "Promille" } },
  "zinsen": { name: "Zinsen", sorten: { monate: "Zinsen für Monate", tage: "Zinsen für Tage", kapital: "Kapital gesucht" } },
  "zinseszins": { name: "Zinseszins", sorten: { vor: "Endkapital gesucht", rueck: "Anfangskapital gesucht", satz: "Zinssatz gesucht" } },
  "prozent-mehr": { name: "Mehr und weniger Prozent", sorten: { mehr: "Teurer", weniger: "Billiger", zurueck: "Preis vorher gesucht" } },
  "buchstaben": { name: "Buchstaben statt Zahlen", sorten: { einsetz: "Zahl einsetzen", satz: "Satz als Term", tabelle: "Term finden" } },
  "terme": { name: "Terme aufräumen", sorten: { zusammen: "Zusammenfassen", zeichen: "Minus beachten", mal: "Malnehmen" } },
  "gleichungen": { name: "Gleichungen: die Waage", sorten: { zwei: "x auf einer Seite", beide: "x auf beiden Seiten", rueck: "Andere Zahl gesucht" } },
  "klammern": { name: "Klammern auflösen", sorten: { minus: "Minus vor der Klammer", malminus: "Zahl mal Klammer", kk: "Klammer mal Klammer" } },
  "x-beidseitig": { name: "Gleichungen mit Klammern und x auf beiden Seiten", sorten: { klammer: "Mit Klammer", malminus: "Minus vor der Klammer", rechts: "Rechts mehr x" } },
  "textaufgaben": { name: "Vom Text zur Gleichung", sorten: { weniger: "Weniger als", mal: "Mal so viel", umfang: "Rechteck" } },
  "ungleichungen": { name: "Ungleichungen", sorten: { minus: "Ungleichung lösen", falle: "Dreht sich das Zeichen?", hoechst: "Aus dem Text" } },
  "binome": { name: "Binomische Formeln", sorten: { plus: "(a + b)²", minus: "(a − b)²", dritte: "Plus mal Minus" } },
  "verhaeltnisgleichungen": { name: "Verhältnisgleichungen", sorten: { oben: "x steht oben", unten: "x steht unten", dreieck: "Dreiecke" } },
  "bruchgleichungen": { name: "Gleichungen mit Brüchen", sorten: { unten: "x steht unten", nenner: "Zahlen unten", plus: "Bruch und eine Zahl" } },
  "zwei-unbekannte": { name: "Zwei Unbekannte", sorten: { ab: "Abziehen", ein: "Einsetzen", dopp: "Erst verdoppeln" } },
  "x-quadrat": { name: "Gleichungen mit x² allein", sorten: { plus: "x² und eine Zahl", mal: "Zahl mal x²", anzahl: "Wie viele Lösungen?" } },
  "quadratische-gleichungen": { name: "Quadratische Gleichungen lösen", sorten: { einfach: "Mit der Formel", ordnen: "Erst ordnen", anzahl: "Wie viele Lösungen?" } },
  "wurzelgleichungen": { name: "Wurzelgleichungen", sorten: { einfach: "Gleichung lösen", schein: "Lösen mit Probe", def: "Was darf x sein?" } },
/* /plan */
};
const LEKTION = Object.fromEntries(Object.entries(PLAN).map(([o, l]) => [o, l.name]));
/* o: Lektion, s: Sorte dort, n: Name, z: Was hilft als Erstes? [Text, stimmt, Grund]. Falsche Antworten sind wirklich falsch, nicht nur umständlich. */
const NENNER = (wort, zeichen) => [["Beide Nenner gleich machen", true, "Dann sind alle Teile gleich groß, und du rechnest nur mit den Zählern."],
  [`Oben ${zeichen} oben und unten ${zeichen} unten rechnen`, false, `Die Teile sind verschieden groß. So darfst du sie nicht ${wort}.`],
  ["Nur oben rechnen und unten nichts ändern", false, "Das geht erst, wenn beide Nenner gleich sind."]];
const TYPEN = {
  plus: { o: "brueche-plus", s: "P", n: "Brüche plus", z: NENNER("zusammenzählen", "plus") },
  minus: { o: "brueche-plus", s: "M", n: "Brüche minus", z: NENNER("abziehen", "minus") },
  teil: { o: "prozent", s: "teil", n: "Prozent: Teil gesucht", z: [["Das Ganze durch 100 teilen", true, "Das Ganze ist 100 %. So bekommst du 1 %."],
    ["Das Ganze durch die Prozentzahl teilen", false, "Das Ganze ist hier 100 %. Für 1 % teilst du es durch 100."], ["Das Ganze mal 100 nehmen", false, "1 % ist viel weniger als das Ganze. Darum teilst du."]] },
  ganz: { o: "prozent", s: "ganz", n: "Prozent: Ganzes gesucht", z: [["Den Teil durch die Prozentzahl teilen", true, "Der Teil hat so viele Prozent, wie dasteht. So bekommst du 1 %."],
    ["Den Teil durch 100 teilen", false, "Der Teil ist hier nicht 100 %. Du kennst seine Prozentzahl. Durch die teilst du."], ["Den Teil mal die Prozentzahl nehmen", false, "1 % ist weniger als der Teil. Darum teilst du."]] },
  beide: { o: "gleichungen", s: "beide", n: "x auf beiden Seiten", z: [["Auf beiden Seiten gleich viele x wegnehmen", true, "Dann bleibt die Waage gerade, und x steht nur noch auf einer Seite."],
    ["Nur rechts die x wegnehmen", false, "Dann ist die Waage schief. Links musst du genauso viele x wegnehmen."], ["Alle x von links und rechts zusammenzählen", false, "Links und rechts sind zwei Schalen. Du darfst nur auf beiden Seiten dasselbe tun."]] },
};
const HEUTE = {};
for (const [o, l] of Object.entries(PLAN)) HEUTE[o] = Object.entries(l.sorten).map(([s, n]) => { TYPEN[`${o}:${s}`] = { o, s, n }; return `${o}:${s}`; });
const misch = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const teilZeigen = id => { ["wahl", "runde", "ergebnis"].forEach(x => { $(x).hidden = x !== id; }); scrollTo(0, 0); const h = $(id).querySelector("h1,h2"); h.tabIndex = -1; h.focus({ preventScroll: true }); };
let heute = "", reihe = [], stelle = 0, ergebnis = [];

/* „Teil gesucht“ und „Ganzes gesucht“ verwechselt man leicht. Sie kommen direkt hintereinander. */
const neueReihe = () => heute ? HEUTE[heute] : misch([misch(["teil", "ganz"]), [wuerfel(["plus", "minus"])], ["beide"]]).flat();
function beginne(r) { reihe = r; stelle = 0; ergebnis = []; stelleAufgabe(); }
const knopf = (klasse, bild, text) => { const w = $("q-weiter"); w.className = klasse; w.innerHTML = `<span>${text}</span>`; w.dataset.symbol = bild; symboleSetzen(w.parentNode); };
function stelleAufgabe() {
  const t = TYPEN[reihe[stelle]], denken = !heute; let sicher = true;
  $("balken").innerHTML = reihe.map((_, i) => `<i class="${i === stelle ? "hier" : i < stelle ? "war" : ""}"></i>`).join("");
  $("q-nr").textContent = `Aufgabe ${stelle + 1} von ${reihe.length}`; $("q-woher").hidden = true; // der Name der Lektion verrät, was zu tun ist. Er kommt erst nach der Lösung
  $("q-zuerst").replaceChildren(); knopf("", "skip-forward", "Auslassen");
  const hier = stelle, f = frueher($("q-aufgabe"), { ordner: t.o, sorte: t.s, name: LEKTION[t.o], denken,
    da: klappt => { if (klappt && denken && hier === stelle) zuerst(t, stimmt => { sicher = stimmt; f.rechnen(); }); },
    fertig: e => { if (hier !== stelle) return; $("q-woher").innerHTML = `Diese Aufgabe war aus der Lektion <a href="../${t.o}/">${LEKTION[t.o]}</a>.`; $("q-woher").hidden = e.gezeigt; ergebnis[stelle] = e.gezeigt ? "Du hast dir den Weg zeigen lassen." : e.hilfe ? "Du hast „Hilf mir“ benutzt." : !e.allein ? "Du hast mehrmals probiert." : sicher ? 1 : "Bei „Was hilft hier als Erstes?“ war deine Antwort falsch. Danach hast du richtig gerechnet."; knopf("haupt", "arrow-right", stelle < reihe.length - 1 ? "Nächste Aufgabe" : "Zum Ergebnis"); } });
  teilZeigen("runde");
}
/* Erst denken: drei Antworten. Falsches wird durchgestrichen, das Richtige steht sofort daneben. */
function zuerst(t, dann) {
  const z = $("q-zuerst"); z.innerHTML = '<div class="aufgabe q-zuerst"><p>Was hilft hier als Erstes?</p><div class="auswahl"></div></div>';
  const richtig = t.z.find(x => x[1]);
  misch(t.z).forEach(([text, stimmt, grund]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; z.querySelector(".auswahl").append(b);
    b.onclick = () => { z.innerHTML = `<div class="antwort ${stimmt ? "ok" : "hinweis"}" role="status">${stimmt ? "" : `<p><b class="urteil">✗ falsch:</b> <s>${text}</s><br>${grund}</p>`}<p><b class="urteil gut-so">✓ Richtig:</b> ${richtig[0]}.${stimmt ? "<br>" + grund : ""}</p><p><strong>Jetzt rechne.</strong></p></div>`; $("q-aufgabe").before(z); dann(stimmt); z.scrollIntoView({ block: "nearest" }); }; });
  $("q-aufgabe").after(z);
}
$("q-weiter").onclick = () => { ergebnis[stelle] ??= "Ausgelassen"; if (++stelle < reihe.length) return stelleAufgabe(); history.replaceState({ e: reihe.map((t, i) => [t, ergebnis[i]]) }, ""); zeigErgebnis(); };
function zeigErgebnis() {
  const grund = k => ergebnis[reihe.indexOf(k)], zeile = (k, link) => `<li>${symbol(link ? "arrow-right" : "check")}<span>${TYPEN[k].n}${link ? `<br>${grund(k)}<br><a href="../${TYPEN[k].o}/">Zur Lektion „${LEKTION[TYPEN[k].o]}“</a>` : ""}</span></li>`, sass = reihe.filter((_, i) => ergebnis[i] === 1), wack = reihe.filter((_, i) => ergebnis[i] !== 1);
  $("q-aufgabe").replaceChildren(); $("e-titel").textContent = wack.length ? "Dein Ergebnis" : "Alles allein geschafft";
  $("sass").hidden = !sass.length; $("sass-liste").innerHTML = sass.map(k => zeile(k)).join(""); $("wacklig").hidden = $("nochmal").hidden = !wack.length; $("wacklig-liste").innerHTML = wack.map(k => zeile(k, true)).join("");
  $("neu").classList.toggle("haupt", !wack.length); teilZeigen("ergebnis");
}
$("nochmal").onclick = () => { history.replaceState(null, ""); beginne(reihe.filter((_, i) => ergebnis[i] !== 1)); };
$("neu").onclick = () => { history.replaceState(null, ""); beginne(neueReihe()); };
$("los").onclick = () => { history.pushState(null, "", "#los"); lesen(); };
function lesen() {
  const h = location.hash.slice(1), e = history.state?.e; heute = HEUTE[h] ? h : ""; $("pfad-hier").hidden = !heute; $("pfad-hier").textContent = heute ? LEKTION[heute] : "";
  if (e) { reihe = e.map(x => x[0]); ergebnis = e.map(x => x[1]); return zeigErgebnis(); }
  if (heute || h === "los") return beginne(neueReihe());
  $("q-aufgabe").replaceChildren(); teilZeigen("wahl");
}
addEventListener("popstate", lesen);
symboleSetzen(); lesen();
