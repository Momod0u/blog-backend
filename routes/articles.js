import { Router } from 'express'
import pool from '../db.js'
import auth from '../middleware/auth.js'

const router = Router()

// toutes les routes de ce fichier demandent d'être connecté
router.use(auth)

router.post('/', async (req, res) => {
  const { titre, contenu, prive } = req.body ?? {}

  if (!titre || !contenu) {
    return res.status(400).json({ message: 'Titre et contenu obligatoires' })
  }

  const resultat = await pool.query(
    `INSERT INTO articles (titre, contenu, prive, auteur_id)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [titre, contenu, prive === true, req.userId]
  )

  res.status(201).json(resultat.rows[0])
})

// mes articles, du plus récent au plus ancien
router.get('/miens', async (req, res) => {
  const resultat = await pool.query(
    'SELECT * FROM articles WHERE auteur_id = $1 ORDER BY cree_le DESC',
    [req.userId]
  )
  res.json(resultat.rows)
})



// "AND auteur_id" empêche de toucher aux articles des autres
router.put('/:id', async (req, res) => {
  const { titre, contenu, prive } = req.body ?? {}

  if (!titre || !contenu) {
    return res.status(400).json({ message: 'Titre et contenu obligatoires' })
  }

  const resultat = await pool.query(
    `UPDATE articles SET titre = $1, contenu = $2, prive = $3
     WHERE id = $4 AND auteur_id = $5
     RETURNING *`,
    [titre, contenu, prive === true, req.params.id, req.userId]
  )

  if (resultat.rows.length === 0) {
    return res.status(404).json({ message: 'Article introuvable' })
  }

  res.json(resultat.rows[0])
})

router.delete('/:id', async (req, res) => {
  const resultat = await pool.query(
    'DELETE FROM articles WHERE id = $1 AND auteur_id = $2',
    [req.params.id, req.userId]
  )

  // rowCount = nombre de lignes supprimées
  if (resultat.rowCount === 0) {
    return res.status(404).json({ message: 'Article introuvable' })
  }

  res.json({ message: 'Article supprimé' })
})

// mes articles + les articles publics de mes amis
router.get('/tableau-de-bord', async (req, res) => {
  const resultat = await pool.query(
    `SELECT a.*, (SELECT COUNT(*)::int FROM commentaires c WHERE c.article_id = a.id) AS nb_commentaires, u.nom_complet AS auteur
     FROM articles a JOIN users u ON u.id = a.auteur_id
     WHERE a.auteur_id = $1
        OR (a.prive = false AND a.auteur_id IN
             (SELECT ami_id FROM amis WHERE user_id = $1))
     ORDER BY a.cree_le DESC`,
    [req.userId]
  )
  res.json(resultat.rows)
})

// un seul article : le mien, ou le public d'un ami
router.get('/:id', async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT a.*, (SELECT COUNT(*)::int FROM commentaires c WHERE c.article_id = a.id) AS nb_commentaires, u.nom_complet AS auteur
       FROM articles a JOIN users u ON u.id = a.auteur_id
       WHERE a.id = $1
         AND (a.auteur_id = $2
              OR (a.prive = false AND a.auteur_id IN (SELECT ami_id FROM amis WHERE user_id = $2)))`,
      [req.params.id, req.userId]
    );
    if (r.rowCount === 0) return res.status(404).json({ message: 'Article introuvable' });
    res.json(r.rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

export default router

