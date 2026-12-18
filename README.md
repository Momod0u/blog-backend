# blog-backend

API du blog personnel, réalisée en Node.js avec Express et PostgreSQL. Elle gère les comptes, les articles et les amis.

API en ligne : https://blog-backend-fnxe.onrender.com
Interface du blog : https://momod0u.github.io/blog-frontend/
Dépôt de l'interface : https://github.com/Momod0u/blog-frontend

L'hébergement gratuit met le serveur en veille après quelques minutes sans visite. La première requête peut donc prendre environ une minute.

## Ce que fait l'API

Un utilisateur crée un compte, se connecte et reçoit un token. Il peut ensuite écrire des articles, publics ou privés, les modifier et les supprimer. Un article privé n'est visible que par son auteur. Il peut aussi rechercher un autre utilisateur, l'ajouter comme ami et voir, sur son tableau de bord, ses articles et les articles publics de ses amis.

## Lancer le projet chez soi

Il faut Node.js et PostgreSQL.

Créer la base et ses tables :

    psql -U postgres -c "CREATE DATABASE blog;"
    psql -U postgres -d blog -f sql/schema.sql

Créer un fichier .env à la racine du projet :

    DATABASE_URL=postgresql://postgres:MOT_DE_PASSE@localhost:5432/blog
    JWT_SECRET=une_longue_phrase_secrète

Installer et démarrer :

    npm install
    npm run dev

Le serveur écoute sur http://localhost:5000.

## Organisation

Le fichier server.js démarre le serveur. Le dossier routes contient les routes de l'API (auth, articles, amis). Le dossier middleware contient la vérification du token. Le dossier sql contient la description des tables.
