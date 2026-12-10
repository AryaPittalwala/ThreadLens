import mongoose from 'mongoose'

export const FLAIRS = [
  'Answer',
  'Joke',
  'Satire',
  'General',
  'Discussion',
  'Rant',
  'Advice',
  'Resource',
]

const commentSchema = new mongoose.Schema({
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
    index: true,
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null,
  },
  body: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  flair: { type: String, enum: FLAIRS, default: 'General' },
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.model('Comment', commentSchema)
