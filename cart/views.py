from django.shortcuts import get_object_or_404
from django.db import transaction

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from rest_framework_simplejwt.authentication import JWTAuthentication

from products.models import Product
from .models import Cart, CartItem
from .serializers import CartSerializer,CartItemSerializer

class AddToCartAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        product_id = request.data.get('product')
        quantity = request.data.get('quantity', 1)

        # Check product ID
        if not product_id:
            return Response(
                {
                    'success': False,
                    'message': 'Product ID is required'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate quantity
        if (
            isinstance(quantity, bool)
            or not isinstance(quantity, int)
            or quantity < 1
        ):
            return Response(
                {
                    'success': False,
                    'message': 'Quantity must be a positive integer'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get product
        product = get_object_or_404(
            Product,
            id=product_id
        )

        # Check stock
        if quantity > product.stock:
            return Response(
                {
                    'success': False,
                    'message': 'Insufficient stock'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get or create customer cart
        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        # Add product or update quantity
        with transaction.atomic():

            cart_item, item_created = CartItem.objects.get_or_create(
                cart=cart,
                product=product,
                defaults={'quantity': quantity}
            )

            if not item_created:

                new_quantity = cart_item.quantity + quantity

                if new_quantity > product.stock:
                    return Response(
                        {
                            'success': False,
                            'message': 'Requested quantity exceeds available stock'
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                cart_item.quantity = new_quantity
                cart_item.save()

        return Response(
            {
                'success': True,
                'message': 'Product added to cart successfully',
                'data': CartSerializer(cart).data
            },
            status=status.HTTP_201_CREATED
        )


class ViewCartAPIView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAuthenticated]

    def get(self, request):

        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        cart = Cart.objects.prefetch_related(
            'items__product'
        ).get(id=cart.id)

        serializer = CartSerializer(cart)

        return Response(
            {
                'success': True,
                'message': 'Cart retrieved successfully',
                'data': serializer.data
            },
            status=status.HTTP_200_OK
        )

class UpdateCartItemAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, id):

        # Find the customer's cart item
        cart_item = get_object_or_404(
            CartItem,
            id=id,
            cart__user=request.user
        )

        # Get new quantity
        quantity = request.data.get('quantity')

        # Validate quantity
        if (
            isinstance(quantity, bool)
            or not isinstance(quantity, int)
            or quantity < 1
        ):
            return Response(
                {
                    'success': False,
                    'message': 'Quantity must be a positive integer'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check available stock
        if quantity > cart_item.product.stock:
            return Response(
                {
                    'success': False,
                    'message': 'Insufficient stock available'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Update quantity
        cart_item.quantity = quantity
        cart_item.save(update_fields=['quantity', 'updated_at'])

        serializer = CartItemSerializer(cart_item)

        return Response(
            {
                'success': True,
                'message': 'Cart quantity updated successfully',
                'data': serializer.data
            },
            status=status.HTTP_200_OK
        )


class RemoveCartItemAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, id):

        cart_item = get_object_or_404(
            CartItem,
            id=id,
            cart__user=request.user
        )

        cart_item.delete()

        return Response(
            {
                'success': True,
                'message': 'Product removed from cart successfully'
            },
            status=status.HTTP_200_OK
        )

class ClearCartAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):

        cart = Cart.objects.filter(
            user=request.user
        ).first()

        if cart is None:
            return Response(
                {
                    'success': True,
                    'message': 'Cart is already empty'
                },
                status=status.HTTP_200_OK
            )

        CartItem.objects.filter(
            cart=cart
        ).delete()

        return Response(
            {
                'success': True,
                'message': 'Cart cleared successfully'
            },
            status=status.HTTP_200_OK
        )