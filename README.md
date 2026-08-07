# ChatMate

An advanced agentic chatbot application with a React frontend and Python FastAPI backend.
Supports text chat, voice interaction, tool calling, MCP server integration, conversation memory, and streaming responses.

## Quick Start (Using Make)

The easiest way to run the project is using the provided `Makefile`.

1. Install dependencies for both backend and frontend:
   ```bash
   make setup
   ```
2. Set your environment variables in `backend/.env` (e.g., `OPENAI_API_KEY`). If no API key is provided, the backend will use mock responses.
3. Start both the backend and frontend simultaneously:
   ```bash
   make start
   ```

The backend will be available at `http://localhost:8000` and the frontend at `http://localhost:5173`.

## Manual Setup Instructions

### Backend

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv .venv
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy `.env.example` to `.env` and set your variables (e.g. `OPENAI_API_KEY`). If no API key is provided, the backend will use mock responses.
   ```bash
   cp .env.example .env
   ```
5. Run the server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend will be available at `http://localhost:8000`.

### Frontend

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` (optional, defaults are fine for local dev).
   ```bash
   cp .env.example .env
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`.
