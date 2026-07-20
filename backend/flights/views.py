from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from .models import Flight, FlightBooking
from .serializers import FlightBookingSerializer, FlightSerializer
from users.models import UserRole


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 6
    page_size_query_param = "page_size"
    max_page_size = 50


class FlightViewSet(viewsets.ModelViewSet):
    serializer_class = FlightSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        queryset = Flight.objects.all()
        search = self.request.query_params.get("search")
        departure_city = self.request.query_params.get("departure_city")
        arrival_city = self.request.query_params.get("arrival_city")
        airline = self.request.query_params.get("airline")
        min_price = self.request.query_params.get("min_price")
        max_price = self.request.query_params.get("max_price")
        min_seats = self.request.query_params.get("min_seats")
        ordering = self.request.query_params.get("ordering", "departure")

        if search:
            queryset = queryset.filter(
                Q(airline__icontains=search)
                | Q(flight_number__icontains=search)
                | Q(departure_city__icontains=search)
                | Q(arrival_city__icontains=search)
            )
        if departure_city:
            queryset = queryset.filter(departure_city__icontains=departure_city)
        if arrival_city:
            queryset = queryset.filter(arrival_city__icontains=arrival_city)
        if airline:
            queryset = queryset.filter(airline__icontains=airline)
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)
        if min_seats:
            queryset = queryset.filter(available_seats__gte=min_seats)

        allowed_ordering = {
            "departure": "departure",
            "-departure": "-departure",
            "price": "price",
            "-price": "-price",
            "airline": "airline",
            "-airline": "-airline",
        }
        return queryset.order_by(allowed_ordering.get(ordering, "departure"))


class FlightBookingViewSet(viewsets.ModelViewSet):
    serializer_class = FlightBookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = FlightBooking.objects.select_related("user", "flight")
        if self.request.user.role == UserRole.ADMIN:
            return queryset.order_by("-created_at")
        return queryset.filter(user=self.request.user).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["patch"], url_path="status")
    def update_status(self, request, pk=None):
        if request.user.role != UserRole.ADMIN:
            return Response(
                {"detail": "Only an admin can update flight booking status."},
                status=status.HTTP_403_FORBIDDEN,
            )

        booking = self.get_object()
        status_value = request.data.get("status")
        valid_statuses = [choice[0] for choice in FlightBooking.STATUS]
        if status_value not in valid_statuses:
            return Response(
                {"status": "Invalid flight booking status."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        booking.status = status_value
        if status_value in ["Confirmed", "CONFIRMED"]:
            booking.booking_status = "CONFIRMED"
        elif status_value in ["Cancelled", "CANCELLED"]:
            booking.booking_status = "CANCELLED"
        booking.save(update_fields=["status", "booking_status"])
        return Response(self.get_serializer(booking).data)
