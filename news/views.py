from django.shortcuts import render
from news.models import Categories, Tag_categories, News


def news(request):
    categories = Categories.objects.all()
    cat_tags = Tag_categories.objects.all()
    news = News.objects.all()

    try:
        main_news = News.objects.get(tag_category__name_en="major")
        context = {
            "title": "Новости",
            "categories": categories,
            "cat_tags": cat_tags,
            "news": news,
            "main_news": main_news
        }
    except:
        context = {
            "title": "Новости",
            "categories": categories,
            "cat_tags": cat_tags,
            "news": news,
        }

    return render(request, "news/news.html", context)

def news_by_category(request, category_slug=False):
    categories = Categories.objects.all()
    cat_tags = Tag_categories.objects.all()
    
    if category_slug != 'all':
        news = News.objects.filter(category__slug=category_slug)
    else:
        news = News.objects.all()


    context = {
        "title": "Новости",
        "categories": categories,
        "cat_tags": cat_tags,
        "news": news,
    }

    return render(request, "news/news.html", context)


def news_page(request, newspage_slug):
    news = News.objects.get(slug=newspage_slug)

    context = {
        'news': news,
        'title': news.title,
    }

    return render(request, "news/newspage.html", context=context)
