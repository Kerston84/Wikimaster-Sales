// WikiMasters Bonnes affaires — extension NON OFFICIELLE, non affiliée à WikiMasters.
// 1) Retient le prix moyen de la semaine d'une carte quand TU ouvres sa fiche → onglet « Marché ».
// 2) Sur le Marché, compare la mise de chaque carte affichée à ce prix moyen.
// Aucun clic automatique, aucune requête aux serveurs du jeu, aucune action sur ton compte.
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

  // ---------- réglage : cacher les cartes dont la mise dépasse la moyenne ----------
  const SKEY = 'wmb-settings';
  let settings = { hideAbove: false };
  const readySettings = ext.storage.local.get(SKEY).then((r) => { settings = { hideAbove: false, ...(r[SKEY] || {}) }; });
  ext.storage.onChanged.addListener((ch, area) => {
    if ((area && area !== 'local') || !ch[SKEY]) return;
    settings = { hideAbove: false, ...(ch[SKEY].newValue || {}) };
    schedule();
  });
  function setHide(v) {
    settings.hideAbove = v;
    try { ext.storage.local.set({ [SKEY]: settings }); } catch (e) { /* recharger la page */ }
    schedule();
  }
  // ---------- mémoire : prix moyens relevés  { "Titre|R": { p, lo, hi, n, at } } ----------
  const KEY = 'wmb-prices';
  let prices = {};
  let saveTimer = null, ownWrites = 0;
  const ready = Promise.all([ext.storage.local.get(KEY).then((r) => { prices = r[KEY] || {}; }), readySettings]);
  ext.storage.onChanged.addListener((ch, area) => {
    if (area && area !== 'local') return;
    if (!ch[KEY]) return;
    if (ownWrites > 0) { ownWrites--; return; }
    prices = ch[KEY].newValue || {}; // import ou remise à zéro depuis les réglages
    schedule();
  });
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { ownWrites++; try { ext.storage.local.set({ [KEY]: prices }); } catch (e) { /* recharger la page */ } }, 800);
  }

  // libellés de l'onglet « Marché » d'une carte (le site écrit « Commun », « Peu commun » au masculin)
  const RARITY_BY_NAME = { commune: 'C', commun: 'C', 'peu commune': 'PC', 'peu commun': 'PC', rare: 'R', 'super rare': 'SR', 'ultra rare': 'UR', 'légendaire': 'L' };
  function textNodes(re) {
    const out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (re.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
    });
    while (w.nextNode()) out.push(w.currentNode);
    return out;
  }
  // fiche d'une carte → onglet « Marché » : « Prix moyen · Rare », la moyenne, plus bas, plus haut, ventes
  function readCardPrices() {
    for (const tn of textNodes(/^\s*prix moyen\b/i)) {
      const lab = tn.parentElement;
      if (!lab) continue;
      const m = lab.textContent.trim().match(/^prix moyen\s*·\s*(.+)$/i);
      const code = m && RARITY_BY_NAME[m[1].trim().toLowerCase()];
      if (!code) continue;
      let box = lab.parentElement;
      for (let i = 0; i < 6 && box && !/\bventes\b/i.test(box.innerText.replace(lab.innerText, '')); i++) box = box.parentElement;
      if (!box) continue;
      let win = box;
      while (win && !win.querySelector('h2')) win = win.parentElement;
      const h2 = win && win.querySelector('h2');
      const title = h2 && h2.textContent.trim();
      if (!title) continue;
      const lines = box.innerText.split('\n').map((s) => s.trim()).filter(Boolean);
      const i0 = lines.findIndex((l) => /^prix moyen/i.test(l));
      const avg = num(lines.slice(i0 + 1).find((l) => /^\D{0,3}[\d\s  ]+$/.test(l)) || '');
      if (avg == null) continue;
      const after = (label) => { const i = lines.findIndex((l) => l.toLowerCase() === label); return i >= 0 ? num(lines[i + 1]) : null; };
      const k = title + '|' + code;
      const cur = prices[k] || {};
      const next = { p: avg, lo: after('plus bas'), hi: after('plus haut'), n: after('ventes'), at: Date.now() };
      if (cur.p !== next.p || cur.lo !== next.lo || cur.hi !== next.hi || cur.n !== next.n || !cur.at || Date.now() - cur.at > 3600e3) {
        prices[k] = next;
        save();
      }
    }
  }

  // ---------- repère sous chaque carte du Marché ----------
  const WORD = { good: 'bonne affaire', fair: 'prix normal', high: 'au-dessus de la moyenne' };
  function dealPill(t) {
    const pr = t.title && t.r ? prices[t.title + '|' + t.r] : null;
    let pill = t.a.querySelector('.wmb-deal');
    if (!pr || !pr.p || t.bid == null) { if (pill) pill.remove(); return; }
    const ratio = t.bid / pr.p;
    const k = ratio <= 0.8 ? 'good' : ratio <= 1.2 ? 'fair' : 'high';
    if (!pill) { pill = el('span', 'wmb-deal'); t.a.appendChild(pill); }
    const cls = 'wmb-deal wmb-' + k;
    if (pill.className !== cls) pill.className = cls;
    const text = (k === 'good' ? '✓ ' : '') + 'moy. ' + fmt(pr.p) + ' W';
    if (pill.textContent !== text) pill.textContent = text;
    const pct = Math.round((ratio - 1) * 100);
    const old = pr.at && Date.now() - pr.at > 30 * DAY ? ' (relevé ancien : rouvre l\'onglet « Marché » de la carte)' : '';
    const tip = `Mise ${fmt(t.bid)} W, soit ${pct > 0 ? '+' : ''}${pct} % par rapport au prix moyen de la semaine (${fmt(pr.p)} W${pr.n ? ', ' + pr.n + ' ventes' : ''}, relevé le ${new Date(pr.at).toLocaleDateString('fr-FR')})${old} : ${WORD[k]}. WikiMasters Bonnes affaires, non officiel.`;
    if (pill.title !== tip) pill.title = tip;
  }

  function controls(bar) {
    let box = bar.querySelector('.wmb-ctrl');
    if (box) return box;
    box = el('span', 'wmb-ctrl');
    const lab = el('label', 'wmx-check');
    lab.title = 'Cache les cartes dont la mise est plus chère que le prix moyen relevé. Les cartes dont tu n\'as pas encore relevé le prix restent affichées. (WikiMasters Bonnes affaires, non officiel)';
    const box2 = el('input', 'wmb-hide'); box2.type = 'checkbox';
    box2.addEventListener('change', () => setHide(box2.checked));
    lab.append(box2, document.createTextNode('Cacher au-dessus de la moyenne'));
    box.append(lab, el('span', 'wmx-dim wmb-info'));
    bar.appendChild(box);
    return box;
  }

  function run() {
    readCardPrices();
    const main = document.querySelector('main');
    const tiles = marketTiles();
    const grid = tiles.length ? tiles[0].wrap.parentElement : null;
    if (!grid || grid === main) { leaveBar('wmb-ctrl'); return; }
    let known = 0, hidden = 0;
    for (const t of tiles) {
      dealPill(t);
      const pr = t.title && t.r ? prices[t.title + '|' + t.r] : null;
      if (pr && pr.p) known++;
      const hide = !!(settings.hideAbove && pr && pr.p && t.bid != null && t.bid > pr.p);
      if (hide) hidden++;
      // on ne touche à « display » que pour nos propres masquages (l'extension Filtres cache aussi des cartes)
      if (hide) { if (t.wrap.style.display !== 'none') { t.wrap.style.display = 'none'; t.wrap.dataset.wmbHidden = '1'; } }
      else if (t.wrap.dataset.wmbHidden) { delete t.wrap.dataset.wmbHidden; t.wrap.style.display = ''; }
    }
    const box = controls(sharedBar(grid));
    const cb = box.querySelector('.wmb-hide'); if (cb.checked !== !!settings.hideAbove) cb.checked = !!settings.hideAbove;
    const info = box.querySelector('.wmb-info');
    const txt = (known ? `prix connu pour ${known} carte(s) sur ${tiles.length}` : 'aucun prix connu sur cette page : ouvre l\'onglet « Marché » de tes cartes, ou importe ta sauvegarde Vente (réglages)')
      + (hidden ? ` · ${hidden} cachée(s)` : '');
    if (info.textContent !== txt) info.textContent = txt;
  }

  // ---------- boucle principale ----------
  let timer = null;
  // au plus une passe toutes les 300 ms (la page change sans arrêt : comptes à rebours…)
  function schedule() {
    if (timer) return;
    timer = setTimeout(() => { timer = null; try { run(); } catch (e) { console.warn('[WikiMasters Bonnes affaires]', e); } }, 300);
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
