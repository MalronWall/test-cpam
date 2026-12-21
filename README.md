# Test technique CPAM — Pattatras

## Lancer le projet

Décompresser l'archive et ouvrir `index.html` dans un navigateur moderne. Aucun serveur ni installation nécessaires. Conserver les fichiers dans le même dossier.

## Utilisation

- Saisir un entier ou utiliser le dé pour tirer une valeur aléatoire. Sur mobile, valider au clavier ou quitter le champ pour lancer le calcul. Le temps de réflexion commence après la fermeture du clavier lorsque celle-ci est détectée. Sur ordinateur, le calcul se lance après la saisie.
- Le magicien affiche une variante ludique des mots de l'énoncé. Les libellés officiels sont disponibles dans les paramètres.
- Dans les paramètres, choisir les limites, le temps de réflexion (0,5 seconde par défaut) et les mots officiels. Sans temps de réflexion, le résultat est immédiat.
- Cliquer sur la silhouette du magicien (et non autour de lui) déclenche une pose de rire pendant une seconde, avec une expression différente à chaque clic. Le magicien retrouve ensuite son message et sa pose habituels. Les multiples communs déclenchent un effet d’étoiles, même sans temps de réflexion.
- Le bouton « Valeurs aléatoires » traite les entiers de la plage dans un ordre aléatoire, sans répétition, puis affiche un tirage de 100 valeurs distinctes au maximum, dans l’ordre croissant, avec les résultats officiels. Le bouton « Nouveau tirage » renouvelle cet échantillon.
- Filtrer par multiples de 3, de 5, de 3 et 5, ou par nombres qui ne sont multiples d'aucun des deux. Les filtres s’appliquent au tirage courant ; les filtres 3 et 5 incluent les multiples communs.
- La plage contient au maximum 100 000 entiers afin de limiter le traitement en mémoire. Le délai est réglable entre 0 et 10 secondes.

## Structure

- `index.html` : interface.
- `style.css` : mise en page responsive et animations.
- `script.js` : règles de divisibilité, interactions, tirage et mélange de Fisher-Yates.
- `magicien.svg` : illustration et quatre poses du magicien.
- `favicon.svg` : icône de l’onglet.
