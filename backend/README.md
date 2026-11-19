# Backend CASAK AUTO

L'API utilisera Jakarta EE 10 sur WildFly et la base PostgreSQL gérée exclusivement par Flyway.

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

## Datasource WildFly

La persistence unit attend la datasource JNDI `java:jboss/datasources/CasakAutoDS`. Sa configuration WildFly, avec le pilote PostgreSQL et les variables d'environnement, sera automatisée avec le conteneur backend à l'étape 9.
