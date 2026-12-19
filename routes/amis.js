import { Router } from 'express';
import pool from '../db.js';
import auth from '../middleware/auth.js';

const router = Router();
router.use(auth);

// recherche par nom d'utilisateur, je m'exclus et je signale ceux qui sont déjà mes amis
router.get('/recherche', async (req, res) => {
  try {
    const q = (req.query.username || '').trim();
    if (!q) return res.json([]);
    const r = await pool.query(
      `SELECT u.id, u.nom_complet, u.username,
              EXISTS (SELECT 1 FROM amis WHERE user_id = $1 AND ami_id = u.id) AS deja_ami
       FROM users u
       WHERE u.username ILIKE $2 AND u.id <> $1
       ORDER BY u.username
       LIMIT 10`,
      [req.userId, `%${q}%`]
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// ma liste d'amis
router.get('/', async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT u.id, u.nom_complet, u.username
       FROM amis a JOIN users u ON u.id = a.ami_id
       WHERE a.user_id = $1
       ORDER BY u.nom_complet`,
      [req.userId]
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// ajouter un ami
router.post('/:id', async (req, res) => {
  try {
    if (Number(req.params.id) === req.userId) {
      return res.status(400).json({ message: 'Tu ne peux pas t\'ajouter toi-même' });
    }
    await pool.query(
      'INSERT INTO amis (user_id, ami_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.userId, req.params.id]
    );
    res.status(201).json({ message: 'Ami ajouté' });
  } catch (e) {
    // 23503 = l'utilisateur demandé n'existe pas
    if (e.code === '23503') return res.status(404).json({ message: 'Utilisateur introuvable' });
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// retirer un ami
router.delete('/:id', async (req, res) => {
  try {
    const r = await pool.query(
      'DELETE FROM amis WHERE user_id = $1 AND ami_id = $2',
      [req.userId, req.params.id]
    );
    if (r.rowCount === 0) return res.status(404).json({ message: 'Ami introuvable' });
    res.json({ message: 'Ami retiré' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

export default router;
