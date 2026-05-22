from django.contrib import admin
from news.models import Categories, Tag_categories, News

# admin.site.register(Categories)
admin.site.register(Tag_categories)
# admin.site.register(News)


@admin.register(Categories)
class CategoriesAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ('name',)}


@admin.register(News)
class NewsAdmin(admin.ModelAdmin):
    prepopulated_fields = {'slug': ('title',)}
