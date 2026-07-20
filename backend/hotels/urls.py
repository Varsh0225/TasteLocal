from rest_framework.routers import DefaultRouter
from .views import HotelViewSet, RoomViewSet, RoomBookingViewSet

router = DefaultRouter()
router.register("hotels", HotelViewSet, basename="hotels")
router.register("rooms", RoomViewSet, basename="rooms")
router.register("room-bookings", RoomBookingViewSet, basename="room-bookings")

urlpatterns = router.urls
 