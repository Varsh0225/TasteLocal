from django.conf import settings

from google.auth.transport import requests as google_requests
from google.oauth2 import id_token

from rest_framework import (
    generics,
    permissions,
    status
)

from rest_framework.response import Response

from rest_framework.views import APIView

from rest_framework_simplejwt.tokens import RefreshToken


from integrations.hubspot_service import track_lead


from users.models import (
    User,
    UserRole
)


from users.serializers import (
    UserSerializer,
    RegisterSerializer,
    LoginSerializer,
    GoogleOAuthSerializer
)


from utils.permissions import IsAdminRole



def token_payload(user):

    refresh = RefreshToken.for_user(user)


    return {

        "refresh":str(refresh),

        "access":str(refresh.access_token),

        "user":UserSerializer(user).data

    }





class RegisterView(generics.CreateAPIView):

    serializer_class = RegisterSerializer

    permission_classes = [
        permissions.AllowAny
    ]



    def create(self,request,*args,**kwargs):

        serializer=self.get_serializer(
            data=request.data
        )


        serializer.is_valid(
            raise_exception=True
        )


        user=serializer.save()



        track_lead(

            user=user,

            activity_type="USER_SIGNUP",

            purpose="New TasteLocal account."

        )



        return Response(

            token_payload(user),

            status=status.HTTP_201_CREATED

        )





class LoginView(APIView):

    permission_classes=[
        permissions.AllowAny
    ]



    def post(self,request):

        serializer=LoginSerializer(
            data=request.data
        )


        serializer.is_valid(
            raise_exception=True
        )


        return Response(

            token_payload(
                serializer.validated_data["user"]
            )

        )





class LogoutView(APIView):


    def post(self,request):

        refresh_token=request.data.get(
            "refresh"
        )


        if not refresh_token:

            return Response(

                {
                    "detail":
                    "Refresh token required."
                },

                status=400

            )


        RefreshToken(refresh_token).blacklist()


        return Response(
            status=204
        )





class ProfileView(generics.RetrieveUpdateAPIView):

    serializer_class=UserSerializer



    def get_object(self):

        return self.request.user





# ADMIN USERS API

class AdminUserListView(generics.ListAPIView):

    serializer_class=UserSerializer


    permission_classes=[
        IsAdminRole
    ]



    queryset = User.objects.all().order_by(
        "-created_at"
    )





class GoogleOAuthLoginView(APIView):

    permission_classes=[
        permissions.AllowAny
    ]



    def post(self,request):

        serializer=GoogleOAuthSerializer(
            data=request.data
        )


        serializer.is_valid(
            raise_exception=True
        )


        if not settings.GOOGLE_OAUTH_CLIENT_ID:

            return Response(
                {
                "detail":
                "Google OAuth not configured."
                },
                status=503
            )


        try:

            google_user=id_token.verify_oauth2_token(

                serializer.validated_data["id_token"],

                google_requests.Request(),

                settings.GOOGLE_OAUTH_CLIENT_ID

            )


        except ValueError:


            return Response(

                {
                "detail":
                "Invalid Google token."
                },

                status=400

            )



        email=google_user.get("email")



        user,created=User.objects.get_or_create(

            email=email,

            defaults={

                "name":
                google_user.get("name"),

                "role":
                UserRole.TOURIST,

                "is_verified":
                True

            }

        )


        return Response(
            token_payload(user)
        )
