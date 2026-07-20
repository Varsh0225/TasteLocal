from datetime import date, time

from rest_framework import status
from rest_framework.test import APITestCase

from users.models import User, UserRole
from vendors.models import VendorProfile
from listings.models import Category, FoodListing


class UserAcceptanceTests(APITestCase):

    def setUp(self):

        # Vendor
        self.vendor_user = User.objects.create_user(
            email="vendor@test.com",
            password="Test@123",
            name="Vendor",
            role=UserRole.VENDOR,
            is_verified=True,
        )

        self.vendor = VendorProfile.objects.create(
            user=self.vendor_user,
            business_name="TasteLocal",
            description="Local Food",
            location="Bedok",
            contact_info="98765432",
        )

        self.category = Category.objects.create(
            name="Chinese Food"
        )

        self.listing = FoodListing.objects.create(
            vendor=self.vendor,
            category=self.category,
            title="Chicken Rice",
            description="Delicious Chicken Rice",
            price="8.50",
            location="Bedok",
        )

    # ==================================================
    # UAT001 - Complete Booking Experience
    # ==================================================

    def test_uat001_complete_booking(self):

        tourist = User.objects.create_user(
            email="tourist@test.com",
            password="Test@123",
            name="Tourist",
            role=UserRole.TOURIST,
            is_verified=True,
        )

        login = self.client.post(
            "/api/auth/login/",
            {
                "email": "tourist@test.com",
                "password": "Test@123",
            },
            format="json",
        )

        access = login.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {access}"
        )

        response = self.client.post(
            "/api/bookings/",
            {
                "listing_id": self.listing.id,
                "date": date.today().isoformat(),
                "time": time(12, 30).isoformat(),
                "people_count": 2,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

    # ==================================================
    # UAT002 - Itinerary Planning
    # ==================================================

    def test_uat002_itinerary(self):

        tourist = User.objects.create_user(
            email="tourist2@test.com",
            password="Test@123",
            name="Tourist Two",
            role=UserRole.TOURIST,
            is_verified=True,
        )

        login = self.client.post(
            "/api/auth/login/",
            {
                "email": "tourist2@test.com",
                "password": "Test@123",
            },
            format="json",
        )

        access = login.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {access}"
        )

        response = self.client.post(
            "/api/itinerary/",
            {
                "listing_ids": [self.listing.id]
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

    # ==================================================
    # UAT003 - Vendor Management
    # ==================================================

    def test_uat003_vendor_listing_update(self):

        login = self.client.post(
            "/api/auth/login/",
            {
                "email": "vendor@test.com",
                "password": "Test@123",
            },
            format="json",
        )

        access = login.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {access}"
        )

        response = self.client.patch(
            f"/api/listings/{self.listing.id}/",
            {
                "title": "Updated Chicken Rice"
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        listing = self.client.get(
            f"/api/listings/{self.listing.id}/"
        )

        self.assertEqual(
            listing.data["title"],
            "Updated Chicken Rice"
        )