async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data
}

export const api = {
  register: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getSubreddits: () => request('/api/posts/subreddits'),
  getPosts: (subreddit) =>
    request(
      subreddit && subreddit !== 'all'
        ? `/api/posts?subreddit=${encodeURIComponent(subreddit)}`
        : '/api/posts',
    ),
  createPost: (payload) =>
    request('/api/posts', { method: 'POST', body: JSON.stringify(payload) }),
  getPost: (id) => request(`/api/posts/${id}`),
  createComment: (postId, payload) =>
    request(`/api/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  verifyComment: (postId, payload) =>
    request(`/api/posts/${postId}/verify`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getVoiceToken: (postId, identity) =>
    request(`/api/posts/${postId}/voice-token`, {
      method: 'POST',
      body: JSON.stringify({ identity }),
    }),
}

export default api
