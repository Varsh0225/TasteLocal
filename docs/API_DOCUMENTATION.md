# TasteLocal API Documentation

Base URL: `/api`

Authentication: send `Authorization: Bearer <access_token>` for protected endpoints.

Common errors:

- `400`: invalid request body or query params.
- `401`: missing/expired token.
- `403`: authenticated user has the wrong role.
- `404`: object not found or not visible to the current user.
- `429`: external provider rate limit.
- `503`: external provider unavailable or not configured.

## Auth

### POST `/auth/register/`

Auth: public.

Request:

```json
{"name":"Tourist One","email":"tourist@example.com","password":"StrongPass123!","role":"TOURIST"}
```

Response `201`:

```json
{"refresh":"...","access":"...","user":{"id":1,"name":"Tourist One","email":"tourist@example.com","role":"TOURIST","is_verified":false,"created_at":"2026-07-04T00:00:00Z"}}
```

Errors: `400` for duplicate email, weak password, or `ADMIN` role registration.

### POST `/auth/login/`

Auth: public.

Request:

```json
{"email":"tourist@example.com","password":"StrongPass123!"}
```

Response `200`: same token payload as register. Errors: `400` invalid credentials.

### POST `/auth/logout/`

Auth: JWT.

Request:

```json
{"refresh":"<refresh_token>"}
```

Response `204`. Errors: `400` missing refresh token.

### POST `/auth/token/refresh/`

Auth: public.

Request:

```json
{"refresh":"<refresh_token>"}
```

Response:

```json
{"access":"<new_access_token>","refresh":"<rotated_refresh_token>"}
```

### GET `/auth/profile/`

Auth: JWT.

Response:

```json
{"id":1,"name":"Tourist One","email":"tourist@example.com","role":"TOURIST","is_verified":false,"created_at":"2026-07-04T00:00:00Z"}
```

### POST `/auth/google/`

Auth: public.

Request:

```json
{"id_token":"<google-id-token>"}
```

Response `200`: token payload. Errors: `400` invalid token, `503` Google OAuth not configured.

### GET `/auth/admin/users/`

Auth: Admin JWT.

Response:

```json
[{"id":1,"name":"Tourist One","email":"tourist@example.com","role":"TOURIST","is_verified":false,"created_at":"2026-07-04T00:00:00Z"}]
```

## Vendors

### GET `/vendors/profile/`

Auth: Vendor JWT.

Response:

```json
{"id":1,"user":2,"user_email":"vendor@example.com","business_name":"Katong Laksa House","description":"Family-run laksa experience.","location":"Katong","contact_info":"vendor@example.com","rating":"0.00"}
```

### POST `/vendors/profile/`

Auth: Vendor JWT.

Request:

```json
{"business_name":"Katong Laksa House","description":"Family-run laksa experience.","location":"Katong","contact_info":"vendor@example.com"}
```

Response `201`: vendor profile. Errors: `400` profile already exists.

### PATCH `/vendors/profile/`

Auth: Vendor JWT.

Request:

```json
{"description":"Updated description"}
```

Response `200`: updated vendor profile.

### GET `/vendors/admin/vendors/`

Auth: Admin JWT.

Response:

```json
[{"id":1,"user":2,"user_email":"vendor@example.com","business_name":"Katong Laksa House","description":"...","location":"Katong","contact_info":"vendor@example.com","rating":"0.00"}]
```

## Listings

### GET `/listings/categories/`

Auth: public.

Response:

```json
[{"id":1,"name":"Street Food"}]
```

### GET `/listings/categories/{id}/`

Auth: public. Response: category object.

### GET `/listings/`

Auth: public. Admin users can see inactive listings. Supports `category`, `is_active`, `search`, and `ordering`.

Response:

```json
[{"id":1,"vendor":{"id":1,"business_name":"Katong Laksa House"},"title":"Laksa Trail","description":"Taste local laksa.","category":{"id":1,"name":"Street Food"},"price":"18.00","location":"Katong","images":[],"latitude":"1.305000","longitude":"103.905000","rating_avg":"0.00","is_active":true,"created_at":"2026-07-04T00:00:00Z","updated_at":"2026-07-04T00:00:00Z"}]
```

### POST `/listings/`

Auth: Vendor or Admin JWT.

Request:

```json
{"title":"Satay Evening","description":"Guided satay tasting.","category_id":1,"price":"22.00","location":"Lau Pa Sat","images":[],"latitude":"1.280000","longitude":"103.850000","is_active":true}
```

Admin-created listings must include `vendor_id`. Response `201`: listing object. Errors: `400` missing category/vendor, `403` wrong role.

### GET `/listings/{id}/`

Auth: public. Response: listing object.

### PUT/PATCH `/listings/{id}/`

Auth: listing owner vendor or admin.

Request:

```json
{"price":"20.00","is_active":true}
```

Response: updated listing.

### DELETE `/listings/{id}/`

Auth: listing owner vendor or admin. Response `204`.

## Bookings

### GET `/bookings/`

Auth: JWT. Tourists see own bookings, vendors see bookings for own listings, admins see all.

Response:

```json
[{"id":1,"user":3,"listing":{"id":1,"title":"Laksa Trail"},"date":"2026-07-20","time":"12:30:00","people_count":2,"status":"PENDING","created_at":"2026-07-04T00:00:00Z"}]
```

### POST `/bookings/`

Auth: Tourist JWT.

Request:

```json
{"listing_id":1,"date":"2026-07-20","time":"12:30:00","people_count":2}
```

Response `201`: booking object. Errors: `403` non-tourist, `400` invalid people count.

### GET `/bookings/{id}/`

Auth: owner tourist, listing vendor, or admin. Response: booking object.

### PATCH `/bookings/{id}/`

Auth: owner context through viewset; fields are limited by serializer. Prefer status endpoint for approvals.

### PATCH `/bookings/{id}/status/`

Auth: listing vendor or admin.

Request:

```json
{"status":"APPROVED"}
```

Response: booking object. Errors: `400` if status is not `APPROVED` or `REJECTED`.

## Reviews

### POST `/reviews/`

Auth: Tourist JWT.

Request:

```json
{"listing_id":1,"rating":5,"comment":"Excellent local experience."}
```

Response `201`:

```json
{"id":1,"user":3,"user_name":"Tourist One","listing_id":1,"rating":5,"comment":"Excellent local experience.","created_at":"2026-07-04T00:00:00Z"}
```

Errors: `400` duplicate review, `403/400` non-tourist role.

### GET `/reviews/{listing_id}/`

Auth: public.

Response:

```json
[{"id":1,"user":3,"user_name":"Tourist One","listing_id":1,"rating":5,"comment":"Excellent local experience.","created_at":"2026-07-04T00:00:00Z"}]
```

## Favorites

### GET `/favorites/`

Auth: JWT. Tourists see own favorites; admins see all.

Response:

```json
[{"id":1,"user":3,"listing":{"id":1,"title":"Laksa Trail"},"created_at":"2026-07-04T00:00:00Z"}]
```

### POST `/favorites/`

Auth: JWT.

Request:

```json
{"listing_id":1}
```

Response `201`: favorite object.

### DELETE `/favorites/{id}/`

Auth: owner or admin by queryset visibility. Response `204`.

## Itinerary

### GET `/itinerary/`

Auth: JWT. Users see own itineraries; admins see all.

Response:

```json
[{"id":1,"user":3,"listings":[{"id":1,"title":"Laksa Trail"}],"date_created":"2026-07-04T00:00:00Z"}]
```

### POST `/itinerary/`

Auth: JWT.

Request:

```json
{"listing_ids":[1,2]}
```

Response `201`: itinerary object.

### DELETE `/itinerary/{id}/`

Auth: owner or admin by queryset visibility. Response `204`.

## Maps

### GET `/maps/nearby/`

Auth: public.

Query: `latitude`, `longitude`, optional `radius`.

Response:

```json
{"listings":[],"places":[],"external_error":"Nearby Google places are temporarily unavailable."}
```

### GET `/maps/distance/`

Auth: public.

Query: `latitude`, `longitude`, optional `listing_id`.

Response:

```json
{"distances":[{"listing":{"id":1,"title":"Laksa Trail"},"distance_km":1.25}]}
```

## AI

### POST `/ai/recommendations/`

Auth: JWT.

Request:

```json
{"cuisine":"laksa","budget":"25.00","location":"Katong","category_id":1}
```

Response: AI recommendation payload with local listing context, or `503` provider error. Legacy prompt mode also accepts `{"prompt":"Find laksa near Katong"}`.

### POST `/ai/itinerary/`

Auth: JWT.

Request:

```json
{"duration_hours":4,"pace":"BALANCED","location":"Katong","budget":"50.00"}
```

Response: AI itinerary payload.

### POST `/ai/chat/`

Auth: JWT.

Request:

```json
{"message":"What should I eat near Katong?","latitude":"1.305000","longitude":"103.905000"}
```

Response: assistant chat payload.

## CRM And HubSpot

### POST `/integrations/hubspot/contact/`

Auth: public.

Request:

```json
{"email":"guest@example.com","firstname":"Guest","lastname":"User","message":"Interested in tours."}
```

Response `201`: HubSpot provider response. Errors: `400` missing email, `503` provider unavailable.

### POST `/crm/hubspot-sync/`

Auth: Admin or Vendor JWT.

Request:

```json
{"lead_id":1}
```

Response:

```json
{"synced":[{"id":1,"email":"tourist@example.com","sync_status":"SYNCED"}]}
```

### GET `/crm/leads/`

Auth: Admin or Vendor JWT.

Response:

```json
[{"id":1,"name":"Tourist One","email":"tourist@example.com","role":"TOURIST","activity_type":"BOOKING_INQUIRY","purpose":"Booking inquiry.","source":"TasteLocal","hubspot_contact_id":"","hubspot_note_id":"","sync_status":"PENDING","sync_error":"","created_at":"2026-07-04T00:00:00Z","updated_at":"2026-07-04T00:00:00Z"}]
```

## Compatibility Aliases

The backend also exposes integration routes under `/integrations/maps/*`, `/integrations/openai/*`, and `/integrations/hubspot-sync/` for compatibility with earlier route grouping.
