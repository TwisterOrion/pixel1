from django.urls import path

from users import views

app_name = "users"

urlpatterns = [
    path("login/", views.login, name="login"),
    path("registration/", views.registration, name="registration"),
    path("profile/", views.profile, name="profile"),
    path("profile/update_avatar/", views.update_avatar, name="update_avatar"),
    path("profile/change_password/", views.change_password, name="change_password"),
    path("logout/", views.logout, name="logout"),
]
