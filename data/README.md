# Catalogue produits FLG

Le fichier `produits.csv` est le catalogue normalisé issu de `catalogue flg .xlsx`.
Une ligne correspond à une référence FLG à publier dans le catalogue. Le fichier est encodé en UTF-8.

Les familles utilisées sont : `air`, `huile`, `gasoil` et `habitacle`.

## Références OEM et équivalences

`references_oem` contient uniquement les références de marque **OEM**. Elles restent donc distinguées des références FLG et des autres fabricants.

`equivalences_json` préserve chaque équivalence avec sa marque d'origine, par exemple :

```json
[
  { "marque": "OEM", "reference": "1500A098" },
  { "marque": "KNECHT", "reference": "LX 2834" },
  { "marque": "MISFAT", "reference": "P452" }
]
```

Les autres colonnes préparent l'import vers la base : `reference_casak`, `famille_code`, `designation`, `applications`, `segment` et `actif`.

## Régénérer le catalogue

```powershell
powershell.exe -ExecutionPolicy Bypass -File data/analyser-catalogue.ps1 `
  -Source 'C:\Users\badre\Downloads\catalogue flg .xlsx' `
  -Output data/produits.csv `
  -JsonOutput frontend/public/catalogue/produits.json
```

Le JSON est la source provisoire du catalogue visible côté site. La prochaine étape sera son import dans PostgreSQL via l'API Jakarta EE.
