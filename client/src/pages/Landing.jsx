import { Link } from 'react-router-dom'
import Logo from '../components/Logo.jsx'

function Landing() {
  return (
    <main className="landing-page">
      <section className="landing-hero">
        <div className="hero-copy">
          <Logo size={80} />
          <h1>ThreadLens</h1>
          <p className="hero-tagline">Find the answer, not just the replies.</p>
          <div className="hero-actions">
            <Link to="/feed" className="button button-primary">
              Browse threads
            </Link>
            <a href="#how-it-works" className="button button-secondary glass-lite">
              See how it works
            </a>
          </div>
        </div>

        <article
          className="thread-preview glass-lite"
          aria-label="Example thread with a verified solution"
        >
          <div className="preview-topline">
            <span>THREAD PREVIEW</span>
            <span className="preview-replies">3 replies</span>
          </div>
          <h2 className="preview-question">
            How do I make a lighter pizza crust?
          </h2>
          <div className="preview-comments">
            <article className="preview-comment glass-lite preview-comment--joke">
              <div className="preview-comment-meta">
                <strong>Mika</strong>
                <span className="flair-tag flair-joke">Joke</span>
              </div>
              <p>Try whispering “rise” to it. Dough loves encouragement.</p>
            </article>
            <article className="preview-comment glass-lite preview-comment--joke">
              <div className="preview-comment-meta">
                <strong>Sam</strong>
                <span className="flair-tag flair-joke">Joke</span>
              </div>
              <p>Add more yeast. And maybe a motivational playlist.</p>
            </article>
            <article className="preview-comment glass-lite preview-comment--answer">
              <div className="preview-comment-meta">
                <strong>Avery</strong>
                <span className="flair-tag flair-answer">Answer</span>
                <span className="verified-badge preview-verified">
                  Verified Solution ✓
                </span>
              </div>
              <p>
                Give it a slow, cool rise. More time develops flavor and a
                lighter crumb.
              </p>
            </article>
          </div>
        </article>
      </section>

      <section
        id="how-it-works"
        className="feature-grid"
        aria-label="How ThreadLens works"
      >
        <article className="feature-card feature-card-large glass-lite">
          <div className="feature-copy">
            <h2>Verified solutions</h2>
            <p>The clearest answer earns its place above the noise.</p>
          </div>
          <div className="solution-visual solution-visual-large" aria-hidden="true">
            <span className="solution-lines">
              <i />
              <i />
              <i />
            </span>
            <span className="verified-badge">Verified Solution ✓</span>
          </div>
        </article>

        <article className="feature-card feature-card-small glass-lite">
          <div className="feature-copy">
            <h2>Live chat</h2>
            <p>Talk through the details in real time.</p>
          </div>
          <div className="chat-visual" aria-hidden="true">
            <span className="chat-bubble chat-bubble-left">Good point!</span>
            <span className="chat-bubble chat-bubble-right">Let’s dig in</span>
          </div>
        </article>

        <article className="feature-card feature-card-small glass-lite">
          <div className="feature-copy">
            <h2>Audio rooms</h2>
            <p>Go deeper, voice to voice.</p>
          </div>
          <div className="audio-visual" aria-hidden="true">
            <span className="avatar avatar-one">A</span>
            <span className="avatar avatar-two">B</span>
            <span className="avatar avatar-three">C</span>
          </div>
        </article>
      </section>
    </main>
  )
}

export default Landing
