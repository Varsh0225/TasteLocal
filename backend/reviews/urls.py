from django.urls import path

from reviews.views import ListingReviewListView, ReviewCreateView

urlpatterns = [
    path("", ReviewCreateView.as_view(), name="review-create"),
    path("<int:listing_id>/", ListingReviewListView.as_view(), name="listing-reviews"),
]
