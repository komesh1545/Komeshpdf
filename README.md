# Komeshpdf

Free PDF + document-photo tools website (43 tools). Everything runs in the
visitor's browser — files never leave their device.

## Deploy free on Vercel

1. Create a free GitHub account, then a new repository (e.g. `komeshpdf`).
2. Upload all files from this folder to the repo (do not upload `node_modules`).
3. Go to vercel.com, sign in with GitHub (free Hobby plan).
4. **Add New → Project**, select the `komeshpdf` repo, click **Import**.
5. In **Environment Variables**, add:
   - `VITE_AUTH_ENABLED` = `false`  ← important, otherwise visitors get a sign-in gate
6. Click **Deploy**. In 1–2 minutes you get a free link like `komeshpdf.vercel.app`.
7. Later changes pushed to GitHub redeploy automatically.

No database is needed. Build command and install are already configured
(`vercel.json`, `package.json`).

## Run locally

```sh
npm ci
npm run dev
```
