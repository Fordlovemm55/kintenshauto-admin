# Deployment Guide — KINTENSHAUTO Admin Panel

## Vercel (production)

### One-time setup

1. **Push to GitHub:**

   ```bash
   cd C:/Users/Pc2026/Desktop/kintenshauto-admin
   git remote add origin https://github.com/<your-user>/kintenshauto-admin.git
   git push -u origin main
   ```

   (Create the GitHub repo first via https://github.com/new — set to **Private**.)

2. **Import on Vercel:**

   - Go to https://vercel.com/new
   - Import the `kintenshauto-admin` repo
   - Framework: Next.js (auto-detected)
   - Build command + Output directory: leave defaults
   - Click **Deploy** (will fail on first try because env vars not set — that's expected)

3. **Set env vars in Vercel** → Project → Settings → Environment Variables. Add for "Production, Preview, Development":

   | Variable | Value |
   |----------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://etutmagymtlfagcsvavk.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_zlRdIib67v6B8cml000r2g_t8Ne-K_0` |
   | `SUPABASE_SERVICE_ROLE_KEY` | `REDACTED_SUPABASE_SERVICE_ROLE` |
   | `ADMIN_SHARED_SECRET` | `REDACTED_ADMIN_SHARED_SECRET` |
   | `SUPABASE_FUNCTIONS_URL` | `https://etutmagymtlfagcsvavk.supabase.co/functions/v1` |

4. **Redeploy:**

   Vercel → Deployments → click the latest one → **Redeploy** (with env vars now set)

5. **Verify production:**

   Visit the Vercel URL (e.g., `https://kintenshauto-admin.vercel.app`) → `/login` → sign in:
   - Email: `admin@kintenshauto.local`
   - Password: `REDACTED_ADMIN_PASSWORD`
   - **CHANGE THE PASSWORD** after first login (currently no UI for this — use Supabase Studio for now)

### Recurring deploys

Every `git push origin main` triggers an auto-deploy on Vercel. No manual steps.

## Local dev

```bash
cp .env.example .env.local
# Fill in values from the table above
npm install
npm run dev
# open http://localhost:3000
```

## Admin user management

### Create another admin via script

The `promote-admin` script promotes an EXISTING Supabase user to admin. Steps:

1. Create the user via Supabase dashboard → Auth → Users → Add user, OR via the `/users` page in the admin panel.
2. Run locally (needs `.env.local`):

   ```bash
   npm run promote-admin -- their-email@example.com
   ```

3. They can now log in at `/login`.

### Demote an admin

No UI for this yet — use the Supabase Studio SQL editor:

```sql
UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data - 'is_admin'
WHERE email = 'their-email@example.com';
```

## Rotate secrets

If `SUPABASE_SERVICE_ROLE_KEY` or `ADMIN_SHARED_SECRET` leaks:

1. **service_role:** Supabase Dashboard → Settings → API Keys → click `service_role` → "Roll key". Update Vercel env vars + trigger redeploy.
2. **ADMIN_SHARED_SECRET:** Generate new one:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Set via Supabase CLI: `supabase secrets set ADMIN_SHARED_SECRET="<new>" --project-ref etutmagymtlfagcsvavk`. Update Vercel + redeploy.

## Common errors

- **`/login` → 500**: env vars missing on Vercel. Check Settings → Environment Variables; redeploy.
- **`/users` → 401 "Account is not an admin"**: the user logging in doesn't have `app_metadata.is_admin = true`. Run `npm run promote-admin`.
- **Reset device action fails**: `ADMIN_SHARED_SECRET` mismatch between Vercel env and Supabase function secrets. Re-set on both sides.
- **Force update doesn't reach desktop app**: check `/versions` shows `min_required = true` for the latest version; restart the desktop app (it polls at launch + after login).

## Related projects

- Desktop app: `../KINTENSHAUTO-Source-v1.0.0/` — Plan 2 cloud integration
- Cloud project (Supabase): `../kintenshauto-cloud/` — DEPLOY.md for migrations + edge functions
