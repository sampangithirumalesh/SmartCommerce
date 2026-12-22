from rest_framework import serializers

from .models import Order, OrderItem

class OrderItemSerializer(serializers.ModelSerializer):

    subtotal = serializers.ReadOnlyField()

    class Meta:
        
        model = OrderItem

        fields = '__all__'

class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(
        many = True,
        read_only = True
    )

    class Meta:

        model = Order

        fields = '__all__'

class AdminOrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Order

        fields = [
            'id',
            'user',
            'total_amount',
            'status',
            'shipping_address',
            'items',
            'created_at'
        ]

class BillSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source='user.get_full_name',
        read_only=True
    )

    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    phone_number = serializers.CharField(
        source='user.phone_number',
        read_only=True
    )

    items = OrderItemSerializer(
        many=True,
        read_only=True
    )

    class Meta:

        model = Order

        fields = [
            'id',
            'customer_name',
            'email',
            'phone_number',
            'shipping_address',
            'status',
            'items',
            'total_amount',
            'created_at'
        ]

        read_only_fields = fields