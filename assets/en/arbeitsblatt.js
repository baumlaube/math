/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
$("weg-schirm").onclick = () => zeige(jetzt + 1);
$("weg-papier").onclick = () => { $("papier-da").hidden = false; $("weg-papier").setAttribute("aria-expanded", "true"); inSicht($("papier-da")); };
$("papier-weiter").onclick = e => { e.preventDefault(); zeige(seiten.findIndex(s => "#" + s.id === e.target.hash)); };
$("lk-kopieren").onclick = async e => {
  const b = e.target;
  try { await navigator.clipboard.writeText(b.dataset.adresse); b.textContent = "Copied"; }
  catch { getSelection().selectAllChildren(document.querySelector(".lk-adresse")); b.textContent = "Selected, now copy it"; }
};
if (location.hash === "#lehrkraefte") { $("lehrkraefte").open = true; $("lehrkraefte").scrollIntoView(); }
