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

La migration `V3__comptes_et_sessions.sql` crée les comptes et les sessions. Il n'y a pas d'inscription publique : seul un administrateur connecté peut créer les comptes clients depuis la page « Comptes ». Cette création envoie au client un lien d'activation temporaire. En ouvrant ce lien, le client active son compte et est connecté automatiquement, sans saisir de mot de passe; il pourra en définir un plus tard dans « Mon compte ». Le lien expire après 24 heures et ne peut être utilisé qu'une fois. L'API vérifie aussi le rôle `ADMIN` pour toute création; masquer le lien dans le frontend ne constitue pas le contrôle d'accès. Les mots de passe sont stockés sous forme de hachages PBKDF2-HMAC-SHA256 et les sessions utilisent des cookies `HttpOnly`, `SameSite=Lax`.

Configurez le compte administrateur initial dans le fichier `.env` à la racine du dépôt, avant le démarrage du backend :

```dotenv
ADMIN_NAME=Administrateur CASAK AUTO
ADMIN_EMAIL=adresse-admin@exemple.ma
ADMIN_PASSWORD=un-mot-de-passe-unique-de-12-caracteres-minimum
PUBLIC_SITE_URL=https://votre-site.example
```

`PUBLIC_SITE_URL` doit pointer vers le frontend public; cette valeur sert à construire les liens d'activation. Le compte admin est créé une seule fois au démarrage si l'adresse n'existe pas. Au redémarrage, le mot de passe n'est pas réinitialisé. Ne versionnez jamais le fichier `.env` et ne mettez jamais de vrais identifiants dans ce README.

L'envoi des courriels d'activation requiert les variables `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD` et `SMTP_FROM`. Pour Gmail, utilisez un mot de passe d'application, pas le mot de passe de connexion au compte. Elles sont documentées dans `.env.example`; définissez leurs vraies valeurs dans les variables d'environnement du serveur, jamais dans Git.

Routes disponibles :

- `POST /casak-auto-api/api/auth/login` — ouvrir une session ;
- `GET /casak-auto-api/api/auth/me` — récupérer le compte connecté ;
- `POST /casak-auto-api/api/auth/logout` — fermer la session ;
- `POST /casak-auto-api/api/auth/activate` — activer un compte avec son jeton temporaire ;
- `POST /casak-auto-api/api/auth/password` — définir un mot de passe depuis une session active ;
- `GET /casak-auto-api/api/accounts` — lister les comptes (administrateur seulement) ;
- `POST /casak-auto-api/api/accounts` — créer un compte client et envoyer son lien d'activation (administrateur seulement) ;
- `POST /casak-auto-api/api/accounts/{id}/activation` — renvoyer le lien d'activation (administrateur seulement) ;
- `DELETE /casak-auto-api/api/accounts/{id}` — supprimer un compte client sans commandes (administrateur seulement) ;
- `POST /casak-auto-api/api/orders` — envoyer une demande de commande (client connecté) ;
- `GET /casak-auto-api/api/orders` — consulter les commandes reçues (administrateur seulement) ;
- `GET /casak-auto-api/api/orders/mine` — consulter l'historique du client connecté.

La migration `V4__commandes_clients.sql` ajoute les commandes et leurs lignes au schéma. Les demandes contiennent les références, les quantités, le téléphone et l'adresse de livraison; aucun paiement en ligne ni prix n'est traité. Le prix et la disponibilité sont à confirmer par CASAK AUTO. Appliquez la migration V4 sur la base de production avec Flyway avant de déployer le backend.

La migration `V5__mode_paiement_commande.sql` enregistre le mode de paiement souhaité (chèque ou espèces) sur les nouvelles commandes. Ce choix est une préférence, pas une confirmation de paiement. Appliquez V5 avant de déployer la version du backend qui expose ce champ.

La migration `V6__activation_comptes_clients.sql` ajoute l'état d'activation et les jetons temporaires. Elle marque les comptes existants comme actifs. Appliquez V6 avant de déployer la nouvelle version du backend. L'envoi des liens utilise la configuration SMTP décrite dans le fichier `.env.example`.

La migration V7 a créé une table pour un ancien flux de connexion magique. La migration `V8__retirer_jetons_connexion_magique.sql` supprime cette table inutilisée; Flyway appliquera V7 puis V8 lors d'une nouvelle installation.

La migration `V9__une_session_par_compte.sql` limite chaque compte à une seule session active. Une nouvelle connexion (mot de passe ou activation) ferme la session précédente. Appliquez V9 avant de déployer cette version; les anciennes sessions supplémentaires seront invalidées.

## Datasource WildFly

La persistence unit attend la datasource JNDI `java:jboss/datasources/CasakAutoDS`. Sa configuration WildFly, avec le pilote PostgreSQL et les variables d'environnement, sera automatisée avec le conteneur backend à l'étape 9.
