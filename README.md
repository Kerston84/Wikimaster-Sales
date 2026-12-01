# 🃏 Extensions WikiMasters

Des extensions de navigateur **non officielles, non affiliées à WikiMasters**, pour [WikiMasters](https://www.wiki-masters.com). Elles fonctionnent sur **Chrome, Brave, Edge** et **Firefox**. Installe seulement celles qui t'intéressent : elles marchent chacune de leur côté.

> Les extensions **lisent seulement les pages que tu ouvres** et changent l'affichage chez toi. Elles n'envoient aucune requête aux serveurs du jeu, ne cliquent jamais à ta place et ne font aucune action sur ton compte.

👤 Créées par **Le Vagicien**.

---

## 📥 Téléchargements

| Extension | Ce qu'elle fait | Chrome, Brave, Edge | Firefox |
|---|---|---|---|
| 💰 **WikiMasters Vente** 2.0.1 | Panneau des prix et des priorités de vente, onglet « Cartes vendues », pastilles de prix sur les cartes, flèches ‹ › dans la fiche d'une carte | [`wikimasters-vente-2.0.1-chrome-brave-edge.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/vente/telechargements/wikimasters-vente-2.0.1-chrome-brave-edge.zip) | [`wikimasters-vente-2.0.1-firefox.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/vente/telechargements/wikimasters-vente-2.0.1-firefox.zip) |
| 🔔 **WikiMasters Notifications** 1.0.0 | Cloche plus claire : filtres par type, couleurs, enchères terminées grisées, « 👁 Vue », « Supprimer les notifs cliquées » | [`wikimasters-notifications-1.0.0-chrome-brave-edge.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/notifications/telechargements/wikimasters-notifications-1.0.0-chrome-brave-edge.zip) | [`wikimasters-notifications-1.0.0-firefox.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/notifications/telechargements/wikimasters-notifications-1.0.0-firefox.zip) |
| ⏱ **WikiMasters Tri par fin** 1.0.0 | Bouton « Trier par fin » sur le Marché (remplace le tri « Fin imminente » du site, qui affiche souvent une page vide) | [`wikimasters-tri-fin-1.0.0-chrome-brave-edge.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/tri-fin/telechargements/wikimasters-tri-fin-1.0.0-chrome-brave-edge.zip) | [`wikimasters-tri-fin-1.0.0-firefox.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/tri-fin/telechargements/wikimasters-tri-fin-1.0.0-firefox.zip) |
| 🏷 **WikiMasters Bonnes affaires** 1.1.0 | Étiquette « moy. 120 W » sous les cartes du Marché : verte si la mise est sous le prix moyen relevé, et case « Cacher au-dessus de la moyenne » | [`wikimasters-bonnes-affaires-1.1.0-chrome-brave-edge.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/bonnes-affaires/telechargements/wikimasters-bonnes-affaires-1.1.0-chrome-brave-edge.zip) | [`wikimasters-bonnes-affaires-1.1.0-firefox.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/bonnes-affaires/telechargements/wikimasters-bonnes-affaires-1.1.0-firefox.zip) |
| 🔎 **WikiMasters Filtres du marché** 1.0.1 | « Cacher mes ventes » et « Prix max » sur le Marché | [`wikimasters-filtres-marche-1.0.1-chrome-brave-edge.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/filtres-marche/telechargements/wikimasters-filtres-marche-1.0.1-chrome-brave-edge.zip) | [`wikimasters-filtres-marche-1.0.1-firefox.zip`](https://github.com/Kerston84/Wikimaster-Sales/raw/main/filtres-marche/telechargements/wikimasters-filtres-marche-1.0.1-firefox.zip) |

Clique sur le nom du zip : le téléchargement démarre tout de suite (pas besoin de compte GitHub).

Le détail de chaque extension (fonctions, installation pas à pas, nouveautés) est dans son dossier :
- [`vente/`](vente/) → [README de WikiMasters Vente](vente/README.md)
- [`notifications/`](notifications/) → [README de WikiMasters Notifications](notifications/README.md)
- [`tri-fin/`](tri-fin/) → [README de WikiMasters Tri par fin](tri-fin/README.md)
- [`bonnes-affaires/`](bonnes-affaires/) → [README de WikiMasters Bonnes affaires](bonnes-affaires/README.md)
- [`filtres-marche/`](filtres-marche/) → [README de WikiMasters Filtres du marché](filtres-marche/README.md)

## 🧩 Installer (résumé)

**Chrome / Brave / Edge** : extrais le zip, va sur `chrome://extensions` (ou `brave://extensions`, `edge://extensions`), active le **Mode développeur**, clique sur **« Charger l'extension non empaquetée »** et choisis le dossier extrait. Fais-le une fois pour chaque extension.

**Firefox** : `about:debugging#/runtime/this-firefox` → **« Charger un module complémentaire temporaire… »** → choisis le zip.

## 🔀 Tu avais WikiMasters Vente avant la 2.0.0 ?
Jusqu'à la version 1.7.1, Vente faisait aussi les notifications. Depuis la 2.0.0, c'est l'extension **Notifications** qui s'en charge :
1. Mets à jour Vente avec le zip 2.0.0.
2. Installe Notifications.
3. Pour garder tes notifications déjà « 👁 Vue » : réglages de Vente → **Exporter**, puis réglages de Notifications → **Importer une sauvegarde**.

---

## 🛠 Pour les développeurs
Chaque dossier a son propre `build.py` (par ex. `python3 vente/build.py`) qui fabrique les zips dans le dossier `telechargements/` de chaque extension (version dans le nom).
