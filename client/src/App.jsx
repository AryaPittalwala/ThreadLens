import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Feed from './pages/Feed.jsx'
import Thread from './pages/Thread.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Feed />} />
        <Route path="/threads/:id" element={<Thread />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
