import { useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import UserSelect, { AuthCard, getStoredUser } from './components/UserSelect.jsx'
import Feed from './pages/Feed.jsx'
import Thread from './pages/Thread.jsx'

function App() {
  const [user, setUser] = useState(getStoredUser)

  return (
    <BrowserRouter>
      <header className="topbar">
        <div className="container topbar-inner">
          <Link to="/" className="brand">
            ThreadLens
          </Link>
          <UserSelect user={user} onChange={setUser} />
        </div>
      </header>
      <main className="container page-content">
        {!user ? (
          <AuthCard onAuth={setUser} />
        ) : (
          <Routes>
            <Route path="/" element={<Feed user={user} />} />
            <Route path="/threads/:id" element={<Thread user={user} />} />
          </Routes>
        )}
      </main>
    </BrowserRouter>
  )
}

export default App
