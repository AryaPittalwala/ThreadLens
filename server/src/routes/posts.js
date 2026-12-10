import { Router } from 'express'
import mongoose from 'mongoose'
import Comment from '../models/Comment.js'
import Post from '../models/Post.js'

const router = Router()

function normalizeSubreddit(raw) {
  const cleaned = (raw || 'general').trim().replace(/^r\//i, '').toLowerCase()
  return cleaned || 'general'
}

router.get('/subreddits', async (_req, res) => {
  try {
    const rows = await Post.aggregate([
      { $group: { _id: '$subreddit', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ])
    res.json(rows.map((r) => ({ name: r._id || 'general', count: r.count })))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/', async (req, res) => {
  try {
    const sub = req.query.subreddit?.trim().replace(/^r\//i, '').toLowerCase()
    const filter = sub && sub !== 'all' ? { subreddit: sub } : {}
    const [posts, counts] = await Promise.all([
      Post.find(filter).sort({ createdAt: -1 }).lean(),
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
    const { title, body, author, subreddit, imageUrl } = req.body
    if (!title?.trim() || !body?.trim() || !author?.trim()) {
      return res.status(400).json({ error: 'title, body, and author are required' })
    }
    const post = await Post.create({
      title,
      body,
      author,
      subreddit: normalizeSubreddit(subreddit),
      imageUrl: imageUrl?.trim() || '',
    })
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

router.patch('/:id/verify', async (req, res) => {
  try {
    const { id } = req.params
    const { commentId, author } = req.body
    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(commentId)) {
      return res.status(400).json({ error: 'Invalid post or comment id' })
    }

    const post = await Post.findById(id)
    if (!post) {
      return res.status(404).json({ error: 'Post not found' })
    }
    if (post.author !== author) {
      return res.status(403).json({ error: 'Only the post author can verify an answer' })
    }

    const comment = await Comment.findOne({ _id: commentId, postId: id })
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found on this post' })
    }
    if (comment.flair !== 'Answer') {
      return res.status(400).json({ error: 'Only Answer comments can be verified' })
    }

    post.verifiedCommentId = comment._id
    await post.save()
    res.json(post)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
