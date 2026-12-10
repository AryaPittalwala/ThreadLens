import { Suspense, lazy, useState } from 'react'
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import Logo from './components/Logo.jsx'
import UserSelect, { AuthCard, getStoredUser } from './components/UserSelect.jsx'
import Feed from './pages/Feed.jsx'
import Landing from './pages/Landing.jsx'
import Thread from './pages/Thread.jsx'

const Confetti3D = lazy(() => import('./components/Confetti3D.jsx'))

function AppLayout() {
  const [user, setUser] = useState(getStoredUser)
  const { pathname } = useLocation()
  const isLanding = pathname === '/'

  return (
    <>
      {isLanding && (
        <Suspense fallback={null}>
          <Confetti3D />
        </Suspense>
      )}
      <div className={`app-shell ${isLanding ? 'landing-shell' : ''}`}>
        <header className={`topbar glass ${isLanding ? 'landing-topbar' : ''}`}>
          <div className="container topbar-inner">
            <Link to="/" className="brand">
              <Logo size={38} />
              <span>ThreadLens</span>
            </Link>
            {isLanding ? (
              <Link to="/feed" className="button button-primary">
                Browse threads
              </Link>
            ) : (
              <UserSelect user={user} onChange={setUser} />
            )}
          </div>
        </header>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route
            path="/feed"
            element={
              <main className="container page-content">
                {user ? <Feed user={user} /> : <AuthCard onAuth={setUser} />}
              </main>
            }
          />
          <Route
            path="/threads/:id"
            element={
              <main className="container page-content">
                {user ? <Thread user={user} /> : <AuthCard onAuth={setUser} />}
              </main>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}

export default App
