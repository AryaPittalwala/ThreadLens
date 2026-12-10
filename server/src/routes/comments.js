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

    const { body, author, flair, parentId } = req.body
    if (!body?.trim() || !author?.trim()) {
      return res.status(400).json({ error: 'body and author are required' })
    }
    if (parentId && !mongoose.isValidObjectId(parentId)) {
      return res.status(400).json({ error: 'Invalid parentId' })
    }
    const safeFlair = FLAIRS.includes(flair) ? flair : 'General'

    const comment = await Comment.create({
      postId: id,
      parentId: parentId || null,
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
