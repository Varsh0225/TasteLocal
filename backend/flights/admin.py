from django.contrib import admin
from .models import Flight, FlightBooking


@admin.register(Flight)
class FlightAdmin(admin.ModelAdmin):

    list_display = (
        "flight_number",
        "airline",
        "departure_city",
        "arrival_city",
        "price",
    )

    search_fields = (
        "flight_number",
        "airline",
        "departure_city",
        "arrival_city",
    )


@admin.register(FlightBooking)
class FlightBookingAdmin(admin.ModelAdmin):

    list_display = (
        "user",
        "flight",
        "passengers",
        "status",
        "created_at",
    )

    list_filter = (
        "status",
    )

    search_fields = (
        "user__username",
        "flight__flight_number",
    )