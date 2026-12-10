function CommentList({ comments, verifiedCommentId, canVerify, onVerify }) {
  if (!comments.length) {
    return <p className="muted">No comments match this filter.</p>
  }

  return (
    <ul className="comment-list">
      {comments.map((c) => {
        const isVerified = c._id === verifiedCommentId
        const flairClass = `flair-tag flair-${c.flair.toLowerCase()}`
        return (
          <li
            key={c._id}
            className={`card comment-item ${isVerified ? 'comment-verified' : ''}`}
          >
            <div className="meta-row">
              <strong>{c.author}</strong>
              <span className={flairClass}>{c.flair}</span>
              {isVerified && (
                <span className="verified-badge">Verified Solution &#10003;</span>
              )}
              <span className="muted">
                {new Date(c.createdAt).toLocaleString()}
              </span>
              {canVerify && c.flair === 'Answer' && !isVerified && (
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => onVerify(c._id)}
                >
                  Verify Answer
                </button>
              )}
            </div>
            <p className="comment-body">{c.body}</p>
          </li>
        )
      })}
    </ul>
  )
}

export default CommentList
