from unittest.mock import Mock, patch

import requests
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from integrations.models import CRMLead, CRMLeadStatus
from listings.models import Category, FoodListing
from users.models import User, UserRole
from vendors.models import VendorProfile


class IntegrationFailureHandlingTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="tourist@example.com",
            password="password123",
            name="Tourist User",
            role=UserRole.TOURIST,
            is_verified=True,
        )
        vendor_user = User.objects.create_user(
            email="vendor@example.com",
            password="password123",
            name="Vendor User",
            role=UserRole.VENDOR,
            is_verified=True,
        )
        vendor = VendorProfile.objects.create(
            user=vendor_user,
            business_name="Vendor",
            location="Singapore",
            contact_info="vendor@example.com",
        )
        category = Category.objects.create(name="Hawker")
        FoodListing.objects.create(
            vendor=vendor,
            title="Laksa Trail",
            description="Local laksa experience",
            category=category,
            price="12.00",
            location="Singapore",
            latitude="1.352100",
            longitude="103.819800",
            rating_avg="4.80",
        )
        self.client.force_authenticate(self.user)

    @override_settings(OPENAI_API_KEY="test-key", OPENAI_RETRY_ATTEMPTS=1)
    @patch("integrations.openai_service.requests.post")
    def test_openai_rate_limit_returns_clear_message(self, mocked_post):
        response = Mock(status_code=429)
        mocked_post.return_value = response

        result = self.client.post("/api/ai/recommendations/", {"cuisine": "laksa"}, format="json")

        self.assertEqual(result.status_code, 429)
        self.assertEqual(result.data["detail"], "Too many requests. Please try again shortly.")

    @override_settings(OPENAI_API_KEY="test-key", OPENAI_RETRY_ATTEMPTS=1, DEBUG=True)
    @patch("integrations.openai_service.requests.post")
    def test_openai_malformed_json_is_handled(self, mocked_post):
        response = Mock(status_code=200)
        response.raise_for_status.return_value = None
        response.json.return_value = {"choices": [{"message": {"content": "not json"}}]}
        mocked_post.return_value = response

        result = self.client.post("/api/ai/recommendations/", {"cuisine": "laksa"}, format="json")

        self.assertEqual(result.status_code, 503)
        self.assertEqual(result.data["detail"], "AI recommendations are temporarily unavailable.")

    def test_invalid_coordinates_return_validation_error(self):
        result = self.client.get("/api/maps/distance/", {"latitude": "200", "longitude": "103.819800"})

        self.assertEqual(result.status_code, 400)
        self.assertIn("latitude", result.data)

    @override_settings(HUBSPOT_ACCESS_TOKEN="test-token", HUBSPOT_RETRY_ATTEMPTS=1)
    @patch("integrations.hubspot_service.requests.request", side_effect=requests.Timeout)
    def test_hubspot_timeout_keeps_lead_pending_for_retry(self, mocked_request):
        self.client.force_authenticate(user=None)

        result = self.client.post(
            "/api/integrations/hubspot/contact/",
            {"email": "lead@example.com", "firstname": "Lead", "message": "Interested"},
            format="json",
        )

        self.assertEqual(result.status_code, 201)
        self.assertEqual(result.data["sync_status"], CRMLeadStatus.PENDING)
        self.assertEqual(CRMLead.objects.get(email="lead@example.com").sync_status, CRMLeadStatus.PENDING)
