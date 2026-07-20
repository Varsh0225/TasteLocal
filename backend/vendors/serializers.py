from rest_framework import serializers

from vendors.models import VendorProfile


class VendorProfileSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = VendorProfile
        fields = ["id", "user", "user_email", "business_name", "description", "location", "contact_info", "rating"]
        read_only_fields = ["id", "user", "user_email", "rating"]

class AdminVendorSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(
        source="user.name",
        read_only=True
    )

    user_email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    class Meta:
        model = VendorProfile
        fields = [
            "id",
            "user_name",
            "user_email",
            "business_name",
            "description",
            "location",
            "contact_info",
            "rating",
            "created_at",
        ]