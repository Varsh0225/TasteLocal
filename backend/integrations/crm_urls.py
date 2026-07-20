from django.urls import path

from integrations.views import CRMLeadListView, HubSpotSyncView

urlpatterns = [
    path("hubspot-sync/", HubSpotSyncView.as_view(), name="hubspot-sync"),
    path("leads/", CRMLeadListView.as_view(), name="crm-leads"),
]
