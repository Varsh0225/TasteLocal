from django.urls import path

from .views import BookingHistoryView, DemoPaymentView, PaymentHistoryView


urlpatterns = [
    path("demo/", DemoPaymentView.as_view()),
    path("history/", PaymentHistoryView.as_view()),
    path("bookings/history/", BookingHistoryView.as_view()),
]
