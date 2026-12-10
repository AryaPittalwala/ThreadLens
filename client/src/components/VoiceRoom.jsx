import '@livekit/components-styles'
import {
  LiveKitRoom,
  RoomAudioRenderer,
  StartAudio,
  useLocalParticipant,
  useParticipants,
} from '@livekit/components-react'
import { useEffect, useState } from 'react'
import api from '../api/client.js'

function VoiceControls({ onLeave }) {
  const { localParticipant, isMicrophoneEnabled } = useLocalParticipant()
  const participants = useParticipants()

  async function toggleMute() {
    if (!localParticipant) return
    await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)
  }

  return (
    <div className="voice-controls">
      <div className="voice-actions">
        <button type="button" onClick={toggleMute}>
          {isMicrophoneEnabled ? 'Mute' : 'Unmute'}
        </button>
        <button type="button" className="btn-leave" onClick={onLeave}>
          Leave Voice
        </button>
      </div>
      <div className="voice-participants">
        <span className="muted">
          Participants ({participants.length})
        </span>
        <ul>
          {participants.map((p) => (
            <li key={p.sid || p.identity}>
              <span>{p.identity}</span>
              <span className="muted">
                {p.isMicrophoneEnabled ? 'mic on' : 'muted'}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function VoiceRoom({ postId, user }) {
  const [token, setToken] = useState('')
  const [url, setUrl] = useState('')
  const [joined, setJoined] = useState(false)
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    return () => {
      setJoined(false)
      setToken('')
      setUrl('')
    }
  }, [postId])

  async function handleJoin() {
    setJoining(true)
    setError('')
    try {
      const data = await api.getVoiceToken(postId, user)
      setToken(data.token)
      setUrl(data.url)
      setJoined(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setJoining(false)
    }
  }

  function handleLeave() {
    setJoined(false)
    setToken('')
    setUrl('')
  }

  return (
    <section className="card glass voice-panel">
      <div className="chat-header">
        <h3>Audio Room</h3>
        <span className={`status-dot ${joined ? 'online' : ''}`}>
          {joined ? 'Connected' : 'Idle'}
        </span>
      </div>

      {error && <p className="error-text">{error}</p>}

      {!joined ? (
        <button type="button" onClick={handleJoin} disabled={joining}>
          {joining ? 'Joining...' : 'Join Voice'}
        </button>
      ) : (
        <LiveKitRoom
          token={token}
          serverUrl={url}
          connect={joined}
          audio={true}
          video={false}
          onDisconnected={handleLeave}
        >
          <RoomAudioRenderer />
          <StartAudio label="Enable Audio" />
          <VoiceControls onLeave={handleLeave} />
        </LiveKitRoom>
      )}
    </section>
  )
}

export default VoiceRoom
