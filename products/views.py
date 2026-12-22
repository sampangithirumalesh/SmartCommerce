from django.shortcuts import render

# Create your views here.

from .serializers import (
    CategorySerializer,
    ProductSerializer
)

from . models import (
    Product,
    Category
)

from rest_framework.permissions import AllowAny,IsAuthenticated,IsAdminUser

from rest_framework.views import APIView

from rest_framework import status

from rest_framework.response import Response

from rest_framework_simplejwt.authentication import JWTAuthentication

class ProductListAPIView(APIView):

    permission_classes = [AllowAny]

    def get(self,request):

        product = Product.objects.filter(
            is_active = True,
            category__is_active = True
        ).select_related('category').order_by('-created_at')

        serializer = ProductSerializer(
            product,
            many = True
        )

        return Response(
            {
                'success':True,
                'message': 'Products retrieved successfully',
                'data': serializer.data
            },

            status = status.HTTP_200_OK
        )

class ProductDetailAPIView(APIView):

    permission_classes = [AllowAny]

    def get(self,request,id):

        try:

            product = Product.objects.get(
                id = id,
                is_active = True,
                category__is_active = True
            )
        
        except Product.DoesNotExists:

            return Response(
                {
                    'success':False,
                    'message': 'Product not found'

                },
                status = status.HTTP_400_BAD_REQUEST
            )

        serializer = ProductSerializer(product)

        return Response(
            {
                'success':True,
                'message':'Product retrieve successfully',
                'data':serializer.data
            },
            status = status.HTTP_200_OK
        )

class ProductUpdateAPIView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    def put(self,request,id):

        try:
            product = Product.objects.get(id = id)

        except Product.DoesNotExist:

            return Response(
                {
                    'success':False,
                    'message':'Product not found',
                },
                status = status.HTTP_400_BAD_REQUEST
            )
        
        serializer = ProductSerializer(
            product,
            data = request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    'success':True,
                    'message':"updated product",
                    'data':serializer.data
                },
                status = status.HTTP_200_OK
            )

    def patch(self,request,id):

        try:
            product = Product.objects.get(id = id)

        except Product.DoesNotExist:
            
            return Response(
                {
                    'success':'False',
                    'message':'product is not found',
                    
                },
                status = status.HTTP_400_BAD_REQUEST
            )
        
        serializer = ProductSerializer(
            product,
            data = request.data,
            partial = True
        )


        if serializer.is_valid():

            serializer.save()

            return Response(

                {
                    'success':True,
                    'message':'updated successfully',
                    'data': serializer.data
                },
                status = status.HTTP_200_OK
            )

    def delete(self,request,id):

        try:
             product = Product.objects.get(id = id)

        except Product.DoesNotExist:

            return Response(
                {
                    'success': False,
                    'message':'product not found',
                    
                },
                status = status.HTTP_400_BAD_REQUEST
            )

        product.delete()

        return Response(
            {
                'success': True,
                "message": f"{product} deleted sucessfully",
            },
            status = status.HTTP_200_OK
        )

class CategoryListAPIView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        categories = Category.objects.filter(
            is_active=True
        )

        serializer = CategorySerializer(
            categories,
            many=True
        )

        return Response(
            {
                'success': True,
                'data': serializer.data
            },
            status=status.HTTP_200_OK
        )

class AdminProductListAPIview(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    def get(self,request):

        products = Product.objects.all()

        serializer = ProductSerializer(
            products,
            many = True
        )

        return Response(
            {
                'success':True,
                'message': "products retrieved successfully",
                'data':
                serializer.data
            },
            status = status.HTTP_200_OK
        )

class ProductCreateAPIView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    def post(self,request):

        serializer = ProductSerializer(
            data = request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    'success':True,
                    'message': "products created successfully",
                    'data': serializer.data
                },
                status = status.HTTP_201_CREATED
            )

            return Response(
                {
                    'success': False,
                    'errors': serializer.errors
                },
                status = status.HTTP_400_BAD_REQUEST
            )


class AdminCategoryListAPIView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    def get(self,request):

        categories = Category.objects.all()

        serializer = CategorySerializer(
            categories,
            many = True
        )

        return Response(
            {
                'success': True,
                'message': 'categories retrieve sucessfully',
                'count':categories.count(),
                'data':serializer.data
            },

            status = status.HTTP_200_OK
        )

class AdminCategoryCreateAPIView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    def post(self, request):

        serializer = CategorySerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    'success': True,
                    'message': 'Category created successfully',
                    'data': serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            {
                'success': False,
                'errors': serializer.errors
            },
            status=status.HTTP_400_BAD_REQUEST
        )

#   CREATE THE ADMIN CATEGORY PATCH

class AdminCategoryUpdateAPIView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    def patch(self, request, id):

        try:

            category = Category.objects.get(id = id)

        except Category.DoesNotExist:

            return Response(

                {
                    'success':False,
                    'message': 'Category not found',
                },
                status = status.HTTP_400_BAD_REQUEST
            )
        

        serializer = CategorySerializer(
            category,
            data = request.data,
            partial = True
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    'success': True,
                    'meaasage': "Category updated successfully",
                    'data': serializer.data
                },

                status = status.HTTP_200_OK
            )

        return Response(
            {
                'success': False,
                "errors":serializer.errors
            },
            status = status.HTTP_400_BAD_REQUEST
        )

            