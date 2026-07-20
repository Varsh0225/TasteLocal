from django.test import TestCase

from users.models import User, UserRole
from vendors.models import VendorProfile
from listings.models import Category, FoodListing
from itinerary.models import Itinerary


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