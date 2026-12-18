# Safe-Site AI

An AI-powered workplace safety monitoring system designed to detect safety compliance and hazards in real time.

## Tech Stack
* **Frontend:** React / Next.js (Jest for testing)
* **Backend:** Python / FastAPI (PyTest for testing)
* **Worker:** Python background video processing worker
* **ML:** Computer Vision / Object Detection (`ml/`)

## Monorepo Structure
* `backend/` – REST API, authentication, and database models
* `worker/` – Asynchronous video stream processing
* `frontend/` – Web dashboard and alerts UI
* `ml/` – Model training, evaluation, and inference scripts
* `docs/` – Project documentation and architecture diagrams

## How to Run
1. Copy `.env.example` to `.env` and fill in your local credentials:
   ```bash
   cp .env.example .env
   ```
2. Start the backend, worker, and frontend services from their respective folders.

## Team
* Muhammad Awais
* Aimen Zahid
* Sangheui
