/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
function imFenster(sorte, denken) {
  const melde = frameElement.melde, seite = $("ueben"), stand = $("ueb-stand"), ziel = () => $("a-ueben");
  document.head.insertAdjacentHTML("beforeend", `<style>html{overflow:hidden}main{padding:0!important;max-width:none}body>:not(main),main>:not(section),section>:not(#ueben),#ueben>h2,#ueb-stand,#ueb-wieder,#ueb-sorten,#ueb-ziel,#ueb-weiter,button[id^="ueb-"],.pfeil{display:none!important}
    #ueben>:first-child,#ueben>h2+*{margin-top:0}#ueben .rahmen.klebt{position:static}.denken #a-ueben :is(form,.antwort),.denken #ueb-wahl,.gedacht #ueb-wahl{display:none!important}</style>`);
  $("ueb-neu").parentElement.style.margin = 0; document.body.classList.toggle("denken", denken);
  const art = PLAN.find(p => p === sorte || p[0] === sorte && Array.isArray(p)) ?? (Array.isArray(PLAN[0]) ? [sorte] : sorte), ohne = Array.isArray(art) ? art.map(x => x === true ? false : x) : art;
  PLAN[60] = ohne;
  if (typeof zaehler === "number") zaehler = 60; else if (typeof ubNr === "number") ubNr = 60; else if (typeof nr === "number") nr = 60; else runde = 60;
  ueben(); const vorher = stand.textContent;
  let hilfe = 0, daneben = 0, zu = false, zeigt = false;
  addEventListener("click", e => { if (!zeigt && e.target.closest?.(".hilfe")) hilfe++; }, true);
  addEventListener("submit", () => { const w = ziel().querySelector("input")?.value; setTimeout(() => { if (!zeigt && !zu && !isNaN(liesEn(w || "")) && ziel().querySelector(".antwort.hinweis:not(.runden)")) daneben++; }); }, true);
  addEventListener("click", e => { if (e.target.closest?.(".auswahl > .daneben")) daneben++; });
  const ende = art => { if (zu) return; zu = true; melde.fertig({ allein: art !== "gezeigt" && !hilfe && daneben < 2, hilfe: hilfe > 0, gezeigt: art === "gezeigt" }); };
  new MutationObserver(() => { if (!zeigt && stand.textContent !== vorher) ende(); }).observe(stand, { childList: true, characterData: true, subtree: true });
  let hoehe = 0; const mass = () => { const h = Math.ceil(seite.getBoundingClientRect().top + scrollY + Math.max(seite.getBoundingClientRect().height, seite.scrollHeight)) + 4; if (h !== hoehe) { hoehe = h; melde.hoehe(h); scrollTo(0, 0); } };
  new ResizeObserver(mass).observe(seite); mass();
  return {
    zeigen() {
      if (zu) return; zeigt = true; document.body.classList.remove("denken"); document.body.classList.add("gedacht"); const weg = [], frage = ziel().querySelector(".aufgabe > p")?.innerHTML || "";
      for (let i = 0; i < 6; i++) {
        const ja = ziel().querySelector('.aufgabe:not(.geloest) .auswahl button[data-ja="1"]'); if (ja) { ja.click(); weg.length = 0; break; }
        const f = [...ziel().querySelectorAll("form")].find(f => !f.closest(".geloest")); if (!f) break;
        const h = f.querySelector(".hilfe"); for (let k = 0; h && !h.hidden && k < 9; k++) h.click();
        weg.push(...[...ziel().querySelectorAll(".antwort p")].map(p => p.innerHTML));
        const l = pruefLoesung(), felder = f.querySelectorAll("input"); if (typeof l !== "number" || isNaN(l)) break;
        felder[0].value = String(Math.round(l * 1e6) / 1e6); f.requestSubmit(); if (f.isConnected && !f.closest(".geloest")) break;
      }
      document.activeElement?.blur();
      if (weg.length) ziel().innerHTML = `<div class="aufgabe geloest"><p>${frage}</p><div class="antwort hinweis" role="status"><p><strong>Here is how:</strong></p>${weg.map(w => `<p>${w}</p>`).join("")}</div></div>`;
      ende("gezeigt"); return weg.length > 0;
    },
    rechnen() { document.querySelector(`#ueb-wahl [data-art="${sorte}"]`)?.click(); document.body.classList.remove("denken"); document.body.classList.add("gedacht"); },
  };
}
function frueher(ziel, { ordner, sorte, name, denken = false, fertig, da }) {
  ziel.innerHTML = `<p class="neben noch-laedt" role="status">Loading the problem.</p><iframe class="noch-fenster" title="${denken ? "Problem" : `Problem from the lesson ${name}`}"></iframe>
    <p class="noch-knopf" hidden><button type="button">Show me how</button></p><p class="noch-link" hidden></p>`;
  const f = ziel.querySelector("iframe"), knopf = ziel.querySelector(".noch-knopf"), link = ziel.querySelector(".noch-link"), laedt = ziel.querySelector(".noch-laedt"); let innen = null, aus = false;
  const zurLektion = t => { link.hidden = false; link.innerHTML = `${t} <a href="../${ordner}/">${name}</a>`; };
  const ohne = () => { if (innen || aus) return; aus = true; f.remove(); laedt.remove(); zurLektion("This problem can’t be shown right now. Here is the lesson:"); da?.(false); };
  f.melde = { hoehe: h => { f.style.height = h + "px"; }, fertig: e => { knopf.hidden = true; if (e.gezeigt) zurLektion("You can learn it again here, at your own pace:"); fertig?.(e); } };
  f.onload = () => { if (innen || aus || !f.isConnected) return;
    try { const w = f.contentWindow; if (typeof w.ueben !== "function") return ohne(); innen = w.eval(`(${imFenster})(${JSON.stringify(sorte)},${denken})`); } catch (e) { console.warn("Wiederholen:", ordner, sorte, e); return ohne(); }
    laedt.remove(); f.classList.add("da"); knopf.hidden = denken; da?.(true); };
  setTimeout(ohne, 12000);
  f.src = `../${ordner}/#ueben`;
  knopf.firstChild.onclick = () => { innen.zeigen(); f.scrollIntoView({ block: "nearest" }); };
  return { rechnen() { innen?.rechnen(); if (!aus) knopf.hidden = false; } };
}
document.querySelectorAll(".seite.noch").forEach(s => { const z = s.querySelector("[data-ordner]"), fuss = s.querySelector(".noch-weiter p"); beimZeigen[s.id] = einmal(() => frueher(z, { ...z.dataset, fertig: () => { fuss.textContent = "Continue the lesson"; } })); });
function sortenZiel(sorten, { hoechstens = 8, warm = 2 } = {}) {
  const alle = Object.keys(sorten), da = new Set(), reihe = [...alle], liste = $("ueb-sorten"), kreise = $("ueb-kreise"), stand = $("ueb-stand"); let n = 0, schluss = false, gestellt = null, hilfen = 0, daneben = false;
  $("ueben").addEventListener("click", e => { if (e.target.closest?.("button[id^=ueb-]")) { hilfen = 0; daneben = false; } else if (e.target.closest?.(".hilfe")) hilfen++; else if (e.target.closest?.("#a-ueben .auswahl")) setTimeout(() => { if ([...$("a-ueben").querySelectorAll(".auswahl > .daneben")].some(b => /wrong/.test(b.textContent))) daneben = true; }); }, true);
  const zeigen = () => { kreise.innerHTML = alle.map(a => da.has(a) ? symbol("check") : "<i></i>").join(""); liste.innerHTML = alle.map(a => `<li class="${da.has(a) ? "da" : ""}">${da.has(a) ? symbol("check") : "<i></i>"}<span>${sorten[a]}</span>${da.has(a) ? '<span class="nur-vorlesen">, done</span>' : ""}</li>`).join(""); };
  zeigen();
  $("ueben").insertAdjacentHTML("beforeend", `<p id="ueb-weiter"><button type="button">Continue the lesson${symbol("arrow-right")}</button></p>`); $("ueb-weiter").firstChild.onclick = () => zeige(jetzt + 1);
  return {
    naechste() { if (gestellt && gestellt === reihe[0]) { if (reihe.length === 1) return gestellt = null; reihe.push(reihe.shift()); } return gestellt = reihe[0] ?? null; },
    erledigt(art, { gefuehrt = false, stufe = 0, falsch = false } = {}) {
      n++; gestellt = null; stufe = Math.max(stufe, hilfen); if (falsch ||= daneben && !stufe) stufe = 1; hilfen = 0; daneben = false; const vorn = reihe.indexOf(art), name = `“${sorten[art]}”`;
      if (!gefuehrt && !stufe && sorten[art]) { da.add(art); if (vorn >= 0) reihe.splice(vorn, 1); }
      else if (!gefuehrt && vorn >= 0) reihe.push(...reihe.splice(vorn, 1));
      zeigen(); const offen = alle.length - da.size, neu = $("ueb-neu"), war = schluss;
      const satz = gefuehrt ? n > warm ? `We did ${name} together. Now it comes again for you to do alone.` : n < warm ? "That was a warm-up. We’ll do one more together." : "That was a warm-up. Now you try one alone." : !sorten[art] ? "Correct." : stufe ? da.has(art) ? "Correct, with help." : `${falsch ? "Your first try was wrong." : "You had some help."} So ${name} will come again with new numbers.` : `You did ${name} on your own.`;
      if (!offen) { schluss = true; stand.textContent = `You did every type. That’s enough for today.${war ? "" : " Keep going if you like."}`; }
      else if (n >= hoechstens) { schluss = true; stand.textContent = "That’s enough for today. Come back to the open types in two days."; }
      else stand.textContent = `${satz} ${gefuehrt || stufe ? "" : offen === 1 ? "One more type to go." : `${offen} more types to go.`}`.trim();
      if (schluss) { fertigMit($("ueben")); $("ueb-weiter").hidden = !!$("ueben").querySelector(".rahmen > .pfeil.bereit"); } else neu.classList.add("haupt");
    },
  };
}
