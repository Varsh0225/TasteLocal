# TasteLocal Deployment Guide

## Frontend: Vercel

Configuration file: `frontend/vercel.json`

1. Import the repository in Vercel.
2. Set the project root to `frontend`.
3. Confirm:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Framework: Vite
4. Add environment variables:
   - `VITE_API_BASE_URL=https://<render-backend-domain>/api`
   - `VITE_API_TIMEOUT_MS=30000`
   - `VITE_GOOGLE_MAPS_API_KEY=<browser-restricted-key>` if required
5. Deploy.
6. Verify direct navigation works for routes such as `/favorites`, `/vendor`, and `/admin`. `vercel.json` rewrites all SPA routes to `index.html`.

## Backend: Render

Configuration file: `render.yaml`

1. Create or connect a Render Blueprint from the repository root.
2. Confirm the web service uses:
   - Root directory: `backend`
   - Runtime: Python
   - Build command: `pip install -r requirements.txt && python manage.py collectstatic --noinput`
   - Pre-deploy command: `python manage.py migrate`
   - Start command: `gunicorn config.wsgi:application`
3. Add required secret environment variables in Render:
   - `DJANGO_SECRET_KEY`
   - `DJANGO_ALLOWED_HOSTS`
   - `CORS_ALLOWED_ORIGINS`
   - `CSRF_TRUSTED_ORIGINS`
   - `MYSQL_DATABASE`
   - `MYSQL_USER`
   - `MYSQL_PASSWORD`
   - `MYSQL_HOST`
   - `MYSQL_PORT`
   - `GOOGLE_OAUTH_CLIENT_ID`
   - `GOOGLE_MAPS_API_KEY`
   - `OPENAI_API_KEY`
   - `HUBSPOT_ACCESS_TOKEN`
4. Keep these production values:
   - `DJANGO_DEBUG=False`
   - `DJANGO_SECURE_SSL_REDIRECT=True`
   - `DJANGO_SESSION_COOKIE_SECURE=True`
   - `DJANGO_CSRF_COOKIE_SECURE=True`
   - `DJANGO_SECURE_HSTS_SECONDS=31536000`
5. Deploy and verify `https://<render-domain>/api/listings/categories/` returns `200`.

## Database: MySQL

1. Provision a hosted MySQL database.
2. Create the `tastelocal` database and user.
3. Allow inbound connections from Render, or use the provider's private networking option if available.
4. Set the five `MYSQL_*` environment variables in Render.
5. Run migrations through Render's pre-deploy command.
6. Optionally run `python manage.py seed_tastelocal` once from a Render shell for demo data.

## HTTPS, CORS, Static, And Media

- HTTPS: Render and Vercel provide TLS at their public domains. Django trusts `X-Forwarded-Proto` for proxy SSL detection.
- CORS: `CORS_ALLOWED_ORIGINS` must include the exact Vercel URL, for example `https://tastelocal.vercel.app`.
- CSRF: `CSRF_TRUSTED_ORIGINS` must include HTTPS origins used by the frontend/backend.
- Static files: WhiteNoise serves collected Django static files from `STATIC_ROOT`.
- Media files: current media storage is local. For durable production uploads, add S3-compatible object storage before accepting user-uploaded files at scale.

## Secret Management

Do not commit `.env` files or real API keys. Rotate any key that has been exposed in chat, screenshots, repository history, or assignment submissions.
