# Crédits des scènes de conduite

**DrivingVQA** — Charles Corbière, Simon Roburin, Syrielle Montariol, Antoine Bosselut et Alexandre Alahi, EPFL VITA & NLP (2025). [Article](https://arxiv.org/abs/2501.04671) · [projet](https://vita-epfl.github.io/DrivingVQA/) · [dataset Hugging Face à la révision utilisée](https://huggingface.co/datasets/EPFL-DrivingVQA/DrivingVQA/tree/02ce870cfe037b93cc034034cd747a7eecdd455c).

La [fiche](https://huggingface.co/datasets/EPFL-DrivingVQA/DrivingVQA/blob/02ce870cfe037b93cc034034cd747a7eecdd455c/README.md) annonce MIT ; le fichier [metadata.json](https://huggingface.co/datasets/EPFL-DrivingVQA/DrivingVQA/blob/02ce870cfe037b93cc034034cd747a7eecdd455c/metadata.json) annonce [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Ces indications sont celles des auteurs ; ce site n’est pas affilié à l’EPFL ni à l’examen officiel.

## Changements et traçabilité

**3 778 situations de conduite en voiture** : 3 025 entrées de `train.json` et 753 de `test.json`. L’import ne retient que `exam_type == 'car'` pour les textes et les photos. La clé numérique source identifie chaque situation ; il n’y a pas de collision entre splits. `true_answers` est conservé tel quel. Les six situations dont un volet binaire (oui/non ou vrai/faux) contient deux ou zéro réponses exactes restent consultables, mais ne sont pas notées. Cette vérification ne remplace pas une validation pédagogique de la banque. Pour les 992 doubles questions, le premier volet porte sur A/B, le second sur C/D : l’ensemble des choix est corrigé en une fois. Lorsque le libellé source est blanc, une consigne neutre est affichée ; les choix visuels sans texte renvoient à leur lettre sur la photo. Les champs d’annotation destinés à la recherche (boîtes, etc.) ne sont pas nécessaires au quiz.

Les 38 adaptations de `data/fr.tsv` comprennent toutes les questions des ateliers fixes. Pour le reste, traduction locale EN→FR (OPUS-MT et `data/glossary.json`), **non validée individuellement**. Le texte anglais reste visible dans la question et la correction. Les images référencées par `img_filename` sont redimensionnées sans recadrage et converties en WebP. Aucune requête à Hugging Face ni à un traducteur depuis le navigateur.

## Reconstruire les données (facultatif)

Le dépôt contient déjà le catalogue et les photos prêts à servir. Pour repartir des sources : Python 3.13, Pillow, `ctranslate2==4.9.2` et `sentencepiece==0.2.3`. Le modèle dérive de [Helsinki-NLP/opus-mt-en-fr](https://huggingface.co/Helsinki-NLP/opus-mt-en-fr), converti en [CTranslate2 int8](https://huggingface.co/craftwise/ct2-opus-mt-en-fr-int8/tree/1bd14ddf7b73d0d5ef2dbe4982e2cfdadec9c0f2). Il n’est pas livré avec le site.

```sh
cache=/tmp/drivingvqa
rev=02ce870cfe037b93cc034034cd747a7eecdd455c
python scripts/import_data.py "$cache" --images-only
mkdir -p "$cache/model"
for f in config.json model.bin shared_vocabulary.json source.spm target.spm; do
  curl -fL "https://huggingface.co/craftwise/ct2-opus-mt-en-fr-int8/resolve/1bd14ddf7b73d0d5ef2dbe4982e2cfdadec9c0f2/$f" -o "$cache/model/$f"
done
python scripts/translate.py "$cache/$rev" "$cache/model" "$cache/fr.jsonl"
python scripts/import_data.py "$cache" --translations "$cache/fr.jsonl"
npm test
```

Le premier import télécharge les deux splits et `images.zip` (~826 Mo). Les WebP existants sont réutilisés ; pour les réencoder, repartir d’un dossier `public/scenes` vide. Seul le catalogue textuel est chargé à l’ouverture ; les photos sont demandées au fil du parcours.

Illustration de carte postale originale du projet. Icônes Lucide (ISC) et polices locales DM Sans et Fraunces (SIL OFL), distribuées via les dépendances npm.
