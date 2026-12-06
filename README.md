# Touchless Kitchen Assistant

An AI-powered, browser-local computer vision web application that allows users to control cooking videos and browser-based VoIP calls using hand gestures without touching their device—ideal when hands are wet, oily, or covered in dough.

---

## Architecture Overview

```text
React Frontend (Vite + Tailwind CSS)
  ├── Browser Webcam (getUserMedia API — requested only on user click)
  ├── MediaPipe Tasks Vision (WASM GestureRecognizer + 21-point Hand Landmarks)
  ├── Custom Landmark & Motion Validator (Shaka, Swipes, Wave, Stability & Cooldown)
  ├── Official YouTube IFrame Player API (Play/Pause, Seek ±10s, Volume, Captions)
  └── Browser Call Assistant (WebRTC RTCPeerConnection Loopback / Signaling Demo)
          │
          │ HTTP REST API (/api/*)
          ▼
FastAPI Backend (Python + Pydantic + Uvicorn)
  ├── GET  /api/health
  ├── GET  /api/settings
  ├── PUT  /api/settings
  ├── POST /api/session/start
  ├── POST /api/session/stop
  ├── GET  /api/session/status
  └── Static SPA & MediaPipe WASM Serving (frontend/dist)
```

> **Privacy Design:** All webcam frames are processed locally inside the user's browser via WebAssembly. Video frames are never recorded, stored, or transmitted to the backend.

---

## Supported Gesture Mappings

| Gesture | Detection Method | Action |
|---|---|---|
| **Open Palm** | MediaPipe `Open_Palm` | Play / Pause YouTube video |
| **Swipe Right** | Landmark wrist/palm displacement | Forward video by configured seconds (`10s` default) |
| **Swipe Left** | Landmark wrist/palm displacement | Rewind video by configured seconds (`10s` default) |
| **Thumb Up** | MediaPipe `Thumb_Up` | Increase video volume |
| **Thumb Down** | MediaPipe `Thumb_Down` | Decrease video volume |
| **Call Gesture (Shaka)** | Custom 21-landmark geometry (thumb + pinky extended) | Answer incoming browser call |
| **Stop Gesture** | MediaPipe `Closed_Fist` | Reject incoming call / End active call |
| **Two-Finger Gesture** | MediaPipe `Victory` + custom index/middle fallback | Toggle YouTube subtitles/captions |
| **Wave Hand** | Multi-reversal horizontal oscillation tracker | Pause / Resume assistant gesture listening |

---

## Call Assistant Scope Note

Standard web applications cannot intercept or answer ordinary cellular/SIM phone calls or access mobile phone dialers. The **Call Assistant** module provides a clearly labelled browser-based VoIP/WebRTC demonstration (with real `RTCPeerConnection` loopback negotiation and an optional external WebSocket signaling URL field) kept cleanly decoupled from the YouTube media controller.

---

## Local Setup & Execution (Windows PowerShell)

### 1. Prerequisites
- Python 3.12+
- Node.js 20+ and npm

### 2. Backend Setup
```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Start the FastAPI backend:
```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

### 3. Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in a modern Chromium/Edge/Firefox browser.

---

## Running Tests

**Backend (`pytest`):**
```powershell
$env:PYTHONPATH="backend"
.\.venv\Scripts\python.exe -m pytest backend/tests -v
```

**Frontend (`vitest`):**
```powershell
cd frontend
npm test
```

**Production Build:**
```powershell
cd frontend
npm run build
```

---

## Production Single-Service Mode (Local Preview)

After building `frontend/dist`, FastAPI automatically serves both `/api/*` and the compiled React SPA (including `/mediapipe/wasm/*` with `application/wasm` MIME type):

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000
```

Visit `http://127.0.0.1:8000`.

---

## GitHub & Render Deployment Procedure

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial Touchless Kitchen Assistant release"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

2. **Deploy on Render (Single Web Service):**
   - Go to [Render Dashboard](https://dashboard.render.com) → **New +** → **Blueprint** (to use [render.yaml](render.yaml)) or **Web Service**.
   - Connect your GitHub repository.
   - **Build Command:**
     ```bash
     pip install -r requirements.txt && cd frontend && npm install && npm run build
     ```
   - **Start Command:**
     ```bash
     uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port $PORT
     ```
   - **Environment Variables:**
     - `TKA_ENVIRONMENT=production`
     - `TKA_CORS_ORIGINS=https://<your-render-subdomain>.onrender.com`
   - **Health Check Path:** `/api/health`

3. **HTTPS & Webcam Notes:**
   - Render provides automatic HTTPS, which is required by `navigator.mediaDevices.getUserMedia` in production.
   - MediaPipe WASM files are bundled into `frontend/dist/mediapipe/wasm` during `npm run build`.
   - YouTube IFrame embedding passes `origin: window.location.origin` automatically.
