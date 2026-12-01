# ⏱ WikiMasters Tri par fin

Extension de navigateur **non officielle, non affiliée à WikiMasters**, pour [WikiMasters](https://www.wiki-masters.com). Fonctionne sur **Chrome, Brave, Edge** et **Firefox**.

> L'extension change seulement l'affichage chez toi, sur les pages que tu ouvres. Elle n'envoie aucune requête aux serveurs du jeu, ne clique jamais à ta place, n'enchérit pas. Les autres joueurs ne voient rien.

👤 Créée par **Le Vagicien**.

## ✨ Ce que fait l'extension
Sur le **Marché**, un bouton **« ⏱ Trier par fin »** apparaît dans la barre au-dessus des cartes. Un clic range les cartes affichées par temps restant : celles qui finissent le plus tôt d'abord. Un second clic remet l'ordre du site. Ton choix est retenu.

Pourquoi : le tri **« Fin imminente »** du site affiche très souvent une page vide, parce que le serveur renvoie d'abord des enchères déjà terminées (pas encore clôturées) et que la page les cache. Choisis plutôt **« Récemment listées »** puis **« ⏱ Trier par fin »**. Quand la page « Fin imminente » est vide, un encadré te le rappelle.

Limite : le tri range seulement les cartes chargées par la page. « Charger la suite » en ajoute, et elles sont rangées aussi.

## 📥 Installation

Télécharge le zip qui correspond à ton navigateur dans le dossier `telechargements/` (le numéro dans le nom est la version) :

| Navigateur | Fichier |
|---|---|
| Chrome, Brave, Edge | [`wikimasters-tri-fin-1.0.0-chrome-brave-edge.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/tri-fin/telechargements/wikimasters-tri-fin-1.0.0-chrome-brave-edge.zip) |
| Firefox | [`wikimasters-tri-fin-1.0.0-firefox.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/tri-fin/telechargements/wikimasters-tri-fin-1.0.0-firefox.zip) |

### Chrome / Brave / Edge
1. Clic droit sur le zip → **« Extraire tout »**. Range le dossier dans un endroit où tu ne le supprimeras pas (par ex. *Documents*).
2. Tape dans la barre d'adresse : `chrome://extensions` (Brave : `brave://extensions`, Edge : `edge://extensions`).
3. Active le **Mode développeur** (en haut à droite ; sur Edge, en bas à gauche).
4. Clique sur **« Charger l'extension non empaquetée »** et choisis le dossier extrait (celui qui contient `manifest.json`).
5. Recharge ta page WikiMasters.

### Firefox
1. Tape : `about:debugging#/runtime/this-firefox`
2. **« Charger un module complémentaire temporaire… »** → choisis le **zip**.
3. Si la page de réglages s'ouvre avec un bandeau jaune, clique sur **« Autoriser l'accès au site »**.
4. Recharge WikiMasters.

> ⚠ Sur Firefox, une extension chargée ainsi est retirée quand tu fermes le navigateur.

## 🔄 Mettre à jour
**Chrome / Brave / Edge** : remplace le contenu de ton dossier par celui du nouveau zip, clique sur la **flèche ronde ↻** de l'extension dans la page des extensions, puis recharge WikiMasters.
**Firefox** : recharge le nouveau zip depuis `about:debugging`.

## 🆕 Nouveautés
- **1.0.0** : première version.

## 🛠 Pour les développeurs
`python3 build.py` fabrique `dist/wikimasters-tri-fin-<version>-chrome-brave-edge/`, `dist/wikimasters-tri-fin-<version>-firefox/` et les deux zips dans `telechargements/`.
Vérification Firefox : `npx web-ext lint -s dist/wikimasters-tri-fin-<version>-firefox`.
