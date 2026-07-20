from django.db.models import Min, Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from .models import Hotel, Room, RoomBooking
from .serializers import HotelSerializer, RoomBookingSerializer, RoomSerializer
from users.models import UserRole


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 6
    page_size_query_param = "page_size"
    max_page_size = 50


class HotelViewSet(viewsets.ModelViewSet):
    serializer_class = HotelSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        queryset = Hotel.objects.prefetch_related("rooms").annotate(
            lowest_room_price=Min("rooms__price")
        )
        search = self.request.query_params.get("search")
        city = self.request.query_params.get("city")
        min_price = self.request.query_params.get("min_price")
        max_price = self.request.query_params.get("max_price")
        min_rating = self.request.query_params.get("min_rating")
        ordering = self.request.query_params.get("ordering", "name")

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(city__icontains=search)
                | Q(description__icontains=search)
                | Q(address__icontains=search)
            )
        if city:
            queryset = queryset.filter(city__iexact=city)
        if min_price:
            queryset = queryset.filter(rooms__price__gte=min_price)
        if max_price:
            queryset = queryset.filter(rooms__price__lte=max_price)
        if min_rating:
            queryset = queryset.filter(rating__gte=min_rating)

        allowed_ordering = {
            "name": "name",
            "-name": "-name",
            "rating": "rating",
            "-rating": "-rating",
            "price": "lowest_room_price",
            "-price": "-lowest_room_price",
        }
        return queryset.order_by(allowed_ordering.get(ordering, "name")).distinct()


class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.select_related("hotel").all()
    serializer_class = RoomSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    pagination_class = StandardResultsSetPagination


class RoomBookingViewSet(viewsets.ModelViewSet):
    serializer_class = RoomBookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = RoomBooking.objects.select_related("user", "room", "room__hotel")
        if self.request.user.role == UserRole.ADMIN:
            return queryset.order_by("-created_at")
        return queryset.filter(user=self.request.user).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["patch"], url_path="status")
    def update_status(self, request, pk=None):
        if request.user.role != UserRole.ADMIN:
            return Response(
                {"detail": "Only an admin can update room booking status."},
                status=status.HTTP_403_FORBIDDEN,
            )

        booking = self.get_object()
        status_value = request.data.get("status")
        valid_statuses = [choice[0] for choice in RoomBooking.STATUS]
        if status_value not in valid_statuses:
            return Response(
                {"status": "Invalid room booking status."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        booking.status = status_value
        if status_value in ["Approved", "CONFIRMED"]:
            booking.booking_status = "CONFIRMED"
        elif status_value in ["Rejected", "CANCELLED"]:
            booking.booking_status = "CANCELLED"
        booking.save(update_fields=["status", "booking_status"])
        return Response(self.get_serializer(booking).data)
