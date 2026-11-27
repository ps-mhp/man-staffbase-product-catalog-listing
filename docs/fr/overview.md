# Liste du catalogue de produits

Le widget affiche une sélection de codes V accompagnés d’une brève description, des avantages pour le client,
d’une description détaillée, des caractéristiques techniques et des remarques issues du catalogue de produits MAN. Dans l’
éditeur, seuls les codes sont sélectionnés ; les intitulés et les contenus sont récupérés
du catalogue lors du chargement. La page reste ainsi à jour,
sans qu’il soit nécessaire de recopier les textes.

En attendant la connexion directe au catalogue de produits, le widget lit un fichier d’exportation
stocké dans la médiathèque Staffbase (collection comprenant un fichier `meta.json` et, pour chaque code et
chaque langue, un fichier).

## Ce que voient les lectrices et lecteurs

Selon la mise en page :

- **Navigateur de catalogue** : à gauche, une liste de codes consultable ; à droite, le contenu
  du code sélectionné. Au-dessus du contenu, ils peuvent filtrer par catégorie.
- **Liste déroulante** : une ligne par code ; le contenu s’affiche lorsque la liste est déployée.
  La recherche et le filtre par catégorie se trouvent au-dessus. Après les premières entrées
  (5 par défaut), le bouton **Afficher n entrées supplémentaires** permet d’afficher le reste.

Les contenus s’affichent dans la langue que les lecteurs ont définie
dans l’application. Au-dessus de chaque contenu, à droite, se trouve toujours le lien **Ouvrir dans le portefeuille de produits** ;
il renvoie vers la même rubrique sur le portail Sales Truck (connexion requise).

En haut à droite, vous sélectionnez le type de motorisation (Tous, Diesel, Électrique). Le filtre
s'applique avant la catégorie et la recherche et affiche, pour chaque code, la version correspondante du
catalogue. Les images du catalogue n'apparaissent pas encore ; les téléchargements au format PDF ouvrent le
portail Sales Truck et nécessitent une connexion.

## Ce que vous voyez dans l’éditeur CMS

La même chose que les lecteurs et lectrices, avec en plus des indications sur les codes que le catalogue ne
reconnaît pas. L’édition s’effectue dans la fenêtre plein écran **Codes produit** ; son aperçu
charge les données réelles du catalogue.
