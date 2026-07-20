import uuid

from django.conf import settings
from django.db import models


class Payment(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="payments",
    )
    payment_reference = models.CharField(
        max_length=40,
        unique=True,
        blank=True,
    )
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
    )
    booking_type = models.CharField(
        max_length=30,
        blank=True,
    )
    booking_id = models.CharField(
        max_length=40,
        blank=True,
    )
    booking_details = models.JSONField(
        default=dict,
        blank=True,
    )
    status = models.CharField(
        max_length=50,
        default="PAID",
    )
    created = models.DateTimeField(
        auto_now_add=True,
    )

    def __str__(self):
        return f"{self.user_id} - {self.payment_reference} - {self.status}"

    def save(self, *args, **kwargs):
        if not self.payment_reference:
            self.payment_reference = f"PAY-{uuid.uuid4().hex[:12].upper()}"
        super().save(*args, **kwargs)
