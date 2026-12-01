# 🏷 WikiMasters Bonnes affaires

Extension de navigateur **non officielle, non affiliée à WikiMasters**, pour [WikiMasters](https://www.wiki-masters.com). Fonctionne sur **Chrome, Brave, Edge** et **Firefox**.

> L'extension change seulement l'affichage chez toi, sur les pages que tu ouvres. Elle n'envoie aucune requête aux serveurs du jeu, ne clique jamais à ta place, n'enchérit pas. Les autres joueurs ne voient rien.

👤 Créée par **Le Vagicien**.

## ✨ Ce que fait l'extension
1. **Elle retient les prix** : quand tu ouvres une carte (Collection ou Toutes les cartes) puis son onglet **« Marché »**, le prix moyen de la semaine de cette carte, dans cette rareté, est retenu.
2. **Elle compare sur le Marché** : sous chaque carte en vente dont le prix est connu (même rareté), une étiquette **« moy. 120 W »** :
   - **verte ✓** : la mise est au moins 20 % sous la moyenne (bonne affaire) ;
   - grise : la mise est proche de la moyenne ;
   - **rouge** : la mise est plus de 20 % au-dessus.
   Passe la souris dessus pour voir l'écart exact et la date du relevé.
3. **Cacher au-dessus de la moyenne** : case à cocher dans la barre au-dessus des cartes du Marché. Elle cache chez toi les cartes dont la mise est plus chère que le prix moyen relevé. Les cartes dont le prix n'est pas encore connu restent affichées. La barre indique combien de cartes de la page ont un prix connu.

### Récupérer les prix de WikiMasters Vente
Chaque extension a sa propre mémoire : celle-ci ne peut pas lire directement les prix de **WikiMasters Vente**. Pour les récupérer d'un coup : réglages de Vente → **Exporter**, puis réglages de Bonnes affaires → **Importer…** et choisis le fichier.

## 📥 Installation

Télécharge le zip qui correspond à ton navigateur dans le dossier `telechargements/` (le numéro dans le nom est la version) :

| Navigateur | Fichier |
|---|---|
| Chrome, Brave, Edge | [`wikimasters-bonnes-affaires-1.1.0-chrome-brave-edge.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/bonnes-affaires/telechargements/wikimasters-bonnes-affaires-1.1.0-chrome-brave-edge.zip) |
| Firefox | [`wikimasters-bonnes-affaires-1.1.0-firefox.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/bonnes-affaires/telechargements/wikimasters-bonnes-affaires-1.1.0-firefox.zip) |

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
- **1.1.0** : case « Cacher au-dessus de la moyenne » et compteur « prix connu pour N carte(s) » dans la barre du Marché.
- **1.0.0** : première version.

## 🛠 Pour les développeurs
`python3 build.py` fabrique `dist/wikimasters-bonnes-affaires-<version>-chrome-brave-edge/`, `dist/wikimasters-bonnes-affaires-<version>-firefox/` et les deux zips dans `telechargements/`.
Vérification Firefox : `npx web-ext lint -s dist/wikimasters-bonnes-affaires-<version>-firefox`.
