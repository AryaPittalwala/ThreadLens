import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client.js'
import NewPostForm from '../components/NewPostForm.jsx'

function Feed({ user }) {
  const [posts, setPosts] = useState([])
  const [subreddits, setSubreddits] = useState([])
  const [activeSub, setActiveSub] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getSubreddits().then(setSubreddits).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    api
      .getPosts(activeSub)
      .then((data) => {
        setPosts(data)
        setError('')
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [activeSub])

  async function handleCreatePost(payload) {
    const created = await api.createPost(payload)
    api.getSubreddits().then(setSubreddits).catch(() => {})
    if (activeSub === 'all' || activeSub === created.subreddit) {
      setPosts((prev) => [{ ...created, commentCount: 0 }, ...prev])
    } else {
      setActiveSub(created.subreddit)
    }
  }

  return (
    <div className="stack">
      <div className="filter-bar">
        <button
          type="button"
          className={`filter-btn ${activeSub === 'all' ? 'active' : ''}`}
          onClick={() => setActiveSub('all')}
        >
          All
        </button>
        {subreddits.map((s) => (
          <button
            key={s.name}
            type="button"
            className={`filter-btn ${activeSub === s.name ? 'active' : ''}`}
            onClick={() => setActiveSub(s.name)}
          >
            r/{s.name} ({s.count})
          </button>
        ))}
      </div>

      <NewPostForm
        author={user}
        activeSubreddit={activeSub}
        subreddits={subreddits}
        onSubmit={handleCreatePost}
      />

      {loading && <p className="muted">Loading threads...</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && !posts.length && (
        <p className="muted">No threads in r/{activeSub} yet. Start one above.</p>
      )}

      <ul className="post-list">
        {posts.map((post) => (
          <li key={post._id} className="card post-card">
            <div className="meta-row">
              <span className="flair-tag">r/{post.subreddit || 'general'}</span>
              <Link to={`/threads/${post._id}`} className="post-title">
                {post.title}
              </Link>
            </div>
            <p className="post-excerpt">{post.body}</p>
            <div className="meta-row muted">
              <span>by {post.author}</span>
              <span>{post.commentCount ?? 0} comments</span>
              <span>{new Date(post.createdAt).toLocaleString()}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Feed
