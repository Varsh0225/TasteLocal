from rest_framework import serializers

from itinerary.models import Itinerary

from listings.models import FoodListing
from listings.serializers import FoodListingSerializer


from flights.serializers import FlightSerializer
from flights.models import Flight


from attractions.serializers import AttractionSerializer
from attractions.models import Attraction

from hotels.serializers import RoomSerializer
from hotels.models import Room



class ItinerarySerializer(serializers.ModelSerializer):


    listings = FoodListingSerializer(
        many=True,
        read_only=True
    )


    listing_ids = serializers.PrimaryKeyRelatedField(
        queryset=FoodListing.objects.filter(
            is_active=True
        ),
        source="listings",
        many=True,
        write_only=True,
        required=False
    )


    flights=FlightSerializer(
        many=True,
        read_only=True
    )


    flight_ids=serializers.PrimaryKeyRelatedField(
        queryset=Flight.objects.all(),
        source="flights",
        many=True,
        write_only=True,
        required=False
    )



    attractions=AttractionSerializer(
        many=True,
        read_only=True
    )


    attraction_ids=serializers.PrimaryKeyRelatedField(
        queryset=Attraction.objects.all(),
        source="attractions",
        many=True,
        write_only=True,
        required=False
    )


    rooms=RoomSerializer(
        many=True,
        read_only=True
    )


    room_ids=serializers.PrimaryKeyRelatedField(
        queryset=Room.objects.filter(
            available=True
        ),
        source="rooms",
        many=True,
        write_only=True,
        required=False
    )



    class Meta:

        model=Itinerary

        fields=[
            "id",
            "title",
            "listings",
            "listing_ids",
            "flights",
            "flight_ids",
            "attractions",
            "attraction_ids",
            "rooms",
            "room_ids",
            "total_cost",
            "date_created"
        ]

        read_only_fields=[
            "id",
            "total_cost",
            "date_created"
        ]



    def create(self,validated_data):

        listings=validated_data.pop(
            "listings",
            []
        )


        flights=validated_data.pop(
            "flights",
            []
        )


        attractions=validated_data.pop(
            "attractions",
            []
        )

        rooms=validated_data.pop(
            "rooms",
            []
        )

        validated_data["total_cost"] = (
            sum(item.price for item in listings)
            + sum(item.price for item in flights)
            + sum(item.ticket_price for item in attractions)
            + sum(item.price for item in rooms)
        )

        itinerary=Itinerary.objects.create(
            user=self.context["request"].user,
            **validated_data
        )


        itinerary.listings.set(
            listings
        )


        itinerary.flights.set(
            flights
        )


        itinerary.attractions.set(
            attractions
        )

        itinerary.rooms.set(
            rooms
        )


        return itinerary
