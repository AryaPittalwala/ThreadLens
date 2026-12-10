import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../api/client.js'
import CommentList from '../components/CommentList.jsx'
import LiveChat from '../components/LiveChat.jsx'
import VoiceRoom from '../components/VoiceRoom.jsx'

const FLAIRS = [
  'General',
  'Answer',
  'Discussion',
  'Advice',
  'Resource',
  'Rant',
  'Joke',
  'Satire',
]
const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'answers', label: 'Answers only' },
  { id: 'no-jokes', label: 'Hide jokes & satire' },
]

function Thread({ user }) {
  const { id } = useParams()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [body, setBody] = useState('')
  const [flair, setFlair] = useState('General')
  const [filter, setFilter] = useState('all')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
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
    setError('')
    try {
      const created = await api.createComment(id, {
        body: body.trim(),
        author: user,
        flair,
      })
      setComments((prev) => [...prev, created])
      setBody('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleReply(parentId, replyBody, replyFlair) {
    setError('')
    const created = await api.createComment(id, {
      parentId,
      body: replyBody,
      author: user,
      flair: replyFlair,
    })
    setComments((prev) => [...prev, created])
  }

  async function handleVerify(commentId) {
    setError('')
    try {
      const updated = await api.verifyComment(id, { commentId, author: user })
      setPost(updated)
    } catch (err) {
      setError(err.message)
    }
  }

  const visibleComments = useMemo(() => {
    const filtered = comments.filter((c) => {
      if (filter === 'answers') return c.flair === 'Answer'
      if (filter === 'no-jokes') {
        return c.flair !== 'Joke' && c.flair !== 'Satire'
      }
      return true
    })

    const verifiedId = post?.verifiedCommentId
    if (!verifiedId) return filtered
    return [...filtered].sort((a, b) => {
      if (a._id === verifiedId) return -1
      if (b._id === verifiedId) return 1
      return 0
    })
  }, [comments, filter, post?.verifiedCommentId])

  if (loading) {
    return (
      <div className="loading-skeleton glass-lite" role="status" aria-label="Loading thread">
        <span className="skeleton-line skeleton-line-title" />
        <span className="skeleton-line" />
        <span className="skeleton-line skeleton-line-short" />
      </div>
    )
  }
  if (error && !post) {
    return (
      <div className="stack">
        <Link to="/feed" className="back-link">
          &larr; Back to feed
        </Link>
        <p className="error-text error-state glass-lite">{error}</p>
      </div>
    )
  }
  if (!post) return <p className="muted empty-state glass-lite">Thread not found.</p>

  return (
    <div className="stack">
      <Link to="/feed" className="back-link">
        &larr; Back to feed
      </Link>

      <div className="thread-layout">
        <div className="stack">
          <article className="card question-card glass-lite">
            <div className="meta-row">
              <span className="flair-tag">r/{post.subreddit || 'general'}</span>
              <span className="muted">by {post.author}</span>
              <span className="muted">{new Date(post.createdAt).toLocaleString()}</span>
            </div>
            <h2>{post.title}</h2>
            <p className="post-body">{post.body}</p>
            {post.imageUrl && (
              <img
                src={post.imageUrl}
                alt={post.title}
                className="post-image"
              />
            )}
          </article>

          <form className="card glass form-stack" onSubmit={handleAddComment}>
            <h3>Add a Comment</h3>
            {error && <p className="error-text">{error}</p>}
            <textarea
              rows={3}
              placeholder="Write your comment..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
            <div className="form-actions form-actions-between">
              <label className="flair-picker">
                <span>Flair:</span>
                <select value={flair} onChange={(e) => setFlair(e.target.value)}>
                  {FLAIRS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" disabled={submitting}>
                {submitting ? 'Sending...' : 'Reply'}
              </button>
            </div>
          </form>

          <section className="stack">
            <div className="section-header">
              <h3>Comments ({visibleComments.length})</h3>
              <div className="filter-bar filter-segmented glass" data-active={filter}>
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`filter-btn ${filter === f.id ? 'active' : ''}`}
                    onClick={() => setFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <CommentList
              comments={visibleComments}
              verifiedCommentId={post.verifiedCommentId}
              canVerify={post.author === user}
              onVerify={handleVerify}
              onReply={handleReply}
            />
          </section>
        </div>

        <div className="stack">
          <VoiceRoom postId={id} user={user} />
          <LiveChat postId={id} user={user} />
        </div>
      </div>
    </div>
  )
}

export default Thread
