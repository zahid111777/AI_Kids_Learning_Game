# AI Kids Learning Game Generator

An AI-powered educational game platform that generates custom learning games for children using multiple LLM providers.

## Tech Stack

- **Backend**: FastAPI, SQLAlchemy, SQLite, JWT Auth, Fernet Encryption
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Framer Motion, Zustand
- **LLM Providers**: Groq, OpenRouter, OpenAI, Gemini (with fallback chain)

## Quick Start

### Backend

```bash
cd ai-learning-game-generator/backend
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
# Create .env with API keys (see .env.example)
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd ai-learning-game-generator/frontend
npm install
# Create .env.local with NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Open http://localhost:3000

## Features

- AI-generated questions (multiple choice, true/false, fill-in-the-blank)
- Adaptive difficulty (adjusts in real-time)
- Multiple child profiles per parent account
- Progress tracking with charts and weak topic analysis
- PDF worksheet export
- Stars, badges, and streak rewards
- Admin dashboard for user management
- 4 LLM provider fallback chain
