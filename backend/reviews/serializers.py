from rest_framework import serializers

from listings.models import FoodListing
from reviews.models import Review


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.name", read_only=True)
    listing_id = serializers.PrimaryKeyRelatedField(queryset=FoodListing.objects.filter(is_active=True), source="listing")

    class Meta:
        model = Review
        fields = ["id", "user", "user_name", "listing_id", "rating", "comment", "created_at"]
        read_only_fields = ["id", "user", "user_name", "created_at"]

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)

    def validate(self, attrs):
        user = self.context["request"].user
        if user.role != "TOURIST":
            raise serializers.ValidationError("Only tourists can create reviews.")
        if Review.objects.filter(user=user, listing=attrs["listing"]).exists():
            raise serializers.ValidationError("You have already reviewed this listing.")
        return attrs
