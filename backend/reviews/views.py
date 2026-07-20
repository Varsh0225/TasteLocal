from rest_framework import generics, permissions

from reviews.models import Review
from reviews.serializers import ReviewSerializer


class ReviewCreateView(generics.CreateAPIView):
    serializer_class = ReviewSerializer


class ListingReviewListView(generics.ListAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Review.objects.select_related("user", "listing").filter(listing_id=self.kwargs["listing_id"])
