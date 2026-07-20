from django.urls import path,include

from rest_framework.routers import DefaultRouter


from .views import (

    AttractionViewSet,

    AttractionBookingViewSet

)



router = DefaultRouter()



router.register(

    "attractions",

    AttractionViewSet,

    basename="attractions"

)



router.register(

    "attraction-bookings",

    AttractionBookingViewSet,

    basename="attraction-bookings"

)



urlpatterns=[

    path("",include(router.urls))

]