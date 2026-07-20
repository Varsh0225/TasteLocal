import uuid

from django.db import models

from users.models import User


class Flight(models.Model):

    airline=models.CharField(max_length=100)

    airline_logo=models.URLField(blank=True)

    flight_number=models.CharField(max_length=30)

    departure_city=models.CharField(max_length=100)

    arrival_city=models.CharField(max_length=100)

    departure=models.DateTimeField()

    arrival=models.DateTimeField()

    duration=models.CharField(max_length=40, blank=True)

    available_seats=models.PositiveIntegerField(default=60)

    price=models.DecimalField(
        max_digits=8,
        decimal_places=2
    )

    def __str__(self):
        return self.flight_number


class FlightBooking(models.Model):

    STATUS=(

        ("Pending","Pending"),

        ("Confirmed","Confirmed"),

        ("CONFIRMED","Confirmed"),

        ("Cancelled","Cancelled")

    )

    PAYMENT_STATUS = (
        ("PENDING", "Pending"),
        ("PAID", "Paid"),
        ("FAILED", "Failed"),
    )

    BOOKING_STATUS = (
        ("PENDING", "Pending"),
        ("CONFIRMED", "Confirmed"),
        ("CANCELLED", "Cancelled"),
    )

    user=models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )

    flight=models.ForeignKey(
        Flight,
        on_delete=models.CASCADE
    )

    booking_id=models.CharField(
        max_length=30,
        unique=True,
        editable=False,
        blank=True
    )

    passengers=models.IntegerField()

    status=models.CharField(
        max_length=20,
        choices=STATUS,
        default="Pending"
    )

    booking_status=models.CharField(
        max_length=20,
        choices=BOOKING_STATUS,
        default="PENDING"
    )

    payment_status=models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS,
        default="PENDING"
    )

    payment_reference=models.CharField(
        max_length=40,
        blank=True
    )

    total_amount=models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    created_at=models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.booking_id:
            self.booking_id = f"FLT-{uuid.uuid4().hex[:10].upper()}"
        super().save(*args, **kwargs)
