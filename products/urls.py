
from django.contrib import admin

from django.urls import path

from .views import (
    ProductListAPIView,
    ProductDetailAPIView,
    ProductUpdateAPIView,
    CategoryListAPIView,
    AdminProductListAPIview,
    ProductCreateAPIView,
    AdminCategoryListAPIView,
    AdminCategoryCreateAPIView,
    AdminCategoryUpdateAPIView,
)


urlpatterns = [

    path(
        'products/',
        ProductListAPIView.as_view(),
        name = 'products'
        
        ),

    path(
        'products/<int:id>/',
        ProductDetailAPIView.as_view(),
        name = 'product-detail'
    ),

    path(
        'products/update/<int:id>/',
        ProductUpdateAPIView.as_view(),
        name = 'product-update'
    ),

    path(
        'categories/',
        CategoryListAPIView.as_view(),
        name='category-list'
    ),

    path(
        'admin/products/',
        AdminProductListAPIview.as_view(),
        name = 'admin-products-list'
    ),

    path(
        'admin/add/product/',
        ProductCreateAPIView.as_view(),
        name = 'admin-add-product'
    ),

    path('admin/categories/',
    AdminCategoryListAPIView.as_view(),
    name = 'admin-cagtegory-list'
    ),

    path(
        'admin/categories/create/',
        AdminCategoryCreateAPIView.as_view(),
        name = 'admin-category-create'
    ),

    path(
        'admin/categories/update/<int:id>/',
        AdminCategoryUpdateAPIView.as_view(),
        name = 'admin-category-create'
    ),
]