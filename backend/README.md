# Backend CASAK AUTO

L'API utilise Jakarta EE 10 sur WildFly et PostgreSQL. Flyway est l'unique propriétaire du schéma.

## Appliquer les migrations

Après avoir démarré PostgreSQL, lancez depuis le dossier `backend` :

```powershell
mvn -Pflyway `
  -Dflyway.url="jdbc:postgresql://localhost:5432/casak_auto" `
  -Dflyway.user="casak_auto" `
  -Dflyway.password="votre-mot-de-passe" `
  flyway:migrate
```

Pour vérifier l'état des versions appliquées :

```powershell
mvn -Pflyway `
  -Dflyway.url="jdbc:postgresql://localhost:5432/casak_auto" `
  -Dflyway.user="casak_auto" `
  -Dflyway.password="votre-mot-de-passe" `
  flyway:info
```

Le jeu de démonstration installe quatre familles, cinq produits FLG fictifs, leurs équivalences, véhicules compatibles et une actualité. Il est exclusivement destiné au développement.

## Comptes client et administrateur

La migration `V3__comptes_et_sessions.sql` crée les comptes et les sessions. Il n'y a pas d'inscription publique : seul un administrateur connecté peut créer des comptes clients depuis la page « Comptes ». L'API vérifie aussi le rôle `ADMIN`; masquer le lien dans le frontend ne constitue pas le contrôle d'accès. Les mots de passe sont stockés sous forme de hachages PBKDF2-HMAC-SHA256 et les sessions utilisent des cookies `HttpOnly`, `SameSite=Lax`.

Configurez le compte administrateur initial dans le fichier `.env` à la racine du dépôt, avant le démarrage du backend :

```dotenv
ADMIN_NAME=Administrateur CASAK AUTO
ADMIN_EMAIL=adresse-admin@exemple.ma
ADMIN_PASSWORD=un-mot-de-passe-unique-de-12-caracteres-minimum
PUBLIC_SITE_URL=https://votre-site.example
```

Le compte admin est créé une seule fois au démarrage si l'adresse n'existe pas. Au redémarrage, le mot de passe n'est pas réinitialisé. Ne versionnez jamais le fichier `.env`.

Routes disponibles :

- `POST /casak-auto-api/api/auth/login` — ouvrir une session ;
- `GET /casak-auto-api/api/auth/me` — récupérer le compte connecté ;
- `POST /casak-auto-api/api/auth/logout` — fermer la session ;
- `GET /casak-auto-api/api/accounts` — lister les comptes (administrateur seulement) ;
- `POST /casak-auto-api/api/accounts` — créer un compte client (administrateur seulement) ;
- `POST /casak-auto-api/api/orders` — envoyer une demande de commande (client connecté) ;
- `GET /casak-auto-api/api/orders` — consulter les commandes reçues (administrateur seulement) ;
- `GET /casak-auto-api/api/orders/mine` — consulter l'historique du client connecté.

La migration `V4__commandes_clients.sql` ajoute les commandes et leurs lignes au schéma. Les demandes contiennent les références, les quantités, le téléphone et l'adresse de livraison; aucun paiement en ligne ni prix n'est traité. Le prix et la disponibilité sont à confirmer par CASAK AUTO. Appliquez la migration V4 sur la base de production avec Flyway avant de déployer le backend.

La migration `V5__mode_paiement_commande.sql` enregistre le mode de paiement souhaité (chèque ou espèces) sur les nouvelles commandes. Ce choix est une préférence, pas une confirmation de paiement. Appliquez V5 avant de déployer la version du backend qui expose ce champ.

## Datasource WildFly

La persistence unit attend la datasource JNDI `java:jboss/datasources/CasakAutoDS`. Sa configuration WildFly, avec le pilote PostgreSQL et les variables d'environnement, sera automatisée avec le conteneur backend à l'étape 9.
