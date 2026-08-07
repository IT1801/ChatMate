SHELL := /bin/bash

.PHONY: setup start-backend start-frontend start

setup:
	@echo "Setting up backend..."
	cd backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt && cp -n .env.example .env || true
	@echo "Setting up frontend..."
	cd frontend && npm install && cp -n .env.example .env || true

start-backend:
	@echo "Starting backend on http://localhost:8000"
	cd backend && source .venv/bin/activate && uvicorn main:app --reload

start-frontend:
	@echo "Starting frontend on http://localhost:5173"
	cd frontend && npm run dev

start:
	@echo "Starting both services. Press Ctrl+C to stop."
	$(MAKE) -j2 start-backend start-frontend
