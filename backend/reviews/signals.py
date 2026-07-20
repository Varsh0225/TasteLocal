from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from reviews.models import Review


@receiver([post_save, post_delete], sender=Review)
def refresh_listing_rating(sender, instance, **kwargs):
    instance.listing.update_rating_average()
