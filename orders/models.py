from django.db import models

# Create your models here.

from django.conf import settings

class Order(models.Model):

    STATUS_CHOICES = [

        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete = models.PROTECT,
        related_name = 'orders'
    )
    total_amount = models.DecimalField(
        max_digits = 10,
        decimal_places = 2,
        default = 0
    )

    status = models.CharField(
        max_length = 20,
        choices = STATUS_CHOICES,
        default = 'pending'
    )

    shipping_address = models.TextField()

    created_at = models.DateTimeField(auto_now_add = True)
    
    updated_at = models.DateTimeField(auto_now = True)

    def __str__(self):
        return f"Order{self.id}-{self.user}"

class OrderItem(models.Model):
    
    order = models.ForeignKey(
        Order ,
        on_delete = models.CASCADE,
        related_name = 'items'
    )

    product = models.ForeignKey(
        'products.Product',
        on_delete = models.SET_NULL,
        null = True,
        blank = True
    )

    product_name = models.CharField(
        max_length = 255
    )

    quantity = models.PositiveIntegerField()

    unit_price = models.DecimalField(
        max_digits = 10,
        decimal_places = 2
    )

    def __str__(self):
        return f"{self.product_name} - {self.quantity}"

    @property
    def subtotal(self):
        return self.unit_price * self.quantity