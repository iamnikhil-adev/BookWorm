# Deploying BookWorm for free

| Part | Host | Vercel project |
|---|---|---|
| `Frontend/` (Next.js) | Vercel Hobby | `bookworm` |
| `AgenticService/` (FastAPI) | Vercel Hobby | `bookworm-ai` |
| MySQL-compatible database | TiDB Cloud Starter | |
| Vectors for reference PDFs (optional) | Qdrant Cloud free tier | |

Aiven, used in earlier versions of this guide, ends its free MySQL plan on
21 December 2026. `render.yaml` still works if you would rather run
AgenticService on Render, but its free plan sleeps after 15 minutes.

## 1. Database

1. Sign up at https://tidbcloud.com and create a free **Starter** instance,
   MySQL compatible, in **Singapore** (the functions run there too).
2. Open the instance, click **Connect**, generate a password, and copy the
   connection string that starts with `mysql://`.

The app creates its tables on the first request.

## 2. Qdrant (optional)

Without it everything works except uploading reference PDFs. Create a free
cluster at https://cloud.qdrant.io and put `QDRANT_URL` and `QDRANT_API_KEY`
in `AgenticService/.env`.

## 3. Settings

From the repo root, with both local `.env` files filled in:

```
node scripts/vercel-env.mjs
```

It asks for the connection string, checks it, creates the `bookworm`
database, and saves every setting to both Vercel projects. It generates a new
`INTERNAL_SERVICE_JWT_SECRET` each time, so redeploy both projects after it.

## 4. Deploy

Both projects are linked to this repo: a push to `main` deploys production,
any other branch gets a preview. Previews of the frontend call the production
AgenticService.

## 5. Check

1. `https://<bookworm-ai domain>/health` returns `"status": "ok"`.
2. Sign in, upload a syllabus PDF, then generate notes for a topic.

## Limits

- Uploads stop at 4 MB, because Vercel rejects request bodies over 4.5 MB.
- One request can run for 300 seconds.
- Clerk runs on development keys, which are capped and show a "Development
  mode" badge. Production keys need a domain you own.
- Qdrant suspends a free cluster after one unused week and deletes it after
  four.
