import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client.js'
import NewPostForm from '../components/NewPostForm.jsx'

function Feed({ user }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getPosts()
      .then(setPosts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleCreatePost(payload) {
    const created = await api.createPost(payload)
    setPosts((prev) => [{ ...created, commentCount: 0 }, ...prev])
  }

  return (
    <div className="stack">
      <NewPostForm author={user} onSubmit={handleCreatePost} />

      {loading && <p className="muted">Loading threads...</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && !posts.length && (
        <p className="muted">No threads yet. Start the first one above.</p>
      )}

      <ul className="post-list">
        {posts.map((post) => (
          <li key={post._id} className="card post-card">
            <Link to={`/threads/${post._id}`} className="post-title">
              {post.title}
            </Link>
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
