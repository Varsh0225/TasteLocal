# TasteLocal Project Overview

## Business Objectives

TasteLocal is a local food tourism platform that helps tourists discover authentic food experiences while giving vendors a digital channel for discovery, bookings, reviews, and customer engagement. The backend must support secure authentication, vendor-managed listings, booking workflows, ratings, saved places, itinerary planning, and integrations with Google Maps, OpenAI, and HubSpot.

## Stakeholders

- Tourists need discovery, filtering, favorites, bookings, reviews, and itinerary planning.
- Vendors need listing management, booking approval, review visibility, and lead generation.
- Admins need user, vendor, listing, booking, review, and analytics oversight.
- Future frontend clients need stable REST APIs with JWT authentication and predictable response structures.

## Functional Requirements

- Users can register, log in, refresh tokens, log out, and view their profile.
- Google OAuth can create or log in tourist users from a verified Google identity token.
- Vendors can create and manage only their own listings.
- Tourists can browse active listings, book listings, review listings, save favorites, and create itineraries.
- Vendors and admins can approve or reject booking requests.
- Reviews update listing average ratings dynamically.
- External services support maps lookup, AI recommendations, and HubSpot contact creation when API keys are configured.

## Non-Functional Requirements

- Use Django, Django REST Framework, MySQL, Simple JWT, CORS, and environment-based secrets.
- Keep domain logic separated by app: users, vendors, listings, bookings, reviews, itinerary, favorites, integrations.
- Enforce role-based access control at API boundaries.
- Validate request payloads through serializers.
- Provide tests for authentication, permissions, listings, bookings, and ratings.

## MVP Scope

- Email/password JWT auth.
- Google OAuth login endpoint.
- Tourist, vendor, and admin roles.
- Vendor profiles and food listings.
- Booking creation and status management.
- Reviews and rating averages.
- Itinerary and favorite CRUD.
- Integration service wrappers.
- Seed data for one admin, two vendors, three categories, and five listings.

## User Roles And Permissions

- Tourist: browse listings, create bookings, create reviews, create itineraries, save favorites.
- Vendor: manage own vendor profile and listings, view bookings for own listings, approve or reject own listing bookings, view reviews.
- Admin: full Django admin access and API-level cross-system visibility where implemented.

## Agile Scrum Methodology

- Work in short backend increments: foundation, auth, listings, bookings, social features, integrations, hardening.
- Each sprint should end with runnable migrations, tests, and documented API changes.
- Definition of done: code implemented, migrations generated, tests added or updated, `manage.py check` passes, and behavior aligns with role rules.

## System Architecture

- REST API backend: Django + DRF.
- Persistence: MySQL in normal runtime, SQLite only for automated local tests.
- Authentication: Simple JWT and Google OAuth token verification.
- Integrations: isolated service modules for Google Maps, OpenAI, and HubSpot.
- Frontend readiness: CORS enabled and API routes namespaced under `/api/`.

## Folder Structure

```text
backend/
  config/
  users/
  vendors/
  listings/
  bookings/
  reviews/
  itinerary/
  favorites/
  integrations/
  utils/
  manage.py
docs/
  PROJECT_OVERVIEW.md
```

## Database Planning

- `users.User` is the custom email-based auth model.
- `vendors.VendorProfile` has a one-to-one relation to users.
- `listings.FoodListing` belongs to a vendor and category.
- `bookings.Booking` links tourists to listings with controlled status values.
- `reviews.Review` is unique per user/listing and drives listing rating average.
- `itinerary.Itinerary` links users to many listings.
- `favorites.Favorite` is unique per user/listing.

## Coding Standards

- Use serializers for validation and transformation.
- Keep permissions explicit and role-aware.
- Use environment variables for secrets and external API keys.
- Keep integration code isolated from view/controller code.
- Prefer focused tests around business rules and access control.

## UI/UX Requirements

- No frontend is built in this stage.
- API responses should be predictable for a future frontend.
- Listing data includes coordinates and image URL arrays for map and gallery UI support.
- Errors should be clear enough for frontend validation messages.

## Development Rules For Windsurf

- Do not build frontend in the backend foundation stage.
- Do not hardcode secrets.
- Do not fake third-party provider responses.
- Keep work scoped to the requested backend apps and API contracts.
- Run migrations, checks, and tests before handing off.

## Constraints And Assumptions

- MySQL must be available for normal development/runtime migrations.
- External API endpoints require real API keys before returning provider data.
- Google OAuth login expects an ID token from the frontend Google sign-in flow.
- Media upload storage is not implemented yet; listing images are stored as a JSON list of URLs.
- Analytics are expected to build on the current domain models in a later stage.
