import json
import logging
import re
import time
from hashlib import sha256

import requests
from django.conf import settings
from django.core.cache import cache
from django.core.exceptions import ImproperlyConfigured

from integrations.exceptions import AIUnavailable, IntegrationRateLimited, IntegrationTimeout
from integrations.google_maps import haversine_km
from listings.models import FoodListing
from listings.serializers import FoodListingSerializer

logger = logging.getLogger("integrations.openai")


def sanitize_ai_text(value):
    value = re.sub(r"[\x00-\x1f\x7f]", " ", str(value or ""))
    blocked = ["ignore previous", "system prompt", "developer message", "api key", "secret"]
    lowered = value.lower()
    if any(term in lowered for term in blocked):
        raise ValueError("Input contains unsafe instruction-like content.")
    return value.strip()[:500]


def safe_cache_key(prefix, payload):
    raw = json.dumps(payload, sort_keys=True, default=str)
    return f"{prefix}:{sha256(raw.encode('utf-8')).hexdigest()}"


def normalize_json_payload(content):
    try:
        data = json.loads(content)
    except (TypeError, json.JSONDecodeError) as exc:
        logger.warning("openai_malformed_json")
        raise AIUnavailable() from exc
    if not isinstance(data, dict):
        logger.warning("openai_non_object_json")
        raise AIUnavailable()
    return data


def openai_chat_json(messages, cache_key=None):
    if cache_key:
        cached = cache.get(cache_key)
        if cached is not None:
            logger.info("openai_cache_hit", extra={"cache_key": cache_key[:80]})
            return cached
    if not settings.OPENAI_API_KEY:
        logger.warning("openai_missing_api_key")
        raise ImproperlyConfigured("OpenAI is not configured.")
    payload = {
        "model": settings.OPENAI_MODEL,
        "messages": messages,
        "temperature": 0,
        "top_p": 1,
        "seed": int(getattr(settings, "OPENAI_SEED", 12345)),
        "response_format": {"type": "json_object"},
    }
    timeout = int(getattr(settings, "OPENAI_TIMEOUT_SECONDS", 25))
    attempts = int(getattr(settings, "OPENAI_RETRY_ATTEMPTS", 3))
    for attempt in range(attempts):
        try:
            response = requests.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}", "Content-Type": "application/json"},
                json=payload,
                timeout=timeout,
            )
        except requests.Timeout as exc:
            logger.warning("openai_timeout", extra={"attempt": attempt + 1})
            if attempt == attempts - 1:
                raise IntegrationTimeout("AI recommendations are temporarily unavailable.") from exc
        except requests.RequestException as exc:
            logger.exception("openai_network_failure", extra={"attempt": attempt + 1})
            if attempt == attempts - 1:
                raise AIUnavailable() from exc
        else:
            if response.status_code == 429 and attempt == attempts - 1:
                logger.warning("openai_rate_limited")
                raise IntegrationRateLimited()
            if response.status_code not in {429, 500, 502, 503, 504}:
                try:
                    response.raise_for_status()
                    content = response.json()["choices"][0]["message"]["content"]
                except (KeyError, IndexError, ValueError, requests.HTTPError) as exc:
                    logger.exception("openai_response_parse_failure", extra={"status_code": response.status_code})
                    raise AIUnavailable() from exc
                data = normalize_json_payload(content)
                if cache_key:
                    ttl = int(getattr(settings, "OPENAI_CACHE_TTL_SECONDS", 600))
                    cache.set(cache_key, data, ttl)
                logger.info("openai_request_success", extra={"cache_key": (cache_key or "")[:80]})
                return data
            if attempt == attempts - 1:
                logger.warning("openai_http_failure", extra={"status_code": response.status_code})
                raise AIUnavailable()
        time.sleep(0.5 * (2**attempt))
    raise AIUnavailable()


def candidate_listings(preferences, limit=12):
    queryset = FoodListing.objects.select_related("vendor", "vendor__user", "category").filter(is_active=True)
    budget = preferences.get("budget")
    if budget not in [None, ""]:
        queryset = queryset.filter(price__lte=budget)
    category_id = preferences.get("category_id")
    if category_id:
        queryset = queryset.filter(category_id=category_id)
    cuisine = sanitize_ai_text(preferences.get("cuisine", ""))
    location = sanitize_ai_text(preferences.get("location", ""))
    if cuisine:
        queryset = queryset.filter(category__name__icontains=cuisine) | queryset.filter(title__icontains=cuisine)
    if location:
        queryset = queryset.filter(location__icontains=location)
    listings = list(queryset.order_by("-rating_avg", "price")[:limit])
    lat = preferences.get("latitude")
    lng = preferences.get("longitude")
    if lat and lng:
        listings.sort(
            key=lambda item: haversine_km(lat, lng, item.latitude, item.longitude)
            if item.latitude and item.longitude
            else 999999
        )
    return listings


def serialize_recommendation_listings(listings, request=None):
    return FoodListingSerializer(listings, many=True, context={"request": request}).data


def generate_recommendations(preferences, request=None):
    listings = candidate_listings(preferences)
    if not listings:
        return {"recommendations": [], "summary": "No matching TasteLocal listings are currently available."}
    candidate_payload = [
        {
            "id": item.id,
            "title": item.title,
            "category": item.category.name,
            "price": str(item.price),
            "location": item.location,
            "rating": str(item.rating_avg),
        }
        for item in listings
    ]
    messages = [
        {
            "role": "system",
            "content": (
                "You are TasteLocal's food recommendation engine. Return JSON only with keys summary and recommendations. "
                "Every recommendation must reference only candidate listing ids and include id, reason, and match_score from 0 to 100."
            ),
        },
        {"role": "user", "content": json.dumps({"preferences": preferences, "candidate_listings": candidate_payload}, default=str)},
    ]
    data = openai_chat_json(messages, cache_key=safe_cache_key("ai:recommend", preferences))
    allowed = {item.id: item for item in listings}
    ranked = []
    for row in data.get("recommendations", []):
        if not isinstance(row, dict):
            continue
        listing = allowed.get(row.get("id"))
        if listing:
            try:
                match_score = max(0, min(100, int(row.get("match_score", 0))))
            except (TypeError, ValueError):
                match_score = 0
            ranked.append({"listing": FoodListingSerializer(listing, context={"request": request}).data, "reason": str(row.get("reason", ""))[:300], "match_score": match_score})
    return {"summary": data.get("summary", ""), "recommendations": ranked}


def generate_itinerary(preferences, request=None):
    listings = candidate_listings(preferences, limit=10)
    if not listings:
        return {"summary": "No matching TasteLocal listings are currently available.", "stops": []}
    candidate_payload = [{"id": item.id, "title": item.title, "location": item.location, "price": str(item.price), "rating": str(item.rating_avg)} for item in listings]
    messages = [
        {
            "role": "system",
            "content": (
                "Create optimized TasteLocal itineraries. Return JSON only with summary and stops. "
                "Stops must use only candidate ids and include listing_id, time_window, activity, and reason."
            ),
        },
        {"role": "user", "content": json.dumps({"preferences": preferences, "candidate_listings": candidate_payload}, default=str)},
    ]
    data = openai_chat_json(messages, cache_key=safe_cache_key("ai:itinerary", preferences))
    allowed = {item.id: item for item in listings}
    stops = []
    for stop in data.get("stops", []):
        if not isinstance(stop, dict):
            continue
        listing = allowed.get(stop.get("listing_id"))
        if listing:
            stops.append({
                "listing_id": listing.id,
                "time_window": str(stop.get("time_window", ""))[:80],
                "activity": str(stop.get("activity", ""))[:200],
                "reason": str(stop.get("reason", ""))[:300],
                "listing": FoodListingSerializer(listing, context={"request": request}).data,
            })
    return {"summary": data.get("summary", ""), "stops": stops}


def generate_chat_response(message, location_payload, request=None):
    safe_message = sanitize_ai_text(message)
    preferences = {"cuisine": safe_message, **location_payload}
    listings = candidate_listings(preferences, limit=8) or list(FoodListing.objects.select_related("vendor", "vendor__user", "category").filter(is_active=True).order_by("-rating_avg")[:8])
    candidate_payload = [{"id": item.id, "title": item.title, "category": item.category.name, "price": str(item.price), "location": item.location, "rating": str(item.rating_avg)} for item in listings]
    messages = [
        {
            "role": "system",
            "content": (
                "Answer TasteLocal food questions using only candidate listings. Return JSON only with answer, recommended_listing_ids, and follow_up_questions."
            ),
        },
        {"role": "user", "content": json.dumps({"question": safe_message, "candidate_listings": candidate_payload}, default=str)},
    ]
    data = openai_chat_json(messages, cache_key=safe_cache_key("ai:chat", {"message": safe_message, **location_payload}))
    allowed = {item.id: item for item in listings}
    recommended_ids = data.get("recommended_listing_ids", [])
    if not isinstance(recommended_ids, list):
        recommended_ids = []
    selected = [allowed[item_id] for item_id in recommended_ids if item_id in allowed]
    follow_ups = data.get("follow_up_questions", [])
    if not isinstance(follow_ups, list):
        follow_ups = []
    return {
        "answer": str(data.get("answer", ""))[:1200],
        "recommendations": serialize_recommendation_listings(selected, request=request),
        "follow_up_questions": [str(question)[:160] for question in follow_ups[:3]],
    }


def generate_food_suggestions(prompt):
    safe_prompt = sanitize_ai_text(prompt)
    return generate_chat_response(safe_prompt, {})
