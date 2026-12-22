from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication

from django.conf import settings
from django.db import transaction

from orders.models import Order
from .models import Payment
from .serializers import PaymentSerializer
from .razorpay_client import get_razorpay_client

import razorpay


class CreatePaymentAPIView(APIView):

    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, id):

        try:
            order = Order.objects.select_for_update().get(
                id=id,
                user=request.user
            )

        except Order.DoesNotExist:
            return Response(
                {'message': 'Order not found'},
                status=404
            )

        if order.status != 'pending':
            return Response(
                {'message': 'Order is not payable'},
                status=400
            )

        if order.payment.filter(status='paid').exists():
            return Response(
                {'message': 'Already paid'},
                status=400
            )

        payment = order.payment.filter(
            status='pending'
        ).first()

        if payment is None:

            client = get_razorpay_client()

            try:
                razorpay_order = client.order.create({
                    'amount': int(order.total_amount * 100),
                    'currency':'INR',
                    'receipt':str(order.id)
                })

            except razorpay.errors.BadRequestError as e:
                print("Razorpay -----",str(e))

                return Response(
                    {'message': "unable to create Razorpay order"},
                    status = 502
                )
            payment = Payment.objects.create(
                order=order,
                amount=order.total_amount,
                razorpay_order_id=razorpay_order['id']
            )

        return Response({
            'success': True,
            'key_id': settings.RAZORPAY_KEY_ID,
            'data': PaymentSerializer(payment).data
        })
class VerifyPaymentAPIView(APIView):

    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, id):

        try:
            order = Order.objects.select_for_update().get(
                id=id,
                user=request.user
            )

            payment = order.payment.get(
                razorpay_order_id=request.data.get(
                    'razorpay_order_id'
                )
            )

        except (Order.DoesNotExist, Payment.DoesNotExist):

            return Response(
                {'message': 'Payment not found'},
                status=404
            )

        payment_id = request.data.get('razorpay_payment_id')
        signature = request.data.get('razorpay_signature')

        if not payment_id or not signature:
            return Response(
                {'message': 'Missing payment details'},
                status=400
            )

        client = get_razorpay_client()

        try:

            client.utility.verify_payment_signature({
                'razorpay_order_id': payment.razorpay_order_id,
                'razorpay_payment_id': payment_id,
                'razorpay_signature': signature
            })

        except razorpay.errors.SignatureVerificationError:

            return Response(
                {'message': 'Invalid payment signature'},
                status=400
            )

        # Check actual payment details

        details = client.payment.fetch(payment_id)

        if (
            details['status'] != 'captured' or
            details['amount'] != int(payment.amount * 100) or
            details['currency'] != 'INR' or
            details['order_id'] != payment.razorpay_order_id
        ):
            return Response(
                {'message': 'Payment not verified'},
                status=400
            )

        if order.status == 'cancelled':
            return Response(
                {'message': 'Cancelled order. Contact support'},
                status=409
            )

        if order.payment.filter(status='paid').exclude(
            id=payment.id
        ).exists():
            return Response(
                {'message': 'Order already paid'},
                status=409
            )

        payment.razorpay_payment_id = payment_id
        payment.razorpay_signature = signature
        payment.status = 'paid'
        payment.save()

        return Response({
            'success': True,
            'message': 'Payment successful',
            'data': PaymentSerializer(payment).data
        })