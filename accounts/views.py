from django.shortcuts import render

from rest_framework.views import APIView

from rest_framework import status

from rest_framework.response import Response

from rest_framework.permissions import AllowAny,IsAuthenticated,IsAdminUser

from rest_framework_simplejwt.authentication import JWTAuthentication

from .serializers import (
    RegisterSerializer,
    ProfileSerializer,
    AdminCustomerSerializer,
)

from django.contrib.auth import authenticate

from rest_framework_simplejwt.tokens import RefreshToken

from django.contrib.auth import get_user_model

from django.db.models import Sum

from products.models import Product

from orders.models import Order

User = get_user_model()


# Create your views here.

class RegisterView(APIView):

    permission_classes = [AllowAny]

    def post(self,request):

        serializer = RegisterSerializer(
            data = request.data
        )

        if serializer.is_valid():

            user = serializer.save()

            return Response(
                {
                    'success': True,
                    'message': 'registration sucessfull',
                    'data':{
                        'id': user.id,
                        'username':user.username,
                        'email': user.email,
                        'first_name': user.first_name,
                        'last_name': user.last_name,
                        'phone_number': user.phone_number
                    
                    }
                } ,
                status = status.HTTP_201_CREATED
            )

        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

class LoginView(APIView):

    authentication_classes = []

    permission_classes = [AllowAny]

    def post(self,request):

        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:

            return Response(
                {
                    'success':False,
                    'message':'username and password are required'
                },
                status = status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(
            username = username,
            password = password
        )

        if user is None:
            return Response(
                {
                    'success':False,
                    'message':'Inavlid username or password'
                },
                
                status = status.HTTP_401_UNAUTHORIZED
            )

        refresh = RefreshToken.for_user(user)

        return Response({

            'success': True,

            'message': 'Login successful',

            'data': {
                'user_id': user.id,
                'username': user.username,
                'email': user.email,
                'is_staff':user.is_staff,

                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token)
                }
            }

        }, status=status.HTTP_200_OK)

class LogoutView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self,request):

        refresh_token = request.data.get('refresh')

        if not refresh_token:

            return Response(
                {
                    "success":False,
                    'message':"Refresh token is required"

                },
                status = status.HTTP_400_BAD_REQUEST
            )
        
        try:
            token = RefreshToken(refresh_token)

            if str(token['user_id']) != str(request.user.id):
                return Response(
                    {
                        'success':False,
                        'message':"Invalid Refresh token"
                    },
                    status = status.HTTP_400_BAD_REQUEST
                )
            token.blacklist()

            return Response(
                {
                    'success':True,
                    'message':'logout sucessful'
                },
                status = status.HTTP_200_OK
            )
        except Exception:
            return Response(
                {
                    'success': False,
                    'message':"Invalid or expired refresh token"
                },
                status = status.HTTP_400_BAD_REQUEST
            )

class ProfileView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self,request):

        serializer = ProfileSerializer(request.user)

        return Response(
            {
                'success':True,
                'message':"Profile retrieve successfully",
                'data': serializer.data
            },
            status = status.HTTP_200_OK
        )

    def put(self,request):

        serializer = ProfileSerializer(
            request.user,
            data = request.data
        )

        if serializer.is_valid():

            serializer.save()
            
            return Response(
                {
                    'success': True,
                    'message':"Profile updated sucessfully",
                    'data': serializer.data
                },
                status = status.HTTP_200_OK
            )
        return Response(
            {
                'success':False,
                'errors':serializer.errors
            },
            status = status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request):

        serializer = ProfileSerializer(
            request.user,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            serializer.save()

            return Response({
                'success': True,
                'message': 'Profile updated successfully',
                'data': serializer.data
            }, status=status.HTTP_200_OK)

        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

class ChangePasswordView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAuthenticated]

    def post(self, request):

        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')

        user = request.user

        if not old_password or not new_password:

            return Response({
                'success': False,
                'message': 'Both passwords are required'
            }, status=status.HTTP_400_BAD_REQUEST)

        if not user.check_password(old_password):

            return Response({
                'success': False,
                'message': 'Old password is incorrect'
            }, status=status.HTTP_400_BAD_REQUEST)

        from django.contrib.auth.password_validation import validate_password
        from django.core.exceptions import ValidationError

        try:
            validate_password(new_password, user)
        except ValidationError as error:
            return Response({
                'success': False,
                'errors': error.messages
            }, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()

        return Response({
            'success': True,
            'message': 'Password changed successfully'
        }, status=status.HTTP_200_OK)

class AdminCheckAPI(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    def get(self,request):

        return Response(
            {
                'success':True,
                'message':"welcome Admin",
                'data':{
                    'username':request.user.username,
                    'is_staff':request.user.is_staff
                }
            },
            status = status.HTTP_200_OK
        )

class AdminDashboardAPI(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    def get(self,request):

        total_products = Product.objects.count()

        total_customers = User.objects.filter(
            is_staff = False
        ).count()

        total_orders = Order.objects.count()

        delivered_value = Order.objects.filter(
            status = 'delivered'
        ).aggregate(
            total = Sum('total_amount')
        )['total'] or 0

        return Response(
            {
                'success':True,
                'message':'Dashboard data retrieved',
                'data':{
                    'total_products':total_products,
                    'total_customers':total_customers,
                    'total_orders':total_orders,
                    'delivered_value':str(delivered_value)
                }
            },
            status = status.HTTP_200_OK
        )

class AdminCustomerListAPIVew(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    def get(self,request):

        customers = User.objects.filter(
            is_staff = False,
            is_superuser = False
        )

        serializer = AdminCustomerSerializer(
            customers,
            many = True
        )

        return Response(
            {
                'success':True,
                'message':"Customers retrieved successfully",
                'count':customers.count(),
                'data':serializer.data
            },

            status = status.HTTP_200_OK
        )

class AdminCustomerDetailAPIView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    def get(self,request,id):

        try:

            customer = User.objects.get(

                id = id,
                is_staff = False,
                is_superuser = False

            )
        except User.DoesNotExist:

            return Response(
                {
                    'success':False,
                    'message':'Customer not found'
                },

                status = status.HTTP_404_BAD_REQUEST
            )
        
        serializer = AdminCustomerSerializer(customer)

        return Response(
            {
                'success':True,
                'meaasge':"Customer retreived successfully",
                'data':serializer.data
            },
            status = status.HTTP_200_OK
        )

class AdminCustomerUpdateAPIView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    def patch(self,request,id):

        try:

            customer = User.objects.get(

                id = id,
                is_staff = False,
                is_superuser = False

            )
        except User.DoesNotExist:

            return Response(
                {
                    'success':False,
                    'message':"customer Not Found"

                },
                status = status.HTTP_404_BAD_REQUEST
            )
        is_active = request.data.get('is_active')

        if not isinstance(is_active,bool):

            return Response(
                {
                    'success':False,
                    'message':"is_active must be true or false",

                },
                status = status.HTTP_400_BAD_REQUEST
            )
        customer.is_active = is_active

        customer.save(update_fields = ['is_active'])

        serializer = AdminCustomerSerializer(customer)

        return Response(
            {
                'success': True,
                'message': 'customer status updated successfully',
                'data':serializer.data
            },

            status = status.HTTP_200_OK
        )