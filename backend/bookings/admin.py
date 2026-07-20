from django.contrib import admin

from bookings.models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ["user", "listing", "date", "time", "people_count", "status"]
    list_filter = ["status", "date"]
    search_fields = ["user__email", "listing__title"]
