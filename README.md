# StealthACK - Covert Self-Destruct Confirmations in Secure Messaging

StealthACK is a secure messaging application architecture featuring End-to-End Encryption (E2EE), real-time Socket.IO chat rooms, and a customizable self-destruct message logic. 

In future phases, StealthACK will implement advanced steganography (LSB in images, spread spectrum, TCP timestamps) to hide "message destroyed" acknowledgments (ACKs) inside innocent network traffic, preventing adversaries from detecting when a self-destruct message was read.

## Tech Stack
- **Backend**: FastAPI, Uvicorn, Python 3.12, Socket.IO, SQLAlchemy 2.0 (async), SQLite (Aiosqlite), PyJWT, passlib, Cryptography
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Zustand, Socket.io-client, native Web Crypto API (ECDH & AES-GCM)

## Project Structure
- `backend/`: FastAPI application, Alembic database migrations, and Socket.IO connection managers.
- `frontend/`: React SPA with E2EE cryptographic wrappers handling public/private ECDH keys in the browser memory.

## Setup Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create and activate a Virtual Environment:
   ```bash
   python -m venv venv
   # On Windows
   .\venv\Scripts\activate
   # On Mac/Linux
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run Alembic migrations to setup the local SQLite database:
   ```bash
   alembic upgrade head
   ```
5. Start the backend server:
   ```bash
   uvicorn src.main:app --reload --port 8000
   ```

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install node modules (requires NPM and Node.js):
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

## Key Features (Phase 1)
- **E2EE**: ECDH (Curve P-256) key-pairs generated locally inside the browser. Symmetric AES-GCM handles message body payloads. 
- **Self-Destruct Timers**: Time-To-Live countdowns process exclusively local to the client UI.
- **Async DB & Socket**: High-throughput asyncio architecture.
