from django.db import models

class Shop(models.Model):
    name = models.CharField(max_length=200, unique=True, verbose_name='Название продукта')
    description = models.CharField(max_length=300, blank=True, null=True, verbose_name='Описание продукта')
    min_price = models.IntegerField(default=0, verbose_name="Минимальная цена продукта")
    max_price = models.IntegerField(default=0, verbose_name="Максимальная цена продукта")
    image = models.ImageField(upload_to='shop_images', blank=True, null=True, verbose_name="Изображение продукта")

    class Meta:
        db_table = 'shop'
        verbose_name = 'Продукт'
        verbose_name_plural = 'Продукты'
        ordering = ['id']

    def __str__(self):
        return self.name