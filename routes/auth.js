import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import auth from '../middleware/auth.js'
import pool from '../db.js'

const router = Router()

router.post('/inscription', async (req, res) => {
    const { nomComplet, username, motDePasse } = req.body ?? {}

    if (!nomComplet || !username || !motDePasse) {
        return res.status(400).json({ message: 'Tous les champs sont obligatoires' })
    }

    // on ne garde jamais le mot de passe en clair
    const hache = await bcrypt.hash(motDePasse, 10)

    // $1, $2, $3 bloquent les injections SQL
    const resultat = await pool.query(
        `INSERT INTO users (nom_complet, username, mot_de_passe)
     VALUES ($1, $2, $3)
     ON CONFLICT (username) DO NOTHING
     RETURNING id, nom_complet, username`,
        [nomComplet, username, hache]
    )

    // rien de renvoyé : le nom est déjà pris
    if (resultat.rows.length === 0) {
        return res.status(409).json({ message: "Ce nom d'utilisateur existe déjà" })
    }

    res.status(201).json(resultat.rows[0])
})

router.post('/connexion', async (req, res) => {
    const { username, motDePasse } = req.body ?? {}

    if (!username || !motDePasse) {
        return res.status(400).json({ message: 'Tous les champs sont obligatoires' })
    }

    const resultat = await pool.query('SELECT * FROM users WHERE username = $1', [username])
    const user = resultat.rows[0]

    // compare() hache la saisie et la confronte à ce qui est en base
    const correct = user && await bcrypt.compare(motDePasse, user.mot_de_passe)

    // même message dans les deux cas, pour ne pas révéler les comptes existants
    if (!correct) {
        return res.status(401).json({ message: 'Identifiants incorrects' })
    }

    // le bracelet : il contient l'id et expire au bout de 7 jours
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' })

    res.json({
        token,
        user: { id: user.id, nomComplet: user.nom_complet, username: user.username }
    })
})

// "auth" s'exécute avant la fonction
router.get('/moi', auth, async (req, res) => {
    const resultat = await pool.query(
        'SELECT id, nom_complet, username FROM users WHERE id = $1',
        [req.userId]
    )
    res.json(resultat.rows[0])
})

export default router
