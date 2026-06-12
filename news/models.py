from django.db import models
from django.urls import reverse

class Categories(models.Model):
    name = models.CharField(max_length=150, unique=True, verbose_name='Название')
    category_image = models.CharField(unique=True, verbose_name="Миниатюра категории")
    slug = models.SlugField(max_length=200, unique=True, blank=True, null=True, verbose_name='URL')

    class Meta:
        db_table = 'category'
        verbose_name = 'Категорию'
        verbose_name_plural = 'Категории'

    def __str__(self):
        return self.name


class Tag_categories(models.Model):
    name_en = models.CharField(max_length=150, unique=True, verbose_name="Название тега (на английском)")
    name_ru = models.CharField(max_length=150, unique=True, verbose_name="Название тега (на русском)")

    class Meta:
        db_table = 'tag_category'
        verbose_name = 'Тег категории'
        verbose_name_plural = 'Теги категорий'

    def __str__(self):
        return self.name_en


class News(models.Model):
    title = models.CharField(max_length=255, verbose_name='Заголовок')
    slug = models.SlugField(max_length=200, unique=True, blank=True, null=True, verbose_name='URL')
    image = models.ImageField(upload_to='news_images', blank=True, null=True, verbose_name='Изображение')
    excerpt = models.TextField(max_length=300, verbose_name='Выписка')
    content = models.TextField(blank=True, null=True, verbose_name='Контент на странице')
    time_create = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    tag_category = models.ForeignKey(to=Tag_categories, on_delete=models.CASCADE, verbose_name='Тег категории')
    category = models.ForeignKey(to=Categories, on_delete=models.CASCADE, verbose_name='Категория')

    class Meta:
        db_table = "news"
        verbose_name = "Новость"
        verbose_name_plural = "Новости"
        ordering = ['-time_create']

    def get_absolute_url(self):
        return reverse("news:news-page", kwargs={"newspage_slug": self.slug})

    def __str__(self):
        return self.title
