import { useEffect, useState } from 'react'

function Feed() {
  const [status, setStatus] = useState('checking...')

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setStatus(data.status || 'error'))
      .catch(() => setStatus('unreachable'))
  }, [])

  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>ThreadLens</h1>
      <p>API status: {status}</p>
    </main>
  )
}

export default Feed
