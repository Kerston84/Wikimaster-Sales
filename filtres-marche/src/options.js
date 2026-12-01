// Page de réglages de WikiMasters Filtres du marché
const ext = globalThis.browser || globalThis.chrome;
const $ = (id) => document.getElementById(id);
function status(text) {
  $('status').textContent = text;
  setTimeout(() => { $('status').textContent = ''; }, 3000);
}
const KEY = 'wmf-settings';
const DEFAULTS = { hideMine: false, me: 'Le Vagicien', max: null };
async function load() {
  const r = await ext.storage.local.get(KEY);
  const s = { ...DEFAULTS, ...(r[KEY] || {}) };
  $('hideMine').checked = !!s.hideMine;
  $('me').value = s.me || '';
  $('max').value = s.max || '';
}
async function save() {
  const v = parseInt($('max').value, 10);
  await ext.storage.local.set({ [KEY]: { hideMine: $('hideMine').checked, me: $('me').value.trim(), max: Number.isFinite(v) && v > 0 ? v : null } });
  status('Enregistré ✓');
}
for (const id of ['hideMine', 'me', 'max']) $(id).addEventListener('change', save);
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
