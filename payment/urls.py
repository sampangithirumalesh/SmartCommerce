from django.urls import path

from.views import CreatePaymentAPIView,VerifyPaymentAPIView

urlpatterns = [
   path(
        'create/<int:id>/',
        CreatePaymentAPIView.as_view(),
        name = 'create-payment'
   ),

   path(
    'verify/<int:id>/',
    VerifyPaymentAPIView.as_view(),
    name = 'verify-payment'
   ),
]