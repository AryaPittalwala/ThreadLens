import crypto from 'node:crypto'
import { Router } from 'express'
import User from '../models/User.js'

const router = Router()

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':')
  const derived = crypto.scryptSync(password, salt, 64)
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), derived)
}

router.post('/register', async (req, res) => {
  try {
    const username = req.body?.username?.trim()
    const password = req.body?.password
    if (!username || !password || password.length < 4) {
      return res
        .status(400)
        .json({ error: 'Username and password (min 4 chars) are required' })
    }

    const exists = await User.findOne({ username }).lean()
    if (exists) {
      return res.status(409).json({ error: 'Username already taken' })
    }

    await User.create({ username, passwordHash: hashPassword(password) })
    res.status(201).json({ username })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/login', async (req, res) => {
  try {
    const username = req.body?.username?.trim()
    const password = req.body?.password
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' })
    }

    const user = await User.findOne({ username }).lean()
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid username or password' })
    }

    res.json({ username: user.username })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
