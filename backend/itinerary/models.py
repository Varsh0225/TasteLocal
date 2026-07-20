from django.conf import settings
from django.db import models


class Itinerary(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="itineraries"
    )


    title=models.CharField(
        max_length=200,
        default="My Trip"
    )


    listings=models.ManyToManyField(
        "listings.FoodListing",
        blank=True,
        related_name="itineraries"
    )


    flights=models.ManyToManyField(
        "flights.Flight",
        blank=True,
        related_name="itineraries"
    )


    attractions=models.ManyToManyField(
        "attractions.Attraction",
        blank=True,
        related_name="itineraries"
    )


    rooms=models.ManyToManyField(
        "hotels.Room",
        blank=True,
        related_name="itineraries"
    )


    total_cost=models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )


    date_created=models.DateTimeField(
        auto_now_add=True
    )


    class Meta:
        ordering=[
            "-date_created"
        ]


    def __str__(self):
        return f"{self.user.username} itinerary"
