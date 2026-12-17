# DevGuard AI — ChatGPT-inspired Student Edition

A beginner-friendly AI coding workspace with static code analysis, code explanation, code generation, code fixing, and an AI tutor.

## Requirements
- Python 3.10–3.12
- Node.js 18+
- A Gemini API key for AI-powered features (Analyze Code works without a key)

## Backend setup (Windows CMD)
```cmd
cd backend
py -3.12 -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```
Open `backend/.env` and add your Gemini key:
`GEMINI_API_KEY=your_key_here`

Start backend:
```cmd
uvicorn app.main:app --reload
```
API docs: http://127.0.0.1:8000/docs

## Frontend setup (new terminal)
```cmd
cd frontend
npm install
npm run dev
```
Open the local URL shown by Vite (usually http://localhost:5173).

## Notes
- Static analysis does not execute submitted code and works without an API key.
- Explain, Generate, Fix, and Tutor require a valid Gemini API key.
- AI-generated code should be reviewed and tested before use.
