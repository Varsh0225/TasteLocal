from rest_framework import status
from rest_framework.test import APITestCase

from listings.models import Category, FoodListing
from users.models import User, UserRole
from vendors.models import VendorProfile


class ReviewTests(APITestCase):
    def setUp(self):
        category = Category.objects.create(name="Fine Dining")
        self.tourist = User.objects.create_user(
            email="tourist@example.com", password="StrongPass123!", name="Tourist", role=UserRole.TOURIST
        )
        vendor_user = User.objects.create_user(
            email="vendor@example.com", password="StrongPass123!", name="Vendor", role=UserRole.VENDOR
        )
        vendor = VendorProfile.objects.create(
            user=vendor_user,
            business_name="Dining Room",
            location="Singapore",
            contact_info="+65 9999",
        )
        self.listing = FoodListing.objects.create(
            vendor=vendor,
            title="Tasting Menu",
            description="Local tasting menu.",
            category=category,
            price="68.00",
            location="Singapore",
        )

    def test_review_updates_listing_average(self):
        self.client.force_authenticate(self.tourist)
        response = self.client.post(
            "/api/reviews/",
            {"listing_id": self.listing.id, "rating": 5, "comment": "Excellent"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.listing.refresh_from_db()
        self.assertEqual(str(self.listing.rating_avg), "5.00")
