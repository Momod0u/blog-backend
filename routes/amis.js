import { Router } from 'express'
import pool from '../db.js'
import auth from '../middleware/auth.js'

const router = Router()
router.use(auth)

// /api/amis/recherche?username=test2
router.get('/recherche', async (req, res) => {
  const resultat = await pool.query(
    'SELECT id, nom_complet, username FROM users WHERE username = $1 AND id <> $2',
    [req.query.username, req.userId]
  )

  if (resultat.rows.length === 0) {
    return res.status(404).json({ message: 'Aucun utilisateur trouvé' })
  }

  res.json(resultat.rows[0])
})

router.post('/:id', async (req, res) => {
  // le SELECT n'insère rien si la personne n'existe pas ou si c'est moi
  const resultat = await pool.query(
    `INSERT INTO amis (user_id, ami_id)
     SELECT $1::int, id FROM users WHERE id = $2 AND id <> $1::int
     ON CONFLICT DO NOTHING`,
    [req.userId, req.params.id]
  )

  if (resultat.rowCount === 0) {
    return res.status(400).json({ message: 'Ajout impossible ou déjà ami' })
  }

  res.status(201).json({ message: 'Ami ajouté' })
})

router.get('/', async (req, res) => {
  const resultat = await pool.query(
    `SELECT u.id, u.nom_complet, u.username
     FROM amis a JOIN users u ON u.id = a.ami_id
     WHERE a.user_id = $1
     ORDER BY u.username`,
    [req.userId]
  )
  res.json(resultat.rows)
})

export default router
