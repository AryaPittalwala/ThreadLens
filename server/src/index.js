import 'dotenv/config'
import http from 'node:http'
import cors from 'cors'
import express from 'express'
import { Server } from 'socket.io'
import { connectDB } from './db.js'
import authRouter from './routes/auth.js'
import commentsRouter from './routes/comments.js'
import postsRouter from './routes/posts.js'
import voiceRouter from './routes/voice.js'

const app = express()
const server = http.createServer(app)
const io = new Server(server, { cors: { origin: '*' } })

const MAX_CHAT_HISTORY = 50
const chatHistory = new Map()

io.on('connection', (socket) => {
  socket.on('join_room', (postId) => {
    if (!postId) return
    socket.join(postId)
    socket.emit('chat_history', chatHistory.get(postId) ?? [])
  })

  socket.on('leave_room', (postId) => {
    if (!postId) return
    socket.leave(postId)
  })

  socket.on('chat_message', ({ postId, sender, text }) => {
    const cleanText = text?.trim()
    const cleanSender = sender?.trim()
    if (!postId || !cleanText || !cleanSender) return

    const message = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      sender: cleanSender,
      text: cleanText,
      createdAt: new Date().toISOString(),
    }

    const list = chatHistory.get(postId) ?? []
    list.push(message)
    if (list.length > MAX_CHAT_HISTORY) {
      list.splice(0, list.length - MAX_CHAT_HISTORY)
    }
    chatHistory.set(postId, list)

    io.to(postId).emit('chat_message', message)
  })
})

app.use(cors())
app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.use('/api/auth', authRouter)
app.use('/api/posts', postsRouter)
app.use('/api/posts', commentsRouter)
app.use('/api/posts', voiceRouter)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' })
})

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

connectDB()
  .then(() => {
    console.log('Connected to MongoDB')
    server.listen(4000, () => {
      console.log('Server listening on port 4000')
    })
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err)
    process.exit(1)
  })
