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
- POST /api/interviews/:id/answer — submit { answer, turnIndex }
- POST /api/interviews/:id/finish — finish early

The server validates AI JSON, uses version checks to prevent duplicate answer writes, and computes the average of evaluated answers. Scores are formative estimates, not validated hiring predictions. Candidate answers are transmitted to Groq and stored in MongoDB; do not enter secrets or personal data.

## Checks
Run from server: node --test test/interview.service.test.js
Manual integration checks: start with a configured key; submit five answers; verify generated follow-ups and persisted history; reload/resume; finish early; attempt a duplicate turn and an interview belonging to another user; test provider failure and missing key. Verify frontend build using npm run build.

## Limitations
Text only; no voice or video. Per-process AI throttling must be replaced by a distributed limiter for multi-instance deployment. Existing authentication weaknesses in the parent branch are outside this feature; fix them before public deployment. No claim of independently validated scoring accuracy. AI-assisted implementation: review and understand the code before academic submission.
