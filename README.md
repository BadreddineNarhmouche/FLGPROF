# CASAK AUTO — site public FLG PRO FILTER

Site public de CASAK AUTO, fabricant marocain de filtres automobiles, utilitaires et poids lourds sous la marque FLG PRO FILTER.

## État du projet

L'étape 1 met en place le dépôt, la base PostgreSQL et les conventions de configuration. Le backend Jakarta EE, le frontend Angular et les importeurs seront ajoutés progressivement dans les étapes suivantes.

## Prérequis

- Docker Desktop avec Docker Compose v2
- Java 21 et Maven 3.9+ (pour le backend, aux étapes suivantes)
- Node.js LTS et npm (pour le frontend, à partir de l'étape 5)

## Démarrage de PostgreSQL et de l'API

1. Copiez `.env.example` vers `.env`.
2. Remplacez au minimum `POSTGRES_PASSWORD` par un mot de passe local robuste.
3. Dans `.env`, renseignez `SMTP_PASSWORD` avec un mot de passe d'application Gmail de `casakauto1@gmail.com`.
4. Lancez la base et l'API :

```bash
docker compose up --build -d
docker compose ps
```

La base est disponible par défaut sur `localhost:5432`, avec le nom `casak_auto` et l'utilisateur `casak_auto`. L'API de contact est disponible sur `http://localhost:8080/casak-auto-api/api/contact`. Les données persistent dans le volume Docker `casak-auto-postgres-data`.

Pour arrêter le conteneur sans supprimer les données :

```bash
docker compose down
```

## Configuration

Toutes les valeurs susceptibles de différer selon l'environnement sont définies dans `.env`, qui n'est pas versionné :

- connexion PostgreSQL ;
- coordonnées publiques affichées sur le site ;
- URL canonique du site ;
- paramètres SMTP des formulaires.

Ne versionnez jamais les identifiants SMTP ni un fichier `.env` réel.

## Organisation

- `backend/` : future API Jakarta EE 10 (`ma.casakauto`)
- `frontend/` : future application Angular SSR
- `data/` : sources CSV et documentation d'import
- `content/` : contenus institutionnels validés

## Contenu requis avant les pages vitrine

Le texte source validé doit être fourni dans `content/presentation.md` en UTF-8. Les pages institutionnelles le reprendront tel quel à l'étape 6.

## Étapes prévues

1. Squelette, base et documentation — réalisée
2. Modèle de données, Flyway et jeu de démonstration — réalisée
5. Socle Angular, design system, en-tête, pied de page et accueil — réalisée en priorité
3. API publique, formulaires et tests
4. Import CSV idempotent
5. Socle Angular et système de design — réalisée en priorité
6. Pages vitrine — l'accueil est réalisée ; les autres pages restent à faire
7. Catalogue et recherche
8. i18n, SEO et accessibilité
9. Sécurité, conteneurs applicatifs et déploiement
