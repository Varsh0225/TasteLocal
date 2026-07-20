from django.urls import include, path
from rest_framework.routers import DefaultRouter

from itinerary.views import ItineraryViewSet

router = DefaultRouter()
router.register("", ItineraryViewSet, basename="itinerary")

urlpatterns = [path("", include(router.urls))]
