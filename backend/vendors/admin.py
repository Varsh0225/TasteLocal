from django.contrib import admin

from vendors.models import VendorProfile


@admin.register(VendorProfile)
class VendorProfileAdmin(admin.ModelAdmin):
    list_display = ["business_name", "user", "location", "rating"]
    search_fields = ["business_name", "user__email", "location"]
