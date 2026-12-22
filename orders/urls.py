from django.urls import path
from .views import (
    CheckoutAPIView,
    OrderHistoryAPIView,
    OrderDetailAPIView,
    OrderCancelAPIView,
    AdminOrderListAPIView,
    BillAPIView,
    AdminOrderUpdateAPIView,
    AdminOrderCancelAPIView,
)

urlpatterns = [
    path(
        'checkout/',
        CheckoutAPIView.as_view(),
        name='checkout'
    ),

    path(
        'history/',
        OrderHistoryAPIView.as_view(),
        name='order-history'
    ),

    path(
        '<int:id>/',
        OrderDetailAPIView.as_view(),
        name='order-detail'
    ),

    path(
        '<int:id>/cancel/',
        OrderCancelAPIView.as_view(),
        name='order-cancel'
    ),

    path(
        'admin/',
        AdminOrderListAPIView.as_view(),
        name='admin-order-list'
    ),
    path(
        '<int:id>/bill/',
        BillAPIView.as_view(),
        name='order-bill'
    ),
    path(
        'admin/update/<int:id>/',
        AdminOrderUpdateAPIView.as_view(),
        name = 'admin-order-update'
    ),

    path(
        'admin/cancel/<int:id>/',
        AdminOrderCancelAPIView.as_view(),
        name = 'admin-order-cancel'
    ),
]