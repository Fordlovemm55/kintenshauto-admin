# KINTENSHAUTO Admin Panel

Next.js admin web app for managing KINTENSHAUTO users, sessions, and app versions.
Talks to the same Supabase project as the desktop app
(`etutmagymtlfagcsvavk.supabase.co`).

## Routes

- `/login` — admin sign in (Supabase email/password)
- `/users` — list, create, suspend, delete users; reset device
- `/sessions` — list active devices; force logout
- `/versions` — publish app versions; toggle min_required
- `/audit` — filterable audit log viewer

## Local development

```bash
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY
# Fill in SUPABASE_SERVICE_ROLE_KEY (server-side only, NEVER exposed to client)
npm run dev
# open http://localhost:3000
```

## Deployment

Push to GitHub then Vercel auto-deploys. Set env vars in Vercel dashboard.

## Related

- Desktop app: `../KINTENSHAUTO-Source-v1.0.0/`
- Cloud project: `../kintenshauto-cloud/`
- Spec: `../KINTENSHAUTO-Source-v1.0.0/docs/superpowers/specs/2026-05-16-supabase-cloud-integration-design.md`
