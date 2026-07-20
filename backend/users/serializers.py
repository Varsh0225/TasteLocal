from django.contrib.auth import authenticate
from rest_framework import serializers

from users.models import User, UserRole



class UserSerializer(serializers.ModelSerializer):

    class Meta:

        model = User

        fields = [
            "id",
            "name",
            "email",
            "role",
            "is_verified",
            "created_at"
        ]

        read_only_fields = [
            "id",
            "email",
            "role",
            "is_verified",
            "created_at"
        ]



class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )


    class Meta:

        model = User

        fields = [
            "id",
            "name",
            "email",
            "password",
            "role"
        ]

        read_only_fields = [
            "id"
        ]



    def validate_role(self,value):

        if value == UserRole.ADMIN:

            raise serializers.ValidationError(
                "Admin account cannot be created through registration."
            )

        return value



    def create(self,validated_data):

        return User.objects.create_user(

            email=validated_data["email"],

            password=validated_data["password"],

            name=validated_data["name"],

            role=validated_data.get(
                "role",
                UserRole.TOURIST
            )
        )




class LoginSerializer(serializers.Serializer):

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True
    )



    def validate(self,attrs):

        user = authenticate(

            username=attrs["email"],

            password=attrs["password"]

        )


        if not user:

            raise serializers.ValidationError(
                "Invalid email or password."
            )


        attrs["user"] = user

        return attrs




class GoogleOAuthSerializer(serializers.Serializer):

    id_token = serializers.CharField()
