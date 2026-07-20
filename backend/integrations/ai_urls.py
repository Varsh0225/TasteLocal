from django.urls import path

from integrations.views import FoodAssistantChatView, RecommendationView, SmartItineraryView

urlpatterns = [
    path("recommendations/", RecommendationView.as_view(), name="ai-recommendations"),
    path("itinerary/", SmartItineraryView.as_view(), name="ai-itinerary"),
    path("chat/", FoodAssistantChatView.as_view(), name="ai-chat"),
]
