from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Sum, Count
from django.utils import timezone
from datetime import timedelta
from .models import Order, Customer
from .serializers import OrderSerializer, CustomerSerializer

class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'email', 'phone']

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.select_related('customer', 'assigned_to').prefetch_related('items', 'history').all()
    serializer_class = OrderSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'payment_status', 'assigned_to']
    search_fields = ['order_number', 'customer__name', 'customer__email']
    ordering_fields = ['created_at']
    ordering = ['-created_at']

    @action(detail=False, methods=['get'])
    def dashboard_stats(self, request):
        now = timezone.now()
        thirty_days_ago = now - timedelta(days=30)
        orders = Order.objects.all()
        recent_orders = orders.filter(created_at__gte=thirty_days_ago)
        stats = {
            'total_orders': orders.count(),
            'orders_this_month': recent_orders.count(),
            'pending_orders': orders.filter(status='pending').count(),
            'revenue_this_month': float(
                recent_orders.filter(payment_status='paid')
                .aggregate(total=Sum('items__unit_price'))['total'] or 0
            ),
            'by_status': list(orders.values('status').annotate(count=Count('id'))),
        }
        return Response(stats)