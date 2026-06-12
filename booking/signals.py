from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.utils import timezone
from .models import Booking, PC


@receiver(post_save, sender=Booking)
def update_pc_on_booking_create(sender, instance, created, **kwargs):
    """При создании/обновлении брони проверяем доступность PC"""
    if created and instance.status in [
        Booking.Status.PENDING,
        Booking.Status.CONFIRMED,
    ]:
        # Помечаем PC как занятый
        instance.pc.is_available = False
        instance.pc.save()


@receiver(post_delete, sender=Booking)
def update_pc_on_booking_delete(sender, instance, **kwargs):
    """При удалении брони проверяем доступность PC"""
    # Проверяем есть ли другие активные брони на этот PC
    has_active_booking = Booking.objects.filter(
        pc=instance.pc,
        status__in=[Booking.Status.PENDING, Booking.Status.CONFIRMED],
        end_time__gt=timezone.now(),
    ).exists()

    if not has_active_booking:
        instance.pc.is_available = True
        instance.pc.save()
