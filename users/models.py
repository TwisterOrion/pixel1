from django.db import models
from django.core.validators import MinValueValidator
from django.contrib.auth.models import AbstractUser
from django.utils import timezone

class User(AbstractUser):
    image = models.ImageField(upload_to='users_images', blank=True, null=True, verbose_name='Аватар')
    number = models.CharField(max_length=15, unique=True, blank=True, null=True, verbose_name='Номер телефона')
    balance = models.DecimalField(max_digits=10, decimal_places=2, default=0, validators=[MinValueValidator(0)],verbose_name="Баланс")
    stat = models.IntegerField(default=0, verbose_name="Сыгранных часов")

    class Meta:
        db_table = 'user'
        verbose_name = 'Пользователя'
        verbose_name_plural = 'Пользователи'

    def __str__(self):
        return self.username
    
    @property
    def used_promocodes(self):
        """Возвращает QuerySet промокодов, которые уже применял этот пользователь"""
        # Берём все уникальные промокоды из его бронирований
        used_ids = self.bookings.exclude(promo_code=None).values_list('promo_code_id', flat=True).distinct()
        
        # Импортируем здесь, чтобы избежать циклического импорта
        from booking.models import PromoCode
        return PromoCode.objects.filter(id__in=used_ids)

    @property
    def available_promocodes(self):
        """Возвращает QuerySet активных промокодов, которые ещё не использованы"""
        used_ids = self.bookings.exclude(promo_code=None).values_list('promo_code_id', flat=True).distinct()
        
        from booking.models import PromoCode
        return PromoCode.objects.filter(
            is_active=True,
            valid_until__gte=timezone.now()
        ).exclude(id__in=used_ids)
