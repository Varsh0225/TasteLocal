from decimal import Decimal
import uuid

from rest_framework import status
from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from bookings.models import Booking, BookingStatus, PaymentStatus
from bookings.serializers import BookingSerializer
from flights.models import FlightBooking
from flights.serializers import FlightBookingSerializer
from hotels.models import RoomBooking
from hotels.serializers import RoomBookingSerializer
from payments.models import Payment
from payments.serializers import PaymentSerializer
from users.models import UserRole
from itinerary.models import Itinerary


def payment_reference():
    return f"PAY-{uuid.uuid4().hex[:12].upper()}"


def booking_history_item(kind, booking):
    if kind == "FOOD":
        # Legacy booking rows predate the relational listing_id column. Keep
        # them visible in history instead of failing the entire endpoint.
        listing = booking.listing if booking.listing_id else None
        title = listing.title if listing else "Legacy food booking"
        amount = booking.total_amount or (
            Decimal(listing.price) * Decimal(booking.people_count)
            if listing else Decimal(0)
        )
        details = {
            "date": booking.date,
            "time": booking.time,
            "people_count": booking.people_count,
            "location": listing.location if listing else "",
        }
    elif kind == "HOTEL":
        title = f"{booking.room.hotel.name} - {booking.room.room_type}"
        amount = booking.total_amount
        details = {
            "check_in": booking.check_in,
            "check_out": booking.check_out,
            "guests": booking.guests,
            "city": booking.room.hotel.city,
        }
    else:
        title = f"{booking.flight.airline} {booking.flight.flight_number}"
        amount = booking.total_amount
        details = {
            "departure_city": booking.flight.departure_city,
            "arrival_city": booking.flight.arrival_city,
            "departure": booking.flight.departure,
            "passengers": booking.passengers,
        }

    return {
        "id": f"{kind}-{booking.id}",
        "booking_type": kind,
        "title": title,
        "booking_id": booking.booking_id,
        "payment_reference": booking.payment_reference,
        "amount": amount,
        "payment_status": booking.payment_status,
        "booking_status": booking.booking_status,
        "status": booking.status,
        "created_at": booking.created_at,
        "details": details,
    }


class DemoPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != UserRole.TOURIST:
            return Response(
                {"detail": "Only tourists can complete demo payments."},
                status=status.HTTP_403_FORBIDDEN,
            )

        booking_type = str(request.data.get("booking_type", "")).upper()
        reference = payment_reference()

        if booking_type == "FOOD":
            booking, amount, details, booking_data = self.create_food_booking(
                request,
                reference,
            )
        elif booking_type == "HOTEL":
            booking, amount, details, booking_data = self.create_hotel_booking(
                request,
                reference,
            )
        elif booking_type == "FLIGHT":
            booking, amount, details, booking_data = self.create_flight_booking(
                request,
                reference,
            )
        elif booking_type == "ITINERARY":
            return self.pay_itinerary(request, reference)
        else:
            return Response(
                {"booking_type": "Use FOOD, HOTEL, or FLIGHT."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        payment = Payment.objects.create(
            user=request.user,
            payment_reference=reference,
            amount=amount,
            booking_type=booking_type,
            booking_id=booking.booking_id,
            booking_details=details,
            status="PAID",
        )

        return Response(
            {
                "message": "Demo payment completed.",
                "booking_type": booking_type,
                "booking_id": booking.booking_id,
                "payment_reference": payment.payment_reference,
                "amount": payment.amount,
                "date": payment.created,
                "payment_status": "PAID",
                "booking_status": "CONFIRMED",
                "booking": booking_data,
                "payment": PaymentSerializer(payment).data,
            },
            status=status.HTTP_201_CREATED,
        )

    def pay_itinerary(self, request, reference):
        """Record a payment for a saved trip package.

        Individual food/hotel/flight reservations still use their dedicated
        checkout flows because they require dates and passenger details.
        """
        itinerary_id = request.data.get("itinerary_id")
        if not itinerary_id:
            return Response({"itinerary_id": "A saved itinerary is required."}, status=400)
        itinerary = Itinerary.objects.prefetch_related("listings", "flights", "rooms").filter(
            pk=itinerary_id, user=request.user
        ).first()
        if not itinerary:
            return Response({"detail": "Saved itinerary not found."}, status=404)

        amount = itinerary.total_cost
        details = {
            "title": itinerary.title,
            "foods": [item.title for item in itinerary.listings.all()],
            "flights": [f"{item.airline} {item.flight_number}" for item in itinerary.flights.all()],
            "rooms": [f"{item.hotel.name} - {item.room_type}" for item in itinerary.rooms.select_related("hotel")],
        }
        payment = Payment.objects.create(
            user=request.user,
            payment_reference=reference,
            amount=amount,
            booking_type="ITINERARY",
            booking_id=f"ITIN-{itinerary.id}",
            booking_details=details,
            status="PAID",
        )
        return Response({
            "message": "Itinerary payment completed.",
            "booking_type": "ITINERARY",
            "booking_id": payment.booking_id,
            "payment_reference": payment.payment_reference,
            "amount": payment.amount,
            "date": payment.created,
            "payment_status": "PAID",
            "booking_status": "CONFIRMED",
            "payment": PaymentSerializer(payment).data,
        }, status=status.HTTP_201_CREATED)

    def create_food_booking(self, request, reference):
        serializer = BookingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        listing = serializer.validated_data["listing"]
        people_count = serializer.validated_data["people_count"]
        amount = Decimal(listing.price) * Decimal(people_count)
        booking = serializer.save(
            user=request.user,
            status=BookingStatus.CONFIRMED,
            booking_status=BookingStatus.CONFIRMED,
            payment_status=PaymentStatus.PAID,
            payment_reference=reference,
            total_amount=amount,
        )
        details = {
            "listing": listing.title,
            "date": str(booking.date),
            "time": str(booking.time),
            "people_count": booking.people_count,
        }
        return booking, amount, details, BookingSerializer(booking).data

    def create_hotel_booking(self, request, reference):
        serializer = RoomBookingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        room = serializer.validated_data["room"]
        check_in = serializer.validated_data["check_in"]
        check_out = serializer.validated_data["check_out"]
        nights = max((check_out - check_in).days, 1)
        amount = Decimal(room.price) * Decimal(nights)
        booking = serializer.save(
            user=request.user,
            status="CONFIRMED",
            booking_status="CONFIRMED",
            payment_status="PAID",
            payment_reference=reference,
            total_amount=amount,
        )
        details = {
            "hotel": room.hotel.name,
            "room_type": room.room_type,
            "check_in": str(booking.check_in),
            "check_out": str(booking.check_out),
            "guests": booking.guests,
            "nights": nights,
        }
        return booking, amount, details, RoomBookingSerializer(booking).data

    def create_flight_booking(self, request, reference):
        serializer = FlightBookingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        flight = serializer.validated_data["flight"]
        passengers = serializer.validated_data["passengers"]
        amount = Decimal(flight.price) * Decimal(passengers)
        booking = serializer.save(
            user=request.user,
            status="CONFIRMED",
            booking_status="CONFIRMED",
            payment_status="PAID",
            payment_reference=reference,
            total_amount=amount,
        )
        flight.available_seats = max(flight.available_seats - passengers, 0)
        flight.save(update_fields=["available_seats"])
        details = {
            "airline": flight.airline,
            "flight_number": flight.flight_number,
            "departure_city": flight.departure_city,
            "arrival_city": flight.arrival_city,
            "departure": flight.departure.isoformat(),
            "passengers": passengers,
        }
        return booking, amount, details, FlightBookingSerializer(booking).data


class PaymentHistoryView(ListAPIView):
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Payment.objects.select_related("user").order_by("-created")
        if self.request.user.role == UserRole.ADMIN:
            return queryset
        return queryset.filter(user=self.request.user)


class BookingHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        food = Booking.objects.select_related("listing").filter(user=request.user)
        rooms = RoomBooking.objects.select_related("room", "room__hotel").filter(
            user=request.user
        )
        flights = FlightBooking.objects.select_related("flight").filter(
            user=request.user
        )
        itinerary_payments = Payment.objects.filter(
            user=request.user, booking_type="ITINERARY"
        )
        items = (
            [booking_history_item("FOOD", booking) for booking in food]
            + [booking_history_item("HOTEL", booking) for booking in rooms]
            + [booking_history_item("FLIGHT", booking) for booking in flights]
            + [{
                "id": f"ITINERARY-{payment.id}",
                "booking_type": "ITINERARY",
                "title": payment.booking_details.get("title", "TasteLocal itinerary"),
                "booking_id": payment.booking_id,
                "payment_reference": payment.payment_reference,
                "amount": payment.amount,
                "payment_status": payment.status,
                "booking_status": "CONFIRMED" if payment.status == "PAID" else payment.status,
                "status": payment.status,
                "created_at": payment.created,
                "details": payment.booking_details,
            } for payment in itinerary_payments]
        )
        items.sort(key=lambda item: item["created_at"], reverse=True)
        return Response(items)
