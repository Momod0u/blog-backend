import { Router } from 'express';
import pool from '../db.js';
import auth from '../middleware/auth.js';

const router = Router();
router.use(auth);

// vrai si l'article est à moi, ou public et écrit par un ami
async function peutVoir(articleId, userId) {
  const r = await pool.query(
    `SELECT 1 FROM articles
     WHERE id = $1
       AND (auteur_id = $2
            OR (prive = false AND auteur_id IN (SELECT ami_id FROM amis WHERE user_id = $2)))`,
    [articleId, userId]
  );
  return r.rowCount > 0;
}

// liste des commentaires d'un article, du plus ancien au plus récent
router.get('/article/:articleId', async (req, res) => {
  try {
    if (!(await peutVoir(req.params.articleId, req.userId))) {
      return res.status(404).json({ message: 'Article introuvable' });
    }
    const r = await pool.query(
      `SELECT c.id, c.contenu, c.cree_le, c.auteur_id, u.nom_complet AS auteur
       FROM commentaires c JOIN users u ON u.id = c.auteur_id
       WHERE c.article_id = $1
       ORDER BY c.cree_le ASC`,
      [req.params.articleId]
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// ajouter un commentaire
router.post('/article/:articleId', async (req, res) => {
  try {
    const contenu = (req.body.contenu || '').trim();
    if (!contenu) return res.status(400).json({ message: 'Commentaire vide' });
    if (!(await peutVoir(req.params.articleId, req.userId))) {
      return res.status(404).json({ message: 'Article introuvable' });
    }
    const r = await pool.query(
      `INSERT INTO commentaires (contenu, article_id, auteur_id)
       VALUES ($1, $2, $3)
       RETURNING id, contenu, cree_le, auteur_id`,
      [contenu, req.params.articleId, req.userId]
    );
    res.status(201).json(r.rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// supprimer SEULEMENT mon commentaire
router.delete('/:id', async (req, res) => {
  try {
    const r = await pool.query(
      'DELETE FROM commentaires WHERE id = $1 AND auteur_id = $2',
      [req.params.id, req.userId]
    );
    if (r.rowCount === 0) return res.status(404).json({ message: 'Commentaire introuvable' });
    res.json({ message: 'Commentaire supprimé' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

export default router;
