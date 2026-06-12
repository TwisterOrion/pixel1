from django.contrib import admin
from news.models import Categories, Tag_categories, News
from django.utils.safestring import mark_safe

# admin.site.register(Categories)
admin.site.register(Tag_categories)
# admin.site.register(News)


@admin.register(Categories)
class CategoriesAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ('name',)}


@admin.register(News)
class NewsAdmin(admin.ModelAdmin):
    prepopulated_fields = {'slug': ('title',)}
    fields = ('title', 'slug', 'image', 'news_photo', 'excerpt', 'content', 'time_create', 'tag_category', 'category')
    readonly_fields = ('news_photo', 'time_create')
    save_on_top=True

    @admin.display(description='Фото новости')
    def news_photo(self, news: News):
        if news.image:
            return mark_safe(f"<img src='{news.image.url}' width=300>")
        return "Нет фото"