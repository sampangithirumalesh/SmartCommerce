from django.shortcuts import render

# Create your views here.
from decimal import Decimal

from django.db import transaction
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from products.models import Product
from cart.models import Cart, CartItem
from .models import Order, OrderItem
from .serializers import OrderSerializer

from django.shortcuts import get_object_or_404

from .permissions import IsAdminUser
from .serializers import AdminOrderSerializer,BillSerializer

from rest_framework_simplejwt.authentication import JWTAuthentication


class CheckoutAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        shipping_address = request.data.get('shipping_address')

        if not isinstance(shipping_address, str) or not shipping_address.strip():
            return Response(
                {
                    'success': False,
                    'message': 'Shipping address is required'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():

            # Step 1: Find and lock the customer's cart
            cart = Cart.objects.select_for_update().filter(
                user=request.user
            ).first()

            if cart is None:
                return Response(
                    {
                        'success': False,
                        'message': 'Cart not found'
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            # Step 2: Retrieve cart items
            cart_items = list(
                CartItem.objects.select_related('product').filter(
                    cart=cart
                )
            )

            if not cart_items:
                return Response(
                    {
                        'success': False,
                        'message': 'Your cart is empty'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Step 3: Lock products and check stock
            product_ids = [item.product_id for item in cart_items]

            products = Product.objects.select_for_update().filter(
                id__in=product_ids
            )

            product_map = {
                product.id: product
                for product in products
            }

            total_amount = Decimal('0.00')

            for item in cart_items:

                product = product_map.get(item.product_id)

                if product is None:
                    return Response(
                        {
                            'success': False,
                            'message': 'A product in your cart is unavailable'
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                if item.quantity > product.stock:
                    return Response(
                        {
                            'success': False,
                            'message': f'Insufficient stock for {product.name}'
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                total_amount += product.price * item.quantity

            # Step 4: Create the main order
            order = Order.objects.create(
                user=request.user,
                total_amount=total_amount,
                shipping_address=shipping_address.strip(),
                status='pending'
            )

            # Step 5: Create order items and reduce stock
            for item in cart_items:

                product = product_map[item.product_id]

                OrderItem.objects.create(
                    order=order,
                    product=product,
                    product_name=product.name,
                    quantity=item.quantity,
                    unit_price=product.price
                )

                product.stock -= item.quantity

                product.save(update_fields=['stock'])

            # Step 6: Clear the customer's cart
            CartItem.objects.filter(cart=cart).delete()

        # Step 7: Return the completed order
        serializer = OrderSerializer(order)

        return Response(
            {
                'success': True,
                'message': 'Order placed successfully',
                'data': serializer.data
            },
            status=status.HTTP_201_CREATED
        )

class OrderHistoryAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        orders = Order.objects.filter(
            user=request.user
        ).prefetch_related('items').order_by('-created_at')

        serializer = OrderSerializer(
            orders,
            many=True
        )

        return Response(
            {
                'success': True,
                'message': 'Order history retrieved successfully',
                'count': orders.count(),
                'data': serializer.data
            },
            status=status.HTTP_200_OK
        )

class OrderDetailAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, id):

        order = get_object_or_404(
            Order.objects.prefetch_related('items'),
            id=id,
            user=request.user
        )

        serializer = OrderSerializer(order)

        return Response(
            {
                'success': True,
                'message': 'Order details retrieved successfully',
                'data': serializer.data
            },
            status=status.HTTP_200_OK
        )

class OrderCancelAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, id):

        with transaction.atomic():

            order = get_object_or_404(
                Order.objects.select_for_update(),
                id=id,
                user=request.user
            )

            if order.status == 'cancelled':
                return Response(
                    {
                        'success': False,
                        'message': 'Order is already cancelled'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            if order.status not in ['pending', 'confirmed']:
                return Response(
                    {
                        'success': False,
                        'message': 'This order cannot be cancelled'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            order_items = list(
                order.items.select_related('product')
            )

            # Restore stock for purchased products
            for item in order_items:

                if item.product is not None:
                    product = Product.objects.select_for_update().get(
                        id=item.product_id
                    )

                    product.stock += item.quantity

                    product.save(update_fields=['stock'])

            # Update order status
            order.status = 'cancelled'

            order.save(update_fields=['status', 'updated_at'])

        serializer = OrderSerializer(order)

        return Response(
            {
                'success': True,
                'message': 'Order cancelled successfully',
                'data': serializer.data
            },
            status=status.HTTP_200_OK
        )

class AdminOrderListAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminUser]

    def get(self, request):

        orders = Order.objects.select_related(
            'user'
        ).prefetch_related(
            'items'
        ).order_by('-created_at')

        serializer = AdminOrderSerializer(
            orders,
            many=True
        )

        return Response(
            {
                'success': True,
                'message': 'All orders retrieved successfully',
                'count': orders.count(),
                'data': serializer.data
            },
            status=status.HTTP_200_OK
        )

class BillAPIView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAuthenticated]

    def get(self, request, id):

        order = get_object_or_404(
            Order.objects.select_related('user')
            .prefetch_related('items'),

            id=id,
            user=request.user
        )

        serializer = BillSerializer(order)

        return Response(
            {
                'success': True,
                'message': 'Bill retrieved successfully',
                'data': serializer.data
            },
            status=status.HTTP_200_OK
        )

class AdminOrderUpdateAPIView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    @transaction.atomic
    def patch(self,request,id):

        try:

            order = Order.objects.select_for_update().get(id = id)

        except Order.DoesNotExist:

            return Response(
                {
                    'success':False,
                    'message': 'order not found'
                },
                status = status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get('status')

        allowed_status = {
            'pending':'confirmed',
            'confirmed':'shipped',
            'shipped':'delivered'
        }

        if (not new_status or allowed_status.get(order.status) != new_status):

            return Response(
                {
                    'message':"invalid status change"
                },
                status = status.HTTP_400_BAD_REQUEST
            )

        if not order.payment.filter(status='paid').exists():

            return Response(
                {'message': 'Payment not completed'},
                status=400
            )

        order.status = new_status

        order.save()

        serializer = AdminOrderSerializer(order)

        return Response({
                'success':True,
                'message':"order status updated",
                'data':serializer.data
            },
            status = status.HTTP_200_OK
        )
class AdminOrderCancelAPIView(APIView):

    authentication_classes = [JWTAuthentication]

    permission_classes = [IsAdminUser]

    @transaction.atomic
    def post(self,request,id):

        try:

            order = Order.objects.select_for_update().get(id=id)

        except Order.DoesNotExist:

            return Response(
                {
                    'success':False,
                    'message': 'order not found'
                },
                status = status.HTTP_404_NOT_FOUND
            )
        
        if order.status not in ['pending','confirmed']:

            return Response(
                {
                    'message':"order cannot  be cancelled"
                },
                status = status.HTTP_400_BAD_REQUEST
            )

        for item in order.items.all():

            if item.product_id is not None:

                product = Product.objects.select_for_update().get(
                    id = item.product_id
                )

                product.stock += item.quantity

                product.save()

        order.status = "cancelled"

        order.save()

        serializer = AdminOrderSerializer(order)

        return Response(
            {
                'success':True,
                'message': "order cancelled successfully",
                'data':serializer.data
            },
            status = status.HTTP_200_OK
        )

