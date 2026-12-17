import ast
import os
from typing import Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()
app = FastAPI(title="DevGuard AI API", version="3.0.0")

app.add_middleware(
    CORSMiddleware,
   allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://dev-guard-8zfkwhsn8-kathijafirdoss-projects.vercel.app",
    "https://dev-guard-ai-fawn.vercel.app"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CodeRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=30000)
    language: str = "Python"
    explanation_language: str = "English"
    level: str = "Beginner"
    requirement: Optional[str] = None

class TutorRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=5000)
    explanation_language: str = "English"
    level: str = "Beginner"

def get_ai_client():
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if not key:
        raise HTTPException(status_code=400, detail="Gemini API key is missing. Add GEMINI_API_KEY to backend/.env.")
    try:
        from google import genai
        return genai.Client(api_key=key)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Could not initialize AI client: {exc}")

def ask_ai(prompt: str) -> str:
    client = get_ai_client()
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    try:
        response = client.models.generate_content(model=model, contents=prompt)
        return response.text or "The AI did not return text. Please try again."
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"AI request failed: {exc}")

@app.get("/")
def root():
    return {"message": "DevGuard AI API is running", "version": "3.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/api/analyze")
def analyze(req: CodeRequest):
    findings = []
    score = 100
    if req.language.lower() == "python":
        try:
            tree = ast.parse(req.code)
            for node in ast.walk(tree):
                if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
                    if node.func.id in {"eval", "exec"}:
                        findings.append({"severity": "high", "line": getattr(node, "lineno", None),
                                         "title": f"Use of {node.func.id}()", "message": "Dynamic code execution can be unsafe. Prefer a safer, explicit approach."})
                        score -= 15
                if isinstance(node, ast.ExceptHandler) and node.type is None:
                    findings.append({"severity": "medium", "line": getattr(node, "lineno", None),
                                     "title": "Bare except clause", "message": "Catching every exception can hide unexpected errors. Catch specific exception types."})
                    score -= 8
                if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) and len(node.body) > 35:
                    findings.append({"severity": "low", "line": node.lineno,
                                     "title": "Long function", "message": "Consider splitting this function into smaller, focused functions."})
                    score -= 3
        except SyntaxError as exc:
            findings.append({"severity": "high", "line": exc.lineno,
                             "title": "Python syntax error", "message": exc.msg})
            score = 40
    else:
        if "TODO" in req.code:
            findings.append({"severity": "info", "line": None, "title": "TODO comment found", "message": "Review this unfinished task before release."})
            score -= 2
        if len(req.code.splitlines()) > 250:
            findings.append({"severity": "low", "line": None, "title": "Large source file", "message": "Consider organizing related code into modules."})
            score -= 3
    if not findings:
        findings.append({"severity": "success", "line": None, "title": "No basic issues detected", "message": "The static checks did not find common issues. This is not a guarantee that the code is bug-free."})
    return {"score": max(0, min(100, score)), "findings": findings,
            "summary": "Static analysis completed. Submitted code was inspected, not executed."}

@app.post("/api/explain")
def explain(req: CodeRequest):
    prompt = f"""
You are DevGuard AI, a patient programming teacher. The learner may know absolutely nothing about coding.
Explain in {req.explanation_language}. Keep programming keywords and code in their original form.
Learning level: {req.level}. Use simple, respectful language, not baby talk.

Teach from the foundations and include definitions before assuming any concept:
1. **Prerequisite Basics** — define every concept needed to understand this code (for example program, variable, data type, function, loop, operator, syntax). Only include relevant concepts, but do not skip a concept the code depends on.
2. **What This Program Does** — explain the overall purpose and a simple real-life analogy.
3. **Word, Symbol and Keyword Guide** — explain every meaningful identifier, keyword, operator, bracket, punctuation mark and symbol used. For each, say what it means, why it is used here, and what changing/removing it would do where relevant. Do not falsely claim all names are Python keywords.
4. **Line-by-Line Explanation** — cover every non-empty line in order; do not skip lines. Explain what the line does and why it is needed.
5. **How the Computer Runs It** — walk through the execution in order, including important value changes.
6. **Output** — show and explain the expected output. If output depends on input or environment, say so.
7. **Common Beginner Mistakes** — likely mistakes related to this exact code and how to correct them.
8. **Try It Yourself** — give one small practice task and a brief hint, but do not reveal its full answer unless asked.

Use clear headings, bold key terms, short paragraphs, numbered steps and code fences where useful. Be accurate. If the code has an error, point it out gently and explain the issue before describing the expected behavior.
Programming language: {req.language}
CODE:
{req.code}
"""
    return {"result": ask_ai(prompt)}

@app.post("/api/generate")
def generate(req: CodeRequest):
    prompt = f"""Act as a patient coding instructor. Generate correct, readable {req.language} code for this requirement:
{req.requirement or req.code}
Explain the solution in {req.explanation_language} for a {req.level} learner. Include assumptions, code, and a simple explanation of important parts. Do not claim the code was executed."""
    return {"result": ask_ai(prompt)}

@app.post("/api/fix")
def fix(req: CodeRequest):
    prompt = f"""Review this {req.language} code as a patient coding teacher for a {req.level} learner. Explain in {req.explanation_language}.
Identify syntax errors, likely runtime errors, and logic concerns separately. For each issue explain what is wrong, why it happens, and how to fix it. Then provide a corrected version if possible and explain the important changes. Do not claim the code was executed.
CODE:
{req.code}"""
    return {"result": ask_ai(prompt)}

@app.post("/api/tutor")
def tutor(req: TutorRequest):
    prompt = f"""You are a friendly, patient programming tutor. Answer in {req.explanation_language} for a {req.level} learner who may be completely new to coding. Define technical terms before using them, use a small everyday analogy, show a short example, and explain it step by step. Question: {req.question}"""
    return {"result": ask_ai(prompt)}
