"use strict";
/* Übung auf der Seite „Was will die Aufgabe von dir?“: Drei Blätter, eines bekommt alle Punkte. Gespeichert wird nichts.
   Jede Frage: [Aufgabe, [Blatt, Rückmeldung] × 3]. Das erste Blatt ist richtig, gemischt wird beim Anzeigen. */
(() => {
  const FRAGEN = [
    ["Geben Sie an, wo die Gerade y = 3x − 4 die y-Achse schneidet.",
      ["(0 | −4)", "Hier reicht das Ergebnis, denn du liest es direkt aus der Gleichung ab."],
      ["(0 | 3)", "Die 3 ist die Steigung. Wo die Gerade die y-Achse schneidet, sagt die Zahl ohne x."],
      ["0 = 3x − 4<br>x = 4/3", "Das ist die Stelle auf der x-Achse. Gefragt ist die y-Achse. Setz x = 0 ein."]],
    ["Überprüfen Sie rechnerisch, ob der Punkt P(2 | 1) auf der Geraden y = 3x − 4 liegt.",
      ["3 · 2 − 4 = 2<br>2 ist nicht 1.<br>P liegt nicht auf der Geraden.", "Rechnung und Antwortsatz sind da."],
      ["P liegt nicht auf der Geraden.", "Die Antwort stimmt, aber die Rechnung fehlt. „Rechnerisch“ heißt: Schreib sie dazu."],
      ["3 · 2 − 4 = 2", "Die Rechnung stimmt, aber die Antwort fehlt. Schreib dazu: Liegt P auf der Geraden oder nicht?"]],
    ["Zeigen Sie durch Rechnung: Ein Rechteck mit 6 cm und 8 cm langen Seiten hat eine 10 cm lange Diagonale.",
      ["d² = 6² + 8² = 100<br>d = 10<br>Die Diagonale ist 10 cm lang.", "Der Weg führt zu dem Ergebnis, das schon in der Aufgabe steht."],
      ["d = 10 cm, das steht schon in der Aufgabe.", "Das Ergebnis kennst du schon. Punkte gibt es für den Weg dorthin."],
      ["Ich habe gemessen: 10 cm", "Messen ist keine Rechnung. Hier hilft der Satz des Pythagoras."]],
    ["Berechnen Sie die Nullstelle der Geraden y = 2x − 6.",
      ["0 = 2x − 6<br>6 = 2x<br>x = 3", "Der Rechenweg ist da, Zeile für Zeile."],
      ["x = 3, am Graphen abgelesen", "Das Ergebnis stimmt. Bei „Berechnen Sie“ musst du aber rechnen: Setz y = 0 ein."],
      ["y = 2 · 0 − 6 = −6", "Hier ist x = 0 eingesetzt. An der Nullstelle ist aber y = 0."]],
    ["Begründen Sie, dass man bei 5 : (x − 2) die Zahl 2 nicht für x einsetzen darf.",
      ["Für x = 2 ergibt die Klammer 0. Durch 0 kann man nicht teilen.", "Der Grund steht da, und er passt genau zu dieser Aufgabe."],
      ["Weil es bei 2 nicht geht.", "Warum geht es nicht? Rechne die Klammer für x = 2 aus."],
      ["Für x = 3 kommt 5 heraus.", "Das stimmt, sagt aber nichts über die 2. Rechne die Klammer für x = 2 aus."]],
    ["Ein Rechteck ist x cm lang und 3 cm breit. Geben Sie den Flächeninhalt A in Abhängigkeit von x an.",
      ["A(x) = 3x cm²", "„In Abhängigkeit von x“ heißt: Das Ergebnis ist ein Term mit x."],
      ["A = 6 cm²", "Das gilt nur, wenn x = 2 ist. Lass das x stehen."],
      ["A(x) = 2x + 6 cm", "Das ist der Umfang. Für die Fläche rechnest du Länge mal Breite."]],
  ];
  const ziel = document.getElementById("quiz");
  let i = 0, sofort = 0;
  function zeig(springen) {
    const [aufgabe, ...blaetter] = FRAGEN[i]; let versuche = 0;
    ziel.innerHTML = `<p class="nr" tabindex="-1">Aufgabe ${i + 1} von ${FRAGEN.length}</p><p class="frage">${aufgabe}</p><p>Welches Blatt bekommt alle Punkte? Tipp darauf.</p><div class="blaetter"></div><div class="rueck" role="status"></div>`;
    const rueck = ziel.querySelector(".rueck"), alle = ziel.querySelector(".blaetter");
    blaetter.map((b, n) => [Math.random(), b, n === 0]).sort((a, b) => a[0] - b[0]).forEach(([, [text, grund], stimmt]) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "blatt"; b.innerHTML = text; alle.append(b);
      b.onclick = () => {
        if (!stimmt) { versuche++; b.disabled = true; b.classList.add("war"); rueck.className = "rueck hinweis"; rueck.innerHTML = `<p><b>✗ Hier fehlen Punkte.</b> ${grund}</p>`; return; }
        if (!versuche) sofort++;
        alle.querySelectorAll("button").forEach(x => { x.disabled = true; }); b.classList.add("richtig");
        rueck.className = "rueck ok"; rueck.innerHTML = `<p><b>✓ Alle Punkte.</b> ${grund}</p>`;
        const w = document.createElement("button"); w.type = "button"; w.className = "weiter"; w.textContent = i < FRAGEN.length - 1 ? "Nächste Aufgabe" : "Fertig"; ziel.append(w);
        w.onclick = () => { if (++i < FRAGEN.length) return zeig(true); fertig(); };
      };
    });
    if (springen) hin();
  }
  function hin() { const n = ziel.querySelector(".nr"); n.focus({ preventScroll: true }); n.scrollIntoView({ block: "start" }); }
  function fertig() {
    ziel.innerHTML = `<p class="nr" tabindex="-1">Geschafft</p><p class="frage">Du hast ${sofort} von ${FRAGEN.length} beim ersten Mal gefunden.</p><p>${sofort === FRAGEN.length ? "Du weißt, was die Aufgaben von dir wollen." : "Schau dir oben noch einmal die Aufträge an, bei denen Punkte gefehlt haben."}</p><button type="button" class="weiter">Noch einmal</button>`;
    ziel.querySelector("button").onclick = () => { i = sofort = 0; zeig(true); }; hin();
  }
  zeig();
})();
