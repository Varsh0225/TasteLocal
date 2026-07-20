# Release Readiness Checklist

## Feature Completion

- [x] Tourist registration/login
- [x] Tourist listing browse/detail
- [x] Tourist bookings
- [x] Favorites
- [x] Itinerary
- [x] Reviews
- [x] Vendor profile/listing management
- [x] Vendor booking status updates
- [x] Vendor review visibility
- [x] Admin user/vendor/listing visibility
- [~] Admin review moderation: available through Django admin/manual operations, not a dedicated REST endpoint

## Testing Status

- [x] Backend tests pass: 14/14
- [x] Frontend tests pass: 2/2
- [x] Frontend production build passes
- [x] Django checks pass
- [x] Migration drift check passes
- [~] Browser E2E remains recommended before public launch

## Deployment Readiness

- [x] `render.yaml` added for backend
- [x] `frontend/vercel.json` added for frontend
- [x] Gunicorn added
- [x] WhiteNoise static handling added
- [x] `STATIC_ROOT` configured
- [~] Media uploads require durable object storage before heavy production use

## Documentation Completeness

- [x] Project guide
- [x] Deployment guide
- [x] API documentation
- [x] Testing summary
- [x] Release checklist
- [x] Compliance report

## Environment Configuration

- [x] Backend `.env.example` sanitized
- [x] Frontend `.env.example` added
- [x] Production security env vars documented
- [!] Rotate any real provider keys that were previously exposed

## Security Verification

- [x] JWT authentication configured
- [x] Role-based permissions present
- [x] CORS origin allowlist configured by env
- [x] HTTPS/security-cookie settings configured by env
- [x] Secrets removed from example config
- [~] Rate limiting is not implemented

## Performance Review

- [x] Frontend production bundle builds successfully
- [x] Integration response caching exists for frontend service calls
- [~] No load test has been run

## Accessibility Review

- [~] Semantic smoke coverage exists through Testing Library route checks
- [~] Manual keyboard/screen-reader audit still recommended

## Remaining Action Items

1. Rotate exposed-looking Google Maps, OpenAI, and HubSpot keys.
2. Configure production MySQL and real production env vars in Render.
3. Run one manual browser QA pass against the deployed Vercel/Render environment.
4. Add object storage if user-uploaded media becomes production-critical.
