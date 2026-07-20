from rest_framework import serializers

from payments.models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source="user.email", read_only=True)
    user_name = serializers.CharField(source="user.name", read_only=True)

    class Meta:
        model = Payment
        fields = [
            "id",
            "user",
            "user_name",
            "user_email",
            "payment_reference",
            "amount",
            "booking_type",
            "booking_id",
            "booking_details",
            "status",
            "created",
        ]
        read_only_fields = fields
