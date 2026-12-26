"use strict";
/* Lernplan: Schule und Wochen wählen, einen der fertigen Pläne zeigen. Adresse: #mittelschule-8 oder nur #mittelschule. Gespeichert wird nichts. */
(() => {
  const $ = s => document.querySelector(s), alle = s => [...document.querySelectorAll(s)];
  let schule = "", wochen = "";
  function zeig() {
    alle("[data-schule]").forEach(b => b.setAttribute("aria-pressed", b.dataset.schule === schule));
    alle("[data-wochen]").forEach(b => b.setAttribute("aria-pressed", b.dataset.wochen === wochen));
    const da = schule && wochen; $("#plaene").hidden = !da; $("#drucken").hidden = !da;
    alle(".plan").forEach(p => { p.hidden = p.id !== `${schule}-${wochen}`; });
    return da;
  }
  function lesen() { const m = location.hash.slice(1).match(/^(quali|mittelschule|realschule-[12])(?:-(\d+))?$/); schule = m?.[1] || ""; wochen = m?.[2] && $(`[data-wochen="${m[2]}"]`) ? m[2] : ""; return zeig(); }
  function tipp() { history.replaceState(null, "", "#" + schule + (wochen && "-" + wochen)); if (zeig()) $("#plaene").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
  alle("[data-schule]").forEach(b => { b.onclick = () => { schule = b.dataset.schule; if (!wochen) { zeig(); history.replaceState(null, "", "#" + schule); return; } tipp(); }; });
  alle("[data-wochen]").forEach(b => { b.onclick = () => { wochen = b.dataset.wochen; if (!schule) { zeig(); $("#wahl").scrollIntoView(); return; } tipp(); }; });
  $("#drucken button").onclick = () => print();
  addEventListener("hashchange", lesen);
  $("#wahl").hidden = false; if (lesen()) $("#plaene").scrollIntoView();
})();
