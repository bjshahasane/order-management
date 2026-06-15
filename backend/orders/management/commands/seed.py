from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from faker import Faker
import random
from products.models import Product, Category
from orders.models import Order, OrderItem, Customer

fake = Faker('en_IN')
User = get_user_model()

class Command(BaseCommand):
    help = 'Seed database with fake data'

    def add_arguments(self, parser):
        parser.add_argument('--orders', type=int, default=50)

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')

        # Categories
        categories = []
        for name in ['Electronics', 'Clothing', 'Food & Beverages', 'Furniture', 'Sports']:
            cat, _ = Category.objects.get_or_create(name=name)
            categories.append(cat)
        self.stdout.write('✓ Categories created')

        # Products
        products = []
        product_data = [
            ('Laptop', 'LAP', 55000, 40000, 'Electronics'),
            ('Smartphone', 'PHN', 25000, 18000, 'Electronics'),
            ('Headphones', 'AUD', 3000, 1500, 'Electronics'),
            ('T-Shirt', 'TSH', 599, 200, 'Clothing'),
            ('Jeans', 'JNS', 1499, 600, 'Clothing'),
            ('Running Shoes', 'SHO', 3999, 1800, 'Sports'),
            ('Cricket Bat', 'BAT', 2500, 1200, 'Sports'),
            ('Office Chair', 'CHR', 8999, 5000, 'Furniture'),
            ('Desk', 'DSK', 12000, 7000, 'Furniture'),
            ('Coffee', 'COF', 499, 150, 'Food & Beverages'),
        ]
        for name, sku_prefix, price, cost, cat_name in product_data:
            cat = next(c for c in categories if c.name == cat_name)
            sku = f'{sku_prefix}-{random.randint(100,999)}'
            product, _ = Product.objects.get_or_create(
                name=name,
                defaults={
                    'sku': sku,
                    'price': price,
                    'cost_price': cost,
                    'stock_quantity': random.randint(5, 100),
                    'low_stock_threshold': 10,
                    'category': cat,
                    'is_active': True,
                }
            )
            products.append(product)
        self.stdout.write('✓ Products created')

        # Customers
        customers = []
        for _ in range(20):
            customer, _ = Customer.objects.get_or_create(
                email=fake.unique.email(),
                defaults={
                    'name': fake.name(),
                    'phone': fake.phone_number()[:15],
                    'address': fake.address(),
                    'city': random.choice(['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai']),
                }
            )
            customers.append(customer)
        self.stdout.write('✓ Customers created')

        # Orders
        statuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
        payment_statuses = ['unpaid', 'paid', 'paid', 'paid']
        num_orders = options['orders']

        for _ in range(num_orders):
            order = Order.objects.create(
                customer=random.choice(customers),
                status=random.choice(statuses),
                payment_status=random.choice(payment_statuses),
                shipping_address=fake.address(),
                notes=fake.sentence() if random.random() > 0.7 else '',
            )
            for product in random.sample(products, random.randint(1, 3)):
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    quantity=random.randint(1, 5),
                    unit_price=product.price,
                )
        self.stdout.write(f'✓ {num_orders} Orders created')
        self.stdout.write(self.style.SUCCESS('Database seeded successfully!'))