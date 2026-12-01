// WikiMasters Tri par fin — extension NON OFFICIELLE, non affiliée à WikiMasters.
// Range les cartes DÉJÀ affichées sur le Marché par temps restant (style CSS « order ») :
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

  // ---------- réglage : tri activé ou non ----------
  const KEY = 'wmt-settings';
  let settings = { on: false };
  const ready = ext.storage.local.get(KEY).then((r) => { settings = { ...settings, ...(r[KEY] || {}) }; });
  ext.storage.onChanged.addListener((ch, area) => {
    if (area && area !== 'local') return;
    if (ch[KEY]) { settings = { on: false, ...(ch[KEY].newValue || {}) }; schedule(); }
  });
  function toggle() {
    settings.on = !settings.on;
    try { ext.storage.local.set({ [KEY]: settings }); } catch (e) { /* extension rechargée : recharger la page */ }
    schedule();
  }

  // le tri « Fin imminente » du site renvoie souvent des enchères déjà finies → page vide : on explique quoi faire
  function endingSoonHint(main) {
    let hint = document.querySelector('.wmt-hint');
    const sel = main && [...main.querySelectorAll('select')].find((x) => [...x.options].some((o) => o.value === 'ending_soon'));
    const show = onMarket() && sel && sel.value === 'ending_soon' && /Aucune enchère active/i.test(main.innerText);
    if (!show) { if (hint) hint.remove(); return; }
    if (hint) return;
    const empty = [...main.querySelectorAll('p, div, span')].find((n) => !n.childElementCount && /^Aucune enchère active/i.test(n.textContent.trim()));
    hint = el('div', 'wmt-hint');
    hint.textContent = '⏱ WikiMasters Tri par fin (non officiel) : le tri « Fin imminente » du site renvoie souvent des enchères déjà terminées, d\'où cette page vide. Astuce : choisis « Récemment listées », puis le bouton « ⏱ Trier par fin ».';
    if (empty && empty.parentElement) empty.parentElement.insertBefore(hint, empty); else main.appendChild(hint);
  }

  function run() {
    const main = document.querySelector('main');
    endingSoonHint(main);
    const tiles = marketTiles();
    const grid = tiles.length ? tiles[0].wrap.parentElement : null;
    if (!grid || grid === main) { leaveBar('wmt-sort'); return; }
    const bar = sharedBar(grid);
    let b = bar.querySelector('.wmt-sort');
    if (!b) {
      b = el('button', 'wmx-btn wmt-sort');
      b.type = 'button';
      b.title = 'Range les cartes affichées sur cette page : celles qui finissent le plus tôt d\'abord. « Charger la suite » ajoute des cartes, elles sont rangées aussi. (WikiMasters Tri par fin, non officiel)';
      b.addEventListener('click', toggle);
      bar.insertBefore(b, bar.children[1] || null);
    }
    const txt = settings.on ? '⏱ Trié par fin ✓' : '⏱ Trier par fin';
    if (b.textContent !== txt) b.textContent = txt;
    b.classList.toggle('wmx-on', !!settings.on);
    const rank = new Map();
    if (settings.on) [...tiles].sort((x, y) => x.left - y.left).forEach((t, i) => rank.set(t.wrap, String(i)));
    for (const t of tiles) setStyle(t.wrap, 'order', settings.on ? rank.get(t.wrap) : '');
  }

  // ---------- boucle principale ----------
  let timer = null;
  // au plus une passe toutes les 300 ms (la page change sans arrêt : comptes à rebours…)
  function schedule() {
    if (timer) return;
    timer = setTimeout(() => { timer = null; try { run(); } catch (e) { console.warn('[WikiMasters Tri par fin]', e); } }, 300);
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
