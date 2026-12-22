from django.db import models

from orders.models import Order

class Payment(models.Model):

    STATUS_CHOICES = [
        ('pending','Pending'),
        ('paid','Paid'),
        ('failed','Failed'),
        ('refunded','Refunded'),
    ]

    order = models.ForeignKey(
        Order,
        on_delete = models.PROTECT,
        related_name = 'payment'
    )

    amount = models.DecimalField(
        max_digits = 10,
        decimal_places = 2
    )

    razorpay_order_id =models.CharField(
        max_length = 255,
        unique = True,
        null = True,
        blank = True
    )
    razorpay_payment_id = models.CharField(
        max_length = 255,
        unique = True,
        null = True,
        blank = True
    )

    razorpay_signature = models.CharField(
        max_length = 255,
        blank = True
    )

    status = models.CharField(
        max_length = 20,
        choices = STATUS_CHOICES,
        default = 'pending'

    )

    created_at = models.DateTimeField(
        auto_now_add = True

    )

    updated_at = models.DateTimeField(
        auto_now = True

    )

    def __str__(self):

        return f"Payment{self.id}-Order{self.order_id}"