from django.shortcuts import render

from django.shortcuts import render
from gallery.models import Gallery


def gallery(request):
    gallery = Gallery.objects.all()
    
    context = {
        "title": 'Галерея',
        "gallery": gallery
    }

    return render(request, "gallery/gallery.html", context)
