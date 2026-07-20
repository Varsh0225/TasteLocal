from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    FlightViewSet,
    FlightBookingViewSet,
)

router = DefaultRouter()

router.register(
    "flights",
    FlightViewSet,
    basename="flights"
)

router.register(
    "flight-bookings",
    FlightBookingViewSet,
    basename="flight-bookings"
)

urlpatterns = [
    path("", include(router.urls)),
]