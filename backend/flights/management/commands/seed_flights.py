from datetime import timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone

from flights.models import Flight


class Command(BaseCommand):
    help = "Seed demo flight data for the TasteLocal travel module."

    def handle(self, *args, **options):
        now = timezone.now().replace(minute=0, second=0, microsecond=0)
        flights = [
            {
                "airline": "Singapore Airlines",
                "airline_logo": "https://logo.clearbit.com/singaporeair.com",
                "flight_number": "SQ432",
                "departure_city": "Kuala Lumpur",
                "arrival_city": "Singapore",
                "departure": now + timedelta(days=3, hours=2),
                "arrival": now + timedelta(days=3, hours=3, minutes=15),
                "duration": "1h 15m",
                "available_seats": 48,
                "price": Decimal("128.00"),
            },
            {
                "airline": "Scoot",
                "airline_logo": "https://logo.clearbit.com/flyscoot.com",
                "flight_number": "TR812",
                "departure_city": "Bangkok",
                "arrival_city": "Singapore",
                "departure": now + timedelta(days=4, hours=5),
                "arrival": now + timedelta(days=4, hours=7, minutes=35),
                "duration": "2h 35m",
                "available_seats": 72,
                "price": Decimal("156.00"),
            },
            {
                "airline": "Jetstar Asia",
                "airline_logo": "https://logo.clearbit.com/jetstar.com",
                "flight_number": "3K208",
                "departure_city": "Penang",
                "arrival_city": "Singapore",
                "departure": now + timedelta(days=5, hours=1),
                "arrival": now + timedelta(days=5, hours=2, minutes=25),
                "duration": "1h 25m",
                "available_seats": 39,
                "price": Decimal("112.00"),
            },
            {
                "airline": "AirAsia",
                "airline_logo": "https://logo.clearbit.com/airasia.com",
                "flight_number": "AK711",
                "departure_city": "Langkawi",
                "arrival_city": "Singapore",
                "departure": now + timedelta(days=6, hours=4),
                "arrival": now + timedelta(days=6, hours=5, minutes=35),
                "duration": "1h 35m",
                "available_seats": 64,
                "price": Decimal("142.00"),
            },
            {
                "airline": "Malaysia Airlines",
                "airline_logo": "https://logo.clearbit.com/malaysiaairlines.com",
                "flight_number": "MH607",
                "departure_city": "Johor Bahru",
                "arrival_city": "Singapore",
                "departure": now + timedelta(days=7, hours=9),
                "arrival": now + timedelta(days=7, hours=10),
                "duration": "1h",
                "available_seats": 33,
                "price": Decimal("98.00"),
            },
            {
                "airline": "Thai Airways",
                "airline_logo": "https://logo.clearbit.com/thaiairways.com",
                "flight_number": "TG409",
                "departure_city": "Phuket",
                "arrival_city": "Singapore",
                "departure": now + timedelta(days=8, hours=3),
                "arrival": now + timedelta(days=8, hours=5),
                "duration": "2h",
                "available_seats": 57,
                "price": Decimal("184.00"),
            },
            {
                "airline": "Batik Air",
                "airline_logo": "https://logo.clearbit.com/batikair.com",
                "flight_number": "OD801",
                "departure_city": "Malacca",
                "arrival_city": "Singapore",
                "departure": now + timedelta(days=9, hours=6),
                "arrival": now + timedelta(days=9, hours=7, minutes=10),
                "duration": "1h 10m",
                "available_seats": 42,
                "price": Decimal("104.00"),
            },
            {
                "airline": "Garuda Indonesia",
                "airline_logo": "https://logo.clearbit.com/garuda-indonesia.com",
                "flight_number": "GA822",
                "departure_city": "Jakarta",
                "arrival_city": "Singapore",
                "departure": now + timedelta(days=10, hours=8),
                "arrival": now + timedelta(days=10, hours=9, minutes=45),
                "duration": "1h 45m",
                "available_seats": 51,
                "price": Decimal("176.00"),
            },
        ]

        created = 0
        updated = 0
        for flight in flights:
            _, was_created = Flight.objects.update_or_create(
                flight_number=flight["flight_number"],
                defaults=flight,
            )
            if was_created:
                created += 1
            else:
                updated += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded flights complete. Created {created}, updated {updated}."
            )
        )
