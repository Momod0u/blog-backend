import 'dotenv/config'
import pg from 'pg'

// une réserve de connexions réutilisées à chaque requête
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

export default pool