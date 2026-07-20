from datetime import date, time

from rest_framework import status
from rest_framework.test import APITestCase

from bookings.models import Booking
from listings.models import Category, FoodListing
from reviews.models import Review
from users.models import User, UserRole
from vendors.models import VendorProfile


class EndToEndWorkflowTests(APITestCase):
    def setUp(self):
        self.category = Category.objects.create(name="Street Food")
        self.vendor_user = User.objects.create_user(
            email="vendor@example.com",
            password="StrongPass123!",
            name="Vendor One",
            role=UserRole.VENDOR,
        )
        self.vendor_profile = VendorProfile.objects.create(
            user=self.vendor_user,
            business_name="Katong Laksa House",
            description="Family-run laksa experience.",
            location="Katong",
            contact_info="vendor@example.com",
        )
        self.listing = FoodListing.objects.create(
            vendor=self.vendor_profile,
            category=self.category,
            title="Laksa Trail",
            description="Taste local laksa with a host.",
            price="18.00",
            location="Katong",
            latitude="1.305000",
            longitude="103.905000",
        )

    def authenticate(self, user):
        self.client.force_authenticate(user=user)

    def items(self, response):
        return response.data.get("results", response.data) if isinstance(response.data, dict) else response.data

    def test_tourist_journey_from_discovery_to_review(self):
        register_response = self.client.post(
            "/api/auth/register/",
            {
                "name": "Tourist One",
                "email": "tourist@example.com",
                "password": "StrongPass123!",
                "role": UserRole.TOURIST,
            },
            format="json",
        )
        self.assertEqual(register_response.status_code, status.HTTP_201_CREATED)

        list_response = self.client.get("/api/listings/")
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertEqual(self.items(list_response)[0]["title"], "Laksa Trail")

        detail_response = self.client.get(f"/api/listings/{self.listing.id}/")
        self.assertEqual(detail_response.status_code, status.HTTP_200_OK)

        access = register_response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

        booking_response = self.client.post(
            "/api/bookings/",
            {
                "listing_id": self.listing.id,
                "date": date.today().isoformat(),
                "time": time(12, 30).isoformat(),
                "people_count": 2,
            },
            format="json",
        )
        self.assertEqual(booking_response.status_code, status.HTTP_201_CREATED)

        favorite_response = self.client.post("/api/favorites/", {"listing_id": self.listing.id}, format="json")
        self.assertEqual(favorite_response.status_code, status.HTTP_201_CREATED)

        itinerary_response = self.client.post("/api/itinerary/", {"listing_ids": [self.listing.id]}, format="json")
        self.assertEqual(itinerary_response.status_code, status.HTTP_201_CREATED)

        review_response = self.client.post(
            "/api/reviews/",
            {"listing_id": self.listing.id, "rating": 5, "comment": "Excellent local experience."},
            format="json",
        )
        self.assertEqual(review_response.status_code, status.HTTP_201_CREATED)

        profile_response = self.client.get("/api/auth/profile/")
        self.assertEqual(profile_response.status_code, status.HTTP_200_OK)
        self.assertEqual(profile_response.data["email"], "tourist@example.com")

    def test_vendor_journey_manages_listings_bookings_and_reviews(self):
        tourist = User.objects.create_user(
            email="tourist2@example.com",
            password="StrongPass123!",
            name="Tourist Two",
            role=UserRole.TOURIST,
        )
        booking = Booking.objects.create(
            user=tourist,
            listing=self.listing,
            date=date.today(),
            time=time(18, 0),
            people_count=3,
        )
        Review.objects.create(user=tourist, listing=self.listing, rating=4, comment="Great.")

        self.authenticate(self.vendor_user)

        profile_response = self.client.get("/api/vendors/profile/")
        self.assertEqual(profile_response.status_code, status.HTTP_200_OK)

        listing_response = self.client.post(
            "/api/listings/",
            {
                "title": "Satay Evening",
                "description": "Guided satay tasting.",
                "category_id": self.category.id,
                "price": "22.00",
                "location": "Lau Pa Sat",
                "images": [],
                "latitude": "1.280000",
                "longitude": "103.850000",
                "is_active": True,
            },
            format="json",
        )
        self.assertEqual(listing_response.status_code, status.HTTP_201_CREATED)

        bookings_response = self.client.get("/api/bookings/")
        self.assertEqual(bookings_response.status_code, status.HTTP_200_OK)
        self.assertEqual(self.items(bookings_response)[0]["id"], booking.id)

        status_response = self.client.patch(
            f"/api/bookings/{booking.id}/status/",
            {"status": "APPROVED"},
            format="json",
        )
        self.assertEqual(status_response.status_code, status.HTTP_200_OK)
        self.assertEqual(status_response.data["status"], "APPROVED")

        reviews_response = self.client.get(f"/api/reviews/{self.listing.id}/")
        self.assertEqual(reviews_response.status_code, status.HTTP_200_OK)
        self.assertEqual(self.items(reviews_response)[0]["comment"], "Great.")

    def test_admin_journey_views_users_vendors_and_all_listings(self):
        inactive_listing = FoodListing.objects.create(
            vendor=self.vendor_profile,
            category=self.category,
            title="Hidden Admin Listing",
            description="Inactive listing visible to admins only.",
            price="10.00",
            location="Test",
            is_active=False,
        )
        admin = User.objects.create_superuser(
            email="admin@example.com",
            password="StrongPass123!",
            name="Admin One",
        )
        self.authenticate(admin)

        users_response = self.client.get("/api/auth/admin/users/")
        self.assertEqual(users_response.status_code, status.HTTP_200_OK)

        vendors_response = self.client.get("/api/vendors/admin/vendors/")
        self.assertEqual(vendors_response.status_code, status.HTTP_200_OK)
        self.assertEqual(self.items(vendors_response)[0]["business_name"], "Katong Laksa House")

        listings_response = self.client.get("/api/listings/")
        self.assertEqual(listings_response.status_code, status.HTTP_200_OK)
        listing_ids = {item["id"] for item in self.items(listings_response)}
        self.assertIn(inactive_listing.id, listing_ids)
