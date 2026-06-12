from django.core.management.base import BaseCommand
from django.utils import timezone
from booking.models import Booking, PC


class Command(BaseCommand):
    help = "Обновляет статус доступности PC после окончания броней"

    def handle(self, *args, **kwargs):
        now = timezone.now()
        updated_count = 0

        # Находим все PC которые сейчас должны быть свободны
        bookings_ended = Booking.objects.filter(
            end_time__lte=now,
            status__in=[Booking.Status.PENDING, Booking.Status.CONFIRMED],
        ).values_list("pc_id", flat=True)

        for pc_id in set(bookings_ended):
            # Проверяем нет ли других активных броней
            has_active = Booking.objects.filter(
                pc_id=pc_id,
                end_time__gt=now,
                status__in=[Booking.Status.PENDING, Booking.Status.CONFIRMED],
            ).exists()

            if not has_active:
                pc = PC.objects.get(id=pc_id)
                if not pc.is_available:
                    pc.is_available = True
                    pc.save()
                    updated_count += 1
                    self.stdout.write(f"✅ PC {pc} освобождён")

        self.stdout.write(self.style.SUCCESS(f"Обновлено PC: {updated_count}"))
