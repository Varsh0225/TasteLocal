import logging
import time

import requests
from django.conf import settings
from django.core.exceptions import ImproperlyConfigured
from django.utils import timezone

from integrations.exceptions import HubSpotUnavailable, IntegrationRateLimited, IntegrationTimeout
from integrations.models import CRMLead, CRMLeadStatus

logger = logging.getLogger("integrations.hubspot")


def is_transient_exception(exc):
    if isinstance(exc, (IntegrationRateLimited, IntegrationTimeout, HubSpotUnavailable)):
        return True
    if isinstance(exc, requests.HTTPError) and exc.response is not None:
        return exc.response.status_code in {429, 500, 502, 503, 504}
    return isinstance(exc, requests.RequestException)


def hubspot_request(method, url, **kwargs):
    if not settings.HUBSPOT_ACCESS_TOKEN:
        logger.warning("hubspot_missing_token")
        raise ImproperlyConfigured("HubSpot CRM is not configured.")
    headers = kwargs.pop("headers", {})
    headers["Authorization"] = f"Bearer {settings.HUBSPOT_ACCESS_TOKEN}"
    headers["Content-Type"] = "application/json"
    attempts = int(getattr(settings, "HUBSPOT_RETRY_ATTEMPTS", 3))
    timeout = int(getattr(settings, "HUBSPOT_TIMEOUT_SECONDS", 10))
    for attempt in range(attempts):
        try:
            response = requests.request(method, url, headers=headers, timeout=timeout, **kwargs)
        except requests.Timeout as exc:
            logger.warning("hubspot_timeout", extra={"attempt": attempt + 1, "method": method})
            if attempt == attempts - 1:
                raise IntegrationTimeout("CRM synchronization is temporarily unavailable.") from exc
        except requests.RequestException as exc:
            logger.exception("hubspot_network_failure", extra={"attempt": attempt + 1, "method": method})
            if attempt == attempts - 1:
                raise HubSpotUnavailable() from exc
        else:
            if response.status_code == 429 and attempt == attempts - 1:
                logger.warning("hubspot_rate_limited")
                raise IntegrationRateLimited()
            if response.status_code not in {429, 500, 502, 503, 504}:
                response.raise_for_status()
                logger.info("hubspot_request_success", extra={"method": method, "status_code": response.status_code})
                return response.json() if response.content else {}
            if attempt == attempts - 1:
                logger.warning("hubspot_http_failure", extra={"status_code": response.status_code, "method": method})
                raise HubSpotUnavailable()
        time.sleep(0.5 * (2**attempt))
    raise HubSpotUnavailable()


def upsert_contact(email, firstname="", lastname=""):
    payload = {"properties": {"email": email, "firstname": firstname, "lastname": lastname}}
    try:
        return hubspot_request(
            "patch",
            f"https://api.hubapi.com/crm/v3/objects/contacts/{email}",
            params={"idProperty": "email"},
            json=payload,
        )
    except requests.HTTPError as exc:
        if exc.response is None or exc.response.status_code != 404:
            raise
        return hubspot_request("post", "https://api.hubapi.com/crm/v3/objects/contacts", json=payload)


def create_activity_note(contact_id, lead):
    body = "\n".join(
        [
            f"TasteLocal activity: {lead.activity_type}",
            f"Role: {lead.role or 'Unknown'}",
            f"Purpose: {lead.purpose or 'Not provided'}",
            f"Source: {lead.source}",
        ]
    )
    payload = {
        "properties": {"hs_note_body": body, "hs_timestamp": int(time.time() * 1000)},
        "associations": [
            {
                "to": {"id": contact_id},
                "types": [{"associationCategory": "HUBSPOT_DEFINED", "associationTypeId": 202}],
            }
        ],
    }
    return hubspot_request("post", "https://api.hubapi.com/crm/v3/objects/notes", json=payload)


def sync_hubspot_lead(lead):
    first, _, last = (lead.name or "").partition(" ")
    try:
        contact = upsert_contact(lead.email, first, last)
        note = create_activity_note(contact["id"], lead)
        lead.hubspot_contact_id = contact["id"]
        lead.hubspot_note_id = note.get("id", "")
        lead.sync_status = CRMLeadStatus.SYNCED
        lead.sync_error = ""
        lead.save(update_fields=["hubspot_contact_id", "hubspot_note_id", "sync_status", "sync_error", "updated_at"])
        logger.info("hubspot_lead_synced", extra={"lead_id": lead.id})
    except Exception as exc:
        lead.sync_status = CRMLeadStatus.PENDING if is_transient_exception(exc) else CRMLeadStatus.FAILED
        lead.sync_error = str(exc)[:1000]
        lead.save(update_fields=["sync_status", "sync_error", "updated_at"])
        logger.warning("hubspot_lead_sync_failed", extra={"lead_id": lead.id, "sync_status": lead.sync_status})
    return lead


def track_lead(*, user=None, name="", email="", role="", activity_type="", purpose="", sync=True):
    lead = CRMLead.objects.create(
        user=user if getattr(user, "is_authenticated", False) else None,
        name=name or getattr(user, "name", ""),
        email=email or getattr(user, "email", ""),
        role=role or getattr(user, "role", ""),
        activity_type=activity_type,
        purpose=purpose,
    )
    if sync:
        sync_hubspot_lead(lead)
    return lead


def create_contact(email, firstname="", lastname="", message=""):
    lead, created = CRMLead.objects.get_or_create(
        email=email,
        activity_type="CONTACT_FORM",
        purpose=message,
        defaults={"name": f"{firstname} {lastname}".strip()},
    )
    if not created and lead.sync_status == CRMLeadStatus.SYNCED:
        lead.updated_at = timezone.now()
        lead.save(update_fields=["updated_at"])
        logger.info("hubspot_duplicate_contact_reused", extra={"lead_id": lead.id})
    else:
        sync_hubspot_lead(lead)
    return {
        "lead_id": lead.id,
        "sync_status": lead.sync_status,
        "sync_error": lead.sync_error,
        "hubspot_contact_id": lead.hubspot_contact_id,
        "hubspot_note_id": lead.hubspot_note_id,
    }
