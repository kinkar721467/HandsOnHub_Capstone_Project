# AI mock interview — Isha

This module replaces predefined questions and fabricated interview history with Groq-generated questions, contextual follow-ups and rubric-based feedback. It supports technical, system design, HR and mixed interviews at three difficulty levels. Each session has up to five questions. Early finish preserves the answers already evaluated; unfinished sessions can be resumed.

## Setup
1. Use Node.js 22+ and the existing MongoDB/authentication setup.
2. In server/.env set GROQ_API_KEY to your own key and optionally GROQ_INTERVIEW_MODEL (default openai/gpt-oss-20b). Never commit the key. Create a key at https://console.groq.com/keys and remain on the Free plan for quota-limited access. Confirm current organization limits at https://console.groq.com/settings/limits. The default GPT-OSS 20B model uses strict JSON schema output; alternative supported model IDs use JSON object mode unless they are GPT-OSS 120B.
3. Start the existing server and client with npm install and npm run dev in each directory.
4. Sign in, open the Interviews screen, select settings, and start a session.

## API
All routes require the existing Bearer authentication middleware. Each database lookup is scoped to the authenticated user.
- POST /api/interviews — start
- GET /api/interviews — latest 50 sessions
- GET /api/interviews/:id — resume/review
- POST /api/interviews/:id/answer — submit { answer, turnIndex, speech? }
- POST /api/interviews/:id/finish — finish early

The server validates AI JSON, uses version checks to prevent duplicate answer writes, and computes the average of evaluated answers. Scores are formative estimates, not validated hiring predictions. Candidate answers are transmitted to Groq and stored in MongoDB; do not enter secrets or personal data.

## Checks
Run from server: node --test test/interview.service.test.js
Manual integration checks: start with a configured key; submit five answers; verify generated follow-ups and persisted history; reload/resume; finish early; attempt a duplicate turn and an interview belonging to another user; test provider failure and missing key. Verify frontend build using npm run build.

## Limitations
Browser speech recognition support varies, and it may use the browser vendor's online service. Video is a local preview, not an AI video-analysis or recording service. Per-process AI throttling must be replaced by a distributed limiter for multi-instance deployment. Existing authentication weaknesses in the parent branch are outside this feature; fix them before public deployment. No claim of independently validated scoring accuracy. AI-assisted implementation: review and understand the code before academic submission.

## Interview modes (no additional paid API or subscription)
- Text: type and submit answers.
- Voice: use browser SpeechSynthesis for question playback (manual or auto-read) and SpeechRecognition/webkitSpeechRecognition for dictation. Start/stop explicitly, review the transcript, then submit.
- Video: voice mode plus an optional camera-only getUserMedia preview, with explicit enable/disable controls. No video/audio recordings are saved or uploaded by HandsOnHub. Camera access requires localhost or HTTPS.
- All modes support typed answers and the existing Groq Free-plan model. No extra speech/video SDK or API key is required. Browser speech recognition may be unavailable or use a vendor service; use Chrome/Edge with permissions, or fall back to typing.
- The database stores mode and optional browser-reported speech metrics (recording duration, recognized word count, calculated WPM). The estimates describe the original recognition window, including pauses, not active speaking time. They do not affect AI evaluation and are not measures of ability, emotion, confidence, or hiring suitability.
- Old interviews default to text. No migration is required. Microphone, speech playback and webcam tracks are released when exiting the active interview.
- Do not upgrade Groq to a paid plan. If quota is exhausted, wait for reset; there is no automatic paid-model fallback.

Manual checks: select each mode; read questions aloud; allow/deny microphone and camera; verify editable transcription and recording stats; turn camera off; finish or leave the session and verify devices are released; resume an existing session and check mode/history; test on an unsupported browser using typed answers.

## Reading the code
Start with the route file to see the five endpoints. The interview controller validates requests, calls the AI service and saves sessions. The service contains the Groq API call, prompts, score calculation and speech metric validation. The interview middleware validates IDs and limits AI requests. The model defines the MongoDB document. On the client, InterviewsPage manages setup, the active room and history; InterviewMedia handles microphone, camera and speech playback; interview.api.js contains Axios requests.

The routes, database fields and free-tier configuration are unchanged by this refactor.
