from django.db import models
from django.conf import settings



class Attraction(models.Model):

    CATEGORY_CHOICES = [

        ("NATURE", "Nature"),

        ("CULTURE", "Culture"),

        ("ADVENTURE", "Adventure"),

        ("SHOPPING", "Shopping"),

        ("FOOD", "Food"),

    ]


    name = models.CharField(
        max_length=200
    )


    city = models.CharField(
        max_length=100
    )


    country = models.CharField(
        max_length=100,
        default="Singapore"
    )


    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES
    )


    description = models.TextField()


    image = models.URLField(
        blank=True
    )


    address = models.TextField()


    latitude = models.FloatField(
        null=True,
        blank=True
    )


    longitude = models.FloatField(
        null=True,
        blank=True
    )


    opening_time = models.TimeField(
        null=True,
        blank=True
    )


    closing_time = models.TimeField(
        null=True,
        blank=True
    )


    ticket_price = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=0
    )


    rating = models.FloatField(
        default=4.5
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    def __str__(self):

        return self.name





class AttractionBooking(models.Model):


    STATUS_CHOICES = [

        ("PENDING","Pending"),

        ("CONFIRMED","Confirmed"),

        ("CANCELLED","Cancelled"),

    ]


    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="attraction_bookings"
    )


    attraction = models.ForeignKey(
        Attraction,
        on_delete=models.CASCADE,
        related_name="bookings"
    )


    visit_date = models.DateField()


    people_count = models.PositiveIntegerField(
        default=1
    )


    total_price = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=0
    )


    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING"
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    def save(self,*args,**kwargs):

        self.total_price = (
            self.attraction.ticket_price *
            self.people_count
        )

        super().save(*args,**kwargs)



    def __str__(self):

        return f"{self.user} - {self.attraction}"