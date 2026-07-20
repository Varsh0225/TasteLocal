from django.urls import path

from listings.views import CategoryViewSet, FoodListingViewSet

listing_list = FoodListingViewSet.as_view({"get": "list", "post": "create"})
listing_detail = FoodListingViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})
category_list = CategoryViewSet.as_view({"get": "list"})
category_detail = CategoryViewSet.as_view({"get": "retrieve"})

urlpatterns = [
    path("categories/", category_list, name="category-list"),
    path("categories/<int:pk>/", category_detail, name="category-detail"),
    path("", listing_list, name="listing-list"),
    path("<int:pk>/", listing_detail, name="listing-detail"),
]
