# Testing Summary

Verification date: 2026-07-04

## Automated Results

| Suite | Command | Result |
| --- | --- | --- |
| Backend API/unit/integration/E2E | `python manage.py test` | 14 passed |
| Django system check | `python manage.py check` | Passed, 0 issues |
| Migration drift | `python manage.py makemigrations --check --dry-run` | Passed, no model changes detected |
| Production security check | `python manage.py check --deploy` with production-like env | Passed, 0 issues |
| Static collection | `python manage.py collectstatic --noinput` | Passed |
| Frontend smoke tests | `npm.cmd test` | 2 passed |
| Frontend production build | `npm.cmd run build` | Passed |

Total automated tests: 16

- Passed: 16
- Failed: 0 after fixes
- Fixed during final pass: 3 new E2E test assumptions adjusted to actual list response format
- Skipped: 0 reported by test runners
- Remaining: no failing automated tests

## Coverage Review

Covered by existing and added tests:

- Authentication registration/login/profile/admin registration rejection
- Listings and category access
- Booking creation and status update
- Reviews and rating behavior
- Favorites
- Itinerary
- Vendor profile/listing/booking/review workflow
- Admin user/vendor/listing visibility
- Integration fallback/error handling for OpenAI and HubSpot
- Frontend public route and protected route smoke behavior

Missing or manual coverage:

- Full browser E2E through the actual React UI
- Live Google OAuth, Google Maps, OpenAI, and HubSpot sandbox calls
- Dedicated admin review moderation API, because no such endpoint exists
- Accessibility audit with assistive technology
- Load/performance testing beyond production build size check

## Warnings Observed

- `requests` dependency warning about local `urllib3`/charset packages. Tests pass, but refreshing the Python environment from `requirements.txt` in a clean environment is recommended.
- React Router v7 future flag warnings in frontend tests. These are non-blocking upgrade notices.
- Local MySQL migration history warning during dry-run when no local MySQL password is configured. The dry-run still confirmed no model changes.
