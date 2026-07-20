from django.contrib import admin

from .models import (
    Attraction,
    AttractionBooking
)



@admin.register(Attraction)

class AttractionAdmin(admin.ModelAdmin):

    list_display = (

        "name",

        "city",

        "category",

        "rating",

        "ticket_price"

    )



@admin.register(AttractionBooking)

class AttractionBookingAdmin(admin.ModelAdmin):

    list_display=(

        "user",

        "attraction",

        "visit_date",

        "status"

    )