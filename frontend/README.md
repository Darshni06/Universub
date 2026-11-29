# UniverSub — Real-Time Multilingual Subtitle Generation Landing Page

Exact implementation matching the recorded walkthrough (`video_1.mp4`) and UniverSub PRD, pre-configured with your GitHub Release URL (`https://github.com/Darshni06/Universub/releases/download/v1.0.0/UniverSub-Windows.zip`).

## Quick Start

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the local dev server:
   ```bash
   npm run dev
   ```

## Configuration (`frontend/src/config/site.js`)
Your GitHub repository (`Darshni06/Universub`), download link (`releases/download/v1.0.0/UniverSub-Windows.zip`), and release notes link are already wired up in `frontend/src/config/site.js`. Once you generate your `.sha256` hash, paste it into `sha256` inside `frontend/src/config/site.js`.
