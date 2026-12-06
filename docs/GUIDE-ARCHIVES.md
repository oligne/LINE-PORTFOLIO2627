# Modifier les projets des archives

Le sommaire et les noms et dates des fiches utilisent le fichier **archive_project_database_template.xlsx**, onglet **Projets**. Ouvre-le dans Excel, Numbers ou LibreOffice, puis enregistre-le au format `.xlsx` au même endroit et sous le même nom.

Chaque ligne correspond à un projet ou à une archive :

- **id** : identifiant unique sans espaces, par exemple `nouveau-projet`. Ne le change pas pour un projet existant : il sert notamment aux liens et aux images déjà associés.
- **nom** : nom affiché sur le site. Tu peux modifier les accents, les majuscules et le texte librement.
- **date_debut** : date de début, par exemple `2025-03` pour mars 2025 ou `2025` si seul le millésime est connu. C'est l'année de cette date qui apparaît dans la liste et sert à son classement.
- **date_fin** : date de fin, au même format ; elle apparaît dans la fiche. Si elle est vide, la date de début est utilisée.
- **visibilite** : `show` pour afficher le projet, `hide` pour le masquer. Une case vide est traitée comme `show`. Un projet masqué reste dans le tableur et ses textes sont conservés.
- **section** : choisis `projets`, `collectible`, `archives`, `recherche`, `experiences-documentees` ou `collectif-scale` pour placer le projet dans le sommaire. Si la case est vide, il apparaît dans « Archives ».
- **categorie** : information conservée dans le tableur, mais masquée sur les fiches. Le classement du sommaire dépend de la colonne `section`.
- **lien_projet** : adresse complète facultative, par exemple `https://github.com/nom/projet`. Le lien « Voir le projet » apparaît dans la fiche et ouvre cette adresse dans un nouvel onglet. Cette colonne est différente de `liens`, qui appartient à l’ancien graphe.

Pour ajouter une archive, ajoute une ligne avec au minimum un **id** et un **nom** ; la **date_debut** peut rester vide si elle est inconnue. Pour la masquer sans perdre ses informations, indique `hide` dans `visibilite` ; remets `show` pour la réafficher. Les colonnes `liens`, `logiciels` et `size` proviennent de l'ancien graphe : elles n'ont pas besoin d'être remplies pour le sommaire.

Les modifications apparaissent une fois le fichier enregistré et le site actualisé. Pour le site en ligne, il faut aussi mettre en ligne le fichier modifié avec le reste du site. Les images sont encore associées dans `archive-list.js` et `archive-sections.js` ; le tableur pilote les noms, dates et sections. Les textes sont gérés séparément comme indiqué ci-dessous.


## Sections des fiches

Chaque projet possède automatiquement une première section avec son titre, sa date et les informations disponibles. Les sections supplémentaires se configurent pour l'instant dans `archive-sections.js`, en utilisant l'`id` du projet :

- `section2` : une image plein écran sous la liste (`image`, et éventuellement `caption` et `credit`). Le titre et la description du projet sont superposés à ce visuel. Pour une image verticale longue, ajoute `scroll: true` à `section2` : elle s’affichera sans recadrage et pourra être parcourue au défilement, comme pour papier, feu, ciseaux. Les champs `legende_02_fr` / `legende_02_en` et `section2_fr` / `section2_en` du JSON permettent de renseigner la légende et le texte sous cette image. Une vidéo peut remplacer l’image avec `video: './docs/projets/nom.mp4'` ; elle démarre sans son et en boucle. Pour intégrer un site interactif à la place, indique `section2: { embed: true }` et renseigne son adresse dans `lien_projet` du tableur, comme pour Pulsar.
- `section3` : une liste de blocs ; chaque bloc peut contenir `text` (et éventuellement `text_en`), `image` ou `video` (avec `controls: true` pour afficher les commandes). Ajoute `wide: true` à une image pour lui donner toute la largeur. Un bloc `{ descriptionField: 'section3' }` lit les champs `section3_fr` et `section3_en` dans le JSON du projet, comme pour Ubiquité.
- `section4` : un grand visuel (`image`) ou deux images côte à côte (`images: ['./docs/projets/image_01.png', './docs/projets/image_02.png']`). Les deux images sont recadrées dans un cadre commun aux proportions 2/3 et 1/3.

Pour les projets qui le nécessitent, `section5` fonctionne comme `section3` et `section6` comme `section4`. Les champs `section5_fr` et `section5_en` du JSON permettent de rédiger le texte de la cinquième section.

Les chemins d'image sont relatifs à la racine du site, par exemple `./docs/projets/ubiquité_02.png`. Les sections vides sont omises. Le projet `ubiquity` sert d'exemple dans le fichier. Les noms, dates et liens restent modifiables dans le tableur.

Les photos de projets sont regroupées dans `docs/projets/`, avec le nom du projet suivi d’un numéro, par exemple `ubiquité_01.png`, `ubiquité_02.png`. Conserve l’extension réelle du fichier (`.png`, `.jpeg`, etc.). Les suites d’images destinées aux animations du site restent dans leurs dossiers techniques.


## Modifier tous les textes descriptifs

Le fichier `descriptions-archives.json` rassemble les descriptions en français et en anglais, modifiables directement dans l’éditeur de code. Chaque entrée est repérée par l’`id` du projet, qui doit correspondre à celui du tableur `.xlsx` :

```json
"windows": {
  "nom": "windows",
  "texte_fr": "Texte en français.",
  "texte_en": "Text in English.",
  "section2_fr": "Contexte du projet en français.",
  "section2_en": "Project context in English."
}
```

`nom` est un repère de lecture ; le titre affiché reste celui du tableur. `texte_fr` et `texte_en` contiennent les descriptions. Si le texte anglais est vide, le texte français est utilisé. Pour un nouveau projet, ajoute une entrée avec le même `id` que dans le tableur et conserve la syntaxe JSON (guillemets, virgules et accolades). Enregistre le fichier en UTF-8 et mets-le en ligne avec le site pour publier les changements.

`section2_fr` et `section2_en` sont réservés au contexte de la section 2. Si ces champs sont vides, aucun texte de contexte ne s’affiche. Pour une image verticale longue, ce texte apparaît sous l’image ; les sections interactives et celles dont la description est désactivée conservent leur mise en page particulière. Pour les descriptions longues, utilise `texte_fr` / `texte_en` pour l’introduction et `section3_fr` / `section3_en` pour la suite, en prévoyant un bloc `descriptionField: 'section3'` dans la configuration du projet.

L’ancien fichier `descriptions-archives.csv` est conservé comme sauvegarde ; il n’est plus lu par le site.


## Crédits photo

Dans `descriptions-archives.json`, ajoute un objet `credits_photo` à l’entrée du projet. Chaque clé est le nom exact du fichier image et chaque valeur est le nom du photographe :

```json
"credits_photo": {
  "ubiquité_01.png": "Baptiste Gault",
  "ubiquité_02.png": "Baptiste Gault"
}
```

Le crédit s’affiche sous l’image correspondante, y compris dans les sections suivantes. Pour la section 3, les champs `section3_fr` et `section3_en` permettent de modifier le texte dans le même fichier JSON.

Pour Pulsar, `pulsar-embed.html` charge les scripts et ressources du projet hébergé sur GitHub et permet au portfolio de régler le son, désactivé au départ. Si la structure du site Pulsar change, cette passerelle pourra nécessiter une mise à jour.


## Légendes des images

Dans `descriptions-archives.json`, l’objet `legendes_photo` permet de renseigner une courte légende pour chaque fichier, en français et en anglais. Le photoreportage JMW contient les six emplacements à compléter :

```json
"legendes_photo": {
  "JMW_01.png": { "fr": "Légende courte", "en": "Short caption" }
}
```

Les champs vides n’affichent pas de légende. Si l’anglais est vide, la légende française est utilisée. Les crédits se règlent séparément avec `credits_photo`.
