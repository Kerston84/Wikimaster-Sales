"""Fabrique les deux versions de l'extension à partir du dossier src/ :
  dist/wikimasters-bonnes-affaires-<version>-chrome-brave-edge/  et  dist/wikimasters-bonnes-affaires-<version>-firefox/
  (+ un zip pour chacune, avec la version dans le nom, copié dans telechargements/)
Usage : python3 build.py
"""
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / 'src'
DIST = ROOT / 'dist'
SLUG = 'wikimasters-bonnes-affaires'
VERSION = '1.1.0'

base = {
    'manifest_version': 3,
    'name': 'WikiMasters Bonnes affaires',
    'version': VERSION,
    'description': 'Non officiel : compare la mise des cartes du Marché WikiMasters au prix moyen que tu as relevé.',
    'icons': {'16': 'icon16.png', '48': 'icon48.png', '128': 'icon128.png'},
    'permissions': ['storage'],
    # l'extension ne parle qu'au site WikiMasters (elle lit la page, elle n'envoie rien)
    'host_permissions': ['https://www.wiki-masters.com/*', 'https://wiki-masters.com/*'],
    'options_ui': {'page': 'options.html', 'open_in_tab': True},
    'action': {'default_title': 'WikiMasters Bonnes affaires' + ' — réglages', 'default_icon': {'16': 'icon16.png', '48': 'icon48.png'}},
    'content_scripts': [{
        'matches': ['https://www.wiki-masters.com/*', 'https://wiki-masters.com/*'],
        'js': ['content.js'],
        'css': ['style.css'],
        'run_at': 'document_idle',
    }],
}

chrome = dict(base)
chrome['background'] = {'service_worker': 'background.js'}

firefox = dict(base)
firefox['background'] = {'scripts': ['background.js']}
firefox['browser_specific_settings'] = {
    'gecko': {
        'id': 'wikimasters-bonnes-affaires@francois',
        'strict_min_version': '142.0',
        # l'extension ne collecte aucune donnée
        'data_collection_permissions': {'required': ['none']},
    },
}

DIST.mkdir(exist_ok=True)
DL = ROOT / 'telechargements'
DL.mkdir(exist_ok=True)
# on enlève les anciens zips : il ne reste que la version en cours
for old in DL.glob(SLUG + '*.zip'):
    old.unlink()
for name, manifest in [('chrome-brave-edge', chrome), ('firefox', firefox)]:
    label = f'{SLUG}-{VERSION}-{name}'
    for d in DIST.glob(f'{SLUG}-*-{name}*'):
        shutil.rmtree(d, ignore_errors=True) if d.is_dir() else d.unlink()
    out = DIST / label
    shutil.copytree(SRC, out)
    (out / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
    zip_file = shutil.make_archive(str(DIST / label), 'zip', out)
    shutil.copy(zip_file, DL)
    print('ok', out, '->', Path(zip_file).name)
