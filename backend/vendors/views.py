from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.response import Response

from utils.permissions import IsVendorRole
from utils.permissions import IsAdminRole
from vendors.models import VendorProfile
from vendors.serializers import (
    VendorProfileSerializer,
    AdminVendorSerializer
)


class VendorProfileView(generics.RetrieveUpdateAPIView, generics.CreateAPIView):
    serializer_class = VendorProfileSerializer
    permission_classes = [IsVendorRole]

    def get_queryset(self):
        return VendorProfile.objects.filter(user=self.request.user)

    def get_object(self):
        return get_object_or_404(self.get_queryset())

    def create(self, request, *args, **kwargs):
        if VendorProfile.objects.filter(user=request.user).exists():
            return Response({"detail": "Vendor profile already exists."}, status=status.HTTP_400_BAD_REQUEST)
        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class AdminVendorListView(generics.ListAPIView):
    serializer_class = AdminVendorSerializer
    permission_classes = [IsAdminRole]

    queryset = VendorProfile.objects.select_related(
        "user"
    ).order_by("-created_at")
