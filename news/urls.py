from django.urls import path

from news import views

app_name = 'news'

urlpatterns = [
    path("", views.news, name="index"),
    path("category/<slug:category_slug>/", views.news_by_category, name="category"),
    path("load-more/", views.load_more_news, name="load_more_news"),
    path("<slug:newspage_slug>/", views.news_page, name="news-page"),
]
