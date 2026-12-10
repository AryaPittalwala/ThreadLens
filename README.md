# ThreadLens

Reddit-style threads with comment flairs (`Answer`, `Joke`, `Satire`, `General`), verified answers, live Socket.IO chat, and LiveKit audio rooms.

## Setup & Run

1. **Configure environment (`server/.env`):**
   Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET`.

2. **Install dependencies:**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

3. **Seed sample threads (optional):**
   ```bash
   cd server && npm run seed
   ```

4. **Start backend and frontend (two terminals):**
   ```bash
   cd server && npm run dev
   ```
   ```bash
   cd client && npm run dev
   ```

Open `http://localhost:5173`.
