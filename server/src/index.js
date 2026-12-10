import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { connectDB } from './db.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

connectDB()
  .then(() => {
    console.log('Connected to MongoDB')
    app.listen(4000, () => {
      console.log('Server listening on port 4000')
    })
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err)
    process.exit(1)
  })
