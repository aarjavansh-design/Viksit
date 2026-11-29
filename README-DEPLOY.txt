VIKSIT AI — Cloudflare Pages Free Deployment Guide (₹0 Forever)
=================================================================

1. Unzip this folder on your computer.
2. Upload ALL files inside this folder (index.html, manifest.json, sw.js, icon-192.png, icon-512.png, and the 'functions' folder) to a free GitHub repository (e.g., 'viksit-ai').
3. Log in to Cloudflare -> Workers & Pages -> Create -> Pages -> Import an existing Git repository -> select your 'viksit-ai' repo.
   - Framework preset: None
   - Build command: (leave empty)
   - Build output directory: /
   - Click 'Save and Deploy'.
4. Add your hidden Gemini API Key:
   - In your Cloudflare Pages project -> Settings -> Variables and Secrets -> Add -> Type: Secret
   - Variable name: GEMINI_API_KEY
   - Value: (paste your free Google AI Studio API key)
   - Click Save.
5. Go to Deployments -> click the 3 dots on your latest deployment -> Retry deployment (so the secret activates).

Done! Your site (https://viksit-ai.pages.dev) now runs live for EVERYONE with:
- Zero API key visible anywhere in the website or APK
- Zero API-key button shown to users
- Unlimited free static traffic + 100,000 free serverless AI requests/day
- Ready for PWABuilder.com to generate your Android APK!
