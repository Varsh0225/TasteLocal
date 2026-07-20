from rest_framework import serializers

from listings.models import Category, FoodListing
from vendors.models import VendorProfile
from vendors.serializers import VendorProfileSerializer


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name"]


class FoodListingSerializer(serializers.ModelSerializer):
    vendor = VendorProfileSerializer(read_only=True)
    vendor_id = serializers.PrimaryKeyRelatedField(
        queryset=VendorProfile.objects.all(), source="vendor", write_only=True, required=False
    )
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all(), source="category", write_only=True)

    class Meta:
        model = FoodListing
        fields = [
            "id",
            "vendor",
            "vendor_id",
            "title",
            "description",
            "category",
            "category_id",
            "price",
            "location",
            "images",
            "latitude",
            "longitude",
            "rating_avg",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "rating_avg", "created_at", "updated_at"]

    def validate(self, attrs):
        request = self.context["request"]
        if request.user.role == "VENDOR":
            if not hasattr(request.user, "vendor_profile"):
                raise serializers.ValidationError("Vendor profile is required before creating listings.")
            attrs["vendor"] = request.user.vendor_profile
        elif request.user.role == "ADMIN" and self.instance is None and "vendor" not in attrs:
            raise serializers.ValidationError({"vendor_id": "Admin listing creation requires vendor_id."})
        return attrs
