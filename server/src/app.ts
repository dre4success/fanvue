import express from 'express'
import cors from 'cors'
import { seedDatabase } from './data/seed'
import payoutRoutes from './routes/payouts'
import { db } from './data/store'

const app = express()
const port = 8080

app.use(cors())
app.use(express.json())

// Logging Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`)
  next()
})

// Seed Data
seedDatabase()

// Routes
app.use('/api/payouts', payoutRoutes)
app.get('/api/statistics', (req, res) => {
  const rawPayouts = Array.from(db.payouts.values())

  const totalScheduled = rawPayouts
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0)

  const totalHeld = rawPayouts
    .filter((p) => p.status === 'held')
    .reduce((sum, p) => sum + p.amount, 0)

  const totalFlagged = rawPayouts
    .filter((p) => p.riskScore > 50 || p.status === 'flagged')
    .reduce((sum, p) => sum + p.amount, 0)

  res.json({
    totalScheduled,
    totalHeld,
    totalFlagged,
  })
})

// Error Handling
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err.stack)
    res.status(500).json({ error: 'Internal Server Error' })
  }
)

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
  })
}

export default app
