from django.contrib import admin
from .models import Order, OrderItem, Customer, OrderStatusHistory

admin.site.register(Order)
admin.site.register(OrderItem)
admin.site.register(Customer)
admin.site.register(OrderStatusHistory)