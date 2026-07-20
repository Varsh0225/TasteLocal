from datetime import date, time

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from users.models import User, UserRole
from vendors.models import VendorProfile
from listings.models import Category, FoodListing


class IntegrationTests(APITestCase):

    def setUp(self):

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
            description="Best Local Food",
            location="Singapore",
            contact_info="98765432",
        )

        self.category = Category.objects.create(
            name="Chinese Food"
        )

        self.listing = FoodListing.objects.create(
            vendor=self.vendor,
            category=self.category,
            title="Chicken Rice",
            description="Best Chicken Rice",
            price=8.50,
            location="Bedok"
        )

    ###################################################
    # IT001
    # Login -> Dashboard Integration
    ###################################################

    def test_it001_login_dashboard(self):

        response = self.client.post(
            "/api/auth/login/",
            {
                "email": "vendor@test.com",
                "password": "Test@123"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        access = response.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {access}"
        )

        profile = self.client.get(
            "/api/auth/profile/"
        )

        self.assertEqual(
            profile.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            profile.data["role"],
            UserRole.VENDOR
        )

    ###################################################
    # IT002
    # Food Listing -> Booking Integration
    ###################################################

    def test_it002_listing_booking(self):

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
                "password": "Test@123"
            },
            format="json"
        )

        access = login.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {access}"
        )

        booking = self.client.post(
            "/api/bookings/",
            {
                "listing_id": self.listing.id,
                "date": date.today().isoformat(),
                "time": time(12, 30).isoformat(),
                "people_count": 2
            },
            format="json"
        )

        self.assertEqual(
            booking.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            booking.data["people_count"],
            2
        )

    ###################################################
    # IT003
    # Vendor Dashboard Integration
    ###################################################

    def test_it003_vendor_update_listing(self):

        login = self.client.post(
            "/api/auth/login/",
            {
                "email": "vendor@test.com",
                "password": "Test@123"
            },
            format="json"
        )

        access = login.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {access}"
        )

        update = self.client.patch(
            f"/api/listings/{self.listing.id}/",
            {
                "title": "Updated Chicken Rice"
            },
            format="json"
        )

        self.assertEqual(
            update.status_code,
            status.HTTP_200_OK
        )

        listing = self.client.get(
            f"/api/listings/{self.listing.id}/"
        )

        self.assertEqual(
            listing.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            listing.data["title"],
            "Updated Chicken Rice"
        )