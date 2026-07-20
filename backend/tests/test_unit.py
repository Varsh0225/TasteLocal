from datetime import date, time

from django.test import TestCase
from rest_framework import status
from rest_framework.test import APITestCase

from users.models import User, UserRole
from vendors.models import VendorProfile
from listings.models import Category, FoodListing
from bookings.models import Booking
from itinerary.models import Itinerary


# =====================================================
# UT001 - Verify User Authentication
# =====================================================

class UserAuthenticationTest(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="tourist@test.com",
            password="Test@123",
            name="Tourist",
            role=UserRole.TOURIST,
            is_verified=True
        )

    def test_ut001_verify_user_authentication(self):

        response = self.client.post(
            "/api/auth/login/",
            {
                "email": "tourist@test.com",
                "password": "Test@123"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)


# =====================================================
# UT002 - Verify Booking Creation
# =====================================================

class BookingUnitTest(TestCase):

    def setUp(self):

        self.tourist = User.objects.create_user(
            email="tourist@test.com",
            password="Test@123",
            name="Tourist",
            role=UserRole.TOURIST,
            is_verified=True
        )

        self.vendor_user = User.objects.create_user(
            email="vendor@test.com",
            password="Test@123",
            name="Vendor",
            role=UserRole.VENDOR,
            is_verified=True
        )

        self.vendor = VendorProfile.objects.create(
            user=self.vendor_user,
            business_name="TasteLocal",
            description="Food",
            location="Bedok",
            contact_info="98765432"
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

    def test_ut002_verify_booking_creation(self):

        booking = Booking.objects.create(
            user=self.tourist,
            listing=self.listing,
            date=date.today(),
            time=time(12, 30),
            people_count=4
        )

        self.assertEqual(Booking.objects.count(), 1)
        self.assertEqual(booking.people_count, 4)


# =====================================================
# UT003 - Verify Itinerary Creation
# =====================================================

class ItineraryUnitTest(TestCase):

    def setUp(self):

        self.user = User.objects.create_user(
            email="tourist@test.com",
            password="Test@123",
            name="Tourist",
            role=UserRole.TOURIST,
            is_verified=True
        )

        self.vendor_user = User.objects.create_user(
            email="vendor@test.com",
            password="Test@123",
            name="Vendor",
            role=UserRole.VENDOR,
            is_verified=True
        )

        self.vendor = VendorProfile.objects.create(
            user=self.vendor_user,
            business_name="TasteLocal",
            description="Food",
            location="Bedok",
            contact_info="98765432"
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

    def test_ut003_verify_itinerary_creation(self):

        itinerary = Itinerary.objects.create(
            user=self.user
        )

        itinerary.listings.add(self.listing)

        self.assertEqual(itinerary.listings.count(), 1)
        self.assertEqual(
            itinerary.listings.first().title,
            "Chicken Rice"
        )