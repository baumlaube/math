"use strict";
/* Wiederholen: Aufgaben aus früheren Lektionen und das Ziel „jede Sorte einmal allein“. Nach kurs.js und vor dem Skript der Lektion laden.
   Plan: entwurf/didaktik/wiederholen.md. Gespeichert wird nichts.

   Eine frühere Aufgabe ist die echte Übungsseite der anderen Lektion in einem Fenster (iframe, eigene Seite). Die andere Lektion weiß davon nichts
   und wird nicht verändert: Erst wenn ihr Fenster geladen ist, setzt imFenster() dort die Sorte und blendet alles andere aus. */

/* Läuft im Fenster der anderen Lektion. Braucht dort nur, was alle Lektionen haben: PLAN, nr (oder runde), ueben(), #ueben, #a-ueben, #ueb-stand, pruefLoesung(). */
function imFenster(sorte, denken) {
  const melde = frameElement.melde, seite = $("ueben"), stand = $("ueb-stand"), ziel = () => $("a-ueben");
  document.head.insertAdjacentHTML("beforeend", `<style>html{overflow:hidden}main{padding:0!important;max-width:none}body>:not(main),main>:not(section),section>:not(#ueben),#ueben>h2,#ueb-stand,#ueb-wieder,#ueb-sorten,#ueb-ziel,#ueb-weiter,button[id^="ueb-"],.pfeil{display:none!important}
    #ueben>:first-child,#ueben>h2+*{margin-top:0}#ueben .rahmen.klebt{position:static}.denken #a-ueben :is(form,.antwort),.denken #ueb-wahl,.gedacht #ueb-wahl{display:none!important}</style>`);
  $("ueb-neu").parentElement.style.margin = 0; document.body.classList.toggle("denken", denken);
  // genau diese Sorte, ohne „Schritt 1 von 2“: weit hinten im Plan, wo keine Lektion mehr führt
  const art = PLAN.find(p => p === sorte || p[0] === sorte && Array.isArray(p)) ?? (Array.isArray(PLAN[0]) ? [sorte] : sorte), ohne = Array.isArray(art) ? art.map(x => x === true ? false : x) : art;
  PLAN[60] = ohne; // jede Lektion nennt ihren Zähler anders. In textaufgaben gibt es keinen mit Namen nr
  if (typeof zaehler === "number") zaehler = 60; else if (typeof ubNr === "number") ubNr = 60; else if (typeof nr === "number") nr = 60; else runde = 60;
  ueben(); const vorher = stand.textContent;
  let hilfe = 0, daneben = 0, zu = false, zeigt = false;
  addEventListener("click", e => { if (!zeigt && e.target.closest?.(".hilfe")) hilfe++; }, true);
  addEventListener("submit", () => { const w = ziel().querySelector("input")?.value; setTimeout(() => { if (!zeigt && !zu && !isNaN(lies(w || "")) && ziel().querySelector(".antwort.hinweis:not(.runden)")) daneben++; }); }, true);
  addEventListener("click", e => { if (e.target.closest?.(".auswahl > .daneben")) daneben++; });
  const ende = art => { if (zu) return; zu = true; melde.fertig({ allein: art !== "gezeigt" && !hilfe && daneben < 2, hilfe: hilfe > 0, gezeigt: art === "gezeigt" }); };
  new MutationObserver(() => { if (!zeigt && stand.textContent !== vorher) ende(); }).observe(stand, { childList: true, characterData: true, subtree: true });
  let hoehe = 0; const mass = () => { const h = Math.ceil(seite.getBoundingClientRect().top + scrollY + Math.max(seite.getBoundingClientRect().height, seite.scrollHeight)) + 4; if (h !== hoehe) { hoehe = h; melde.hoehe(h); scrollTo(0, 0); } };
  new ResizeObserver(mass).observe(seite); mass();
  return {
    /* „Zeig mir den Weg“: Alle Hilfen aufklappen, Schritt für Schritt lösen und den ganzen Weg stehen lassen. Das Bild zeigt dann die Lösung. */
    zeigen() {
      if (zu) return; zeigt = true; document.body.classList.remove("denken"); document.body.classList.add("gedacht"); const weg = [], frage = ziel().querySelector(".aufgabe > p")?.innerHTML || "";
      for (let i = 0; i < 6; i++) {
        const ja = ziel().querySelector('.aufgabe:not(.geloest) .auswahl button[data-ja="1"]'); if (ja) { ja.click(); weg.length = 0; break; } // Auswahl: das Richtige antippen und stehen lassen
        const f = [...ziel().querySelectorAll("form")].find(f => !f.closest(".geloest")); if (!f) break;
        const h = f.querySelector(".hilfe"); for (let k = 0; h && !h.hidden && k < 9; k++) h.click();
        weg.push(...[...ziel().querySelectorAll(".antwort p")].map(p => p.innerHTML));
        const l = pruefLoesung(), felder = f.querySelectorAll("input"); if (typeof l !== "number" || isNaN(l)) break;
        felder[0].value = String(Math.round(l * 1e6) / 1e6).replace(".", ","); f.requestSubmit(); if (f.isConnected && !f.closest(".geloest")) break;
      }
      document.activeElement?.blur();
      if (weg.length) ziel().innerHTML = `<div class="aufgabe geloest"><p>${frage}</p><div class="antwort hinweis" role="status"><p><strong>So geht es:</strong></p>${weg.map(w => `<p>${w}</p>`).join("")}</div></div>`;
      ende("gezeigt"); return weg.length > 0;
    },
    rechnen() { document.querySelector(`#ueb-wahl [data-art="${sorte}"]`)?.click(); document.body.classList.remove("denken"); document.body.classList.add("gedacht"); },
  };
}

/* Zeigt eine Aufgabe der Lektion ORDNER im Element ziel. name: Name der Lektion. denken: Das Eingabefeld kommt erst nach rechnen().
   fertig({ allein, gezeigt }) meldet das Ende, da() dass die Aufgabe zu sehen ist. Klappt das Laden nicht, bleibt ein Link. */
function frueher(ziel, { ordner, sorte, name, denken = false, fertig, da }) {
  ziel.innerHTML = `<p class="neben noch-laedt" role="status">Die Aufgabe kommt gleich.</p><iframe class="noch-fenster" title="${denken ? "Aufgabe" : `Aufgabe aus der Lektion ${name}`}"></iframe>
    <p class="noch-knopf" hidden><button type="button">Zeig mir den Weg</button></p><p class="noch-link" hidden></p>`;
  const f = ziel.querySelector("iframe"), knopf = ziel.querySelector(".noch-knopf"), link = ziel.querySelector(".noch-link"), laedt = ziel.querySelector(".noch-laedt"); let innen = null, aus = false;
  const zurLektion = t => { link.hidden = false; link.innerHTML = `${t} <a href="../${ordner}/">${name}</a>`; };
  const ohne = () => { if (innen || aus) return; aus = true; f.remove(); laedt.remove(); zurLektion("Die Aufgabe lässt sich gerade nicht zeigen. Hier ist die Lektion:"); da?.(false); }; // Weiter geht es trotzdem
  f.melde = { hoehe: h => { f.style.height = h + "px"; }, fertig: e => { knopf.hidden = true; if (e.gezeigt) zurLektion("Hier kannst du es noch einmal in Ruhe lernen:"); fertig?.(e); } };
  f.onload = () => { if (innen || aus || !f.isConnected) return;
    try { const w = f.contentWindow; if (typeof w.ueben !== "function") return ohne(); innen = w.eval(`(${imFenster})(${JSON.stringify(sorte)},${denken})`); } catch (e) { console.warn("Wiederholen:", ordner, sorte, e); return ohne(); }
    laedt.remove(); f.classList.add("da"); knopf.hidden = denken; da?.(true); };
  setTimeout(ohne, 12000);
  f.src = `../${ordner}/#ueben`;
  knopf.firstChild.onclick = () => { innen.zeigen(); f.scrollIntoView({ block: "nearest" }); };
  return { rechnen() { innen?.rechnen(); if (!aus) knopf.hidden = false; } };
}

/* „Weißt du noch?“ in einer Lektion: <article class="seite noch" id="noch-1"> mit <div data-ordner data-sorte data-name>.
   Ohne data-aufgabe, darum ist der Pfeil immer da. Das Fenster lädt erst, wenn die Seite gezeigt wird. */
document.querySelectorAll(".seite.noch").forEach(s => { const z = s.querySelector("[data-ordner]"), fuss = s.querySelector(".noch-weiter p"); beimZeigen[s.id] = einmal(() => frueher(z, { ...z.dataset, fertig: () => { fuss.textContent = "Weiter in der Lektion"; } })); });

/* Ziel beim Üben: jede Sorte einmal allein, höchstens acht Aufgaben. sorten: { Kürzel: "Name" }, der Reihe nach.
   warm: So viele Aufgaben am Anfang gehen gemeinsam. naechste() gibt die nächste offene Sorte (null, wenn alle geschafft sind). erledigt() nach jeder Aufgabe aufrufen. */
function sortenZiel(sorten, { hoechstens = 8, warm = 2 } = {}) {
  const alle = Object.keys(sorten), da = new Set(), reihe = [...alle], liste = $("ueb-sorten"), kreise = $("ueb-kreise"), stand = $("ueb-stand"); let n = 0, schluss = false, gestellt = null, hilfen = 0, daneben = false;
  // Hilfen und falsch angetippte Antworten zählt der Baustein selbst mit, egal in welchem Schritt
  $("ueben").addEventListener("click", e => { if (e.target.closest?.("button[id^=ueb-]")) { hilfen = 0; daneben = false; } else if (e.target.closest?.(".hilfe")) hilfen++; else if (e.target.closest?.("#a-ueben .auswahl")) setTimeout(() => { if ([...$("a-ueben").querySelectorAll(".auswahl > .daneben")].some(b => /falsch/.test(b.textContent))) daneben = true; }); }, true);
  const zeigen = () => { kreise.innerHTML = alle.map(a => da.has(a) ? symbol("check") : "<i></i>").join(""); liste.innerHTML = alle.map(a => `<li class="${da.has(a) ? "da" : ""}">${da.has(a) ? symbol("check") : "<i></i>"}<span>${sorten[a]}</span>${da.has(a) ? '<span class="nur-vorlesen">, geschafft</span>' : ""}</li>`).join(""); };
  zeigen();
  // Aufhören geht immer, auch bevor etwas geschafft ist
  $("ueben").insertAdjacentHTML("beforeend", `<p id="ueb-weiter"><button type="button">Weiter in der Lektion${symbol("arrow-right")}</button></p>`); $("ueb-weiter").firstChild.onclick = () => zeige(jetzt + 1);
  return {
    /* „Neue Aufgabe“ ohne Lösung: erst eine andere Sorte, die offene kommt später wieder. Ist nur noch eine offen, kommt dazwischen eine beliebige (null) */
    naechste() { if (gestellt && gestellt === reihe[0]) { if (reihe.length === 1) return gestellt = null; reihe.push(reihe.shift()); } return gestellt = reihe[0] ?? null; },
    erledigt(art, { gefuehrt = false, stufe = 0, falsch = false } = {}) {
      n++; gestellt = null; stufe = Math.max(stufe, hilfen); if (falsch ||= daneben && !stufe) stufe = 1; hilfen = 0; daneben = false; const vorn = reihe.indexOf(art), name = `„${sorten[art]}“`;
      if (!gefuehrt && !stufe && sorten[art]) { da.add(art); if (vorn >= 0) reihe.splice(vorn, 1); }
      else if (!gefuehrt && vorn >= 0) reihe.push(...reihe.splice(vorn, 1)); // kommt später wieder, wenn möglich nach einer anderen
      zeigen(); const offen = alle.length - da.size, neu = $("ueb-neu"), war = schluss;
      const satz = gefuehrt ? n > warm ? `Das war ${name} mit mir zusammen. Jetzt kommt es noch einmal für dich allein.` : n < warm ? "Das war zum Warmwerden. Eine machen wir noch zusammen." : "Das war zum Warmwerden. Jetzt kommst du allein dran." : !sorten[art] ? "Richtig." : stufe ? da.has(art) ? "Richtig, mit Hilfe." : `${falsch ? "Dein erster Versuch war falsch." : "Du hast Hilfe bekommen."} Darum kommt ${name} noch einmal mit neuen Zahlen.` : `${name} hast du allein geschafft.`;
      if (!offen) { schluss = true; stand.textContent = `Alle Sorten geschafft. Für heute reicht es.${war ? "" : " Wenn du magst, mach noch weiter."}`; }
      else if (n >= hoechstens) { schluss = true; stand.textContent = "Für heute reicht es. Die offenen Sorten schaust du dir in zwei Tagen noch einmal an."; }
      else stand.textContent = `${satz} ${gefuehrt || stufe ? "" : offen === 1 ? "Noch eine Sorte." : `Noch ${offen} Sorten.`}`.trim();
      if (schluss) { fertigMit($("ueben")); $("ueb-weiter").hidden = !!$("ueben").querySelector(".rahmen > .pfeil.bereit"); } else neu.classList.add("haupt");
    },
  };
}
