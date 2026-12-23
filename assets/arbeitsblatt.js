"use strict";
/* Abzweigung „Bildschirm oder Papier?“ und „Für Lehrkräfte“. Nach dem Skript der Lektion laden. Gespeichert wird nichts. */
$("weg-schirm").onclick = () => zeige(jetzt + 1);
$("weg-papier").onclick = () => { $("papier-da").hidden = false; $("weg-papier").setAttribute("aria-expanded", "true"); inSicht($("papier-da")); };
$("papier-weiter").onclick = e => { e.preventDefault(); zeige(seiten.findIndex(s => "#" + s.id === e.target.hash)); };
$("lk-kopieren").onclick = async e => {
  const b = e.target;
  try { await navigator.clipboard.writeText(b.dataset.adresse); b.textContent = "Kopiert"; }
  catch { getSelection().selectAllChildren(document.querySelector(".lk-adresse")); b.textContent = "Markiert, jetzt kopieren"; } // ohne Zugriff auf die Zwischenablage
};
/* Von der Startseite des Kurses kommt man mit #lehrkraefte direkt in den aufgeklappten Block */
if (location.hash === "#lehrkraefte") { $("lehrkraefte").open = true; $("lehrkraefte").scrollIntoView(); }
