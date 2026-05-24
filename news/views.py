from django.http import JsonResponse
from django.template.loader import render_to_string
from django.shortcuts import render
from news.models import Categories, Tag_categories, News


def news(request):
    categories = Categories.objects.all()
    cat_tags = Tag_categories.objects.all()
    news = News.objects.exclude(tag_category__name_en="major")[:6]

    try:
        main_news = News.objects.get(tag_category__name_en="major")
        context = {
            "title": "Новости",
            "categories": categories,
            "current_category": None,
            "cat_tags": cat_tags,
            "news": news,
            "main_news": main_news,
            "has_more": News.objects.count() > 6,
        }
    except:
        context = {
            "title": "Новости",
            "categories": categories,
            "current_category": None,
            "cat_tags": cat_tags,
            "news": news,
            "has_more": News.objects.count() > 6,
        }

    return render(request, "news/news.html", context)

def news_by_category(request, category_slug=False):
    categories = Categories.objects.all()
    cat_tags = Tag_categories.objects.all()

    if category_slug != 'all':
        news = News.objects.filter(category__slug=category_slug).exclude(
            tag_category__name_en="major")[:6]
    else:
        news = News.objects.exclude(tag_category__name_en="major")[:6]

    context = {
        "title": "Новости",
        "categories": categories,
        "cat_tags": cat_tags,
        "news": news,
        "current_category": category_slug,
        "has_more": News.objects.count() > 6,
    }

    return render(request, "news/news.html", context)


def news_page(request, newspage_slug):
    news = News.objects.get(slug=newspage_slug)
    side_news = News.objects.exclude(slug=newspage_slug)[:3]

    context = {
        'news': news,
        'side_news': side_news,
        'title': news.title,
    }

    return render(request, "news/newspage.html", context=context)


def load_more_news(request):
    page = int(request.GET.get("page", 1))
    category_slug = request.GET.get("category", "")  # ← Получаем категорию

    offset = page * 6

    # Фильтруем по категории, если она передана
    if category_slug:
        news_items = News.objects.filter(tag_category__slug=category_slug).exclude(tag_category__name_en="major")[offset : offset + 6]

        total_count = News.objects.filter(tag_category__slug=category_slug).count()
    else:
        news_items = News.objects.exclude(tag_category__name_en="major")[
            offset : offset + 6]

        total_count = News.objects.count()

    html = render_to_string("news/_news_cards.html", {"news": news_items})
    has_more = total_count > offset + 6

    return JsonResponse({"html": html, "has_more": has_more})
