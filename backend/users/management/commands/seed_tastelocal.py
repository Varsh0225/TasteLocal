from decimal import Decimal
from datetime import timedelta, time

from django.core.management.base import BaseCommand
from django.utils import timezone

from attractions.models import Attraction
from flights.models import Flight
from hotels.models import Hotel, Room
from listings.models import Category, FoodListing
from users.models import User, UserRole
from vendors.models import VendorProfile

SAMPLE_IMAGE_BASE = "/media/sample"


class Command(BaseCommand):
    help = "Seed TasteLocal with admin, vendors, categories, and sample food listings."

    def handle(self, *args, **options):
        admin, _ = User.objects.get_or_create(
            email="admin@tastelocal.test",
            defaults={"name": "TasteLocal Admin", "role": UserRole.ADMIN, "is_staff": True, "is_superuser": True, "is_verified": True},
        )
        admin.name = "TasteLocal Admin"
        admin.role = UserRole.ADMIN
        admin.is_staff = True
        admin.is_superuser = True
        admin.is_verified = True
        admin.set_password("AdminPass123!")
        admin.save()

        categories = {name: Category.objects.get_or_create(name=name)[0] for name in ["Street Food", "Cafe", "Fine Dining"]}

        vendor_specs = [
            ("vendor1@tastelocal.test", "Hawker Heritage", "Maxwell Food Centre", "+65 6000 1001"),
            ("vendor2@tastelocal.test", "Garden Table", "Tiong Bahru", "+65 6000 1002"),
            ("vendor3@tastelocal.test", "Spice Route Kitchen", "Little India", "+65 6000 1003"),
            ("vendor4@tastelocal.test", "Seaside Wok", "East Coast", "+65 6000 1004"),
        ]
        vendors = []
        for email, business, location, contact in vendor_specs:
            user, _ = User.objects.get_or_create(
                email=email,
                defaults={"name": business, "role": UserRole.VENDOR, "is_verified": True},
            )
            user.set_password("VendorPass123!")
            user.save()
            profile, _ = VendorProfile.objects.get_or_create(
                user=user,
                defaults={
                    "business_name": business,
                    "description": f"Local TasteLocal partner: {business}.",
                    "location": location,
                    "contact_info": contact,
                },
            )
            vendors.append(profile)

        listing_specs = [
            (vendors[0], "Hainanese Chicken Rice", "Cuisine: Singaporean Chinese. Poached chicken, fragrant rice, chili, ginger, and dark soy in a guided hawker tasting.", "Street Food", "8.50", "Maxwell Food Centre", 1.280400, 103.844100, "4.90", "hainanese-chicken-rice.jpg"),
            (vendors[0], "Katong Laksa", "Cuisine: Peranakan. Coconut curry noodles with prawns, fishcake, herbs, and a neighborhood food story.", "Street Food", "9.50", "Katong", 1.305000, 103.904000, "4.80", "laksa.jpg"),
            (vendors[0], "Nasi Lemak Breakfast Plate", "Cuisine: Malay. Coconut rice, sambal, fried anchovies, egg, cucumber, and spiced chicken wing.", "Street Food", "7.80", "Adam Road Food Centre", 1.324200, 103.814000, "4.70", "nasi-lemak.jpg"),
            (vendors[0], "Char Kway Teow Wok Session", "Cuisine: Teochew. Smoky flat rice noodles tossed with egg, chives, bean sprouts, and sweet dark sauce.", "Street Food", "10.00", "Old Airport Road Food Centre", 1.308200, 103.885100, "4.85", "char-kway-teow.jpg"),
            (vendors[0], "Charcoal Satay Trail", "Cuisine: Malay-Indonesian. Skewers grilled over charcoal with peanut sauce, ketupat, cucumber, and onion.", "Street Food", "12.00", "Lau Pa Sat", 1.280600, 103.850300, "4.75", "satay.jpg"),
            (vendors[2], "Crispy Roti Prata Set", "Cuisine: South Indian. Flaky prata served with fish curry and a teh tarik pairing.", "Street Food", "6.50", "Little India", 1.306700, 103.851800, "4.65", "roti-prata.avif"),
            (vendors[2], "Mee Goreng Mamak", "Cuisine: Indian Muslim. Wok-fried yellow noodles with tofu, potato, egg, chili, and lime.", "Street Food", "8.20", "Tekka Centre", 1.306100, 103.850600, "4.55", "mee-goreng.avif"),
            (vendors[3], "Classic Chilli Crab Feast", "Cuisine: Singaporean Seafood. Mud crab in tangy chili-tomato gravy with fried mantou for sharing.", "Fine Dining", "48.00", "East Coast Seafood Centre", 1.301000, 103.930100, "4.95", "chilli-crab.webp"),
            (vendors[2], "Fish Head Curry Table", "Cuisine: South Indian Peranakan. Spiced curry with okra, eggplant, rice, and shared sides.", "Fine Dining", "32.00", "Race Course Road", 1.310600, 103.852900, "4.72", "fish-head-curry.webp"),
            (vendors[0], "Peppery Bak Kut Teh", "Cuisine: Teochew. Pork rib soup with white pepper broth, you tiao, rice, and tea service.", "Street Food", "13.50", "Outram Park", 1.280900, 103.839900, "4.68", "bak-kut-teh.webp"),
            (vendors[1], "Kaya Toast Kopi Set", "Cuisine: Singaporean Cafe. Charcoal toast with kaya and butter, soft eggs, and traditional kopi.", "Cafe", "7.00", "Chinatown", 1.283600, 103.843500, "4.60", "kaya-toast.jpg"),
            (vendors[1], "Ice Kachang Dessert Stop", "Cuisine: Singaporean Dessert. Shaved ice with red beans, attap chee, jelly, corn, and syrup.", "Cafe", "5.80", "Tiong Bahru Market", 1.285800, 103.827700, "4.50", "ice-kachang.jpg"),
        ]
        for vendor, title, description, category, price, location, lat, lng, rating, image_name in listing_specs:
            FoodListing.objects.update_or_create(
                vendor=vendor,
                title=title,
                defaults={
                    "description": description,
                    "category": categories[category],
                    "price": price,
                    "location": location,
                    "images": [f"{SAMPLE_IMAGE_BASE}/{image_name}"],
                    "latitude": lat,
                    "longitude": lng,
                    "rating_avg": Decimal(rating),
                    "is_active": True,
                },
            )

        now = timezone.now().replace(minute=0, second=0, microsecond=0)
        flight_specs = [
            ("Singapore Airlines", "SQ432", "Kuala Lumpur", "Singapore", now + timedelta(days=5, hours=2), now + timedelta(days=5, hours=3), "128.00"),
            ("Scoot", "TR812", "Bangkok", "Singapore", now + timedelta(days=7, hours=5), now + timedelta(days=7, hours=7), "156.00"),
            ("Jetstar Asia", "3K208", "Penang", "Singapore", now + timedelta(days=9, hours=1), now + timedelta(days=9, hours=2), "112.00"),
            ("AirAsia", "AK711", "Langkawi", "Singapore", now + timedelta(days=11, hours=4), now + timedelta(days=11, hours=5), "142.00"),
        ]
        for airline, number, departure_city, arrival_city, departure, arrival, price in flight_specs:
            Flight.objects.update_or_create(
                flight_number=number,
                defaults={
                    "airline": airline,
                    "departure_city": departure_city,
                    "arrival_city": arrival_city,
                    "departure": departure,
                    "arrival": arrival,
                    "price": price,
                },
            )

        attraction_specs = [
            ("Gardens by the Bay", "Singapore", "NATURE", "Supertrees, Flower Dome, Cloud Forest, and skyline garden walks.", "https://images.unsplash.com/photo-1508964942454-1a56651d54ac?auto=format&fit=crop&w=1200&q=80", "18 Marina Gardens Dr", 1.2816, 103.8636, "24.00", "4.8", time(9, 0), time(21, 0)),
            ("National Gallery Singapore", "Singapore", "CULTURE", "Southeast Asian art inside two restored civic landmarks.", "https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1200&q=80", "1 St Andrew's Rd", 1.2905, 103.8519, "20.00", "4.7", time(10, 0), time(19, 0)),
            ("Sentosa Adventure Cove", "Singapore", "ADVENTURE", "Water rides, snorkeling zones, and family-friendly island activities.", "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", "8 Sentosa Gateway", 1.2588, 103.8203, "36.00", "4.6", time(10, 0), time(17, 0)),
            ("Chinatown Street Market", "Singapore", "SHOPPING", "Heritage lanes, local snacks, souvenir shops, and evening lights.", "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80", "Pagoda St", 1.2838, 103.8446, "0.00", "4.5", time(10, 0), time(22, 0)),
        ]
        for name, city, category, description, image, address, lat, lng, ticket_price, rating, opens, closes in attraction_specs:
            Attraction.objects.update_or_create(
                name=name,
                defaults={
                    "city": city,
                    "country": "Singapore",
                    "category": category,
                    "description": description,
                    "image": image,
                    "address": address,
                    "latitude": lat,
                    "longitude": lng,
                    "opening_time": opens,
                    "closing_time": closes,
                    "ticket_price": ticket_price,
                    "rating": float(rating),
                },
            )

        hotel_specs = [
            (
                "Marina Bay City Hotel",
                "Singapore",
                "10 Bayfront Avenue",
                "Waterfront stay near Marina Bay, MRT access, and hawker routes.",
                "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                4.8,
                1.2834,
                103.8607,
                [("Deluxe King", "188.00", 2, True), ("Bay View Suite", "328.00", 3, True), ("Family Room", "248.00", 4, False)],
            ),
            (
                "Chinatown Heritage Inn",
                "Singapore",
                "36 Mosque Street",
                "Boutique rooms close to Chinatown Complex, Maxwell, and heritage walks.",
                "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80",
                4.5,
                1.2831,
                103.8443,
                [("Classic Queen", "118.00", 2, True), ("Loft Studio", "168.00", 2, True), ("Compact Single", "88.00", 1, True)],
            ),
            (
                "Katong Food Trail Hotel",
                "Singapore",
                "112 East Coast Road",
                "Comfort stay near laksa shops, Peranakan houses, and coastal cafes.",
                "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
                4.6,
                1.3051,
                103.9041,
                [("Heritage Twin", "138.00", 2, True), ("Courtyard King", "172.00", 2, False), ("Family Studio", "218.00", 4, True)],
            ),
        ]
        for name, city, address, description, image, rating, lat, lng, rooms in hotel_specs:
            hotel, _ = Hotel.objects.update_or_create(
                name=name,
                defaults={
                    "city": city,
                    "address": address,
                    "description": description,
                    "image": image,
                    "rating": rating,
                    "latitude": lat,
                    "longitude": lng,
                },
            )
            for room_type, price, capacity, available in rooms:
                Room.objects.update_or_create(
                    hotel=hotel,
                    room_type=room_type,
                    defaults={
                        "price": price,
                        "capacity": capacity,
                        "available": available,
                    },
                )

        self.stdout.write(self.style.SUCCESS("TasteLocal seed data created or updated."))
