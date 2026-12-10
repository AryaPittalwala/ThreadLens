import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from './db.js'
import Comment from './models/Comment.js'
import Post from './models/Post.js'

const SEED_POSTS = [
  {
    subreddit: 'reactjs',
    title: 'Why does my React useEffect run twice in development?',
    body: 'I noticed API calls firing twice on mount even with an empty dependency array. Is my component broken?',
    author: 'Alice',
    comments: [
      {
        author: 'Bob',
        flair: 'Answer',
        body: 'React 18+ StrictMode intentionally mounts, unmounts, and remounts components in dev to surface missing cleanup functions. It only happens in development.',
      },
      {
        author: 'Charlie',
        flair: 'Joke',
        body: 'Your component just has trust issues and wants to double-check the server is still there.',
      },
      {
        author: 'Dana',
        flair: 'General',
        body: 'Adding an AbortController in the cleanup function keeps the network tab tidy.',
      },
    ],
  },
  {
    subreddit: 'webdev',
    title: 'Best way to center a div in 2026?',
    body: 'Still seeing 10 different CSS tricks online. What is the cleanest modern default?',
    author: 'Bob',
    comments: [
      {
        author: 'Dana',
        flair: 'Answer',
        body: 'Use display: grid; place-items: center; on the parent container. Two lines, works for any child size.',
      },
      {
        author: 'Charlie',
        flair: 'Satire',
        body: 'Obviously you wrap it in four nested tables and pray to the IE6 gods.',
      },
    ],
  },
  {
    subreddit: 'databases',
    title: 'MongoDB Atlas vs local mongod for hackathon demos?',
    body: 'Our team is presenting live tomorrow on hotel Wi-Fi. Should we stick to cloud or run locally?',
    author: 'Charlie',
    comments: [
      {
        author: 'Alice',
        flair: 'Answer',
        body: 'Run local mongod during the live demo so flaky Wi-Fi cannot stall your queries, and keep an Atlas URI in .env as backup.',
      },
      {
        author: 'Bob',
        flair: 'Joke',
        body: 'Store everything in a giant JSON file named database_FINAL_v2.json and call it edge-native.',
      },
      {
        author: 'Dana',
        flair: 'General',
        body: 'Pre-seeding 8-10 realistic items before going on stage saves so much time.',
      },
    ],
  },
  {
    subreddit: 'webdev',
    title: 'Should I put JWTs in localStorage or httpOnly cookies?',
    body: 'Building a small SaaS app and getting conflicting advice on where to store auth tokens.',
    author: 'Dana',
    comments: [
      {
        author: 'Alice',
        flair: 'Answer',
        body: 'Use httpOnly, Secure, SameSite=Lax cookies so XSS scripts cannot read the token.',
      },
      {
        author: 'Bob',
        flair: 'Satire',
        body: 'Put it in the URL query string so your users can easily share their sessions with friends.',
      },
    ],
  },
  {
    subreddit: 'reactjs',
    title: 'Vite proxy for WebSockets keeps dropping on reload',
    body: 'Socket.IO works on port 4000 directly, but fails when routed through Vite dev server.',
    author: 'Alice',
    comments: [
      {
        author: 'Dana',
        flair: 'Answer',
        body: 'In vite.config.js, add a /socket.io proxy entry with ws: true and target http://localhost:4000.',
      },
      {
        author: 'Charlie',
        flair: 'General',
        body: 'Also check that your client connects to window.location.origin rather than hardcoding a different port.',
      },
    ],
  },
  {
    subreddit: 'career',
    title: 'How do you politely tell a PM a 2-week feature takes 2 months?',
    body: 'Scope grew from a CSV export to a full real-time BI dashboard overnight.',
    author: 'Bob',
    comments: [
      {
        author: 'Charlie',
        flair: 'Joke',
        body: 'Say "We can ship it in 2 weeks if we redefine dashboard to mean a CSV file."',
      },
      {
        author: 'Alice',
        flair: 'Answer',
        body: 'Break the ask into milestones: ship the CSV in week 1, basic charts in week 3, and real-time streaming as phase 2.',
      },
    ],
  },
  {
    subreddit: 'databases',
    title: 'PostgreSQL vs MongoDB for a Reddit-style thread app?',
    body: 'Posts have nested or flat comments and occasional metadata updates. Which fits better?',
    author: 'Dana',
    comments: [
      {
        author: 'Bob',
        flair: 'General',
        body: 'Both handle flat comment lists easily; MongoDB lets you iterate schemas fast, while Postgres shines if you add complex joins later.',
      },
      {
        author: 'Charlie',
        flair: 'Satire',
        body: 'Use a blockchain so every upvote costs $4 in gas and takes 12 seconds.',
      },
    ],
  },
  {
    subreddit: 'career',
    title: 'Keyboard shortcut to close all tabs except the current one?',
    body: 'I have 94 StackOverflow tabs open and my laptop fan sounds like a jet engine.',
    author: 'Charlie',
    comments: [
      {
        author: 'Alice',
        flair: 'Answer',
        body: 'Right-click the active tab and hit "Close Other Tabs", or use Alt+W / Ctrl+Shift+W depending on your browser extension.',
      },
      {
        author: 'Bob',
        flair: 'Joke',
        body: 'Close the laptop lid and buy a new laptop. Those tabs belong to the void now.',
      },
    ],
  },
]

async function seed() {
  await connectDB()
  await Comment.deleteMany({})
  await Post.deleteMany({})

  const now = Date.now()
  for (let i = 0; i < SEED_POSTS.length; i++) {
    const item = SEED_POSTS[i]
    const postTime = new Date(now - (SEED_POSTS.length - i) * 3600_000)
    const post = await Post.create({
      subreddit: item.subreddit,
      title: item.title,
      body: item.body,
      author: item.author,
      createdAt: postTime,
    })

    for (let j = 0; j < item.comments.length; j++) {
      const c = item.comments[j]
      await Comment.create({
        postId: post._id,
        author: c.author,
        flair: c.flair,
        body: c.body,
        createdAt: new Date(postTime.getTime() + (j + 1) * 300_000),
      })
    }
  }

  console.log(`Seeded ${SEED_POSTS.length} posts with mixed-flair comments.`)
  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
