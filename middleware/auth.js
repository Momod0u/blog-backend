import jwt from 'jsonwebtoken'

export default function auth(req, res, next) {
  // le front envoie : "Bearer leToken"
  const token = req.headers.authorization?.split(' ')[1]

  try {
    // verify échoue si le token est absent, faux ou expiré
    const contenu = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = contenu.id
    next() // c'est bon, on passe à la route
  } catch {
    res.status(401).json({ message: 'Connecte-toi pour continuer' })
  }
}
