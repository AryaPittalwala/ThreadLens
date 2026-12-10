import { Router } from 'express'
import { AccessToken } from 'livekit-server-sdk'
import mongoose from 'mongoose'
import Post from '../models/Post.js'

const router = Router()

router.post('/:id/voice-token', async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid post id' })
    }

    const post = await Post.findById(id).lean()
    if (!post) {
      return res.status(404).json({ error: 'Post not found' })
    }

    const identity = req.body?.identity?.trim()
    if (!identity) {
      return res.status(400).json({ error: 'identity is required' })
    }

    const url = process.env.LIVEKIT_URL
    const apiKey = process.env.LIVEKIT_API_KEY
    const apiSecret = process.env.LIVEKIT_API_SECRET
    if (!url || !apiKey || !apiSecret) {
      return res.status(503).json({
        error: 'LiveKit credentials are not configured in server/.env',
      })
    }

    const token = new AccessToken(apiKey, apiSecret, { identity })
    token.addGrant({
      roomJoin: true,
      room: id,
      canPublish: true,
      canSubscribe: true,
    })

    const jwt = await token.toJwt()
    res.json({ token: jwt, url })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
