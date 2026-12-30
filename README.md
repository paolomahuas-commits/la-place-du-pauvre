# La Place du pauvre

Jeu d'horreur 3D à la première personne, dans le navigateur, en français. Un hameau de montagne, la nuit du 24 décembre 1969. Sept chapitres, plusieurs fins.

Lancer en local : `python3 -m http.server` puis ouvrir http://localhost:8000.

- `js/zones/` : les lieux ; `js/convive.js` : la créature ; `js/village.js` : les règles communes.
- `outils/convive.py` (Blender, `bpy`) et `outils/sons.py` reconstruisent le modèle et les sons.
- `tests/partie.js` joue toute l'histoire ; `tests/regles.js` vérifie la capture, les chandelles et les codes de reprise.
