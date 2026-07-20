import uuid

from django.db import models
from users.models import User
from listings.models import FoodListing


class BookingStatus(models.TextChoices):
    PENDING = "PENDING", "Pending"
    APPROVED = "APPROVED", "Approved"
    REJECTED = "REJECTED", "Rejected"
    CONFIRMED = "CONFIRMED", "Confirmed"
    CANCELLED = "CANCELLED", "Cancelled"


class PaymentStatus(models.TextChoices):
    PENDING = "PENDING", "Pending"
    PAID = "PAID", "Paid"
    FAILED = "FAILED", "Failed"


class Booking(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="bookings"
    )

    listing = models.ForeignKey(
        FoodListing,
        on_delete=models.CASCADE,
        related_name="bookings"
    )

    booking_id = models.CharField(
        max_length=30,
        unique=True,
        editable=False,
        blank=True
    )

    date = models.DateField()

    time = models.TimeField()

    people_count = models.PositiveIntegerField(
        default=1
    )

    status = models.CharField(
        max_length=20,
        choices=BookingStatus.choices,
        default=BookingStatus.PENDING
    )

    booking_status = models.CharField(
        max_length=20,
        choices=BookingStatus.choices,
        default=BookingStatus.PENDING
    )

    payment_status = models.CharField(
        max_length=20,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING
    )

    payment_reference = models.CharField(
        max_length=40,
        blank=True
    )

    total_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )


    def __str__(self):
        return f"{self.user.email} - {self.listing.title}"

    def save(self, *args, **kwargs):
        if not self.booking_id:
            self.booking_id = f"FOD-{uuid.uuid4().hex[:10].upper()}"
        super().save(*args, **kwargs)
