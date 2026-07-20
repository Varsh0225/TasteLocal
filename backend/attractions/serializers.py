from rest_framework import serializers

from .models import (
    Attraction,
    AttractionBooking
)



class AttractionSerializer(serializers.ModelSerializer):
    price = serializers.DecimalField(
        source="ticket_price",
        max_digits=8,
        decimal_places=2,
        read_only=True
    )

    class Meta:

        model = Attraction

        fields = [
            "id",
            "name",
            "city",
            "country",
            "category",
            "description",
            "image",
            "address",
            "latitude",
            "longitude",
            "opening_time",
            "closing_time",
            "ticket_price",
            "price",
            "rating",
            "created_at"
        ]




class AttractionBookingSerializer(serializers.ModelSerializer):


    attraction = AttractionSerializer(
        read_only=True
    )


    attraction_id = serializers.PrimaryKeyRelatedField(

        queryset=Attraction.objects.all(),

        source="attraction",

        write_only=True

    )


    class Meta:

        model = AttractionBooking

        fields = [

            "id",

            "user",

            "attraction",

            "attraction_id",

            "visit_date",

            "people_count",

            "total_price",

            "status",

            "created_at"

        ]


        read_only_fields = [

            "user",

            "total_price",

            "status",

            "created_at"

        ]
