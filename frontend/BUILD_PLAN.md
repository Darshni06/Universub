# UniverSub Landing Page — Reproducible Build Plan

## 1. Tech Stack & Palette
- **Framework**: React 18 + Vite + Tailwind CSS
- **Motion & Scroll**: `framer-motion` (masked reveals, 3D tilt, draggable subtitle overlay), `lenis` (smooth wheel scroll), `sonner` (toast feedback), `lucide-react` (icons)
- **Typography**: `@fontsource/syne` / `@fontsource/manrope` (bold display headers), `@fontsource/instrument-serif` / `@fontsource/cormorant-garamond` (editorial italic accents), `@fontsource/jetbrains-mono` (code, badges, SHA-256)
- **Color Palette**:
  - Deep Burgundy / Noir Base: `#1D080F` & `#5E1A2E`
  - Blush Pink Surface: `#F1C5C9`
  - Chartreuse Accent: `#C8E61C`

## 2. Folder Structure
```text
universub-landing-page/
├── README.md
├── BUILD_PLAN.md
└── frontend/
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── config/
        │   └── site.js
        ├── data/
        │   └── content.js
        └── components/landing/
            ├── BrandLogo.jsx
            ├── Navbar.jsx
            ├── Hero.jsx
            ├── LanguageMarquee.jsx
            ├── ProblemQuestions.jsx
            ├── PipelineSection.jsx
            ├── ModelSwitcher.jsx
            ├── FeaturesBento.jsx
            ├── TestingChallenges.jsx
            ├── RoadmapSection.jsx
            └── DownloadFooter.jsx
```

## 3. Publishing & Linking GitHub Release
1. Zip the Windows release as `UniverSub-Windows.zip` and generate its hash in PowerShell:
   ```powershell
   Get-FileHash .\UniverSub-Windows.zip -Algorithm SHA256
   ```
2. Upload `UniverSub-Windows.zip` to `https://github.com/Darshni06/Universub/releases/tag/v1.0.0`.
3. Paste the SHA-256 hash into `frontend/src/config/site.js` under `sha256`.
