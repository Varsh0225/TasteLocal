from django.urls import path

from integrations.views import (
    CRMLeadListView,
    DistanceView,
    FoodAssistantChatView,
    HubSpotContactView,
    HubSpotSyncView,
    NearbyFoodPlacesView,
    RecommendationView,
    SmartItineraryView,
)

urlpatterns = [
    path("maps/nearby/", NearbyFoodPlacesView.as_view(), name="nearby-food-places"),
    path("maps/distance/", DistanceView.as_view(), name="listing-distance"),
    path("openai/recommendations/", RecommendationView.as_view(), name="ai-recommendations"),
    path("openai/itinerary/", SmartItineraryView.as_view(), name="ai-itinerary"),
    path("openai/chat/", FoodAssistantChatView.as_view(), name="ai-chat"),
    path("hubspot/contact/", HubSpotContactView.as_view(), name="hubspot-contact"),
    path("hubspot-sync/", HubSpotSyncView.as_view(), name="hubspot-sync"),
    path("leads/", CRMLeadListView.as_view(), name="crm-leads"),
]
