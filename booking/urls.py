from django.urls import path

from booking import views

app_name = "booking"

urlpatterns = [
    path("create/", views.create_booking, name="index"),
    path("success/<int:pk>", views.booking_success, name="booking_success"),
    
    # for JS
    path("api/booked-pcs/", views.get_booked_pcs, name="api_booked_pcs"),
    path("api/check-promo/", views.check_promo, name="api_check_promo"),
]
