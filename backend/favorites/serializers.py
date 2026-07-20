from rest_framework import serializers

from favorites.models import Favorite
from listings.models import FoodListing
from listings.serializers import FoodListingSerializer


class FavoriteSerializer(serializers.ModelSerializer):
    listing = FoodListingSerializer(read_only=True)
    listing_id = serializers.PrimaryKeyRelatedField(
        queryset=FoodListing.objects.filter(is_active=True), source="listing", write_only=True
    )

    class Meta:
        model = Favorite
        fields = ["id", "user", "listing", "listing_id", "created_at"]
        read_only_fields = ["id", "user", "created_at"]

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        favorite, _ = Favorite.objects.get_or_create(**validated_data)
        return favorite
