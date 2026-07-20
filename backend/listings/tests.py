from rest_framework import status
from rest_framework.test import APITestCase

from listings.models import Category, FoodListing
from users.models import User, UserRole
from vendors.models import VendorProfile


class ListingAPITests(APITestCase):
    def setUp(self):
        self.category = Category.objects.create(name="Street Food")
        self.vendor_user = User.objects.create_user(
            email="vendor@example.com", password="StrongPass123!", name="Vendor", role=UserRole.VENDOR
        )
        self.vendor = VendorProfile.objects.create(
            user=self.vendor_user,
            business_name="Vendor Stall",
            location="Singapore",
            contact_info="+65 1234",
        )
        self.other_vendor_user = User.objects.create_user(
            email="vendor2@example.com", password="StrongPass123!", name="Vendor Two", role=UserRole.VENDOR
        )
        self.other_vendor = VendorProfile.objects.create(
            user=self.other_vendor_user,
            business_name="Other Stall",
            location="Singapore",
            contact_info="+65 2222",
        )

    def test_vendor_can_create_and_update_own_listing(self):
        self.client.force_authenticate(self.vendor_user)
        response = self.client.post(
            "/api/listings/",
            {
                "title": "Satay Tour",
                "description": "Charcoal satay tasting.",
                "category_id": self.category.id,
                "price": "12.00",
                "location": "Maxwell",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        listing_id = response.data["id"]
        self.assertEqual(FoodListing.objects.get(id=listing_id).vendor, self.vendor)

        patch_response = self.client.patch(f"/api/listings/{listing_id}/", {"price": "15.00"}, format="json")
        self.assertEqual(patch_response.status_code, status.HTTP_200_OK)

    def test_vendor_cannot_update_other_vendor_listing(self):
        listing = FoodListing.objects.create(
            vendor=self.other_vendor,
            title="Laksa",
            description="Local laksa.",
            category=self.category,
            price="9.00",
            location="Katong",
        )
        self.client.force_authenticate(self.vendor_user)
        response = self.client.patch(f"/api/listings/{listing.id}/", {"price": "11.00"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
