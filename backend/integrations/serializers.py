from decimal import Decimal

from rest_framework import serializers

from integrations.models import CRMLead


def validate_latitude(value):
    if value < Decimal("-90") or value > Decimal("90"):
        raise serializers.ValidationError("Latitude must be between -90 and 90.")
    return value


def validate_longitude(value):
    if value < Decimal("-180") or value > Decimal("180"):
        raise serializers.ValidationError("Longitude must be between -180 and 180.")
    return value


class AIRecommendationRequestSerializer(serializers.Serializer):
    cuisine = serializers.CharField(required=False, allow_blank=True, max_length=80)
    budget = serializers.DecimalField(required=False, max_digits=10, decimal_places=2, min_value=Decimal("0"))
    location = serializers.CharField(required=False, allow_blank=True, max_length=120)
    latitude = serializers.DecimalField(required=False, max_digits=9, decimal_places=6, validators=[validate_latitude])
    longitude = serializers.DecimalField(required=False, max_digits=9, decimal_places=6, validators=[validate_longitude])
    category_id = serializers.IntegerField(required=False, min_value=1)


class AIItineraryRequestSerializer(AIRecommendationRequestSerializer):
    duration_hours = serializers.IntegerField(min_value=1, max_value=72)
    pace = serializers.ChoiceField(required=False, choices=["RELAXED", "BALANCED", "PACKED"])


class AIChatRequestSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=500)
    latitude = serializers.DecimalField(required=False, max_digits=9, decimal_places=6, validators=[validate_latitude])
    longitude = serializers.DecimalField(required=False, max_digits=9, decimal_places=6, validators=[validate_longitude])


class NearbyRequestSerializer(serializers.Serializer):
    latitude = serializers.DecimalField(max_digits=9, decimal_places=6, validators=[validate_latitude])
    longitude = serializers.DecimalField(max_digits=9, decimal_places=6, validators=[validate_longitude])
    radius = serializers.IntegerField(required=False, min_value=100, max_value=10000, default=3000)


class DistanceRequestSerializer(serializers.Serializer):
    latitude = serializers.DecimalField(max_digits=9, decimal_places=6, validators=[validate_latitude])
    longitude = serializers.DecimalField(max_digits=9, decimal_places=6, validators=[validate_longitude])
    listing_id = serializers.IntegerField(required=False, min_value=1)


class HubSpotSyncSerializer(serializers.Serializer):
    lead_id = serializers.IntegerField(required=False, min_value=1)


class CRMLeadSerializer(serializers.ModelSerializer):
    class Meta:
        model = CRMLead
        fields = [
            "id",
            "name",
            "email",
            "role",
            "activity_type",
            "purpose",
            "source",
            "hubspot_contact_id",
            "hubspot_note_id",
            "sync_status",
            "sync_error",
            "created_at",
            "updated_at",
        ]
