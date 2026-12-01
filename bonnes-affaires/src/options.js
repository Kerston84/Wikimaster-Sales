// Page de réglages de WikiMasters Bonnes affaires
const ext = globalThis.browser || globalThis.chrome;
const $ = (id) => document.getElementById(id);
function status(text) {
  $('status').textContent = text;
  setTimeout(() => { $('status').textContent = ''; }, 3000);
}
const KEY = 'wmb-prices';
async function load() {
  const r = await ext.storage.local.get(KEY);
  const n = Object.keys(r[KEY] || {}).length;
  $('stats').textContent = n ? `${n} prix de carte relevé(s).` : 'Aucun prix relevé pour l\'instant.';
}
$('export').addEventListener('click', async () => {
  const r = await ext.storage.local.get(KEY);
  const blob = new Blob([JSON.stringify({ app: 'wikimasters-bonnes-affaires', date: new Date().toISOString(), data: r }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'wikimasters-bonnes-affaires-sauvegarde.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});
$('import').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', async () => {
  const f = $('file').files[0];
  if (!f) return;
  try {
    const j = JSON.parse(await f.text());
    let add = {};
    if (j && j.app === 'wikimasters-bonnes-affaires' && j.data) add = j.data[KEY] || {};
    else if (j && j.app === 'wikimasters-vente' && j.data) {
      // sauvegarde de WikiMasters Vente : { titre ou « titre (R) » : { p, lo, hi, n, r, at } }
      for (const [t, v] of Object.entries(j.data['wmv-prices'] || {})) {
        if (!v || v.p == null || !v.r) continue;
        const title = t.replace(/\s\((C|PC|R|SR|UR|L)\)$/, '');
        add[title + '|' + v.r] = { p: v.p, lo: v.lo ?? null, hi: v.hi ?? null, n: v.n ?? null, at: v.at || Date.now() };
      }
    } else throw new Error('format');
    const r = await ext.storage.local.get(KEY);
    const cur = r[KEY] || {};
    // on garde le relevé le plus récent
    for (const [k, v] of Object.entries(add)) if (!cur[k] || (v.at || 0) > (cur[k].at || 0)) cur[k] = v;
    await ext.storage.local.set({ [KEY]: cur });
    status(`${Object.keys(add).length} prix importé(s) ✓`);
    load();
  } catch (e) {
    status('Ce fichier n\'est pas une sauvegarde Bonnes affaires ou WikiMasters Vente.');
  }
  $('file').value = '';
});
$('reset').addEventListener('click', async () => {
  if (!window.confirm('Effacer tous les prix relevés par WikiMasters Bonnes affaires ?')) return;
  await ext.storage.local.remove(KEY);
  status('Tout est effacé.');
  load();
});
load();

// Firefox : autorisation d'accès au site, demandée à part
const origins = ext.runtime.getManifest().host_permissions || [];
async function checkPerm() {
  const ok = await ext.permissions.contains({ origins }).catch(() => true);
  $('perm').style.display = ok ? 'none' : 'block';
}
$('perm-btn').addEventListener('click', async () => {
  await ext.permissions.request({ origins }).catch(() => false);
  checkPerm();
});
checkPerm();
