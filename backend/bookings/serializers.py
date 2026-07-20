from rest_framework import serializers

from bookings.models import Booking, BookingStatus
from listings.models import FoodListing
from listings.serializers import FoodListingSerializer
from users.serializers import UserSerializer


class BookingSerializer(serializers.ModelSerializer):
    listing = FoodListingSerializer(read_only=True)
    user = UserSerializer(read_only=True)

    # Accept listing_id from the API request
    listing_id = serializers.PrimaryKeyRelatedField(
        queryset=FoodListing.objects.all(),
        source="listing",
        write_only=True
    )

    class Meta:
        model = Booking

        fields = [
            "id",
            "user",
            "listing",
            "listing_id",
            "date",
            "time",
            "people_count",
            "status",
            "booking_id",
            "booking_status",
            "payment_status",
            "payment_reference",
            "total_amount",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "user",
            "listing",
            "status",
            "booking_id",
            "booking_status",
            "payment_status",
            "payment_reference",
            "total_amount",
            "created_at",
        ]

    def validate_people_count(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "People count must be at least 1."
            )
        return value


class BookingStatusSerializer(serializers.ModelSerializer):

    class Meta:
        model = Booking

        fields = [
            "status",
        ]

    def validate_status(self, value):
        if value not in [
            BookingStatus.PENDING,
            BookingStatus.APPROVED,
            BookingStatus.REJECTED,
            BookingStatus.CONFIRMED,
            BookingStatus.CANCELLED,
        ]:
            raise serializers.ValidationError(
                "Invalid booking status."
            )

        return value
