import uuid

from django.db import models
from users.models import User


class Hotel(models.Model):

    name = models.CharField(max_length=200)

    city = models.CharField(max_length=100)

    address = models.TextField()

    description = models.TextField()

    image = models.URLField(
        blank=True,
        null=True
    )

    rating = models.FloatField(
        default=4.5
    )

    amenities = models.JSONField(
        default=list,
        blank=True
    )

    latitude = models.FloatField(
        default=0
    )

    longitude = models.FloatField(
        default=0
    )


    def lowest_price(self):
        room = self.rooms.filter(
            available=True
        ).order_by("price").first()

        return room.price if room else None


    def __str__(self):
        return self.name



class Room(models.Model):

    hotel = models.ForeignKey(
        Hotel,
        on_delete=models.CASCADE,
        related_name="rooms"
    )

    room_type = models.CharField(
        max_length=100
    )

    price = models.DecimalField(
        max_digits=8,
        decimal_places=2
    )

    capacity = models.IntegerField()

    available = models.BooleanField(
        default=True
    )


    def __str__(self):
        return f"{self.hotel.name} - {self.room_type}"



class RoomBooking(models.Model):

    STATUS = (
        ("Pending","Pending"),
        ("Approved","Approved"),
        ("Rejected","Rejected"),
        ("CONFIRMED","Confirmed"),
        ("CANCELLED","Cancelled"),
    )


    PAYMENT_STATUS = (
        ("PENDING","Pending"),
        ("PAID","Paid"),
        ("FAILED","Failed"),
    )


    BOOKING_STATUS = (
        ("PENDING","Pending"),
        ("CONFIRMED","Confirmed"),
        ("CANCELLED","Cancelled"),
    )


    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )


    room = models.ForeignKey(
        Room,
        on_delete=models.CASCADE
    )


    booking_id = models.CharField(
        max_length=30,
        unique=True,
        editable=False,
        blank=True
    )


    check_in = models.DateField()

    check_out = models.DateField()

    guests = models.IntegerField()


    status = models.CharField(
        max_length=20,
        choices=STATUS,
        default="Pending"
    )


    booking_status = models.CharField(
        max_length=20,
        choices=BOOKING_STATUS,
        default="PENDING"
    )


    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS,
        default="PENDING"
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


    def save(self, *args, **kwargs):

        if not self.booking_id:
            self.booking_id = (
                f"HTL-{uuid.uuid4().hex[:10].upper()}"
            )

        super().save(*args, **kwargs)