import mongoose from 'mongoose'

const chatMessageSchema = new mongoose.Schema({
  postId: { type: String, required: true, index: true },
  sender: { type: String, required: true, trim: true },
  text: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.model('ChatMessage', chatMessageSchema)
