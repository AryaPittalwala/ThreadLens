import { Router } from 'express'
import mongoose from 'mongoose'
import Comment, { FLAIRS } from '../models/Comment.js'
import Post from '../models/Post.js'

const router = Router()

router.post('/:id/comments', async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid post id' })
    }
    const post = await Post.findById(id)
    if (!post) {
      return res.status(404).json({ error: 'Post not found' })
    }

    const { body, author, flair } = req.body
    if (!body?.trim() || !author?.trim()) {
      return res.status(400).json({ error: 'body and author are required' })
    }
    const safeFlair = FLAIRS.includes(flair) ? flair : 'General'

    const comment = await Comment.create({
      postId: id,
      body,
      author,
      flair: safeFlair,
    })
    res.status(201).json(comment)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
