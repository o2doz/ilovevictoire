# Crédits des scènes de conduite

**DrivingVQA** — Charles Corbière, Simon Roburin, Syrielle Montariol, Antoine Bosselut et Alexandre Alahi, EPFL VITA & NLP (2025). [Article](https://arxiv.org/abs/2501.04671) · [projet](https://vita-epfl.github.io/DrivingVQA/) · [dataset Hugging Face à la révision utilisée](https://huggingface.co/datasets/EPFL-DrivingVQA/DrivingVQA/tree/02ce870cfe037b93cc034034cd747a7eecdd455c).

La [fiche](https://huggingface.co/datasets/EPFL-DrivingVQA/DrivingVQA/blob/02ce870cfe037b93cc034034cd747a7eecdd455c/README.md) annonce MIT ; le fichier [metadata.json](https://huggingface.co/datasets/EPFL-DrivingVQA/DrivingVQA/blob/02ce870cfe037b93cc034034cd747a7eecdd455c/metadata.json) annonce [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Ces indications sont celles des auteurs ; ce site n’est pas affilié à l’EPFL ni à l’examen officiel.

## Changements et traçabilité

Sélection de 30 scènes automobiles du split `test`. L’identifiant affiché dans l’interface est la clé de la ligne dans `test.json`. Les clés de réponses exactes proviennent de `true_answers`. Les libellés, propositions et explications ont été traduits ou reformulés en français à partir de la version anglaise (`data/fr.tsv`). Les photos originales référencées par `img_filename` sont redimensionnées sans recadrage et converties en WebP. Les trois formats puisent dans cette même sélection, sans répétition dans une série.

Pour reconstruire les fichiers inclus (Python ≥ 3.10 et Pillow) :

```sh
python scripts/import_data.py /tmp/drivingvqa
```

La première exécution télécharge `test.json` et `images.zip` (~826 Mo) à la révision épinglée. Le cache reste hors du dépôt. Seuls les 30 WebP et le petit catalogue français sont servis aux visiteurs. Aucune requête à Hugging Face n’est effectuée depuis le navigateur.

Illustration de carte postale originale du projet. Icônes Lucide (ISC) et polices locales DM Sans et Fraunces (SIL OFL), distribuées via les dépendances npm.
