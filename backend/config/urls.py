from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("users.urls")),
    path("api/vendors/", include("vendors.urls")),
    path("api/listings/", include("listings.urls")),
    path("api/bookings/", include("bookings.urls")),
    path("api/reviews/", include("reviews.urls")),
    path("api/itinerary/", include("itinerary.urls")),
    path("api/favorites/", include("favorites.urls")),
    path("api/integrations/", include("integrations.urls")),
    path("api/ai/", include("integrations.ai_urls")),
    path("api/maps/", include("integrations.maps_urls")),
    path("api/crm/", include("integrations.crm_urls")),
    path("api/", include("hotels.urls")),
    path("api/", include("flights.urls")),
    path("api/", include("attractions.urls")),
    path("api/payment/", include("payments.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
