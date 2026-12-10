function CommentList({ comments }) {
  if (!comments.length) {
    return <p className="muted">No comments yet. Be the first to reply.</p>
  }

  return (
    <ul className="comment-list">
      {comments.map((c) => (
        <li key={c._id} className="card comment-item">
          <div className="meta-row">
            <strong>{c.author}</strong>
            <span className="flair-tag">{c.flair}</span>
            <span className="muted">
              {new Date(c.createdAt).toLocaleString()}
            </span>
          </div>
          <p>{c.body}</p>
        </li>
      ))}
    </ul>
  )
}

export default CommentList
