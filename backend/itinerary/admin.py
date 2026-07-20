from django.contrib import admin

from itinerary.models import Itinerary


@admin.register(Itinerary)
class ItineraryAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "date_created"]
    search_fields = ["user__email"]
    filter_horizontal = ["listings"]
