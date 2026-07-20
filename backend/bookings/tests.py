from datetime import date, time

from django.test import TestCase

from users.models import User, UserRole
from vendors.models import VendorProfile
from listings.models import Category, FoodListing
from bookings.models import Booking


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
        self.assertEqual(booking.user.email, "tourist@test.com")
        self.assertEqual(booking.listing.title, "Chicken Rice")
        self.assertEqual(booking.people_count, 4)