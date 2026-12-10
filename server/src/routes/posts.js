import { Router } from 'express'
import mongoose from 'mongoose'
import Comment from '../models/Comment.js'
import Post from '../models/Post.js'

const router = Router()

router.get('/', async (_req, res) => {
  try {
    const [posts, counts] = await Promise.all([
      Post.find().sort({ createdAt: -1 }).lean(),
      Comment.aggregate([{ $group: { _id: '$postId', count: { $sum: 1 } } }]),
    ])
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]))
    const result = posts.map((p) => ({
      ...p,
      commentCount: countMap.get(String(p._id)) ?? 0,
    }))
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', async (req, res) => {
  try {
    const { title, body, author } = req.body
    if (!title?.trim() || !body?.trim() || !author?.trim()) {
      return res.status(400).json({ error: 'title, body, and author are required' })
    }
    const post = await Post.create({ title, body, author })
    res.status(201).json(post)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid post id' })
    }
    const post = await Post.findById(id).lean()
    if (!post) {
      return res.status(404).json({ error: 'Post not found' })
    }
    const comments = await Comment.find({ postId: id }).sort({ createdAt: 1 }).lean()
    res.json({ post, comments })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
