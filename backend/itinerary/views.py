from rest_framework.permissions import IsAuthenticated
from rest_framework import viewsets
from users.models import UserRole
from .models import Itinerary
from .serializers import ItinerarySerializer

class ItineraryViewSet(viewsets.ModelViewSet):

    serializer_class=ItinerarySerializer

    permission_classes=[
        IsAuthenticated
    ]

    http_method_names=[
        "get",
        "post",
        "delete"
    ]


    def get_queryset(self):

        queryset=Itinerary.objects.prefetch_related(
            "listings",
            "flights",
            "attractions",
            "rooms"
        )


        if self.request.user.role == UserRole.ADMIN:

            return queryset


        return queryset.filter(
            user=self.request.user
        )
