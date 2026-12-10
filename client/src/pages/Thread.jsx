import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../api/client.js'
import CommentList from '../components/CommentList.jsx'

function Thread({ user }) {
  const { id } = useParams()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setLoading(true)
    api
      .getPost(id)
      .then((data) => {
        setPost(data.post)
        setComments(data.comments)
        setError('')
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  async function handleAddComment(e) {
    e.preventDefault()
    if (!body.trim()) return
    setSubmitting(true)
    try {
      const created = await api.createComment(id, {
        body: body.trim(),
        author: user,
      })
      setComments((prev) => [...prev, created])
      setBody('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <p className="muted">Loading thread...</p>
  if (error && !post) return <p className="error-text">{error}</p>
  if (!post) return <p className="muted">Thread not found.</p>

  return (
    <div className="stack">
      <Link to="/" className="back-link">
        &larr; Back to feed
      </Link>

      <article className="card">
        <h2>{post.title}</h2>
        <div className="meta-row muted">
          <span>by {post.author}</span>
          <span>{new Date(post.createdAt).toLocaleString()}</span>
        </div>
        <p className="post-body">{post.body}</p>
      </article>

      <form className="card form-stack" onSubmit={handleAddComment}>
        <h3>Add a Comment</h3>
        {error && <p className="error-text">{error}</p>}
        <textarea
          rows={3}
          placeholder="Write your comment..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
        />
        <div className="form-actions">
          <button type="submit" disabled={submitting}>
            {submitting ? 'Sending...' : 'Reply'}
          </button>
        </div>
      </form>

      <section className="stack">
        <h3>Comments ({comments.length})</h3>
        <CommentList comments={comments} />
      </section>
    </div>
  )
}

export default Thread
