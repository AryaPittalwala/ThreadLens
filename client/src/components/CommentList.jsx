import { useState } from 'react'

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

function CommentNode({
  comment,
  childrenMap,
  verifiedCommentId,
  canVerify,
  onVerify,
  onReply,
  depth = 0,
}) {
  const [replying, setReplying] = useState(false)
  const [replyBody, setReplyBody] = useState('')
  const [replyFlair, setReplyFlair] = useState('General')
  const [sending, setSending] = useState(false)

  const isVerified = comment._id === verifiedCommentId
  const flairClass = `flair-tag flair-${comment.flair.toLowerCase()}`
  const replies = childrenMap.get(comment._id) || []

  async function submitReply(e) {
    e.preventDefault()
    if (!replyBody.trim() || !onReply) return
    setSending(true)
    try {
      await onReply(comment._id, replyBody.trim(), replyFlair)
      setReplyBody('')
      setReplying(false)
    } finally {
      setSending(false)
    }
  }

  return (
    <li
      className={`card comment-item ${isVerified ? 'comment-verified' : ''} ${
        depth > 0 ? 'comment-nested' : ''
      }`}
    >
      <div className="meta-row">
        <strong>{comment.author}</strong>
        <span className={flairClass}>{comment.flair}</span>
        {isVerified && (
          <span className="verified-badge">Verified Solution &#10003;</span>
        )}
        <span className="muted">
          {new Date(comment.createdAt).toLocaleString()}
        </span>
        {onReply && (
          <button
            type="button"
            className="filter-btn btn-sm"
            onClick={() => setReplying((r) => !r)}
          >
            {replying ? 'Cancel' : 'Reply'}
          </button>
        )}
        {canVerify && comment.flair === 'Answer' && !isVerified && (
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => onVerify(comment._id)}
          >
            Verify Answer
          </button>
        )}
      </div>
      <p className="comment-body">{comment.body}</p>

      {replying && (
        <form className="form-stack reply-form" onSubmit={submitReply}>
          <textarea
            rows={2}
            placeholder="Write a reply..."
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            required
          />
          <div className="form-actions form-actions-between">
            <select
              value={replyFlair}
              onChange={(e) => setReplyFlair(e.target.value)}
            >
              {FLAIRS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <button type="submit" disabled={sending}>
              {sending ? 'Sending...' : 'Post Reply'}
            </button>
          </div>
        </form>
      )}

      {replies.length > 0 && (
        <ul className="comment-list comment-children">
          {replies.map((child) => (
            <CommentNode
              key={child._id}
              comment={child}
              childrenMap={childrenMap}
              verifiedCommentId={verifiedCommentId}
              canVerify={canVerify}
              onVerify={onVerify}
              onReply={onReply}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

function CommentList({
  comments,
  verifiedCommentId,
  canVerify,
  onVerify,
  onReply,
}) {
  if (!comments.length) {
    return <p className="muted">No comments match this filter.</p>
  }

  const visibleIds = new Set(comments.map((c) => c._id))
  const childrenMap = new Map()
  const roots = []

  for (const c of comments) {
    if (c.parentId && visibleIds.has(c.parentId)) {
      const list = childrenMap.get(c.parentId) || []
      list.push(c)
      childrenMap.set(c.parentId, list)
    } else {
      roots.push(c)
    }
  }

  return (
    <ul className="comment-list">
      {roots.map((c) => (
        <CommentNode
          key={c._id}
          comment={c}
          childrenMap={childrenMap}
          verifiedCommentId={verifiedCommentId}
          canVerify={canVerify}
          onVerify={onVerify}
          onReply={onReply}
        />
      ))}
    </ul>
  )
}

export default CommentList
