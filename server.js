import express from 'express'
import cors from 'cors'
import pool from './db.js'
import authRoutes from './routes/auth.js'   
import articlesRoutes from './routes/articles.js'   
import amisRoutes from './routes/amis.js'   // avec les imports
import commentairesRoutes from './routes/commentaires.js';

const app = express()
const PORT = process.env.PORT || 5000

// autorise le front, qui tourne sur une autre adresse
app.use(cors())

// pour lire le JSON reçu dans req.body
app.use(express.json())
app.use('/api/auth', authRoutes)   
app.use('/api/articles', articlesRoutes)    
app.use('/api/amis', amisRoutes)        // sous la ligne /api/auth         // après app.use(express.json())
app.use('/api/commentaires', commentairesRoutes);

app.get('/api/test', (req, res) => {
    res.json({ message: 'Le serveur du blog fonctionne' })
})

// on demande l'heure à la base pour vérifier la connexion
app.get('/api/db', async (req, res) => {
    const resultat = await pool.query('SELECT NOW()')
    res.json(resultat.rows[0])
})

app.listen(PORT, () => {
    console.log(`Serveur lancé sur http://localhost:${PORT}`)
})

