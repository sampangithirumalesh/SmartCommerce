from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from rest_framework_simplejwt.views import TokenRefreshView

from accounts.views import LoginView

urlpatterns = [

    path('admin/', admin.site.urls),

    path(
        'api/token/',
        LoginView.as_view(),
        name='token_obtain_pair'
    ),

    path(
        'api/token/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),

    path(
        'api/accounts/',
        include('accounts.urls')
    ),

    path(
        'api/',
        include('products.urls')
    ),

    path(
        'api/cart/',
        include('cart.urls')
    ),

    path(
        'api/orders/',
        include('orders.urls')
    ),

    path(
        'api/payments/',
        include('payment.urls')
    )

]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )