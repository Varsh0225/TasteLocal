from django.conf import settings
from django.db import models


class CRMLeadStatus(models.TextChoices):
    PENDING = "PENDING", "Pending"
    SYNCED = "SYNCED", "Synced"
    FAILED = "FAILED", "Failed"


class CRMLead(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="crm_leads")
    name = models.CharField(max_length=150, blank=True)
    email = models.EmailField()
    role = models.CharField(max_length=30, blank=True)
    activity_type = models.CharField(max_length=60)
    purpose = models.TextField(blank=True)
    source = models.CharField(max_length=60, default="TasteLocal")
    hubspot_contact_id = models.CharField(max_length=80, blank=True)
    hubspot_note_id = models.CharField(max_length=80, blank=True)
    sync_status = models.CharField(max_length=20, choices=CRMLeadStatus.choices, default=CRMLeadStatus.PENDING)
    sync_error = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.email} - {self.activity_type} ({self.sync_status})"
