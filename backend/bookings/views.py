from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response


from bookings.models import Booking
from bookings.models import BookingStatus
from bookings.serializers import (
    BookingSerializer,
    BookingStatusSerializer
)

from integrations.hubspot_service import track_lead

from users.models import UserRole



class BookingViewSet(viewsets.ModelViewSet):

    serializer_class = BookingSerializer

    queryset = Booking.objects.all()

    http_method_names = [
        "get",
        "post",
        "patch",
        "head",
        "options"
    ]


    def get_queryset(self):

        user = self.request.user

        queryset = Booking.objects.all()


        if user.role == UserRole.ADMIN:
            return queryset


        if user.role == UserRole.VENDOR:

            return queryset.filter(
                listing__vendor__user=user
            )


        return queryset.filter(
            user=user
        )



    # ==============================
    # CREATE BOOKING
    # ==============================

    def create(self, request, *args, **kwargs):

        if request.user.role != UserRole.TOURIST:

            return Response(
                {
                    "detail":
                    "Only tourists can create bookings."
                },
                status=status.HTTP_403_FORBIDDEN
            )


        serializer = self.get_serializer(
            data=request.data
        )


        serializer.is_valid(
            raise_exception=True
        )


        booking = serializer.save(
            user=request.user
        )


        # HubSpot tracking
        track_lead(
            user=request.user,
            activity_type="BOOKING",
            purpose=f"Booking created for {booking.listing.title}"
        )


        return Response(
            BookingSerializer(
                booking,
                context={
                    "request": request
                }
            ).data,
            status=status.HTTP_201_CREATED
        )



    # ==============================
    # UPDATE BOOKING STATUS
    # ==============================

    @action(
        detail=True,
        methods=["patch"],
        url_path="status"
    )
    def update_status(
        self,
        request,
        pk=None
    ):

        booking = self.get_object()


        if request.user.role not in [
            UserRole.ADMIN,
            UserRole.VENDOR
        ]:

            return Response(
                {
                    "detail":
                    "Only admin or vendor can update."
                },
                status=status.HTTP_403_FORBIDDEN
            )


        serializer = BookingStatusSerializer(
            booking,
            data=request.data,
            partial=True
        )


        serializer.is_valid(
            raise_exception=True
        )


        serializer.save()

        status_value = booking.status
        if status_value in [
            BookingStatus.APPROVED,
            BookingStatus.REJECTED,
            BookingStatus.CONFIRMED,
            BookingStatus.CANCELLED,
        ]:
            booking.booking_status = status_value
            booking.save(update_fields=["booking_status"])


        return Response(
            BookingSerializer(
                booking,
                context={
                    "request": request
                }
            ).data
        )

