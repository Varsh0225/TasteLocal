from django.urls import path

from integrations.views import DistanceView, NearbyFoodPlacesView

urlpatterns = [
    path("nearby/", NearbyFoodPlacesView.as_view(), name="nearby-food-places"),
    path("distance/", DistanceView.as_view(), name="listing-distance"),
]
