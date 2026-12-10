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
        <button
          type="button"
          className="icon-button"
          aria-label={isMicrophoneEnabled ? 'Mute microphone' : 'Unmute microphone'}
          title={isMicrophoneEnabled ? 'Mute microphone' : 'Unmute microphone'}
          onClick={toggleMute}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" />
            <path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v3m-4 0h8" />
            {!isMicrophoneEnabled && <path d="m4 4 16 16" />}
          </svg>
        </button>
        <button
          type="button"
          className="icon-button btn-leave"
          aria-label="Leave audio room"
          title="Leave audio room"
          onClick={onLeave}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 17l5-5-5-5m5 5H3m18 7V5a2 2 0 0 0-2-2h-6" />
          </svg>
        </button>
      </div>
      <div className="voice-participants">
        <span className="muted">
          Participants ({participants.length})
        </span>
        <ul>
          {participants.map((p) => (
            <li key={p.sid || p.identity}>
              <span className="voice-participant-identity">
                <span
                  className={`voice-avatar ${p.isSpeaking ? 'is-speaking' : ''}`}
                  aria-hidden="true"
                >
                  {p.identity.charAt(0).toUpperCase()}
                </span>
                {p.identity}
              </span>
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
