# TasteLocal Project Guide

## Project Overview

TasteLocal is a local food tourism platform for tourists, vendors, and administrators. Tourists discover food experiences, save favorites, build itineraries, book experiences, and leave reviews. Vendors manage food listings and booking status. Admins review users, vendors, and listings through role-protected API surfaces and Django admin.

## Technology Stack

- Frontend: React 18, Vite, React Router, Axios, Vitest, Testing Library.
- Backend: Django 5, Django REST Framework, Simple JWT, django-filter.
- Database: MySQL for runtime, SQLite for automated Django tests.
- Integrations: Google OAuth, Google Maps, OpenAI, HubSpot.
- Deployment targets: Vercel for frontend, Render for backend, hosted MySQL for production data.

## Folder Structure

```text
backend/
  config/          Django settings, URL routing, WSGI/ASGI
  users/           auth, roles, admin user listing, E2E workflow tests
  vendors/         vendor profiles and admin vendor listing
  listings/        categories and food listing CRUD
  bookings/        booking CRUD and status changes
  reviews/         review creation/listing and rating signals
  favorites/       tourist saved listings
  itinerary/       itinerary CRUD
  integrations/    Google Maps, OpenAI, HubSpot, CRM leads
  utils/           shared permissions
frontend/
  src/components/  shared UI components
  src/context/     auth, booking, favorites, toast state
  src/pages/       public, tourist, vendor, and admin pages
  src/services/    API service wrappers
docs/              project, API, deployment, QA, and compliance docs
```

## Backend Setup

1. Create and activate a Python environment.
2. Install dependencies:

```powershell
cd backend
pip install -r requirements.txt
```

3. Copy the example environment file and fill in local values:

```powershell
Copy-Item .env.example .env
```

4. Create a MySQL database named `tastelocal`.
5. Run migrations and seed sample data:

```powershell
python manage.py migrate
python manage.py seed_tastelocal
```

6. Start the backend:

```powershell
python manage.py runserver
```

## Frontend Setup

1. Install packages:

```powershell
cd frontend
npm install
```

2. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL`.
3. Start Vite:

```powershell
npm run dev
```

## Database Setup

Use MySQL 8-compatible hosting for production. Required variables:

- `MYSQL_DATABASE`
- `MYSQL_USER`
- `MYSQL_PASSWORD`
- `MYSQL_HOST`
- `MYSQL_PORT`

The Django test runner uses SQLite automatically when `manage.py test` is running.

## Environment Variables

Backend:

- `DJANGO_SECRET_KEY`: strong random production secret.
- `DJANGO_DEBUG`: `False` in production.
- `DJANGO_ALLOWED_HOSTS`: backend domains, comma-separated.
- `CORS_ALLOWED_ORIGINS`: frontend origins, comma-separated.
- `CSRF_TRUSTED_ORIGINS`: HTTPS frontend/backend origins for unsafe requests.
- `DJANGO_SECURE_SSL_REDIRECT`, `DJANGO_SESSION_COOKIE_SECURE`, `DJANGO_CSRF_COOKIE_SECURE`: `True` in production.
- `DJANGO_SECURE_HSTS_SECONDS`: `31536000` after HTTPS is confirmed.
- `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_MAPS_API_KEY`, `OPENAI_API_KEY`, `HUBSPOT_ACCESS_TOKEN`: provider secrets.

Frontend:

- `VITE_API_BASE_URL`: production backend URL ending in `/api`.
- `VITE_API_TIMEOUT_MS`: request timeout.
- `VITE_GOOGLE_MAPS_API_KEY`: browser-restricted Google Maps key if frontend map scripts need it.

## API Keys Configuration

- Google OAuth: configure authorized JavaScript origins and redirect origins for the Vercel frontend.
- Google Maps: restrict the browser key by domain and the backend key by API/IP where possible.
- OpenAI: store only in backend environment variables.
- HubSpot: use a private app token stored only on the backend.

Previously exposed-looking sample keys were removed from `.env.example`. Rotate any real keys that were ever committed, shared, or submitted.

## Running The Application

Backend: `python manage.py runserver`

Frontend: `npm run dev`

Default local URLs:

- Frontend: `http://127.0.0.1:5173`
- Backend API: `http://127.0.0.1:8000/api`
- Django admin: `http://127.0.0.1:8000/admin`

## Testing Instructions

Backend:

```powershell
cd backend
python manage.py test
python manage.py check
python manage.py makemigrations --check --dry-run
```

Frontend:

```powershell
cd frontend
npm test
npm run build
```

On Windows PowerShell, use `npm.cmd test` if script execution policy blocks `npm.ps1`.

## Deployment Guide

Use [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for Vercel, Render, and MySQL deployment steps.

## Troubleshooting Guide

- `401 Unauthorized`: verify the access token exists and the refresh token has not expired.
- `403 Forbidden`: verify the user role matches the route requirement.
- CORS error: add the exact frontend HTTPS origin to `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS`.
- MySQL connection error: verify host, port, credentials, inbound rules, and SSL requirements from the provider.
- Integration returns `503`: confirm provider API key/token exists and has permissions.
- Frontend cannot reach API: confirm `VITE_API_BASE_URL` includes `/api`.
- Static files missing on Render: confirm `collectstatic` ran and `whitenoise` is installed.

## Known Limitations

- Admin review moderation is not exposed as a dedicated API endpoint; reviews are readable by listing and can be managed through Django admin/database workflows.
- Media upload storage is local; production user-uploaded media needs object storage before large-scale use.
- Automated frontend coverage is currently smoke-level.
- Integration tests mock/provider-failure paths; full live provider validation requires real sandbox credentials.

## Future Improvements

- Add OpenAPI schema generation.
- Add Playwright browser E2E tests against a seeded local environment.
- Add object storage for media uploads.
- Add rate limiting and audit logs for admin actions.
- Add CI to run backend tests, frontend tests, and builds on every pull request.
