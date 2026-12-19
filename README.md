# Blog personnel (backend)

API Node.js et Express avec une base PostgreSQL. Elle gère les comptes, les articles, les amis et les commentaires du blog.

API en ligne : https://blog-backend-fnxe.onrender.com

Le frontend est dans un autre dépôt : https://github.com/Momod0u/blog-frontend

## Technologies

Node.js, Express, PostgreSQL (bibliothèque pg), bcryptjs pour hacher les mots de passe et jsonwebtoken pour l'authentification. En ligne, l'API est sur Render et la base sur Neon.

## Lancer le projet en local

Il faut une base PostgreSQL. Crée les tables avec le fichier sql/schema.sql, puis crée un fichier .env à la racine avec :

    DATABASE_URL=postgresql://utilisateur:motdepasse@localhost:5432/nom_de_la_base
    JWT_SECRET=une_longue_phrase_secrete

Le fichier .env ne doit jamais être envoyé sur GitHub. Ensuite :

    npm install
    npm run dev

Le serveur écoute sur http://localhost:5000. En production, le port est donné par la variable PORT.

## Routes

Toutes les routes, sauf l'inscription et la connexion, demandent un token envoyé dans l'en-tête Authorization sous la forme Bearer suivi du token.

Authentification :

- POST /api/auth/inscription : créer un compte.
- POST /api/auth/connexion : se connecter et recevoir un token.
- GET /api/auth/moi : infos de l'utilisateur connecté.

Articles :

- POST /api/articles : créer un article.
- GET /api/articles/miens : mes articles.
- GET /api/articles/tableau-de-bord : mes articles et les articles publics de mes amis.
- GET /api/articles/:id : lire un article, seulement s'il est à moi ou public chez un ami.
- PUT /api/articles/:id : modifier mon article.
- DELETE /api/articles/:id : supprimer mon article.

Amis :

- GET /api/amis : ma liste d'amis.
- GET /api/amis/recherche?username= : chercher un utilisateur.
- POST /api/amis/:id : ajouter un ami.
- DELETE /api/amis/:id : retirer un ami.

Commentaires :

- GET /api/commentaires/article/:articleId : commentaires d'un article visible.
- POST /api/commentaires/article/:articleId : commenter un article visible.
- DELETE /api/commentaires/:id : supprimer mon commentaire.

## Règles de visibilité

Un article privé n'est vu que par son auteur. Un article public est vu par son auteur et par les utilisateurs qui l'ont comme ami. Quand on demande un article ou ses commentaires sans y avoir droit, l'API répond 404 pour ne pas révéler qu'il existe.
