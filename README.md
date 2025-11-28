# Impostor Word Game (Vercel-ready)

Steps to run locally:
1. Copy your Firebase web config into `src/firebaseConfig.ts`.
2. `npm install`
3. `npm run dev`

To deploy on Vercel:
- Push to GitHub.
- Create a new Vercel project from the repo.
- Ensure build command: `npm run build` (default) and output directory is automatic.
- If you don't have Firebase config yet, keep `src/firebaseConfig.ts` with your values before deploying.

This repo already includes @vitejs/plugin-react in devDependencies so Vercel builds should not fail due to missing plugin.
