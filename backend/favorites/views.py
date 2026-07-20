from rest_framework import mixins, viewsets

from favorites.models import Favorite
from favorites.serializers import FavoriteSerializer
from users.models import UserRole


class FavoriteViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet):
    serializer_class = FavoriteSerializer

    def get_queryset(self):
        queryset = Favorite.objects.select_related("user", "listing", "listing__vendor", "listing__category")
        if self.request.user.role == UserRole.ADMIN:
            return queryset
        return queryset.filter(user=self.request.user)
