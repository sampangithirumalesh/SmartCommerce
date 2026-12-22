from django.contrib import admin

from .models import Payment

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):

    list_display = [
        'id',
        'order',
        'amount',
        'status',
        'created_at'
    ]

    read_only_fields =[
        field.name for field in Payment._meta.fields
    ]

    def has_delete_permission(self,request):

        return False

    def has_delete_permission(self,request,obj = None):

        return False