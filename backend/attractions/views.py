from rest_framework import viewsets

from rest_framework.permissions import (
    IsAuthenticated,
    IsAuthenticatedOrReadOnly
)

from rest_framework.filters import SearchFilter


from .models import (
    Attraction,
    AttractionBooking
)


from .serializers import (
    AttractionSerializer,
    AttractionBookingSerializer
)




class AttractionViewSet(viewsets.ModelViewSet):


    queryset = Attraction.objects.all()


    serializer_class = AttractionSerializer


    permission_classes = [
        IsAuthenticatedOrReadOnly
    ]


    filter_backends = [
        SearchFilter
    ]


    search_fields = [

        "name",

        "city",

        "category"

    ]





class AttractionBookingViewSet(viewsets.ModelViewSet):


    serializer_class = AttractionBookingSerializer


    permission_classes = [
        IsAuthenticated
    ]



    def get_queryset(self):

        return AttractionBooking.objects.filter(

            user=self.request.user

        )



    def perform_create(self,serializer):

        serializer.save(

            user=self.request.user

        )