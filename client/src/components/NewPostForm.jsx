import { useEffect, useState } from 'react'

function NewPostForm({ author, activeSubreddit, subreddits, onSubmit }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [subreddit, setSubreddit] = useState(
    activeSubreddit && activeSubreddit !== 'all' ? activeSubreddit : 'general',
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (activeSubreddit && activeSubreddit !== 'all') {
      setSubreddit(activeSubreddit)
    }
  }, [activeSubreddit])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || !body.trim()) return
    setSubmitting(true)
    setError('')
    try {
      await onSubmit({
        title: title.trim(),
        body: body.trim(),
        author,
        subreddit: subreddit.trim() || 'general',
      })
      setTitle('')
      setBody('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="card form-stack" onSubmit={handleSubmit}>
      <h3>Start a Thread</h3>
      {error && <p className="error-text">{error}</p>}
      <input
        type="text"
        placeholder="Subreddit (e.g. reactjs, webdev, databases)"
        list="subreddit-suggestions"
        value={subreddit}
        onChange={(e) => setSubreddit(e.target.value)}
        required
      />
      <datalist id="subreddit-suggestions">
        {subreddits.map((s) => (
          <option key={s.name} value={s.name} />
        ))}
      </datalist>
      <input
        type="text"
        placeholder="Post title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <textarea
        rows={3}
        placeholder="What's on your mind?"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        required
      />
      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Posting...' : 'Post Thread'}
        </button>
      </div>
    </form>
  )
}

export default NewPostForm
