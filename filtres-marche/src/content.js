// WikiMasters Filtres du marché — extension NON OFFICIELLE, non affiliée à WikiMasters.
// Cache chez toi certaines cartes DÉJÀ affichées sur le Marché (tes ventes, les mises trop chères) :
// aucun clic automatique, aucune requête aux serveurs du jeu, aucune action sur ton compte.
(() => {
  'use strict';
  // même code pour Chrome, Brave, Edge et Firefox
  const ext = globalThis.browser || globalThis.chrome;
  const DAY = 24 * 3600 * 1000;

  // ---------- petits outils de lecture (cartes déjà affichées par la page) ----------
  // "1 685" → 1685
  function num(s) {
    const m = String(s || '').replace(/[\s  ]/g, '').match(/\d+/);
    return m ? parseInt(m[0], 10) : null;
  }
  // "2h 59m", "59m 53s", "1j 3h" → millisecondes
  function duration(s) {
    let ms = 0, found = false;
    const re = /(\d+)\s*(j|d|h|m(?:in)?|s)\b/gi;
    let m;
    while ((m = re.exec(s))) {
      found = true;
      const v = +m[1], u = m[2].toLowerCase();
      ms += v * (u === 'j' || u === 'd' ? DAY : u === 'h' ? 3600e3 : u.startsWith('m') ? 60e3 : 1e3);
    }
    return found ? ms : null;
  }
  // rareté = la pastille en haut à gauche (C, PC, R, SR, UR, L)
  function rarityIn(el) {
    for (const n of el.querySelectorAll('div, span')) {
      if (n.childElementCount) continue;
      const t = n.textContent.trim();
      if (/^(C|PC|R|SR|UR|L)$/.test(t) && /\btop-2\b/.test(n.className) && /\bleft-2\b/.test(n.className)) return t;
    }
    for (const n of el.querySelectorAll('div, span')) {
      if (!n.childElementCount && /^(C|PC|R|SR|UR|L)$/.test(n.textContent.trim())) return n.textContent.trim();
    }
    return null;
  }
  const titleIn = (el) => { const h = el.querySelector('h3, h1, h2'); return h ? h.textContent.trim() : null; };
  // paires "étiquette → valeur" d'une carte du marché (MISE DE DÉPART → 10, DURÉE → 2h 59m…)
  function labelPairs(el) {
    const out = {};
    for (const n of el.querySelectorAll('span, p, div')) {
      if (!/uppercase/.test(n.className) || [...n.children].some((c) => c.tagName.toLowerCase() !== 'svg')) continue;
      const v = n.nextElementSibling;
      out[n.textContent.trim().toLowerCase()] = v ? v.textContent.trim() : '';
    }
    return out;
  }
  const fmt = (n) => (n == null ? '—' : n.toLocaleString('fr-FR'));
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function setStyle(node, prop, val) { if (node.style[prop] !== val) node.style[prop] = val; }

  // onglet « Parcourir » du Marché (et les autres onglets d'enchères en cours)
  const onMarket = () => /^\/marketplace\/?$/.test(location.pathname);
  // les cartes d'enchères affichées : { a, wrap (la case dans la grille), title, r, bid, left (ms), seller }
  function marketTiles() {
    const main = document.querySelector('main');
    if (!main || !onMarket()) return [];
    const out = [];
    for (const a of main.querySelectorAll('a[href^="/marketplace/"]')) {
      const pairs = labelPairs(a);
      const bidTxt = pairs['mise actuelle'] ?? pairs['mise de départ'];
      if (bidTxt === undefined && pairs['durée'] === undefined) continue; // pas une enchère en cours
      const wrap = a.parentElement && a.parentElement !== main ? a.parentElement : a;
      const dur = pairs['durée'] || '';
      const left = /termin/i.test(dur) ? Infinity : duration(dur);
      const seller = ((a.innerText || '').match(/Vendu par\s+([^\n]+)/i) || [])[1];
      out.push({ a, wrap, title: titleIn(a), r: rarityIn(a), bid: num(bidTxt), left: left == null ? Number.MAX_SAFE_INTEGER : left, seller: seller ? seller.trim() : null });
    }
    return out;
  }

  // barre commune au-dessus des cartes du Marché, partagée par les extensions WikiMasters (Tri par fin, Filtres…)
  function sharedBar(grid) {
    let bar = document.querySelector('.wmx-mbar');
    if (!bar) {
      bar = el('div', 'wmx-mbar');
      bar.appendChild(el('span', 'wmx-mtag', 'WikiMasters (non officiel)'));
    }
    if (bar.nextElementSibling !== grid) grid.parentElement.insertBefore(bar, grid);
    return bar;
  }
  // enlève nos boutons de la barre ; la barre disparaît quand plus personne ne s'en sert
  function leaveBar(cls) {
    const bar = document.querySelector('.wmx-mbar');
    if (!bar) return;
    const mine = bar.querySelector('.' + cls);
    if (mine) mine.remove();
    if (bar.children.length <= 1) bar.remove();
  }

  // ---------- réglages ----------
  const KEY = 'wmf-settings';
  const DEFAULTS = { hideMine: false, me: 'Le Vagicien', max: null };
  let settings = { ...DEFAULTS };
  const ready = ext.storage.local.get(KEY).then((r) => { settings = { ...DEFAULTS, ...(r[KEY] || {}) }; });
  ext.storage.onChanged.addListener((ch, area) => {
    if (area && area !== 'local') return;
    if (ch[KEY]) { settings = { ...DEFAULTS, ...(ch[KEY].newValue || {}) }; schedule(); }
  });
  function set(k, v) {
    settings[k] = v;
    try { ext.storage.local.set({ [KEY]: settings }); } catch (e) { /* extension rechargée : recharger la page */ }
    schedule();
  }

  function controls(bar) {
    let box = bar.querySelector('.wmf-ctrl');
    if (box) return box;
    box = el('span', 'wmf-ctrl');
    const mine = el('label', 'wmx-check');
    const mineBox = el('input', 'wmf-mine'); mineBox.type = 'checkbox';
    mineBox.addEventListener('change', () => set('hideMine', mineBox.checked));
    mine.append(mineBox, document.createTextNode('Cacher mes ventes'));
    const me = el('input', 'wmx-input wmf-me'); me.type = 'text'; me.placeholder = 'mon pseudo';
    me.title = 'Ton pseudo, tel qu\'il apparaît dans « Vendu par … »';
    me.addEventListener('change', () => set('me', me.value.trim()));
    const maxL = el('label', 'wmx-check', 'Prix max');
    const max = el('input', 'wmx-input wmf-max'); max.type = 'number'; max.min = '0'; max.placeholder = 'aucun';
    max.title = 'Cache les cartes dont la mise dépasse ce prix (vide = pas de limite)';
    max.addEventListener('change', () => { const v = parseInt(max.value, 10); set('max', Number.isFinite(v) && v > 0 ? v : null); });
    maxL.appendChild(max);
    box.append(mine, me, maxL, el('span', 'wmx-dim wmf-info'));
    bar.appendChild(box);
    me.value = settings.me || '';
    max.value = settings.max || '';
    return box;
  }

  function run() {
    const main = document.querySelector('main');
    const tiles = marketTiles();
    const grid = tiles.length ? tiles[0].wrap.parentElement : null;
    if (!grid || grid === main) { leaveBar('wmf-ctrl'); return; }
    const box = controls(sharedBar(grid));
    const me = (settings.me || '').toLowerCase();
    // onglet « Mes ventes » : toutes les cartes sont à toi, on ne les cache pas
    const allMine = me && tiles.every((t) => t.seller && t.seller.toLowerCase() === me);
    let hidden = 0;
    for (const t of tiles) {
      const hideMine = settings.hideMine && me && !allMine && t.seller && t.seller.toLowerCase() === me;
      const hideMax = settings.max && t.bid != null && t.bid > settings.max;
      if (hideMine || hideMax) hidden++;
      // on ne remet « display » que sur nos propres masquages (Bonnes affaires peut aussi cacher des cartes)
      if (hideMine || hideMax) { if (t.wrap.style.display !== 'none') { t.wrap.style.display = 'none'; t.wrap.dataset.wmfHidden = '1'; } }
      else if (t.wrap.dataset.wmfHidden) { delete t.wrap.dataset.wmfHidden; t.wrap.style.display = ''; }
    }
    // on ne réécrit pas un champ pendant que tu tapes dedans
    const mineBox = box.querySelector('.wmf-mine'); if (mineBox.checked !== !!settings.hideMine) mineBox.checked = !!settings.hideMine;
    const meIn = box.querySelector('.wmf-me'); setStyle(meIn, 'display', settings.hideMine ? '' : 'none');
    if (document.activeElement !== meIn && meIn.value !== (settings.me || '')) meIn.value = settings.me || '';
    const maxIn = box.querySelector('.wmf-max');
    if (document.activeElement !== maxIn && String(maxIn.value) !== String(settings.max || '')) maxIn.value = settings.max || '';
    const info = box.querySelector('.wmf-info');
    const txt = hidden ? `${hidden} carte(s) cachée(s) sur ${tiles.length}` : '';
    if (info.textContent !== txt) info.textContent = txt;
  }

  // ---------- boucle principale ----------
  let timer = null;
  // au plus une passe toutes les 300 ms (la page change sans arrêt : comptes à rebours…)
  function schedule() {
    if (timer) return;
    timer = setTimeout(() => { timer = null; try { run(); } catch (e) { console.warn('[WikiMasters Filtres du marché]', e); } }, 300);
  }
  ready.then(() => {
    schedule();
    new MutationObserver((muts) => {
      // on ignore les changements faits par les extensions WikiMasters elles-mêmes
      const ours = (n) => n.nodeType === 1 && /\bwm[a-z]-/.test(n.className || '');
      if (muts.every((m) => ([...m.addedNodes, ...m.removedNodes].length && [...m.addedNodes, ...m.removedNodes].every(ours)) || (m.target.closest && m.target.closest('.wmx-mbar, .wmb-deal, .wmt-hint')))) return;
      schedule();
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
})();
