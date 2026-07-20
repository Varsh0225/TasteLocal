from rest_framework import status
from rest_framework.test import APITestCase

from users.models import User, UserRole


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