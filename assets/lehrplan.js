/* Lehrplanseite: Schulart, Klasse und Zweig wählen. Die Auswahl steht in der Adresse (#realschule-7-1), gespeichert wird nichts. */
(() => {
  const form = document.querySelector('.wahl'), [, fKlasse, fZweig] = form.querySelectorAll('fieldset'), hinweise = document.querySelector('.hinweise');
  const plaene = [...document.querySelectorAll('.plan')], ids = plaene.map(p => p.id);
  const wahl = {schule: '', klasse: '', zweig: ''};
  const zweige = () => ids.filter(i => i === `${wahl.schule}-${wahl.klasse}` || i.startsWith(`${wahl.schule}-${wahl.klasse}-`)).map(i => i.slice(`${wahl.schule}-${wahl.klasse}`.length));
  function zeigen() {
    const z = wahl.klasse ? zweige() : [];
    if (z.length === 1) wahl.zweig = z[0];
    else if (!z.includes(wahl.zweig)) wahl.zweig = '';
    fKlasse.hidden = !wahl.schule;
    fZweig.hidden = z.length < 2;
    form.querySelectorAll('button').forEach(b => {
      const [feld] = Object.keys(b.dataset);
      b.setAttribute('aria-pressed', String(b.dataset[feld] === wahl[feld]));
      if (feld === 'zweig') b.hidden = !z.includes(b.dataset.zweig);
    });
    const da = z.includes(wahl.zweig) ? `${wahl.schule}-${wahl.klasse}${wahl.zweig}` : '';
    plaene.forEach(p => { p.hidden = p.id !== da; });
    hinweise.hidden = !da;
    return da;
  }
  function lesen() {
    const id = decodeURIComponent(location.hash.slice(1)), m = ids.includes(id) && id.match(/^([a-z]+)-(\d+)(-\w)?$/);
    if (m) Object.assign(wahl, {schule: m[1], klasse: m[2], zweig: m[3] || ''});
    zeigen();
  }
  form.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const [feld] = Object.keys(b.dataset);
    wahl[feld] = b.dataset[feld];
    const da = zeigen();
    history.replaceState(null, '', da ? '#' + da : location.pathname);
  });
  form.addEventListener('submit', e => e.preventDefault());
  addEventListener('hashchange', lesen);
  form.hidden = false;
  lesen();
})();
