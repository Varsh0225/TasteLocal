from django.contrib import admin

from listings.models import Category, FoodListing


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    search_fields = ["name"]


@admin.register(FoodListing)
class FoodListingAdmin(admin.ModelAdmin):
    list_display = ["title", "vendor", "category", "price", "rating_avg", "is_active"]
    list_filter = ["category", "is_active"]
    search_fields = ["title", "description", "location", "vendor__business_name"]
