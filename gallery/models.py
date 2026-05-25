from django.db import models

class Gallery(models.Model):
    image = models.ImageField(upload_to='gallery_images', verbose_name='Картинка')
    title = models.CharField(max_length=150, verbose_name='Название картинки')
    description = models.CharField(max_length=250, blank=True, verbose_name='Описание картинки')
    tag = models.CharField(max_length=50, blank=True, verbose_name='Тег')

    class Meta:
        db_table = 'gallery'
        verbose_name = 'Картинка'
        verbose_name_plural = 'Картинки'
        ordering = ['id']

    def __str__(self):
        return self.title
