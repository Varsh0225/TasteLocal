from rest_framework.permissions import BasePermission, SAFE_METHODS

from users.models import UserRole



class IsAdminRole(BasePermission):

    def has_permission(self, request, view):

        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == UserRole.ADMIN
        )



class IsVendorRole(BasePermission):

    def has_permission(self, request, view):

        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == UserRole.VENDOR
        )



class IsTouristRole(BasePermission):

    def has_permission(self, request, view):

        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == UserRole.TOURIST
        )



class ReadOnlyOrVendorOwnerOrAdmin(BasePermission):

    def has_permission(self, request, view):

        if request.method in SAFE_METHODS:
            return True

        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in [
                UserRole.VENDOR,
                UserRole.ADMIN
            ]
        )


    def has_object_permission(self, request, view, obj):

        if request.method in SAFE_METHODS:
            return True


        if request.user.role == UserRole.ADMIN:
            return True


        return obj.vendor.user_id == request.user.id