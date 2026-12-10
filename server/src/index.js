import 'dotenv/config'
import http from 'node:http'
import cors from 'cors'
import express from 'express'
import { Server } from 'socket.io'
import { connectDB } from './db.js'
import ChatMessage from './models/ChatMessage.js'
import authRouter from './routes/auth.js'
import commentsRouter from './routes/comments.js'
import postsRouter from './routes/posts.js'
import voiceRouter from './routes/voice.js'

const app = express()
const server = http.createServer(app)
const io = new Server(server, { cors: { origin: '*' } })

const MAX_CHAT_HISTORY = 50

function formatChatMsg(m) {
  return {
    id: String(m._id),
    sender: m.sender,
    text: m.text,
    createdAt: m.createdAt instanceof Date ? m.createdAt.toISOString() : m.createdAt,
  }
}

io.on('connection', (socket) => {
  socket.on('join_room', async (postId) => {
    if (!postId) return
    socket.join(postId)
    try {
      const recent = await ChatMessage.find({ postId })
        .sort({ createdAt: -1 })
        .limit(MAX_CHAT_HISTORY)
        .lean()
      socket.emit('chat_history', recent.reverse().map(formatChatMsg))
    } catch (err) {
      console.error('Failed to load chat history:', err)
      socket.emit('chat_history', [])
    }
  })

  socket.on('leave_room', (postId) => {
    if (!postId) return
    socket.leave(postId)
  })

  socket.on('chat_message', async ({ postId, sender, text }) => {
    const cleanText = text?.trim()
    const cleanSender = sender?.trim()
    if (!postId || !cleanText || !cleanSender) return

    try {
      const saved = await ChatMessage.create({
        postId,
        sender: cleanSender,
        text: cleanText,
      })
      io.to(postId).emit('chat_message', formatChatMsg(saved))
    } catch (err) {
      console.error('Failed to save chat message:', err)
    }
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
