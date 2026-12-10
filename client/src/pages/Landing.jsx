import { Link } from 'react-router-dom'
import Logo from '../components/Logo.jsx'

function Landing() {
  return (
    <main className="landing-page">
      <section className="landing-hero glass">
        <Logo size={128} />
        <h1>ThreadLens</h1>
        <p className="hero-tagline">Find the answer, not just the replies.</p>
        <p className="hero-description">
          Flairs set real answers apart from jokes. Talk it out in live chat or
          an audio room.
        </p>
        <div className="hero-actions">
          <Link to="/feed" className="button button-primary">
            Browse threads
          </Link>
          <a href="#how-it-works" className="button button-secondary">
            See how it works
          </a>
        </div>
      </section>

      <section
        id="how-it-works"
        className="feature-grid"
        aria-label="How ThreadLens works"
      >
        <article className="feature-card glass">
          <div className="solution-visual" aria-hidden="true">
            <span className="solution-lines">
              <i />
              <i />
            </span>
            <span className="verified-badge">Verified Solution ✓</span>
          </div>
          <h2>Verified solutions</h2>
        </article>

        <article className="feature-card glass">
          <div className="chat-visual" aria-hidden="true">
            <span className="chat-bubble chat-bubble-left">Good point!</span>
            <span className="chat-bubble chat-bubble-right">Let’s dig in</span>
          </div>
          <h2>Live chat</h2>
        </article>

        <article className="feature-card glass">
          <div className="audio-visual" aria-hidden="true">
            <span className="avatar avatar-one">A</span>
            <span className="avatar avatar-two">B</span>
            <span className="avatar avatar-three">C</span>
          </div>
          <h2>Audio rooms</h2>
        </article>
      </section>
    </main>
  )
}

export default Landing
