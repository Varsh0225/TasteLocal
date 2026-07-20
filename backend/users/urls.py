from django.urls import path

from rest_framework_simplejwt.views import TokenRefreshView


from users.views import (
    RegisterView,
    LoginView,
    LogoutView,
    ProfileView,
    GoogleOAuthLoginView,
    AdminUserListView
)



urlpatterns=[


path(
"register/",
RegisterView.as_view()
),


path(
"login/",
LoginView.as_view()
),


path(
"logout/",
LogoutView.as_view()
),


path(
"token/refresh/",
TokenRefreshView.as_view()
),


path(
"profile/",
ProfileView.as_view()
),


path(
"google/",
GoogleOAuthLoginView.as_view()
),


  # ADMIN USERS

    path(
        "admin/users/",
        AdminUserListView.as_view(),
        name="admin-users"
    ),


]