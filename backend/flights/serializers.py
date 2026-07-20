from rest_framework import serializers
from .models import Flight, FlightBooking


class FlightSerializer(serializers.ModelSerializer):
    destination = serializers.CharField(
        source="arrival_city",
        read_only=True
    )
    date = serializers.DateTimeField(source="departure", read_only=True)

    class Meta:
        model = Flight
        fields = [
            "id",
            "airline",
            "airline_logo",
            "flight_number",
            "departure_city",
            "arrival_city",
            "destination",
            "departure",
            "arrival",
            "duration",
            "date",
            "available_seats",
            "price"
        ]


class FlightBookingSerializer(serializers.ModelSerializer):

    flight = FlightSerializer(read_only=True)

    flight_id = serializers.PrimaryKeyRelatedField(
        queryset=Flight.objects.all(),
        source="flight",
        write_only=True
    )

    user_email = serializers.EmailField(source="user.email", read_only=True)
    user_name = serializers.CharField(source="user.name", read_only=True)

    def validate(self, attrs):
        flight = attrs.get("flight") or getattr(self.instance, "flight", None)
        passengers = attrs.get("passengers", getattr(self.instance, "passengers", None))
        if passengers is not None and passengers < 1:
            raise serializers.ValidationError({"passengers": "Passengers must be at least 1."})
        if flight and passengers and passengers > flight.available_seats:
            raise serializers.ValidationError({"passengers": "Not enough seats are available."})
        return attrs

    class Meta:
        model = FlightBooking
        fields = [
            "id",
            "user",
            "user_name",
            "user_email",
            "flight",
            "flight_id",
            "passengers",
            "status",
            "booking_id",
            "booking_status",
            "payment_status",
            "payment_reference",
            "total_amount",
            "created_at",
        ]

        read_only_fields = (
            "user",
            "status",
            "booking_id",
            "booking_status",
            "payment_status",
            "payment_reference",
            "total_amount",
            "created_at",
        )
