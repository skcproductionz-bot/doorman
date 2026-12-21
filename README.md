# Doorman
AI production director. This folder is the real app, started alongside the design prototype. See docs/MVP-PLAN.md.
Status: skeleton only. Nothing is installed or built yet.

## Run it (Mac)
```
brew install ffmpeg python@3.11 node
cd worker && python3.11 -m venv ../.venv && source ../.venv/bin/activate && pip install -e . && cd ..
npm install
DOORMAN_PY=$PWD/.venv/bin/python npm run dev
```
Open http://localhost:3000, upload a song, wait a few minutes while it reads it.
