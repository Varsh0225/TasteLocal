from rest_framework import serializers

from .models import Hotel, Room, RoomBooking


class RoomSerializer(serializers.ModelSerializer):

    hotel_name = serializers.CharField(
        source="hotel.name",
        read_only=True
    )

    hotel_image = serializers.URLField(
        source="hotel.image",
        read_only=True
    )

    hotel_city = serializers.CharField(
        source="hotel.city",
        read_only=True
    )


    class Meta:
        model = Room

        fields = [
            "id",
            "hotel",
            "hotel_name",
            "hotel_image",
            "hotel_city",
            "room_type",
            "price",
            "capacity",
            "available",
        ]



class HotelSerializer(serializers.ModelSerializer):

    rooms = RoomSerializer(
        many=True,
        read_only=True
    )

    available_rooms = serializers.SerializerMethodField()

    lowest_price = serializers.SerializerMethodField()


    class Meta:

        model = Hotel

        fields = [
            "id",
            "name",
            "city",
            "address",
            "description",
            "image",
            "rating",
            "amenities",
            "latitude",
            "longitude",
            "rooms",
            "available_rooms",
            "lowest_price",
        ]


    def get_available_rooms(self,obj):

        return obj.rooms.filter(
            available=True
        ).count()



    def get_lowest_price(self,obj):

        room = (
            obj.rooms
            .filter(available=True)
            .order_by("price")
            .first()
        )

        return room.price if room else None





class RoomBookingSerializer(serializers.ModelSerializer):

    room = RoomSerializer(
        read_only=True
    )


    room_id = serializers.PrimaryKeyRelatedField(

        queryset=Room.objects.filter(
            available=True
        ),

        source="room",

        write_only=True
    )


    user_email = serializers.EmailField(
        source="user.email",
        read_only=True
    )


    user_name = serializers.CharField(
        source="user.name",
        read_only=True
    )



    class Meta:

        model = RoomBooking


        fields = [

            "id",

            "user",

            "user_name",

            "user_email",

            "room",

            "room_id",

            "check_in",

            "check_out",

            "guests",

            "status",

            "booking_id",

            "booking_status",

            "payment_status",

            "payment_reference",

            "total_amount",

            "created_at",

        ]


        read_only_fields = [

            "user",

            "status",

            "booking_id",

            "booking_status",

            "payment_status",

            "payment_reference",

            "total_amount",

            "created_at",

        ]



    def validate(self,attrs):

        room = attrs.get("room")


        check_in = attrs.get(
            "check_in"
        )

        check_out = attrs.get(
            "check_out"
        )


        guests = attrs.get(
            "guests"
        )


        # checkout validation

        if check_in and check_out:

            if check_out <= check_in:

                raise serializers.ValidationError({

                    "check_out":
                    "Check out date must be after check in date."

                })



        # guest validation

        if room and guests:

            if guests > room.capacity:

                raise serializers.ValidationError({

                    "guests":
                    "Guests exceed room capacity."

                })


        return attrs