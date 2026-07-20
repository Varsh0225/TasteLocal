from rest_framework import permissions, viewsets

from listings.models import Category, FoodListing
from listings.serializers import CategorySerializer, FoodListingSerializer
from users.models import UserRole
from utils.permissions import ReadOnlyOrVendorOwnerOrAdmin


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


class FoodListingViewSet(viewsets.ModelViewSet):
    serializer_class = FoodListingSerializer
    permission_classes = [ReadOnlyOrVendorOwnerOrAdmin]
    filterset_fields = ["category", "is_active"]
    search_fields = ["title", "description", "location", "category__name"]
    ordering_fields = ["price", "rating_avg", "created_at"]

    def get_queryset(self):
        queryset = FoodListing.objects.select_related("vendor", "vendor__user", "category")
        if self.request.user.is_authenticated and self.request.user.role == UserRole.ADMIN:
            return queryset
        return queryset.filter(is_active=True)
