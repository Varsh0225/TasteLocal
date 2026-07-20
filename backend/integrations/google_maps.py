import math
import logging
import time

import requests
from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

from integrations.exceptions import IntegrationRateLimited, IntegrationTimeout, MapsUnavailable

logger = logging.getLogger("integrations.google_maps")


def request_with_retry(url, *, params=None, headers=None, json=None, method="get", timeout=10, attempts=3):
    for attempt in range(attempts):
        try:
            response = requests.request(method, url, params=params, headers=headers, json=json, timeout=timeout)
        except requests.Timeout as exc:
            logger.warning("google_maps_timeout", extra={"attempt": attempt + 1, "url": url})
            if attempt == attempts - 1:
                raise IntegrationTimeout("Map data is taking too long to load.") from exc
        except requests.RequestException as exc:
            logger.exception("google_maps_network_failure", extra={"attempt": attempt + 1, "url": url})
            if attempt == attempts - 1:
                raise MapsUnavailable("Map data is temporarily unavailable.") from exc
        else:
            if response.status_code == 429 and attempt == attempts - 1:
                logger.warning("google_maps_rate_limited", extra={"url": url})
                raise IntegrationRateLimited()
            if response.status_code not in {429, 500, 502, 503, 504}:
                response.raise_for_status()
                return response
            if attempt == attempts - 1:
                logger.warning("google_maps_http_failure", extra={"status_code": response.status_code, "url": url})
                raise MapsUnavailable("Map data is temporarily unavailable.")
        time.sleep(0.4 * (2**attempt))
    raise MapsUnavailable("Map data is temporarily unavailable.")


def haversine_km(lat1, lon1, lat2, lon2):
    try:
        lat1, lon1, lat2, lon2 = map(float, [lat1, lon1, lat2, lon2])
    except (TypeError, ValueError) as exc:
        raise ValueError("Invalid coordinates supplied.") from exc
    radius = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    return round(radius * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 2)


def nearby_food_places(latitude, longitude, radius=1500):
    if not settings.GOOGLE_MAPS_API_KEY:
        logger.warning("google_maps_missing_api_key")
        raise ImproperlyConfigured("Google Maps is not configured.")
    response = request_with_retry(
        "https://maps.googleapis.com/maps/api/place/nearbysearch/json",
        params={
            "key": settings.GOOGLE_MAPS_API_KEY,
            "location": f"{latitude},{longitude}",
            "radius": radius,
            "type": "restaurant",
        },
        timeout=10,
    )
    payload = response.json()
    google_status = payload.get("status")
    if google_status == "OVER_QUERY_LIMIT":
        logger.warning("google_maps_quota_exceeded")
        raise IntegrationRateLimited()
    if google_status in {"REQUEST_DENIED", "INVALID_REQUEST"}:
        logger.warning("google_maps_invalid_response", extra={"google_status": google_status})
        raise MapsUnavailable("Map data is temporarily unavailable.")
    if google_status not in {"OK", "ZERO_RESULTS"}:
        logger.warning("google_maps_unexpected_status", extra={"google_status": google_status})
        raise MapsUnavailable("Map data is temporarily unavailable.")
    logger.info("google_maps_nearby_success", extra={"result_count": len(payload.get("results", []))})
    return payload
