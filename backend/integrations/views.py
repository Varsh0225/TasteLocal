import logging

from django.core.exceptions import ImproperlyConfigured
from django.db.models import Q
from requests import HTTPError
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from integrations.exceptions import AIUnavailable, HubSpotUnavailable, IntegrationError, IntegrationRateLimited, IntegrationTimeout, MapsUnavailable
from integrations.google_maps import haversine_km, nearby_food_places
from integrations.hubspot_service import create_contact, sync_hubspot_lead
from integrations.models import CRMLead, CRMLeadStatus
from integrations.openai_service import generate_chat_response, generate_food_suggestions, generate_itinerary, generate_recommendations
from integrations.serializers import (
    AIChatRequestSerializer,
    AIItineraryRequestSerializer,
    AIRecommendationRequestSerializer,
    CRMLeadSerializer,
    DistanceRequestSerializer,
    HubSpotSyncSerializer,
    NearbyRequestSerializer,
)
from listings.models import FoodListing
from listings.serializers import FoodListingSerializer
from users.models import UserRole

logger = logging.getLogger("integrations.views")


class IsAdminOrVendor(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role in [UserRole.ADMIN, UserRole.VENDOR])


def external_error_response(exc):
    logger.warning("integration_api_failure", extra={"exception_type": exc.__class__.__name__})
    if isinstance(exc, IntegrationRateLimited):
        return Response({"detail": exc.message}, status=status.HTTP_429_TOO_MANY_REQUESTS)
    if isinstance(exc, IntegrationTimeout):
        return Response({"detail": exc.message}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    if isinstance(exc, (AIUnavailable, MapsUnavailable, HubSpotUnavailable, IntegrationError)):
        return Response({"detail": exc.message}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    if isinstance(exc, ImproperlyConfigured):
        return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    if isinstance(exc, HTTPError) and exc.response is not None and exc.response.status_code == 429:
        return Response({"detail": "External service rate limit reached. Please try again shortly."}, status=status.HTTP_429_TOO_MANY_REQUESTS)
    return Response({"detail": "External service request failed. Please try again."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)


def external_error_message(exc, fallback="External service request failed. Please try again."):
    if isinstance(exc, IntegrationRateLimited):
        return exc.message
    if isinstance(exc, IntegrationTimeout):
        return exc.message
    if isinstance(exc, IntegrationError):
        return exc.message
    if isinstance(exc, ImproperlyConfigured):
        return str(exc)
    return fallback


def nearby_db_listings(latitude, longitude, radius):
    listings = []
    queryset = FoodListing.objects.select_related("vendor", "vendor__user", "category").filter(
        is_active=True,
        latitude__isnull=False,
        longitude__isnull=False,
    )
    for listing in queryset:
        distance_km = haversine_km(latitude, longitude, listing.latitude, listing.longitude)
        if distance_km <= radius / 1000:
            listings.append((distance_km, listing))
    return [listing for _, listing in sorted(listings, key=lambda row: row[0])]


class NearbyFoodPlacesView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        serializer = NearbyRequestSerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)
        latitude = serializer.validated_data["latitude"]
        longitude = serializer.validated_data["longitude"]
        radius = serializer.validated_data["radius"]
        listings = nearby_db_listings(latitude, longitude, radius)
        response = {
            "listings": FoodListingSerializer(listings, many=True, context={"request": request}).data,
            "places": [],
        }
        try:
            response["places"] = nearby_food_places(latitude, longitude, radius).get("results", [])
        except Exception as exc:
            logger.warning("nearby_external_map_fallback", extra={"exception_type": exc.__class__.__name__})
            response["external_error"] = external_error_message(exc, fallback="Nearby Google places are temporarily unavailable.")
        return Response(response)


class DistanceView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        serializer = DistanceRequestSerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)
        latitude = serializer.validated_data["latitude"]
        longitude = serializer.validated_data["longitude"]
        listing_id = serializer.validated_data.get("listing_id")
        queryset = FoodListing.objects.select_related("vendor", "vendor__user", "category").filter(
            is_active=True,
            latitude__isnull=False,
            longitude__isnull=False,
        )
        if listing_id:
            queryset = queryset.filter(id=listing_id)
        distances = [
            {
                "listing": FoodListingSerializer(listing, context={"request": request}).data,
                "distance_km": haversine_km(latitude, longitude, listing.latitude, listing.longitude),
            }
            for listing in queryset
        ]
        return Response({"distances": sorted(distances, key=lambda row: row["distance_km"])})


class RecommendationView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if "prompt" in request.data:
            try:
                return Response(generate_food_suggestions(request.data["prompt"]))
            except ValueError as exc:
                return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            except Exception as exc:
                return external_error_response(exc)
        serializer = AIRecommendationRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            return Response(generate_recommendations(serializer.validated_data, request=request))
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as exc:
            return external_error_response(exc)


class SmartItineraryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AIItineraryRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            return Response(generate_itinerary(serializer.validated_data, request=request))
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as exc:
            return external_error_response(exc)


class FoodAssistantChatView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AIChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        location_payload = {
            key: serializer.validated_data[key]
            for key in ["latitude", "longitude"]
            if key in serializer.validated_data
        }
        try:
            return Response(generate_chat_response(serializer.validated_data["message"], location_payload, request=request))
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as exc:
            return external_error_response(exc)


class HubSpotContactView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        try:
            payload = create_contact(
                email=request.data["email"],
                firstname=request.data.get("firstname", ""),
                lastname=request.data.get("lastname", ""),
                message=request.data.get("message", ""),
            )
            return Response(payload, status=status.HTTP_201_CREATED)
        except KeyError:
            return Response({"detail": "email is required."}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as exc:
            return external_error_response(exc)


class HubSpotSyncView(APIView):
    permission_classes = [IsAdminOrVendor]

    def post(self, request):
        serializer = HubSpotSyncSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        lead_id = serializer.validated_data.get("lead_id")
        queryset = CRMLead.objects.all()
        if request.user.role == UserRole.VENDOR:
            queryset = queryset.filter(Q(user=request.user) | Q(email=request.user.email))
        leads = queryset.filter(id=lead_id) if lead_id else queryset.exclude(sync_status=CRMLeadStatus.SYNCED)[:25]
        synced = [CRMLeadSerializer(sync_hubspot_lead(lead)).data for lead in leads]
        return Response({"synced": synced})


class CRMLeadListView(APIView):
    permission_classes = [IsAdminOrVendor]

    def get(self, request):
        queryset = CRMLead.objects.all()
        if request.user.role == UserRole.VENDOR:
            queryset = queryset.filter(Q(user=request.user) | Q(email=request.user.email))
        return Response(CRMLeadSerializer(queryset[:100], many=True).data)
