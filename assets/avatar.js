/* Professor am Fensterbrett der Startseite. Bilder in assets/avatar/, gebaut mit entwurf/3d/avatar/.
   Er kommt nach dem Laden, winkt einmal und wartet. Alle 20 bis 40 Sekunden eine Regung, erst der Reihe nach wie in der Liste, dann zufällig, nach RUHT_NACH ruht er. Bei „weniger Bewegung“ nur das Standbild.
   Zum Prüfen: ?datum=2026-07-15 stellt den Tag, ?regung=winken spielt nur diese, ?eilig wartet nur 2 Sekunden. */
{
const platz = document.querySelector(".avatar"), adresse = document.currentScript.src, WEG = adresse.replace(/avatar\.js.*/, "avatar/"), V = adresse.split("?")[1] || "", frage = new URLSearchParams(location.search);
const TAG = 864e5, RUHT_NACH = 6, PAUSE = [20, 40];

/* Fassungen: von oben nach unten, die erste passende gilt. Tage als „Monat-Tag“ (auch über Neujahr) oder als Abstand zum Ostersonntag.
   regungen: Name → Dauer in Sekunden. antippen: was nur beim Antippen kommt, dauer dazu. */
const FASSUNGEN = [
  { bild: "fasching", ostern: [-52, -47], regungen: { winken: 4.1, troeten: 4.6, zwinkern: 2.3 }, antippen: "knall", dauer: 4.5 }, // Unsinniger Donnerstag bis Faschingsdienstag
  { bild: "winter", von: "12-01", bis: "02-28", schnee: 5, regungen: { winken: 4.1, schneeball: 4.8, schneuzen: 4.5, zwinkern: 2.3 }, antippen: "muetze", dauer: 4.9 },
  { bild: "sommer", von: "06-01", bis: "08-31", offen: true, regungen: { winken: 4.1, lugen: 3.6, schwitzen: 4.6 }, antippen: "sonnenbrille", dauer: 3.6 }, // offen: hinter der Sonnenbrille sieht man kein Blinzeln
  { bild: "grund", regungen: { winken: 4.1, peilen: 4.6, schneuzen: 4.5, zwinkern: 2.3 }, antippen: "brille", dauer: 4.7 }, // ohne Tage: gilt immer, wenn nichts anderes passt
];

const zwei = n => String(n).padStart(2, "0");
const heute = /^\d{4}-\d\d-\d\d$/.test(frage.get("datum") || "") ? new Date(frage.get("datum") + "T12:00") : new Date();
function ostern(j) { // Gauß, nach Lichtenberg
  const k = Math.floor(j / 100), m = 15 + Math.floor((3 * k + 3) / 4) - Math.floor((8 * k + 13) / 25), s = 2 - Math.floor((3 * k + 3) / 4), a = j % 19, d = (19 * a + m) % 30, r = Math.floor((d + Math.floor(a / 11)) / 29), og = 21 + d - r, sz = 7 - (j + Math.floor(j / 4) + s) % 7;
  return new Date(j, 2, og + 7 - (og - sz) % 7, 12);
}
function gilt(f) {
  if (f.ostern) { const n = Math.round((new Date(heute.getFullYear(), heute.getMonth(), heute.getDate(), 12) - ostern(heute.getFullYear())) / TAG); return n >= f.ostern[0] && n <= f.ostern[1]; }
  if (!f.von) return true;
  const t = zwei(heute.getMonth() + 1) + "-" + zwei(heute.getDate()); return f.von <= f.bis ? t >= f.von && t <= f.bis : t >= f.von || t <= f.bis;
}

const f = FASSUNGEN.find(gilt), ruhig = matchMedia("(prefers-reduced-motion:reduce)"), warte = ms => new Promise(r => setTimeout(r, ms));
const quelle = n => WEG + n + ".webp" + (V ? "?" + V : "");
async function los() {
  const sparen = navigator.connection?.saveData, neu = (n, src) => { const i = new Image(); i.alt = ""; i.className = n; i.src = src; return i; };
  const steht = neu("steht", quelle(f.bild)); try { await steht.decode(); } catch { return; } // ohne Netz bleibt die Stelle leer
  const fenster = document.createElement("div"); fenster.className = "fenster";
  fenster.innerHTML = '<span class="brett"></span>' + (ruhig.matches ? '<span class="knopf"></span>' : '<button class="knopf" type="button" aria-label="' + (document.documentElement.lang === "en" ? "Tap Professor Thumb" : "Professor Daumen antippen") + '"></button>'); // ohne Bewegung gibt es nichts auszulösen
  const knopf = fenster.lastChild; if (ruhig.matches) steht.alt = "Professor Daumen schaut über ein Fensterbrett"; knopf.append(steht); platz.append(fenster);
  let sichtbar = false, dran = false, zahl = 0, letzte = "", uhr = 0; const gesehen = new Set(); // erst der Reihe nach, dann zufällig
  if (!ruhig.matches) { // er taucht hinter dem Brett auf, dann legt er die Hände darauf
    const kopf = document.createElement("span"); kopf.className = "kommt"; kopf.append(steht.cloneNode()); steht.style.opacity = 0; knopf.append(kopf); dran = true;
    if (f.schnee) { const s = document.createElement("span"); s.className = "schnee"; s.innerHTML = "<i></i>".repeat(f.schnee); knopf.prepend(s); }
    setTimeout(() => { steht.style.opacity = ""; }, 700); setTimeout(() => { kopf.remove(); dran = false; }, 950);
  }
  const geht = () => sichtbar && !document.hidden && !ruhig.matches && !dran;
  let zuletzt = 0; for (const e of ["scroll", "wheel", "touchmove", "keydown", "input"]) addEventListener(e, () => { zuletzt = performance.now(); }, { passive: true, capture: true });
  const stoert = () => performance.now() - zuletzt < 1500; // nie, während jemand scrollt oder tippt
  /* Eine Regung ist ein bewegtes WebP. Frisch als Blob geladen beginnt es immer vorn. Erstes und letztes Bild gleichen dem Standbild. */
  async function spiele(n) {
    if (!geht()) return false;
    dran = true; fenster.dataset.regung = n;
    try {
      spiele.lager ??= {}; const b = spiele.lager[n] ??= await fetch(quelle(f.bild + "-" + n)).then(r => { if (!r.ok) throw r; return r.blob(); });
      const url = URL.createObjectURL(b), i = neu("regt", url); await i.decode(); knopf.append(i); await warte(60); steht.style.opacity = 0;
      await warte((f.regungen[n] ?? f.dauer) * 1000 + 150); steht.style.opacity = ""; await warte(60); i.remove(); URL.revokeObjectURL(url); letzte = n; gesehen.add(n); return true;
    } catch { steht.style.opacity = ""; return false; } finally { dran = false; delete fenster.dataset.regung; }
  }
  const plane = s => { clearTimeout(uhr); if (zahl < RUHT_NACH && !sparen) uhr = setTimeout(weiter, (frage.has("eilig") ? 2 : s) * 1000); };
  async function weiter() {
    if (!geht() || stoert()) return plane(2);
    const alle = Object.keys(f.regungen), neue = alle.filter(n => !gesehen.has(n)), rest = neue.length ? neue.slice(0, 1) : alle.filter(n => n !== letzte), nur = frage.get("regung"), n = nur && (nur in f.regungen || nur === f.antippen) ? nur : rest[Math.floor(Math.random() * rest.length)];
    if (n && await spiele(n)) zahl++; else if (!n) return; // nichts Neues mehr
    plane(PAUSE[0] + Math.random() * (PAUSE[1] - PAUSE[0]));
  }
  new IntersectionObserver(e => { sichtbar = e[e.length - 1].isIntersecting; fenster.classList.toggle("weg", !sichtbar); }, { threshold: .6 }).observe(knopf);
  knopf.addEventListener("click", () => { if (!dran) spiele(f.antippen).then(ja => { if (ja) plane(PAUSE[0] + 5); }); });
  /* Blinzeln: nur ein kleiner Ausschnitt um die Augen */
  if (!sparen && !ruhig.matches && !f.offen) {
    const zu = neu("zu", quelle(f.bild + "-zu")); zu.decode().then(async () => { knopf.append(zu); while (zahl < RUHT_NACH) { await warte(4500 + Math.random() * 4500); if (geht()) { zu.style.opacity = 1; await warte(130); zu.style.opacity = ""; } } }, () => {});
  }
  plane(1.8); knopf.dataset.bereit = "";
}
if (platz && f) { const an = () => window.requestIdleCallback ? requestIdleCallback(los, { timeout: 1500 }) : setTimeout(los, 200); document.readyState === "complete" ? an() : addEventListener("load", an); }
}
