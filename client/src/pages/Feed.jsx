import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client.js'
import NewPostForm from '../components/NewPostForm.jsx'

function Feed({ user }) {
  const [posts, setPosts] = useState([])
  const [subreddits, setSubreddits] = useState([])
  const [activeSub, setActiveSub] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false)
  const createPostButtonRef = useRef(null)
  const wasCreatePostOpen = useRef(false)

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

  useEffect(() => {
    if (!isCreatePostOpen) {
      if (wasCreatePostOpen.current) createPostButtonRef.current?.focus()
      wasCreatePostOpen.current = false
      return
    }

    wasCreatePostOpen.current = true
    function handleKeyDown(event) {
      if (event.key === 'Escape') setIsCreatePostOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isCreatePostOpen])

  async function handleCreatePost(payload) {
    const created = await api.createPost(payload)
    api.getSubreddits().then(setSubreddits).catch(() => {})
    if (activeSub === 'all' || activeSub === created.subreddit) {
      setPosts((prev) => [{ ...created, commentCount: 0 }, ...prev])
    } else {
      setActiveSub(created.subreddit)
    }
  }

  const totalPostCount = subreddits.reduce(
    (total, subreddit) => total + (Number(subreddit.count) || 0),
    0,
  )

  return (
    <div className="feed-layout">
      <aside className="feed-sidebar glass-lite" aria-label="Feed filters">
        <button
          ref={createPostButtonRef}
          type="button"
          className="button button-primary feed-create-button"
          onClick={() => setIsCreatePostOpen(true)}
        >
          + Create post
        </button>
        <nav className="feed-subnav" aria-label="Filter by subreddit">
          <button
            type="button"
            className={`filter-btn feed-sub-filter ${activeSub === 'all' ? 'active' : ''}`}
            aria-pressed={activeSub === 'all'}
            onClick={() => setActiveSub('all')}
          >
            <span>All</span>
            <span className="feed-sub-count">{totalPostCount}</span>
          </button>
          {subreddits.map((subreddit) => (
            <button
              key={subreddit.name}
              type="button"
              className={`filter-btn feed-sub-filter ${activeSub === subreddit.name ? 'active' : ''}`}
              aria-pressed={activeSub === subreddit.name}
              onClick={() => setActiveSub(subreddit.name)}
            >
              <span>r/{subreddit.name}</span>
              <span className="feed-sub-count">{subreddit.count}</span>
            </button>
          ))}
        </nav>
      </aside>

      <section className="feed-main" aria-label="Posts">
        {loading && (
          <div className="loading-skeleton glass-lite" role="status" aria-label="Loading threads">
            <span className="skeleton-line skeleton-line-title" />
            <span className="skeleton-line" />
            <span className="skeleton-line skeleton-line-short" />
          </div>
        )}
        {error && <p className="error-text error-state glass-lite">{error}</p>}
        {!loading && !error && !posts.length && (
          <p className="muted empty-state glass-lite">
            {activeSub === 'all'
              ? 'No threads yet. Create a post to start the conversation.'
              : `No threads in r/${activeSub} yet. Create a post to start the conversation.`}
          </p>
        )}

        <ul className="post-list">
          {posts.map((post) => (
            <li key={post._id} className="card post-card glass-lite">
              <div className="meta-row">
                <span className="flair-tag">r/{post.subreddit || 'general'}</span>
                <Link to={`/threads/${post._id}`} className="post-title">
                  {post.title}
                </Link>
              </div>
              <p className="post-excerpt">{post.body}</p>
              {post.imageUrl && (
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  className="post-image"
                  loading="lazy"
                />
              )}
              <div className="meta-row muted">
                <span>by {post.author}</span>
                <span>{post.commentCount ?? 0} comments</span>
                <span>{new Date(post.createdAt).toLocaleString()}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {isCreatePostOpen && (
        <div
          className="create-post-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsCreatePostOpen(false)
          }}
        >
          <NewPostForm
            author={user}
            activeSubreddit={activeSub}
            subreddits={subreddits}
            onSubmit={handleCreatePost}
            onCancel={() => setIsCreatePostOpen(false)}
          />
        </div>
      )}
    </div>
  )
}

export default Feed
