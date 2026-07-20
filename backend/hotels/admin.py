from django.contrib import admin
from .models import Hotel, Room, RoomBooking

admin.site.register(Hotel)
admin.site.register(Room)
admin.site.register(RoomBooking)