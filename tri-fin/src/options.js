// Page de réglages de WikiMasters Tri par fin
const ext = globalThis.browser || globalThis.chrome;
const $ = (id) => document.getElementById(id);
function status(text) {
  $('status').textContent = text;
  setTimeout(() => { $('status').textContent = ''; }, 3000);
}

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
