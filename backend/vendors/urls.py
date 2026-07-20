from django.urls import path

from vendors.views import AdminVendorListView, VendorProfileView

urlpatterns = [
    path("profile/", VendorProfileView.as_view(), name="vendor-profile"),
    path("admin/vendors/", AdminVendorListView.as_view(), name="admin-vendors"),
]
    