# HeyMoon.AI — Get started screen

A standalone prototype of the HeyMoon.AI "Let's Get Started!" screen:

1. **Brand website + email** — "Send code" turns on once both look valid.
2. **Six-digit code** — the demo code is `911324` (shown under the boxes).
3. **Signed in** — goes straight to the logged-in app (`/dashboard`, or set `NEXT_PUBLIC_AFTER_SIGN_IN_URL`). This repo has only the get-started screen, so that page is not included here.

The left panel is the animated showcase from the main MoonTech brands app, restyled with the HeyMoon background and tagline. Nothing is sent anywhere; it is front-end only.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Built with Next.js 14, React 18, Tailwind CSS 3, Phosphor icons and the Geist font.
