from django.urls import path

from .views import (
    AddToCartAPIView,
    ViewCartAPIView,
    UpdateCartItemAPIView,
    RemoveCartItemAPIView,
    ClearCartAPIView,
)

urlpatterns = [

    path(
        'add/',
        AddToCartAPIView.as_view(),
        name='add-to-cart'
    ),

    path(
        '',
        ViewCartAPIView.as_view(),
        name='view-cart'
    ),

    path(
        'items/<int:id>/',
        UpdateCartItemAPIView.as_view(),
        name = 'update-cart-item'
    ),

    path(
        'items/<int:id>/remove/',
        RemoveCartItemAPIView.as_view(),
        name = 'remove-cart-item'
    ),
    
    path(
    'clear/',
    ClearCartAPIView.as_view(),
    name='clear-cart'
),

]