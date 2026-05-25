from django.shortcuts import render

from django.shortcuts import render
from shop.models import Shop


def shop(request):
    shop = Shop.objects.all()

    context = {
        'title': 'Витрина',
        'shop': shop
    }

    return render(request, "shop/shop.html", context)