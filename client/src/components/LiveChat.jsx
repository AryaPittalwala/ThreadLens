import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'

function LiveChat({ postId, user }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [connected, setConnected] = useState(false)
  const socketRef = useRef(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    const socket = io()
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('join_room', postId)
    })

    socket.on('disconnect', () => {
      setConnected(false)
    })

    socket.on('chat_history', (history) => {
      setMessages(history)
    })

    socket.on('chat_message', (msg) => {
      setMessages((prev) => [...prev, msg])
    })

    return () => {
      socket.emit('leave_room', postId)
      socket.disconnect()
    }
  }, [postId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function handleSend(e) {
    e.preventDefault()
    if (!text.trim() || !socketRef.current) return
    socketRef.current.emit('chat_message', {
      postId,
      sender: user,
      text: text.trim(),
    })
    setText('')
  }

  return (
    <aside className="card glass chat-panel">
      <div className="chat-header">
        <h3>Live Chat</h3>
        <span className={`status-dot ${connected ? 'online' : ''}`}>
          {connected ? 'Live' : 'Connecting...'}
        </span>
      </div>

      <div className="chat-messages">
        {!messages.length && (
          <p className="muted chat-empty empty-state glass-lite">
            No messages yet. Say hi!
          </p>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`chat-msg glass-lite ${m.sender === user ? 'chat-msg-own' : ''}`}
          >
            <div className="meta-row">
              <strong>{m.sender}</strong>
              <span className="muted">
                {new Date(m.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <p className="chat-text">{m.text}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form className="chat-form" onSubmit={handleSend}>
        <input
          type="text"
          placeholder={`Message as ${user}...`}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" disabled={!connected || !text.trim()}>
          Send
        </button>
      </form>
    </aside>
  )
}

export default LiveChat
