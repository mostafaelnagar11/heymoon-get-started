# HeyMoon.AI — Get started

The HeyMoon.AI get-started screen and the brand dashboard it signs into.

1. **Store website + work email.** Continue turns on once both look right. Personal addresses (Gmail, Outlook…) are refused, as in the HeyMoon sign-in.
2. **Six-digit code.** The demo code is printed under the boxes; it comes from the email, so the same address always gets the same code.
3. **Signed in.** You land on the brand dashboard at `/brands/dashboard`, on a sample brand two phases into a running campaign (`?demo=running`). `/dashboard` redirects there; override with `NEXT_PUBLIC_AFTER_SIGN_IN_URL`. `/brands/dashboard?signin=1` opens the just-paid launch tracker instead.

The left panel is the dashboard's own cards (guarantee ring, drafts waiting, a live ad, the last 3 days, the phases), fed the same demo data the dashboard opens on. Nothing is sent anywhere; it is front-end only.

## Layout

- `app/(brands)/page.tsx` — the get-started screen. Its form and showcase are in `app/(brands)/brands/components/getstarted/`.
- `app/(brands)/brands/` — the dashboard, components and demo data, from the HeyMoon brands app (`heymoon-agentic-landing-page`, `app/(brands)`). Tokens are in `tailwind.brands.config.ts`, named by `@config` in `app/(brands)/globals.css`. Links that went to the brand chat come back to `/`, since the chat is not in this repo.
- `app/_shared/` — the wordmark font and a few shared pieces.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Built with Next.js 14, React 18, Tailwind CSS 3, Phosphor icons, Figtree and Geist.
