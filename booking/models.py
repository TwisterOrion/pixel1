from django.db import models
from users.models import User

class Zones(models.Model):
    parent = models.ForeignKey(
        "self", on_delete=models.CASCADE, null=True, blank=True, related_name="subzones", verbose_name='Главная зона'
        )

    name = models.CharField(max_length=100, unique=True, verbose_name='Название зоны')
    price_per_hour = models.IntegerField(default=0, verbose_name='Цена за 1 час')
    # Для подзон думаю сделать ChoiceField (нахер нужна еще одна модель, верно?). 07.06.2026: такой вариант оказался херней

    class Meta:
        db_table = 'zones'
        verbose_name = 'Зона'
        verbose_name_plural = 'Зоны'

    def __str__(self):
        if self.parent:
            return f"{self.parent.name} → {self.name}"
        return self.name


class PC(models.Model):
    zone = models.ForeignKey(to='Zones', on_delete=models.CASCADE, related_name='pcs', verbose_name='Зона')
    number = models.IntegerField(verbose_name='Номер компьютера')
    is_available = models.BooleanField(default=True, verbose_name='Доступен')

    class Meta:
        db_table='pc'
        verbose_name = 'Компьютер'
        verbose_name_plural = 'Компьютеры'

    def __str__(self):
        return f"{self.zone.name}-{self.number:02d}"


class Booking(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Ожидает оплаты'
        CONFIRMED = 'confirmed', 'Подтверждена'
        COMPLETED = 'completed', 'Завершена'
        CANCELLED = 'cancelled', 'Отменена'

    user = models.ForeignKey(to=User, on_delete=models.SET_DEFAULT, default=None, blank=True, null=True, related_name='bookings' ,verbose_name='Пользователь')
    pc = models.ForeignKey(to=PC, on_delete=models.CASCADE, verbose_name='ПК')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Дата и время создания брони")
    start_time = models.DateTimeField(verbose_name='Время начала')
    end_time = models.DateTimeField(verbose_name='Время окончания')
    duration_hours = models.IntegerField(verbose_name='Длительность сеанса')
    promo_code = models.ForeignKey(to='PromoCode', on_delete=models.SET_NULL, blank=True, null=True, related_name='bookings', verbose_name='Промокод')
    total_price = models.DecimalField(max_digits=8, decimal_places=2, verbose_name='Итоговая цена')
    comment = models.TextField(blank=True, null=True,verbose_name='Комментарий от пользователя')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, verbose_name='Статус')

    class Meta:
        db_table = 'booking'
        verbose_name = 'Бронь'
        verbose_name_plural = 'Брони'
        ordering = ["user","-created_at"]

    def __str__(self):
        return f"Бронь №{self.pk} | Пользователь {self.user.username}"


class PromoCode(models.Model):
    class DiscountType(models.TextChoices):
        PERCENT = 'PERCENT', 'Процент (%)'
        FIXED = "FIXED", "Фиксированная сумма (₽)"

    code = models.CharField(max_length=20, unique=True, db_index=True, verbose_name='Код')
    title = models.CharField(max_length=100, blank=True, null=True, verbose_name='Название')
    description = models.CharField(max_length=200, blank=True, null=True, verbose_name='Описание')
    discount_type = models.CharField(max_length=10, choices=DiscountType.choices, default=DiscountType.PERCENT, verbose_name='Тип промокода')
    discount_value = models.DecimalField(max_digits=8, decimal_places=2, verbose_name='Значение скидки')
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    valid_until = models.DateTimeField(blank=True, null=True, verbose_name='Действует до')
    max_uses = models.PositiveIntegerField(default=0, verbose_name='Макс. кол-во применений', help_text='0 - без ограничений')
    used_count = models.PositiveIntegerField(default=0, editable=False, verbose_name='Текущее кол-во применений')

    class Meta:
        db_table='promocode'
        verbose_name = 'Промокод'
        verbose_name_plural = 'Промокоды'

    def __str__(self):
        return f"{self.code} ({self.discount_value}{'%' if self.discount_type == 'PERCENT' else '₽'})"
