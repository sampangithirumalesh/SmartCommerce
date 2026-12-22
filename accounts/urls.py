from django.urls import path
from .views import (
    RegisterView,
    LoginView,
    LogoutView,
    ProfileView,
    ChangePasswordView,
    AdminCheckAPI,
    AdminDashboardAPI,
    AdminCustomerListAPIVew,
    AdminCustomerDetailAPIView,
    AdminCustomerUpdateAPIView,
)



urlpatterns = [
    path(
        'register/',
        RegisterView.as_view(),
        name='register'
    ),
    path(
        'login/',
        LoginView.as_view(),
        name='login'
    
    ),
    
    path(
        'logout/',
        LogoutView.as_view(),
        name = 'logout'
    ),

    path(
        'profile/',
        ProfileView.as_view(),
        name = 'profile'
    ),
    path(
        'change-password/',
        ChangePasswordView.as_view(),
        name='change_password'
        ),

    path(
        'admin/check/',
        AdminCheckAPI.as_view(),
        name = 'admin -check'
    ),

    path(
        'admin/dashboard/',
        AdminDashboardAPI.as_view(),
        name = 'admin-dashboard'
    ),

    path(
        'admin/customers/',
        AdminCustomerListAPIVew.as_view(),
        name = 'admin-customers'
    ),

    path(
        'admin/customers/<int:id>/',
        AdminCustomerDetailAPIView.as_view(),
        name = 'admin-customers-detail'
    ),

    path(
        'admin/customers/update/<int:id>/',
        AdminCustomerUpdateAPIView.as_view(),
        name = 'admin-customer-update'
    ),

]