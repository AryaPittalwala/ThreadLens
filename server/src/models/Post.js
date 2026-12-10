import mongoose from 'mongoose'

const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  body: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  subreddit: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    default: 'general',
    index: true,
  },
  imageUrl: { type: String, trim: true, default: '' },
  verifiedCommentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null,
  },
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.model('Post', postSchema)
