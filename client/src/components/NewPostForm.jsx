import { useEffect, useState } from 'react'

const CUSTOM_OPTION = '__custom__'

function NewPostForm({ author, activeSubreddit, subreddits, onSubmit, onCancel }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [selected, setSelected] = useState(
    activeSubreddit && activeSubreddit !== 'all' ? activeSubreddit : 'general',
  )
  const [customSub, setCustomSub] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (activeSubreddit && activeSubreddit !== 'all') {
      setSelected(activeSubreddit)
    } else if (subreddits.length && selected === 'general') {
      setSelected(subreddits[0].name)
    }
  }, [activeSubreddit, subreddits])

  async function handleSubmit(e) {
    e.preventDefault()
    const sub = (selected === CUSTOM_OPTION ? customSub : selected).trim()
    if (!title.trim() || !body.trim() || !sub) return
    setSubmitting(true)
    setError('')
    try {
      await onSubmit({
        title: title.trim(),
        body: body.trim(),
        author,
        subreddit: sub,
        imageUrl: imageUrl.trim(),
      })
      setTitle('')
      setBody('')
      setImageUrl('')
      setCustomSub('')
      onCancel()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      className="card glass form-stack create-post-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-post-heading"
      onSubmit={handleSubmit}
    >
      <div className="create-post-header">
        <h3 id="create-post-heading">Create post</h3>
        <button
          type="button"
          className="create-post-close"
          aria-label="Close create post dialog"
          onClick={onCancel}
        >
          &times;
        </button>
      </div>
      {error && <p className="error-text">{error}</p>}
      <div className="meta-row">
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          aria-label="Subreddit"
          autoFocus
        >
          {subreddits.map((s) => (
            <option key={s.name} value={s.name}>
              r/{s.name}
            </option>
          ))}
          {!subreddits.some((s) => s.name === 'general') && (
            <option value="general">r/general</option>
          )}
          <option value={CUSTOM_OPTION}>+ Create new subreddit...</option>
        </select>
        {selected === CUSTOM_OPTION && (
          <input
            type="text"
            placeholder="New subreddit name (e.g. typescript)"
            value={customSub}
            onChange={(e) => setCustomSub(e.target.value)}
            required
          />
        )}
      </div>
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
      <input
        type="url"
        placeholder="Image URL (optional)"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
      />
      <div className="form-actions create-post-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Posting...' : 'Post Thread'}
        </button>
      </div>
    </form>
  )
}

export default NewPostForm
