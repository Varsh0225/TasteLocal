from locust import HttpUser, task, between


class TasteLocalPerformanceTest(HttpUser):

    wait_time = between(1, 2)

    token = None

    def on_start(self):
        response = self.client.post(
            "/api/auth/login/",
            json={
                "email": "tourist@test.com",
                "password": "Test@123"
            }
        )

        if response.status_code == 200:
            self.token = response.json()["access"]

            self.client.headers.update({
                "Authorization": f"Bearer {self.token}"
            })

    # ============================================
    # PT001 - Homepage Performance
    # ============================================

    @task(3)
    def homepage(self):
        self.client.get("/api/listings/")

    # ============================================
    # PT002 - Food Listing API Performance
    # ============================================

    @task(2)
    def food_listing_api(self):
        self.client.get("/api/listings/")

    # ============================================
    # PT003 - Concurrent Booking Requests
    # ============================================

    @task(1)
    def booking(self):
        self.client.post(
            "/api/bookings/",
            json={
                "listing_id": 1,
                "date": "2026-07-20",
                "time": "12:30:00",
                "people_count": 2
            }
        )